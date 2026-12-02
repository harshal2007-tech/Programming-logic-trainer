'use strict';
/**
 * validate-execution-sandbox.js — Linux staging validation for learner execution.
 *
 * Run this INSIDE the production-like container, as root, after the image is
 * built. It verifies the containment assumptions that cannot be exercised on a
 * Windows development host:
 *   - learner processes run as the configured unprivileged UID/GID;
 *   - supplementary groups are cleared and no_new_privs is set;
 *   - the workspace is writable, while the execution root is not listable;
 *   - the API database and PID 1 environment are not readable;
 *   - setuid/setgid binaries have been removed;
 *   - Python, C and Java compile/run through the same prlimit/setpriv path;
 *   - the address-space limit is actually enforced.
 *
 * Network egress is intentionally NOT tested here. The current design allows it;
 * see SECURITY.md for that residual risk.
 *
 * Usage: node scripts/validate-execution-sandbox.js
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const RUN_UID = parseInt(process.env.PLT_RUN_UID || '10002', 10);
const RUN_GID = parseInt(process.env.PLT_RUN_GID || '10002', 10);
const EXEC_DIR = process.env.PLT_EXEC_DIR || '/run/plt-exec';
const PRLIMIT = process.env.PRLIMIT_PATH || '/usr/bin/prlimit';
const SETPRIV = process.env.SETPRIV_PATH || '/usr/bin/setpriv';
const PYTHON = process.env.PYTHON_PATH || 'python3';

let passed = 0;
let failed = 0;
const failures = [];

function check(condition, label, detail = '') {
  if (condition) {
    passed += 1;
    console.log(`PASS  ${label}`);
  } else {
    failed += 1;
    failures.push(label);
    console.log(`FAIL  ${label}${detail ? ` — ${detail}` : ''}`);
  }
}

function run(command, args, options = {}) {
  return spawnSync(command, args, {
    encoding: 'utf8',
    timeout: options.timeoutMs || 60_000,
    maxBuffer: 2 * 1024 * 1024,
    env: { PATH: process.env.PATH || '/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin' },
  });
}

function sandboxed(command, args, { memoryMb = 512, cpuSeconds = 10 } = {}) {
  return run(PRLIMIT, [
    `--as=${memoryMb * 1024 * 1024}`,
    `--cpu=${cpuSeconds}`,
    '--nproc=128',
    '--fsize=16777216',
    '--nofile=256',
    '--core=0',
    '--',
    SETPRIV,
    `--reuid=${RUN_UID}`,
    `--regid=${RUN_GID}`,
    '--clear-groups',
    '--no-new-privs',
    '--',
    command,
    ...args,
  ]);
}

function output(result) {
  return `${result.stdout || ''}${result.stderr || ''}`.trim().slice(0, 500);
}

function writeWorkspaceFile(workspace, name, content) {
  const target = path.join(workspace, name);
  fs.writeFileSync(target, content, 'utf8');
  fs.chmodSync(target, 0o644);
  return target;
}

function main() {
  if (process.platform !== 'linux') {
    console.error('This validator must run on Linux inside the PLT container.');
    process.exit(2);
  }
  if (typeof process.getuid !== 'function' || process.getuid() !== 0) {
    console.error('This validator must run as root so it can exercise the privilege drop.');
    process.exit(2);
  }

  console.log('PLT execution sandbox validation');
  console.log(`  runner: ${RUN_UID}:${RUN_GID}`);
  console.log(`  exec root: ${EXEC_DIR}`);
  console.log(`  prlimit: ${PRLIMIT}`);
  console.log(`  setpriv: ${SETPRIV}`);
  console.log('');

  check(Number.isInteger(RUN_UID) && RUN_UID > 0, 'runner UID is a positive integer');
  check(Number.isInteger(RUN_GID) && RUN_GID > 0, 'runner GID is a positive integer');
  check(fs.existsSync(PRLIMIT), 'prlimit is installed', PRLIMIT);
  check(fs.existsSync(SETPRIV), 'setpriv is installed', SETPRIV);
  check(fs.existsSync(EXEC_DIR), 'execution root exists', EXEC_DIR);

  const execMode = fs.existsSync(EXEC_DIR) ? (fs.statSync(EXEC_DIR).mode & 0o777).toString(8) : 'missing';
  check(execMode === '711', 'execution root is mode 711', `actual=${execMode}`);

  const workspace = fs.mkdtempSync(path.join(EXEC_DIR, 'plt-validate-'));
  fs.chownSync(workspace, RUN_UID, RUN_GID);
  fs.chmodSync(workspace, 0o700);

  try {
    const id = sandboxed('id', ['-u'], { memoryMb: 128, cpuSeconds: 5 });
    check(id.status === 0 && String(id.stdout).trim() === String(RUN_UID), 'learner process runs as runner UID', output(id));

    const group = sandboxed('id', ['-g'], { memoryMb: 128, cpuSeconds: 5 });
    check(group.status === 0 && String(group.stdout).trim() === String(RUN_GID), 'learner process runs as runner GID', output(group));

    const nnp = sandboxed('sh', ['-c', 'grep -q "^NoNewPrivs:[[:space:]]*1" /proc/self/status'], {
      memoryMb: 128, cpuSeconds: 5,
    });
    check(nnp.status === 0, 'no_new_privs is set', output(nnp));

    const write = sandboxed('touch', [path.join(workspace, 'write-test')], { memoryMb: 128, cpuSeconds: 5 });
    check(write.status === 0, 'runner can write inside its workspace', output(write));

    const listRoot = sandboxed('ls', [EXEC_DIR], { memoryMb: 128, cpuSeconds: 5 });
    check(listRoot.status !== 0, 'runner cannot list the execution root', output(listRoot));

    if (fs.existsSync('/data/app.db')) {
      const db = sandboxed('sh', ['-c', 'test -r /data/app.db'], { memoryMb: 128, cpuSeconds: 5 });
      check(db.status !== 0, 'runner cannot read the API database', output(db));
    } else {
      console.log('SKIP  API database check (no /data/app.db in this container)');
    }

    const environ = sandboxed('sh', ['-c', 'test -r /proc/1/environ'], { memoryMb: 128, cpuSeconds: 5 });
    check(environ.status !== 0, 'runner cannot read PID 1 environment', output(environ));

    const setuid = run('find', ['/', '-xdev', '-perm', '/6000', '-type', 'f', '-print', '-quit'], { timeoutMs: 120_000 });
    check(setuid.status === 0 && String(setuid.stdout).trim() === '', 'no setuid/setgid files remain', output(setuid));

    const python = writeWorkspaceFile(workspace, 'main.py', 'print("python-ok")\n');
    const pythonRun = sandboxed(PYTHON, [python], { memoryMb: 512, cpuSeconds: 5 });
    check(pythonRun.status === 0 && String(pythonRun.stdout).trim() === 'python-ok', 'Python runs as the runner', output(pythonRun));

    const memory = sandboxed(PYTHON, ['-c', 'bytearray(512 * 1024 * 1024); print("allocated")'], {
      memoryMb: 256, cpuSeconds: 10,
    });
    check(memory.status !== 0 && /MemoryError|Killed|Cannot allocate/i.test(output(memory)),
      'address-space limit is enforced', output(memory));

    const cSource = writeWorkspaceFile(workspace, 'main.c', [
      '#include <stdio.h>',
      'int main(void) { puts("c-ok"); return 0; }',
      '',
    ].join('\n'));
    const cBinary = path.join(workspace, 'main-c');
    const cCompile = sandboxed('gcc', ['-std=c11', '-O0', cSource, '-o', cBinary], {
      memoryMb: 768, cpuSeconds: 20,
    });
    check(cCompile.status === 0, 'C compiles as the runner', output(cCompile));
    if (cCompile.status === 0) {
      const cRun = sandboxed(cBinary, [], { memoryMb: 512, cpuSeconds: 5 });
      check(cRun.status === 0 && String(cRun.stdout).trim() === 'c-ok', 'C binary runs as the runner', output(cRun));
    }

    const javaSource = writeWorkspaceFile(workspace, 'Main.java', [
      'public class Main {',
      '  public static void main(String[] args) { System.out.println("java-ok"); }',
      '}',
      '',
    ].join('\n'));
    const javaCompile = sandboxed('javac', ['-J-Xmx512m', '-encoding', 'UTF-8', '-d', workspace, javaSource], {
      memoryMb: 3072, cpuSeconds: 30,
    });
    check(javaCompile.status === 0, 'Java compiles as the runner', output(javaCompile));
    if (javaCompile.status === 0) {
      const javaRun = sandboxed('java', ['-Xmx256m', '-cp', workspace, 'Main'], {
        memoryMb: 3072, cpuSeconds: 10,
      });
      check(javaRun.status === 0 && String(javaRun.stdout).trim() === 'java-ok', 'Java runs as the runner', output(javaRun));
    }

    console.log('');
    console.log(`Network egress: NOT BLOCKED by the current sandbox (known residual risk).`);
    console.log(`Result: ${passed} passed, ${failed} failed.`);
    if (failed) {
      console.error(`Failed checks: ${failures.join(', ')}`);
      process.exitCode = 1;
    }
  } finally {
    try { fs.rmSync(workspace, { recursive: true, force: true }); } catch (_) {}
  }
}

main();
