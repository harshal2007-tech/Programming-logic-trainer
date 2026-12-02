'use strict';
/**
 * executor.js — real code execution for Java, Python, C and C++.
 *
 * Grading model:
 *  - programs are judged by what they do (stdout from real execution), never by
 *    comparing source text with the reference solution;
 *  - a submission is compiled once and then executed once per test case;
 *  - statuses are explicit: success / accepted / wrong_answer / compile_error /
 *    runtime_error / time_limit_exceeded / error (infrastructure);
 *  - hidden test data never leaves the server in API responses.
 *
 * Isolation model on this host (Windows, no Docker available):
 *  - each submission gets its own fresh temporary directory (created and deleted)
 *  - hard compile timeout and hard run timeout via child_process spawn + taskkill tree kill
 *  - stdout/stderr are capped; once the cap is exceeded the process is killed
 *    (prevents memory exhaustion from infinite output loops)
 *  - global concurrency limit (queue) so a burst of students cannot exhaust the host
 *  - stdin is fed the test input and closed immediately
 *
 * Documented residual risk (no container/VM sandboxing on the host): code executed
 * here is *not* fully sandboxed at the OS level. A hardened production deployment
 * should front this service with containers (e.g. Docker with cgroup limits,
 * gVisor, or an execution API). All limits below still apply.
 */
const { spawn } = require('child_process');
const { StringDecoder } = require('string_decoder');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { checkRequirements } = require('./requirements');
const { parseDiagnostics } = require('./diagnostics');

const COMPILE_TIMEOUT_MS = parseInt(process.env.COMPILE_TIMEOUT_MS || '20000', 10);
const RUN_TIMEOUT_MS = parseInt(process.env.RUN_TIMEOUT_MS || '5000', 10);
// The JVM is the one runtime on this host that exposes a hard memory cap
// without a container. 256 MB is far more than a beginner program needs and
// makes OutOfMemoryError a real, reportable verdict instead of host swapping.
const JAVA_MAX_HEAP_MB = Math.max(32, Math.min(1024, parseInt(process.env.JAVA_MAX_HEAP_MB || '256', 10) || 256));
// Interactive sessions deliberately allow much longer than a graded run: the
// learner needs time to read a prompt and type. This is a wall-clock cap, not
// an idle cap; the Stop button remains available for the whole session.
const INTERACTIVE_TIMEOUT_MS = Math.max(1000, parseInt(process.env.INTERACTIVE_TIMEOUT_MS || '180000', 10));
const OUTPUT_CAP_BYTES = 64 * 1024;           // 64 KiB output cap
const MAX_CODE_BYTES = 64 * 1024;             // reject overly large submissions
const MAX_CONCURRENT = Math.max(1, parseInt(process.env.MAX_CONCURRENT_EXEC || '2', 10) || 2);
const MAX_QUEUE = Math.max(1, parseInt(process.env.MAX_QUEUE_EXEC || '100', 10) || 100);
const MAX_INPUT_BYTES = 64 * 1024;

// Learner code must not run with the API's identity. On Linux the API runs as
// root inside the container so it can spawn compilers/interpreters as this
// unprivileged user; the API keeps the database (mode 700/600) and secrets.
const IS_LINUX = process.platform === 'linux';
const RUN_UID = parseInt(process.env.PLT_RUN_UID || '10002', 10);
const RUN_GID = parseInt(process.env.PLT_RUN_GID || '10002', 10);
const DROP_PRIVS = IS_LINUX && typeof process.getuid === 'function' &&
  process.getuid() === 0 && Number.isInteger(RUN_UID) && Number.isInteger(RUN_GID);
const PRLIMIT_PATH = process.env.PRLIMIT_PATH || '/usr/bin/prlimit';
const HAS_PRLIMIT = IS_LINUX && fs.existsSync(PRLIMIT_PATH);
const SETPRIV_PATH = process.env.SETPRIV_PATH || '/usr/bin/setpriv';
const HAS_SETPRIV = IS_LINUX && fs.existsSync(SETPRIV_PATH);

// Keep execution workspaces out of a world-listable /tmp where possible. The
// parent is traversable but not listable, so one learner cannot enumerate
// another learner's random workspace.
if (IS_LINUX && typeof process.getuid === 'function' && process.getuid() === 0) {
  try {
    fs.mkdirSync('/run/plt-exec', { recursive: true, mode: 0o711 });
    fs.chmodSync('/run/plt-exec', 0o711);
  } catch (_) { /* fall back to os.tmpdir() below */ }
}
const EXEC_ROOT = process.env.PLT_EXEC_DIR ||
  (IS_LINUX && fs.existsSync('/run/plt-exec') ? '/run/plt-exec' : os.tmpdir());

// This Windows host has an enforced WDAC policy that blocks *newly compiled*
// unsigned binaries. C/C++ compilation succeeds, but CreateProcess returns
// spawn UNKNOWN. When that happens, use the public Paiza runner as a bounded
// fallback. It is external execution: source and test input leave this host.
// Set C_REMOTE_FALLBACK=0 to disable, or C_EXEC_MODE=remote to skip local
// execution for C/C++ entirely.
const C_REMOTE_ONLY = process.env.C_EXEC_MODE === 'remote';
// Never export learner source to a third-party runner by default on Linux.
// Windows development keeps the fallback because the local WDAC policy blocks
// freshly compiled unsigned binaries there.
const C_REMOTE_FALLBACK = C_REMOTE_ONLY || (process.env.C_REMOTE_FALLBACK !== undefined
  ? process.env.C_REMOTE_FALLBACK === '1'
  : process.platform === 'win32');
const PAIZA_API_KEY = process.env.PAIZA_API_KEY || 'guest';
const PAIZA_CREATE = 'https://api.paiza.io/runners/create';
const PAIZA_DETAILS = 'https://api.paiza.io/runners/get_details';
let localCBlocked = false;

let running = 0;
const queue = [];

const LANG_CONFIG = {
  java: {
    ext: 'java',
    extensions: ['.java'],
    compile: (dir, fileName) => [`javac`, ['-J-Xmx512m', '-encoding', 'UTF-8', fileName]],
    compileMany: (dir, fileNames) => [`javac`, ['-J-Xmx512m', '-encoding', 'UTF-8', ...fileNames]],
    run: (dir, entryClass) => [`java`, [`-Xmx${JAVA_MAX_HEAP_MB}m`, '-cp', dir, process.env.JAVA_MAIN_CLASS || entryClass || 'Main']],
    needsCompile: true,
  },
  python: {
    ext: 'py',
    extensions: ['.py'],
    // Syntax-check before running so a SyntaxError is reported as a
    // Compilation Error (like the other three languages), not a Runtime Error.
    compile: (dir, fileName) => [process.env.PYTHON_PATH || 'python', ['-m', 'py_compile', fileName]],
    compileMany: (dir, fileNames) => [process.env.PYTHON_PATH || 'python', ['-m', 'py_compile', ...fileNames]],
    run: (dir, entryPath) => [process.env.PYTHON_PATH || 'python', ['-B', path.join(dir, entryPath)]],
    needsCompile: true,
  },
  c: {
    ext: 'c',
    extensions: ['.c', '.h'],
    compile: (dir, fileName) => [`gcc`, ['-std=c11', '-O0', path.join(dir, fileName), '-o', path.join(dir, 'main.exe')]],
    compileMany: (dir, fileNames) => [`gcc`, ['-std=c11', '-O0', '-I', dir, ...fileNames.map((f) => path.join(dir, f)), '-o', path.join(dir, 'main.exe')]],
    run: (dir) => [path.join(dir, 'main.exe'), []],
    needsCompile: true,
  },
  cpp: {
    ext: 'cpp',
    extensions: ['.cpp', '.cc', '.cxx', '.hpp', '.h'],
    // Dynamic MinGW linking on purpose: static fresh executables are held by
    // Windows Defender for 12-27s on this host, which breaks learner runs.
    // The MinGW runtime DLLs are on PATH (g++ itself is launched from there).
    compile: (dir, fileName) => [`g++`, ['-std=c++14', '-O0', path.join(dir, fileName), '-o', path.join(dir, 'main.exe')]],
    compileMany: (dir, fileNames) => [`g++`, ['-std=c++14', '-O0', '-I', dir, ...fileNames.map((f) => path.join(dir, f)), '-o', path.join(dir, 'main.exe')]],
    run: (dir) => [path.join(dir, 'main.exe'), []],
    needsCompile: true,
  },
};

function extensionOfPath(filePath) {
  const base = String(filePath || '').split('/').pop();
  const idx = base.lastIndexOf('.');
  return idx > 0 ? base.slice(idx).toLowerCase() : '';
}

function safeJoin(root, relativePath) {
  const rootResolved = path.resolve(root);
  const target = path.resolve(rootResolved, String(relativePath).replace(/\\/g, '/'));
  if (target !== rootResolved && !target.startsWith(rootResolved + path.sep)) {
    throw new Error('Unsafe workspace path');
  }
  return target;
}

/** Pick the Java file/class to run from a source file. */
function javaEntryInfo(filePath, code) {
  const publicMatch = String(code || '').match(/\bpublic\s+(?:final\s+|abstract\s+|sealed\s+|non-sealed\s+)?(?:class|interface|enum|record)\s+([A-Za-z_$][\w$]*)/);
  const anyMatch = String(code || '').match(/\b(?:class|interface|enum|record)\s+([A-Za-z_$][\w$]*)/);
  const base = String(filePath || 'Main.java').split('/').pop().replace(/\.java$/i, '');
  return { className: publicMatch?.[1] || anyMatch?.[1] || base, fileName: String(filePath || `${base}.java`) };
}

/**
 * Spawn a subprocess; kill process tree on timeout or when output exceeds cap.
 * Windows Defender can transiently return `spawn UNKNOWN` for a freshly
 * compiled executable. Retry only that class of start failure, with a short
 * bounded backoff; never retry a test-output mismatch or a timeout.
 */
async function runProcess(cmd, args, options) {
  const maxAttempts = 3;
  let last;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    last = await runProcessOnce(cmd, args, options);
    const transientStartFailure = !last.timedOut && last.exitCode === -1 &&
      !last.stdout && /spawn UNKNOWN|Process error/i.test(last.stderr || '');
    if (!transientStartFailure || attempt === maxAttempts) {
      if (/spawn UNKNOWN/i.test(last.stderr || '')) {
        last.stderr = (last.stderr || '').trim() +
          '\nThe host blocked starting a freshly compiled executable. ' +
          'Windows Application Control / antivirus can cause this; add a trusted execution path or run the backend on Linux.';
      }
      return last;
    }
    await new Promise((resolve) => setTimeout(resolve, 200 * attempt));
  }
  return last;
}

/**
 * Minimal environment for learner programs. It intentionally omits API keys,
 * session secrets and other backend variables. PATH and the Windows system
 * variables are required for javac/python/gcc to find their runtimes.
 */
function executionEnv(tmpDirPath) {
  const allowed = [
    'PATH', 'Path', 'SystemRoot', 'SystemDrive', 'WINDIR', 'TEMP', 'TMP', 'TMPDIR',
    'HOME', 'USERPROFILE', 'LANG', 'LC_ALL', 'LC_CTYPE', 'LOCALAPPDATA',
    'PROGRAMFILES', 'PROGRAMFILES(X86)', 'PROGRAMDATA', 'NUMBER_OF_PROCESSORS',
    'OS', 'PROCESSOR_ARCHITECTURE',
  ];
  const env = {};
  for (const key of allowed) {
    if (process.env[key] !== undefined) env[key] = process.env[key];
  }
  env.PYTHONIOENCODING = 'utf-8';
  env.PYTHONUNBUFFERED = '1';
  env.PYTHONDONTWRITEBYTECODE = '1';
  if (tmpDirPath && process.platform !== 'win32') {
    // Keep scratch files inside the per-run workspace and give the unprivileged
    // runner a writable HOME instead of root's /root. Windows keeps its normal
    // TEMP/HOME because there is no privilege drop there and some toolchains
    // expect the system temp directory.
    env.TMPDIR = tmpDirPath;
    env.TMP = tmpDirPath;
    env.TEMP = tmpDirPath;
    env.HOME = tmpDirPath;
    env.USERPROFILE = tmpDirPath;
  }
  return env;
}

/**
 * Apply kernel resource limits to a learner process. prlimit is part of
 * util-linux and is installed in the production image. If it is unavailable
 * (for example on a developer Windows host), execution still runs with the
 * wall-clock/output limits but without the extra rlimits.
 */
function withResourceLimits(cmd, args, languageId, kind) {
  // When the API runs as root, apply limits as root and then drop to the runner
  // identity with setpriv. This clears supplementary groups (Node's uid/gid
  // spawn options do not) and sets no_new_privs so a setuid binary cannot
  // restore privilege.
  let targetCmd = cmd;
  let targetArgs = args;
  if (DROP_PRIVS && HAS_SETPRIV) {
    targetCmd = SETPRIV_PATH;
    targetArgs = [
      `--reuid=${RUN_UID}`,
      `--regid=${RUN_GID}`,
      '--clear-groups',
      '--no-new-privs',
      '--',
      cmd,
      ...args,
    ];
  }
  if (!HAS_PRLIMIT) return [targetCmd, targetArgs];
  const java = languageId === 'java';
  const nativeCompile = (languageId === 'c' || languageId === 'cpp') && kind === 'compile';
  const memoryMb = java
    ? 3072
    : nativeCompile ? 768 : 512;
  const cpuSeconds = kind === 'compile'
    ? Math.max(1, Math.ceil(COMPILE_TIMEOUT_MS / 1000))
    : kind === 'interactive'
      ? Math.max(1, Math.ceil(INTERACTIVE_TIMEOUT_MS / 1000))
      : Math.max(1, Math.ceil(RUN_TIMEOUT_MS / 1000));
  return [PRLIMIT_PATH, [
    `--as=${memoryMb * 1024 * 1024}`,
    `--cpu=${cpuSeconds}`,
    // RLIMIT_NPROC is per real UID, and all learner runs currently share one
    // runner UID. Leave enough room for concurrent JVMs (each uses ~15-20
    // threads) while still bounding a fork bomb.
    '--nproc=384',
    '--fsize=16777216',
    '--nofile=256',
    '--core=0',
    '--',
    targetCmd,
    ...targetArgs,
  ]];
}

function privilegedSpawnOptions(options) {
  // With setpriv, the child starts as root so prlimit can set hard limits, then
  // setpriv drops identity before exec. Without setpriv, fall back to Node's
  // uid/gid (the API must then already be root).
  if (!DROP_PRIVS || HAS_SETPRIV) return options;
  return { ...options, uid: RUN_UID, gid: RUN_GID };
}

function killProcessTree(child, reason) {
  if (!child || !child.pid) return;
  if (process.platform === 'win32') {
    try {
      const killer = spawn('taskkill', ['/PID', String(child.pid), '/T', '/F'], {
        windowsHide: true, stdio: 'ignore', env: executionEnv(),
      });
      killer.on('error', () => { try { child.kill(); } catch (_) {} });
    } catch (_) {
      try { child.kill(); } catch (_) {}
    }
  } else {
    try { process.kill(-child.pid, 'SIGKILL'); }
    catch (_) { try { child.kill('SIGKILL'); } catch (_) {} }
  }
  if (reason) {
    // The close event is authoritative; this only nudges runtimes that ignore
    // the tree kill (rare on Windows, possible with detached grandchildren).
    setTimeout(() => { try { child.kill(); } catch (_) {} }, 1500).unref?.();
  }
}

function runProcessOnce(cmd, args, { cwd, input, timeoutMs, outCapBytes, languageId, kind }) {
  return new Promise((resolve) => {
    const started = Date.now();
    let stdout = '', stderr = '', killed = false, timedOut = false, outputLimit = false;
    let settled = false;
    const outDecoder = new StringDecoder('utf8');
    const errDecoder = new StringDecoder('utf8');

    let child;
    try {
      const [spawnCmd, spawnArgs] = withResourceLimits(cmd, args, languageId, kind);
      child = spawn(spawnCmd, spawnArgs, privilegedSpawnOptions({
        cwd, windowsHide: true, shell: false, env: executionEnv(cwd),
        detached: process.platform !== 'win32',
      }));
    } catch (err) {
      return resolve({ timedOut: false, killed: false, outputLimit: false, exitCode: -1, signal: null,
        stdout: '', stderr: `Failed to start process: ${err.message}`, durationMs: 0 });
    }

    let timer = null;
    function finish(result) {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      resolve(result);
    }
    function killTree(reason) {
      if (killed) return;
      killed = true;
      timedOut = reason === 'timeout';
      outputLimit = reason === 'output';
      killProcessTree(child, reason);
    }

    timer = setTimeout(() => killTree('timeout'), timeoutMs);
    timer.unref?.();

    child.stdout.on('data', (chunk) => {
      stdout += outDecoder.write(chunk);
      if (stdout.length > outCapBytes) {
        stdout = stdout.slice(0, outCapBytes) + '\n[OUTPUT TRUNCATED: limit exceeded]';
        killTree('output');
      }
    });
    child.stderr.on('data', (chunk) => {
      stderr += errDecoder.write(chunk);
      if (stderr.length > outCapBytes) {
        stderr = stderr.slice(0, outCapBytes) + '\n[ERROR OUTPUT TRUNCATED]';
        killTree('output');
      }
    });

    child.on('error', (err) => {
      if (stderr) stderr += '\n';
      stderr += `Process error: ${err.message}`;
      finish({ timedOut, killed, outputLimit, exitCode: child.exitCode ?? -1, signal: null, stdout, stderr,
        durationMs: Date.now() - started });
    });

    child.on('close', (code, signal) => {
      stdout += outDecoder.end();
      stderr += errDecoder.end();
      finish({ timedOut, killed, outputLimit, exitCode: code, signal, stdout, stderr, durationMs: Date.now() - started });
    });

    // Non-interactive runs receive all input up front and then EOF. This is the
    // grading path; the IDE uses startInteractiveProgram below instead.
    if (input && input.length) {
      try { child.stdin.write(input); } catch (_) {}
    }
    try { child.stdin.end(); } catch (_) {}
  });
}

function isCBinary(languageId) {
  return languageId === 'c' || languageId === 'cpp';
}

function isBlockedStart(result) {
  return !result.timedOut && result.exitCode === -1 && !result.stdout &&
    /spawn UNKNOWN|Process error/i.test(result.stderr || '');
}

function isInfrastructureFailure(result) {
  return !result.timedOut && result.exitCode === -1 && !result.stdout &&
    /Failed to start process|Process error:.*ENOENT|Remote compiler unavailable|Remote compiler create failed/i.test(result.stderr || '');
}

/** prlimit/setpriv failures mean the sandbox wrapper, not the learner program, failed. */
function isSandboxWrapperFailure(result) {
  return /(?:prlimit|setpriv):\s+(?:failed|.*Operation not permitted|.*Invalid argument|.*No such file)/i
    .test(result.stderr || '');
}

// Memory exhaustion is a distinct verdict. It is reported only when the runtime
// actually says so (or a POSIX OOM kill is visible); an ordinary crash must not
// be relabelled as MLE. Java has a real -Xmx cap; the other runtimes rely on the
// host, which is documented as a limitation.
const MEMORY_PATTERNS = [
  /OutOfMemoryError/i,
  /Java heap space/i,
  /GC overhead limit exceeded/i,
  /unable to create native thread/i,
  /MemoryError/i,
  /std::bad_alloc/i,
  /bad_array_new_length/i,
  /cannot allocate memory/i,
  /out of memory/i,
  /memory exhausted/i,
  /allocation of \d+ bytes failed/i,
  /failed to allocate/i,
];
function isMemoryExhaustion(result) {
  const text = `${result?.stderr || ''}\n${result?.stdout || ''}`;
  if (MEMORY_PATTERNS.some((re) => re.test(text))) return true;
  return Number(result?.exitCode) === 137 && /\bkilled\b|memory/i.test(text);
}

function remoteFailure(message, started) {
  return {
    ok: false,
    status: 'error',
    infraError: true,
    compileError: false,
    stdout: '',
    stderr: message,
    timedOut: false,
    exitCode: -1,
    durationMs: Date.now() - started,
    executionMode: 'remote-paiza',
    remote: true,
  };
}

/**
 * Bounded fallback for the Windows WDAC `spawn UNKNOWN` case. Paiza's public
 * guest runner compiles and executes the source remotely. This is deliberately
 * opt-outable and only reached for C/C++ after local execution is unavailable.
 * Source, input and hidden test data leave this host when it is used.
 */
async function executePaiza(languageId, code, input) {
  const started = Date.now();
  if (!isCBinary(languageId)) return remoteFailure('Remote fallback only supports C/C++.', started);
  if (typeof fetch !== 'function') return remoteFailure('Remote fallback requires Node fetch support.', started);

  try {
    const body = new URLSearchParams({
      source_code: code,
      language: languageId === 'c' ? 'c' : 'cpp',
      api_key: PAIZA_API_KEY,
      input: String(input || ''),
    });
    const createdRes = await fetch(PAIZA_CREATE, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body,
      signal: AbortSignal.timeout(20_000),
    });
    if (!createdRes.ok) return remoteFailure(`Remote compiler create failed (HTTP ${createdRes.status}).`, started);
    const created = await createdRes.json();
    if (!created || !created.id) {
      return remoteFailure(`Remote compiler create failed: ${created && created.error ? created.error : 'no job id'}`, started);
    }

    let detail = null;
    for (let attempt = 0; attempt < 30; attempt++) {
      await new Promise((resolve) => setTimeout(resolve, 500));
      const detailRes = await fetch(`${PAIZA_DETAILS}?id=${encodeURIComponent(created.id)}&api_key=${encodeURIComponent(PAIZA_API_KEY)}`, {
        signal: AbortSignal.timeout(15_000),
      });
      if (!detailRes.ok) continue;
      const candidate = await detailRes.json();
      if (candidate && candidate.status && candidate.status !== 'running') {
        detail = candidate;
        break;
      }
    }
    if (!detail) return remoteFailure('Remote compiler did not finish within 20 seconds.', started);

    const buildErr = String(detail.build_stderr || detail.build_stdout || '').slice(0, 8000);
    if (detail.build_result && detail.build_result !== 'success') {
      return {
        ok: false,
        status: 'compile_error',
        compileError: true,
        stdout: '',
        stderr: buildErr || 'Remote compilation failed',
        diagnostics: parseDiagnostics(languageId, buildErr),
        timedOut: false,
        exitCode: -1,
        durationMs: Date.now() - started,
        executionMode: 'remote-paiza',
        remote: true,
      };
    }

    const exitCode = detail.exit_code === null || detail.exit_code === undefined ? -1 : Number(detail.exit_code);
    const timedOut = detail.result === 'timeout';
    const ok = detail.result === 'success' && exitCode === 0;
    let stderr = String(detail.stderr || detail.program_error || '').slice(0, 8000);
    if (!ok && !stderr && !timedOut) stderr = `Remote runner result: ${detail.result || 'failed'}`;
    return {
      ok,
      status: timedOut ? 'time_limit_exceeded' : (ok ? 'success' : 'runtime_error'),
      compileError: false,
      stdout: String(detail.stdout || '').slice(0, OUTPUT_CAP_BYTES),
      stderr,
      timedOut,
      exitCode,
      durationMs: Date.now() - started,
      executionMode: 'remote-paiza',
      remote: true,
    };
  } catch (err) {
    return remoteFailure(`Remote compiler unavailable: ${String(err.message || err).slice(0, 500)}`, started);
  }
}

class ExecutionQueueFullError extends Error {
  constructor() {
    super('The execution service is busy. Try again in a moment.');
    this.name = 'ExecutionQueueFullError';
    this.code = 'EXEC_QUEUE_FULL';
    this.status = 503;
  }
}

function isExecutionQueueFull() {
  // An idle slot can always take work immediately, even if the waiting list is
  // at its cap. Only reject when every worker is busy and the wait list is full.
  return running >= MAX_CONCURRENT && queue.length >= MAX_QUEUE;
}

function withQueue(fn) {
  if (isExecutionQueueFull()) return Promise.reject(new ExecutionQueueFullError());
  return new Promise((resolve, reject) => {
    queue.push({ fn, resolve, reject });
    pump();
  });
}

function queueStats() {
  return { running, queued: queue.length, maxConcurrent: MAX_CONCURRENT, maxQueue: MAX_QUEUE };
}

function pump() {
  while (running < MAX_CONCURRENT && queue.length > 0) {
    const { fn, resolve, reject } = queue.shift();
    running += 1;
    // Promise.resolve().then(fn) turns a synchronous throw into a rejection so
    // the worker counter is always released.
    Promise.resolve().then(fn).then(resolve, reject).finally(() => {
      running -= 1;
      pump();
    });
  }
}

function tmpDir() {
  fs.mkdirSync(EXEC_ROOT, { recursive: true });
  const dir = fs.mkdtempSync(path.join(EXEC_ROOT, 'plt-exec-'));
  if (DROP_PRIVS) {
    // The API writes the source as root; the unprivileged runner needs to own
    // the directory so compilers can create class files/binaries and the run
    // can write scratch files. Source files remain read-only to the runner.
    try { fs.chownSync(dir, RUN_UID, RUN_GID); } catch (_) {}
    try { fs.chmodSync(dir, 0o700); } catch (_) {}
  }
  return dir;
}

/**
 * Write a project into its fresh workspace. When the API runs as root and the
 * runner is a different UID, the written files must be traversable/readable by
 * that UID even if the container umask is unusually strict.
 */
function writeProjectFiles(dir, files) {
  for (const file of files) {
    const target = safeJoin(dir, file.path);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, file.content, 'utf8');
  }
  if (!DROP_PRIVS) return;
  const makeReadable = (current) => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        try { fs.chmodSync(full, 0o755); } catch (_) {}
        makeReadable(full);
      } else if (entry.isFile()) {
        try { fs.chmodSync(full, 0o644); } catch (_) {}
      }
    }
  };
  try { makeReadable(dir); } catch (_) {}
}

/**
 * Prepare a runnable program. Local languages are written and compiled once;
 * `run(input)` can then be called for every test case. C/C++ fall back to the
 * bounded remote runner per test when the host blocks local executables.
 *
 * Returns:
 *   { compileError, stderr, durationMs, executionMode,
 *     run(input) -> run result, cleanup() }
 */
function compileFailure(message, durationMs = 0, languageId = null) {
  return {
    compileError: true,
    stderr: message,
    diagnostics: languageId ? parseDiagnostics(languageId, message) : [],
    durationMs,
    executionMode: 'local',
    run: async () => ({ ok: false, status: 'compile_error', compileError: true, stdout: '', stderr: '', timedOut: false }),
    cleanup() {},
  };
}

/**
 * Prepare one or more workspace files for execution. The entry file determines
 * the Java main class / Python script / C/C++ main translation unit; the other
 * files are compiled alongside it so helper classes, modules and headers work.
 */
async function createRunnerFromFiles(languageId, files, entryPath) {
  const cfg = LANG_CONFIG[languageId];
  if (!cfg) return compileFailure('Unsupported language');
  const list = (Array.isArray(files) ? files : [])
    .filter((f) => f && typeof f.path === 'string' && typeof f.content === 'string')
    .map((f) => ({ path: f.path.replace(/\\/g, '/'), content: f.content }));
  if (!list.length) return compileFailure('No source files supplied', 0, languageId);
  if (list.length > 24) return compileFailure('A project can contain at most 24 files', 0, languageId);
  let totalBytes = 0;
  for (const file of list) {
    const ext = extensionOfPath(file.path);
    if (!cfg.extensions.includes(ext)) {
      return compileFailure(`${file.path}: this language does not accept ${ext || 'extensionless'} files.`, 0, languageId);
    }
    totalBytes += Buffer.byteLength(file.content, 'utf8');
  }
  if (totalBytes > MAX_CODE_BYTES * 4) return compileFailure('Project source is too large to execute.', 0, languageId);

  const entry = list.find((f) => f.path === entryPath) ||
    list.find((f) => extensionOfPath(f.path) === cfg.ext) || list[0];
  if (!entry) return compileFailure('No runnable entry file selected.', 0, languageId);
  const combinedCode = [...list.filter((f) => f !== entry), entry].map((f) => f.content).join('\n');
  const javaInfo = languageId === 'java' ? javaEntryInfo(entry.path, entry.content) : null;
  const entryClass = javaInfo?.className || null;

  if (isCBinary(languageId) && C_REMOTE_FALLBACK && (C_REMOTE_ONLY || localCBlocked)) {
    return {
      compileError: false,
      stderr: '',
      durationMs: 0,
      executionMode: 'remote-paiza',
      entryContent: entry.content,
      run: (input) => executePaiza(languageId, combinedCode, input),
      cleanup() {},
    };
  }

  const dir = tmpDir();
  let compileDuration = 0;
  let compiled = false;
  try {
    writeProjectFiles(dir, list);

    if (cfg.needsCompile) {
      const sourceFiles = list
        .filter((f) => {
          const ext = extensionOfPath(f.path);
          return languageId === 'python' ? ext === '.py'
            : languageId === 'java' ? ext === '.java'
              : ['.c', '.cpp', '.cc', '.cxx'].includes(ext);
        })
        .map((f) => f.path);
      if (!sourceFiles.length) return compileFailure('No compilable source files in this project.', 0, languageId);
      const [cmd, args] = cfg.compileMany
        ? cfg.compileMany(dir, sourceFiles)
        : cfg.compile(dir, sourceFiles[0]);
      const cRes = await runProcess(cmd, args, {
        cwd: dir, input: '', timeoutMs: COMPILE_TIMEOUT_MS, outCapBytes: OUTPUT_CAP_BYTES,
        languageId, kind: 'compile',
      });
      compileDuration = cRes.durationMs || 0;
      if (cRes.exitCode !== 0) {
        const compilerOutput = (cRes.stderr || cRes.stdout || 'Compilation failed').slice(0, 8000);
        return compileFailure(compilerOutput, compileDuration, languageId);
      }
    }
    compiled = true;
  } catch (err) {
    return compileFailure(`Project file error: ${err.message}`, compileDuration, languageId);
  } finally {
    if (!compiled) {
      try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 2 }); } catch (_) {}
    }
  }

  return {
    compileError: false,
    stderr: '',
    durationMs: compileDuration,
    executionMode: 'local',
    entryContent: entry.content,
    async run(input) {
      if (isCBinary(languageId) && C_REMOTE_FALLBACK && (C_REMOTE_ONLY || localCBlocked)) {
        return executePaiza(languageId, combinedCode, input);
      }
      const [cmd, args] = languageId === 'python'
        ? cfg.run(dir, entry.path)
        : cfg.run(dir, entryClass);
      const r = await runProcess(cmd, args, {
        cwd: dir, input: String(input || ''), timeoutMs: RUN_TIMEOUT_MS, outCapBytes: OUTPUT_CAP_BYTES,
        languageId, kind: 'run',
      });

      if (isCBinary(languageId) && C_REMOTE_FALLBACK && isBlockedStart(r)) {
        localCBlocked = true;
        console.warn(`[executor] local ${languageId} process start blocked by host policy; using bounded Paiza fallback for this submission`);
        return executePaiza(languageId, combinedCode, input);
      }

      const infraError = isInfrastructureFailure(r) || isSandboxWrapperFailure(r);
      const memoryExceeded = !r.timedOut && !infraError && isMemoryExhaustion(r);
      const status = r.timedOut ? 'time_limit_exceeded'
        : infraError ? 'error'
          : memoryExceeded ? 'memory_limit_exceeded'
            : (r.exitCode !== 0 || r.outputLimit) ? 'runtime_error'
              : 'success';
      let stderr = r.stderr || '';
      if (r.outputLimit && !stderr) stderr = 'Output limit exceeded (64 KiB).';
      if (status === 'memory_limit_exceeded' && !stderr.trim()) {
        stderr = `Memory limit exceeded (Java heap cap: ${JAVA_MAX_HEAP_MB} MB).`;
      }
      if (status === 'runtime_error' && !stderr.trim()) stderr = `Program exited with code ${r.exitCode}.`;
      return {
        ok: status === 'success',
        status,
        infraError,
        memoryExceeded,
        outputLimit: Boolean(r.outputLimit),
        compileError: false,
        stdout: r.stdout || '',
        stderr,
        timedOut: r.timedOut,
        exitCode: r.exitCode,
        durationMs: r.durationMs,
        executionMode: 'local',
      };
    },
    cleanup() {
      try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 2 }); } catch (_) {}
    },
  };
}

/** Single-file compatibility wrapper (existing API and mobile clients). */
async function createRunner(languageId, code) {
  const cfg = LANG_CONFIG[languageId];
  if (!cfg) return compileFailure('Unsupported language');
  if (!code || Buffer.byteLength(code, 'utf8') > MAX_CODE_BYTES) {
    return compileFailure('Code missing or too large');
  }
  let filePath = `main.${cfg.ext}`;
  if (languageId === 'java') {
    const info = javaEntryInfo(filePath, code);
    filePath = `${info.className}.java`;
  }
  return createRunnerFromFiles(languageId, [{ path: filePath, content: code }], filePath);
}

/**
 * Start a genuinely interactive program.
 *
 * Unlike executeOnce(), stdin stays open until the learner sends EOF or the
 * program exits. stdout and stderr are streamed to `onEvent` as they arrive,
 * including partial lines (prompts without a trailing newline). The returned
 * controller is usable while the promise is still pending.
 *
 * Events:
 *   queued, phase {phase}, compile_output {stream,text}, compiled {durationMs},
 *   compile_error {stderr,diagnostics}, started {pid,timeoutMs},
 *   stdout {text}, stderr {text}, input {text}, eof {},
 *   awaiting_input {prompt}, idle {}, exit {exitCode,status,durationMs}, end {status}
 */
function startInteractiveProgram(languageId, files, entryPath, handlers = {}) {
  const cfg = LANG_CONFIG[languageId];
  const emit = (type, payload = {}) => {
    try { handlers.onEvent?.({ type, ...payload }); } catch (_) { /* listener failure must not kill the process */ }
  };
  const MAX_INTERACTIVE_INPUT = MAX_INPUT_BYTES;
  const list = (Array.isArray(files) ? files : [])
    .filter((f) => f && typeof f.path === 'string' && typeof f.content === 'string')
    .map((f) => ({ path: f.path.replace(/\\/g, '/'), content: f.content }));

  let child = null;
  let dir = null;
  let finished = false;
  let cancelRequested = false;
  let eofRequested = false;
  let killReason = null;
  let status = 'queued';
  let startedAt = 0;
  let timeoutTimer = null;
  let idleTimer = null;
  let lastPrompt = '';
  let inputBytes = 0;
  let stdoutBytes = 0;
  let stderrBytes = 0;
  let exitCode = null;
  let exitSignal = null;
  let compiledDuration = 0;
  let settleExit = null;
  const exitPromise = new Promise((resolve) => { settleExit = resolve; });
  let killAttempted = false;
  let forceFinish = null;
  const pendingInput = [];
  let outDecoder = null;
  let errDecoder = null;

  /**
   * Stop the child exactly once. Pausing the pipes is important: a program that
   * prints in a tight loop can otherwise keep the event loop saturated and
   * delay the taskkill/close handling. The hard fallback settles the promise
   * truthfully even if a runtime ignores taskkill.
   */
  function requestStop(reason) {
    if (finished) return;
    killReason = reason;
    if (killAttempted) return;
    killAttempted = true;
    try { child?.stdout?.pause(); } catch (_) {}
    try { child?.stderr?.pause(); } catch (_) {}
    if (child) killProcessTree(child, reason);
    const hardTimer = setTimeout(() => {
      if (finished) return;
      try { child?.kill('SIGKILL'); } catch (_) {}
      forceFinish?.(reason);
    }, 3000);
    hardTimer.unref?.();
  }

  function setStatus(next) { status = next; }

  function cleanupDir() {
    if (!dir) return;
    try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 2 }); } catch (_) {}
    dir = null;
  }

  function scheduleIdle(delay = 280) {
    if (idleTimer) clearTimeout(idleTimer);
    if (finished || !child) return;
    idleTimer = setTimeout(() => {
      if (finished || !child) return;
      const prompt = String(lastPrompt || '').trim();
      // A prompt commonly ends with ':', '?', '>' or '=' and has no newline.
      // This is a hint to the UI, never a claim that the process is blocked.
      if (prompt && /[:?>=\]]\s*$/.test(prompt)) emit('awaiting_input', { prompt: prompt.slice(-160) });
      else emit('idle', {});
    }, delay);
    idleTimer.unref?.();
  }

  function writeStdin(text) {
    if (!child || finished) return false;
    try {
      child.stdin.write(text);
      inputBytes += Buffer.byteLength(text, 'utf8');
      return true;
    } catch (err) {
      emit('stderr', { text: `\n[stdin write failed: ${err.message}]\n` });
      return false;
    }
  }

  const controller = {
    get status() { return status; },
    get pid() { return child?.pid || null; },
    sendInput(data) {
      const text = String(data ?? '');
      if (finished) return { ok: false, error: 'The program has already finished.' };
      if (!text.length) return { ok: true };
      if (inputBytes + Buffer.byteLength(text, 'utf8') > MAX_INTERACTIVE_INPUT) {
        return { ok: false, error: 'Interactive input limit exceeded (64 KiB).' };
      }
      emit('input', { text });
      if (!child) {
        // The learner typed while the project was still compiling.
        if (pendingInput.reduce((n, s) => n + Buffer.byteLength(s, 'utf8'), 0) + Buffer.byteLength(text, 'utf8') > MAX_INTERACTIVE_INPUT) {
          return { ok: false, error: 'Interactive input limit exceeded (64 KiB).' };
        }
        pendingInput.push(text);
        return { ok: true };
      }
      lastPrompt = '';
      scheduleIdle(220);
      return writeStdin(text) ? { ok: true } : { ok: false, error: 'Could not write to the program stdin.' };
    },
    sendEof() {
      if (finished) return { ok: false, error: 'The program has already finished.' };
      eofRequested = true;
      emit('eof', {});
      if (child) { try { child.stdin.end(); } catch (_) {} }
      return { ok: true };
    },
    cancel() {
      if (finished) return { ok: false, error: 'The program has already finished.' };
      cancelRequested = true;
      setStatus('cancelling');
      emit('phase', { phase: 'cancelling' });
      if (child) requestStop('cancelled');
      return { ok: true };
    },
    cleanup() {
      if (child && !finished) requestStop('cleanup');
      cleanupDir();
    },
  };

  emit('queued', {});

  const promise = withQueue(async () => {
    if (cancelRequested) {
      finished = true; setStatus('cancelled');
      emit('end', { status: 'cancelled', exitCode: null, durationMs: 0 });
      return { status: 'cancelled', exitCode: null, durationMs: 0 };
    }

    if (!cfg) {
      finished = true; setStatus('compile_error');
      const message = 'Unsupported language.';
      emit('compile_error', { stderr: message, diagnostics: [] });
      emit('end', { status: 'compile_error', exitCode: null, durationMs: 0 });
      return { status: 'compile_error', exitCode: null, durationMs: 0, stderr: message };
    }
    if (!list.length) {
      finished = true; setStatus('compile_error');
      const message = 'No source files supplied.';
      emit('compile_error', { stderr: message, diagnostics: [] });
      emit('end', { status: 'compile_error', exitCode: null, durationMs: 0 });
      return { status: 'compile_error', exitCode: null, durationMs: 0, stderr: message };
    }
    if (list.length > 24) {
      finished = true; setStatus('compile_error');
      const message = 'A project can contain at most 24 files.';
      emit('compile_error', { stderr: message, diagnostics: [] });
      emit('end', { status: 'compile_error', exitCode: null, durationMs: 0 });
      return { status: 'compile_error', exitCode: null, durationMs: 0, stderr: message };
    }

    let totalBytes = 0;
    for (const file of list) {
      const ext = extensionOfPath(file.path);
      if (!cfg.extensions.includes(ext)) {
        finished = true; setStatus('compile_error');
        const message = `${file.path}: this language does not accept ${ext || 'extensionless'} files.`;
        emit('compile_error', { stderr: message, diagnostics: [] });
        emit('end', { status: 'compile_error', exitCode: null, durationMs: 0 });
        return { status: 'compile_error', exitCode: null, durationMs: 0, stderr: message };
      }
      totalBytes += Buffer.byteLength(file.content, 'utf8');
    }
    if (totalBytes > MAX_CODE_BYTES * 4) {
      finished = true; setStatus('compile_error');
      const message = 'Project source is too large to execute.';
      emit('compile_error', { stderr: message, diagnostics: [] });
      emit('end', { status: 'compile_error', exitCode: null, durationMs: 0 });
      return { status: 'compile_error', exitCode: null, durationMs: 0, stderr: message };
    }

    const entry = list.find((f) => f.path === entryPath) ||
      list.find((f) => extensionOfPath(f.path) === cfg.ext) || list[0];
    if (!entry) {
      finished = true; setStatus('compile_error');
      const message = 'No runnable entry file selected.';
      emit('compile_error', { stderr: message, diagnostics: [] });
      emit('end', { status: 'compile_error', exitCode: null, durationMs: 0 });
      return { status: 'compile_error', exitCode: null, durationMs: 0, stderr: message };
    }

    // The public Paiza fallback cannot stream or accept live input. Refuse it
    // for Run instead of pretending to be interactive.
    if (isCBinary(languageId) && C_REMOTE_ONLY) {
      finished = true; setStatus('error');
      const message = 'Interactive execution is disabled because C_EXEC_MODE=remote. Run C/C++ locally or use Submit.';
      emit('error', { message });
      emit('end', { status: 'error', exitCode: null, durationMs: 0 });
      return { status: 'error', exitCode: null, durationMs: 0, stderr: message };
    }

    dir = tmpDir();
    try {
      writeProjectFiles(dir, list);
    } catch (err) {
      cleanupDir();
      finished = true; setStatus('compile_error');
      const message = `Project file error: ${err.message}`;
      emit('compile_error', { stderr: message, diagnostics: [] });
      emit('end', { status: 'compile_error', exitCode: null, durationMs: 0 });
      return { status: 'compile_error', exitCode: null, durationMs: 0, stderr: message };
    }

    setStatus('compiling');
    emit('phase', { phase: 'compiling' });

    if (cfg.needsCompile) {
      const sourceFiles = list.filter((f) => {
        const ext = extensionOfPath(f.path);
        return languageId === 'python' ? ext === '.py'
          : languageId === 'java' ? ext === '.java'
            : ['.c', '.cpp', '.cc', '.cxx'].includes(ext);
      }).map((f) => f.path);
      if (!sourceFiles.length) {
        cleanupDir();
        finished = true; setStatus('compile_error');
        const message = 'No compilable source files in this project.';
        emit('compile_error', { stderr: message, diagnostics: [] });
        emit('end', { status: 'compile_error', exitCode: null, durationMs: 0 });
        return { status: 'compile_error', exitCode: null, durationMs: 0, stderr: message };
      }
      const [compileCmd, compileArgs] = cfg.compileMany
        ? cfg.compileMany(dir, sourceFiles)
        : cfg.compile(dir, sourceFiles[0]);
      const cRes = await runProcess(compileCmd, compileArgs, {
        cwd: dir, input: '', timeoutMs: COMPILE_TIMEOUT_MS, outCapBytes: OUTPUT_CAP_BYTES,
        languageId, kind: 'compile',
      });
      compiledDuration = cRes.durationMs || 0;
      if (cRes.stdout) emit('compile_output', { stream: 'stdout', text: cRes.stdout });
      if (cRes.stderr) emit('compile_output', { stream: 'stderr', text: cRes.stderr });
      if (cRes.exitCode !== 0) {
        cleanupDir();
        finished = true; setStatus('compile_error');
        const compilerOutput = (cRes.stderr || cRes.stdout || 'Compilation failed').slice(0, 8000);
        emit('compile_error', {
          stderr: compilerOutput,
          diagnostics: parseDiagnostics(languageId, compilerOutput),
          durationMs: compiledDuration,
        });
        emit('end', { status: 'compile_error', exitCode: null, durationMs: compiledDuration });
        return { status: 'compile_error', exitCode: null, durationMs: compiledDuration, stderr: compilerOutput };
      }
    }

    emit('compiled', { durationMs: compiledDuration });

    if (cancelRequested) {
      cleanupDir();
      finished = true; setStatus('cancelled');
      emit('end', { status: 'cancelled', exitCode: null, durationMs: compiledDuration });
      return { status: 'cancelled', exitCode: null, durationMs: compiledDuration };
    }

    const javaInfo = languageId === 'java' ? javaEntryInfo(entry.path, entry.content) : null;
    const entryClass = javaInfo?.className || null;
    const [cmd, args] = languageId === 'python'
      ? cfg.run(dir, entry.path)
      : cfg.run(dir, entryClass);

    try {
      const [spawnCmd, spawnArgs] = withResourceLimits(cmd, args, languageId, 'interactive');
      child = spawn(spawnCmd, spawnArgs, privilegedSpawnOptions({
        cwd: dir,
        windowsHide: true,
        shell: false,
        env: executionEnv(dir),
        detached: process.platform !== 'win32',
        stdio: ['pipe', 'pipe', 'pipe'],
      }));
    } catch (err) {
      cleanupDir();
      finished = true; setStatus('error');
      const message = `Failed to start process: ${err.message}`;
      emit('error', { message });
      emit('end', { status: 'error', exitCode: null, durationMs: compiledDuration });
      return { status: 'error', exitCode: null, durationMs: compiledDuration, stderr: message };
    }

    outDecoder = new StringDecoder('utf8');
    errDecoder = new StringDecoder('utf8');
    startedAt = Date.now();
    setStatus('running');
    emit('started', {
      pid: child.pid || null,
      languageId,
      timeoutMs: INTERACTIVE_TIMEOUT_MS,
      entryPath: entry.path,
    });

    // Flush input typed while compiling, then keep stdin open.
    for (const chunk of pendingInput.splice(0)) writeStdin(chunk);
    if (eofRequested) { try { child.stdin.end(); } catch (_) {} }
    scheduleIdle(350);

    const finish = (reason) => {
      if (finished) return null;
      finished = true;
      killReason = reason || killReason;
      if (timeoutTimer) clearTimeout(timeoutTimer);
      if (idleTimer) clearTimeout(idleTimer);
      timeoutTimer = null; idleTimer = null;

      // Flush any complete characters left in the decoders.
      if (outDecoder) {
        const tail = outDecoder.end();
        if (tail) { emit('stdout', { text: tail }); stdoutBytes += Buffer.byteLength(tail, 'utf8'); }
      }
      if (errDecoder) {
        const tail = errDecoder.end();
        if (tail) { emit('stderr', { text: tail }); stderrBytes += Buffer.byteLength(tail, 'utf8'); }
      }

      const durationMs = startedAt ? Date.now() - startedAt : compiledDuration;
      let verdict;
      if (cancelRequested) verdict = 'cancelled';
      else if (killReason === 'timeout') verdict = 'time_limit_exceeded';
      else if (killReason === 'output') verdict = 'output_limit_exceeded';
      else if (killReason === 'spawn_error') verdict = 'error';
      else if (exitCode === 0) verdict = 'success';
      else verdict = 'runtime_error';
      setStatus(verdict);

      const payload = {
        status: verdict,
        exitCode,
        signal: exitSignal,
        durationMs,
        timedOut: verdict === 'time_limit_exceeded',
        cancelled: verdict === 'cancelled',
        outputLimit: verdict === 'output_limit_exceeded',
        compileDurationMs: compiledDuration,
        executionMode: 'local',
        stdoutBytes,
        stderrBytes,
      };
      emit('exit', payload);
      emit('end', payload);
      cleanupDir();
      settleExit?.(payload);
      return payload;
    };
    forceFinish = finish;

    child.on('error', (err) => {
      if (finished) return;
      const message = /spawn UNKNOWN/i.test(err.message)
        ? 'The host blocked starting a freshly compiled executable (Windows Application Control / antivirus). Interactive C/C++ execution needs a trusted local execution path.'
        : `Process error: ${err.message}`;
      if (isCBinary(languageId) && /spawn UNKNOWN/i.test(err.message)) localCBlocked = true;
      emit('stderr', { text: `\n${message}\n` });
      killReason = 'spawn_error';
      finish('spawn_error');
    });

    child.stdout.on('data', (chunk) => {
      if (finished) return;
      stdoutBytes += chunk.length;
      let text = outDecoder.write(chunk);
      if (!text) return;
      if (stdoutBytes > OUTPUT_CAP_BYTES) {
        const room = Math.max(0, OUTPUT_CAP_BYTES - (stdoutBytes - chunk.length));
        text = text.slice(0, room) + '\n[OUTPUT TRUNCATED: 64 KiB limit exceeded; process stopped]\n';
        emit('stdout', { text });
        requestStop('output');
        return;
      }
      emit('stdout', { text });
      lastPrompt = (lastPrompt + text).split(/\r?\n/).pop().slice(-200);
      scheduleIdle();
    });

    child.stderr.on('data', (chunk) => {
      if (finished) return;
      stderrBytes += chunk.length;
      let text = errDecoder.write(chunk);
      if (!text) return;
      if (stderrBytes > OUTPUT_CAP_BYTES) {
        const room = Math.max(0, OUTPUT_CAP_BYTES - (stderrBytes - chunk.length));
        text = text.slice(0, room) + '\n[ERROR OUTPUT TRUNCATED: 64 KiB limit exceeded; process stopped]\n';
        emit('stderr', { text });
        requestStop('output');
        return;
      }
      emit('stderr', { text });
      scheduleIdle();
    });

    // A learner program may close stdin itself; EPIPE must not crash the server.
    child.stdin.on('error', () => {});

    timeoutTimer = setTimeout(() => {
      if (finished) return;
      setStatus('timing_out');
      emit('phase', { phase: 'timing_out' });
      requestStop('timeout');
    }, INTERACTIVE_TIMEOUT_MS);
    timeoutTimer.unref?.();

    child.on('close', (code, signal) => {
      exitCode = code;
      exitSignal = signal;
      finish(killReason);
    });
    return await exitPromise;
  });

  return { controller, promise };
}

/**
 * Compile + run once (used by the Run button). Returns a distinct status.
 */
async function executeOnce(languageId, code, input = '', options = {}) {
  if (Buffer.byteLength(String(input), 'utf8') > MAX_INPUT_BYTES) {
    return { ok: false, status: 'error', compileError: true, stderr: 'Input too large', stdout: '', timedOut: false, durationMs: 0, executionMode: 'local' };
  }
  // Run-button executions must share the same global concurrency gate as
  // submissions and interactive sessions. Without this, a burst of Run clicks
  // could spawn an unbounded number of compilers/interpreters.
  return withQueue(async () => {
    const runner = options.files
      ? await createRunnerFromFiles(languageId, options.files, options.entryPath)
      : await createRunner(languageId, code);
    try {
      if (runner.compileError) {
        return {
          ok: false, status: 'compile_error', compileError: true, stdout: '',
          stderr: runner.stderr, diagnostics: runner.diagnostics || [], timedOut: false, durationMs: runner.durationMs,
          executionMode: runner.executionMode,
        };
      }
      const r = await runner.run(input);
      return {
        ok: r.status === 'success',
        status: r.status,
        compileError: false,
        stdout: r.stdout || '',
        stderr: r.stderr || '',
        timedOut: Boolean(r.timedOut),
        memoryExceeded: Boolean(r.memoryExceeded),
        outputLimit: Boolean(r.outputLimit),
        executionMode: r.executionMode || runner.executionMode,
        durationMs: (runner.durationMs || 0) + (r.durationMs || 0),
        exitCode: r.exitCode,
      };
    } finally {
      runner.cleanup();
    }
  });
}

/** Multi-file equivalent of executeOnce (used by the workspace Run button). */
async function executeOnceFiles(languageId, files, entryPath, input = '') {
  return executeOnce(languageId, '', input, { files, entryPath });
}

/** Normalize output for comparison: trim trailing whitespace per line, drop trailing empty lines, unify CRLF. */
function normalizeOutput(out) {
  const lines = String(out || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n')
    .map((l) => l.replace(/[ \t]+$/g, ''));
  while (lines.length && lines[lines.length - 1] === '') lines.pop();
  return lines.join('\n');
}

// Numeric tokens are compared by value, not by their textual formatting.
// This accepts `Total: 12` vs `Total: 12.0` (a common beginner difference)
// while still requiring the same words, punctuation, line structure and
// numeric count. Pattern/ASCII-art questions keep their leading spaces.
const NUMBER_TOKEN = /-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g;
function linesEquivalent(expectedLine, actualLine) {
  if (expectedLine === actualLine) return true;
  const eNums = expectedLine.match(NUMBER_TOKEN) || [];
  const aNums = actualLine.match(NUMBER_TOKEN) || [];
  if (!eNums.length || eNums.length !== aNums.length) return false;
  const skeleton = (line) => line.replace(NUMBER_TOKEN, '\u0001');
  if (skeleton(expectedLine) !== skeleton(actualLine)) return false;
  return eNums.every((raw, index) => {
    const a = Number(raw);
    const b = Number(aNums[index]);
    if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
    return Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
  });
}

function compare(expected, actual) {
  const e = normalizeOutput(expected);
  const a = normalizeOutput(actual);
  if (e === a) return true;
  const eLines = e.split('\n');
  const aLines = a.split('\n');
  if (eLines.length !== aLines.length) return false;
  return eLines.every((line, index) => linesEquivalent(line, aLines[index]));
}

/**
 * Run a submission against a list of test cases (server-side only).
 * tests: [{input, expected_output, hidden}] — hidden cases must never be
 * returned in API responses. The source is compiled once, then executed per
 * test case.
 *
 * Status is separate from execution status:
 *   compile_error | runtime_error | time_limit_exceeded | wrong_answer | accepted | error
 */
async function runSubmission(languageId, code, tests, requirements = null, options = {}) {
  if (!Array.isArray(tests) || tests.length === 0) {
    return {
      results: [], passed: 0, total: 0, status: 'error',
      stderr: 'No tests configured for this question.', stdout: '',
      durationMs: 0, executionMode: 'local', compileError: false,
      requirementErrors: [],
    };
  }

  return withQueue(async () => {
    const runner = options.files
      ? await createRunnerFromFiles(languageId, options.files, options.entryPath)
      : await createRunner(languageId, code);
    const total = tests.length;

    if (runner.compileError) {
      runner.cleanup();
      return {
        results: [], passed: 0, total, status: 'compile_error',
        stderr: runner.stderr, diagnostics: runner.diagnostics || [], stdout: '', durationMs: runner.durationMs || 0,
        executionMode: runner.executionMode, compileError: true, requirementErrors: [],
      };
    }

    const results = [];
    let totalDuration = runner.durationMs || 0;
    let executionMode = runner.executionMode || 'local';
    let firstStderr = '';
    let firstStderrHidden = false;
    let infraError = false;

    try {
      for (const t of tests) {
        const r = await runner.run(t.input);
        totalDuration += r.durationMs || 0;
        if (r.executionMode === 'remote-paiza') executionMode = 'remote-paiza';

        const pass = r.status === 'success' && compare(t.expected_output, r.stdout);
        results.push({
          pass,
          actual: r.stdout || '',
          input: t.input,
          expected: t.expected_output,
          hidden: t.hidden,
          status: r.status,
          runtimeError: r.status === 'runtime_error',
          memoryExceeded: Boolean(r.memoryExceeded || r.status === 'memory_limit_exceeded'),
          outputLimit: Boolean(r.outputLimit),
          timedOut: Boolean(r.timedOut),
          exitCode: r.exitCode,
        });

        if (r.status === 'compile_error') {
          // Can only happen with the remote runner; treat as a compile failure.
          runner.cleanup();
          return {
            results: [], passed: 0, total, status: 'compile_error',
            stderr: r.stderr, diagnostics: parseDiagnostics(languageId, r.stderr), stdout: '', durationMs: totalDuration,
            executionMode, compileError: true, requirementErrors: [],
          };
        }
        if (r.status === 'error') {
          infraError = true;
          firstStderr = r.stderr || 'Execution infrastructure error';
          break;
        }
        if (r.status === 'runtime_error' && !firstStderr) {
          firstStderr = r.stderr || 'Program crashed during execution.';
          firstStderrHidden = Boolean(t.hidden);
        }
        if (r.status === 'memory_limit_exceeded' && !firstStderr) {
          firstStderr = r.stderr || 'Memory limit exceeded.';
          firstStderrHidden = Boolean(t.hidden);
        }
        if (r.status === 'time_limit_exceeded') {
          firstStderr = `Execution timed out after ${RUN_TIMEOUT_MS} ms.`;
          break; // no point burning another full timeout per remaining case
        }
      }
    } finally {
      runner.cleanup();
    }

    const passed = results.filter((r) => r.pass).length;
    let status;
    if (infraError) status = 'error';
    else if (results.some((r) => r.timedOut)) status = 'time_limit_exceeded';
    else if (results.some((r) => r.memoryExceeded)) status = 'memory_limit_exceeded';
    else if (results.some((r) => r.runtimeError)) status = 'runtime_error';
    else if (passed === total && results.length === total) status = 'accepted';
    else status = 'wrong_answer';

    // Coverage is deliberately explicit. A submission that passes every visible
    // test but fails a hidden one is reported as sample-only, not as a pass and
    // not as an accusation of cheating: the hidden test is the evidence.
    const publicResults = results.filter((r) => !r.hidden);
    const hiddenResults = results.filter((r) => r.hidden);
    const publicPassed = publicResults.filter((r) => r.pass).length;
    const hiddenPassed = hiddenResults.filter((r) => r.pass).length;
    const sampleOnly = status === 'wrong_answer' && hiddenResults.length > 0 &&
      publicResults.length > 0 && publicPassed === publicResults.length && hiddenPassed < hiddenResults.length;
    const coverage = {
      publicTotal: publicResults.length,
      hiddenTotal: hiddenResults.length,
      publicPassed,
      hiddenPassed,
      allPublicPassed: publicResults.length > 0 && publicPassed === publicResults.length,
      allHiddenPassed: hiddenResults.length > 0 && hiddenPassed === hiddenResults.length,
      sampleOnly,
    };

    // Structural requirements are checked only after behavior passes. They can
    // reject an accidentally-passing shortcut, but can never rescue a failure.
    let requirementErrors = [];
    if (status === 'accepted' && requirements) {
      requirementErrors = checkRequirements(languageId, options.entryContent || runner.entryContent || code, requirements);
      if (requirementErrors.length) status = 'wrong_answer';
    }

    const memoryExceeded = status === 'memory_limit_exceeded';
    const outputLimit = results.some((r) => r.outputLimit);
    const summary = status === 'accepted'
      ? `All ${total} tests passed (${coverage.publicTotal} public, ${coverage.hiddenTotal} hidden).`
      : status === 'compile_error'
        ? 'Compilation failed; no tests were run.'
        : status === 'memory_limit_exceeded'
          ? 'Memory limit exceeded. The program tried to use more memory than the runtime allows.'
          : status === 'time_limit_exceeded'
            ? 'Time limit exceeded. The program did not finish within the execution limit.'
            : status === 'runtime_error'
              ? `Runtime error after ${passed}/${total} tests passed.`
              : status === 'error'
                ? 'Internal evaluation error; no verdict was produced.'
                : requirementErrors.length
                  ? 'All behavioral tests pass, but a required construct is missing.'
                  : coverage.sampleOnly
                    ? `All ${coverage.publicTotal} visible tests pass, but ${coverage.hiddenTotal - coverage.hiddenPassed} hidden test(s) fail. The solution may be tailored to the sample inputs.`
                    : `${passed}/${total} tests passed (${coverage.publicPassed}/${coverage.publicTotal} public, ${coverage.hiddenPassed}/${coverage.hiddenTotal} hidden).`;

    return {
      results,
      passed,
      total,
      status,
      stderr: firstStderr,
      stdout: '',
      durationMs: totalDuration,
      executionMode,
      compileError: false,
      requirementErrors,
      errorHidden: firstStderrHidden,
      memoryExceeded,
      outputLimit,
      coverage,
      summary,
    };
  });
}

/** Multi-file equivalent of runSubmission (used by workspace Submit). */
async function runSubmissionFiles(languageId, files, entryPath, tests, requirements = null) {
  const entry = (Array.isArray(files) ? files : []).find((f) => f.path === entryPath) || files?.[0];
  return runSubmission(languageId, entry?.content || '', tests, requirements, {
    files,
    entryPath,
    entryContent: entry?.content || '',
  });
}

/**
 * Failure text safe to show to the learner. A runtime error raised by a hidden
 * test can echo the hidden input (for example Java's NumberFormatException
 * includes the offending token), so that detail is replaced with a generic
 * message. Compile errors and timeouts do not contain test data.
 */
function publicFailureDetail(result) {
  if (!result) return '';
  if (result.status === 'runtime_error' && result.errorHidden) {
    return 'Runtime error on a hidden test. Hidden input and output are not shown.';
  }
  if (result.status === 'memory_limit_exceeded' && result.errorHidden) {
    return 'Memory limit exceeded on a hidden test. Hidden input and output are not shown.';
  }
  return ['compile_error', 'runtime_error', 'memory_limit_exceeded', 'time_limit_exceeded', 'error'].includes(result.status)
    ? (result.stderr || '') : '';
}

module.exports = {
  executeOnce, executeOnceFiles, runSubmission, runSubmissionFiles,
  createRunnerFromFiles, startInteractiveProgram, javaEntryInfo, normalizeOutput, compare, LANG_CONFIG,
  publicFailureDetail, executionEnv, RUN_TIMEOUT_MS, COMPILE_TIMEOUT_MS, INTERACTIVE_TIMEOUT_MS,
  JAVA_MAX_HEAP_MB, isMemoryExhaustion,
  ExecutionQueueFullError, isExecutionQueueFull, queueStats, MAX_QUEUE,
};
