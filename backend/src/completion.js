'use strict';
/**
 * completion.js — real language-aware completion and navigation.
 *
 * Engines:
 *   Java   — the JDK compiler (javac) semantic model + JDK reflection
 *   Python — Jedi static analysis
 *   C/C++  — bundled clangd language server (LSP over stdio)
 *
 * There is no hardcoded member list here. When an engine is missing the result
 * says so explicitly and the UI falls back to snippets with a visible label.
 */
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const { executionEnv } = require('./executor');
const clangd = require('./clangd_lsp');

const ROOT = path.join(__dirname, '../..');
const DATA_ROOT = process.env.PLT_DATA_DIR
  ? path.resolve(process.env.PLT_DATA_DIR)
  : path.join(ROOT, 'data');
const JAVA_SOURCE = path.join(__dirname, 'java_completion/CompletionMain.java');
const JAVA_CACHE = path.join(DATA_ROOT, '.cache/java-completion');
const JAVA_CLASS = path.join(JAVA_CACHE, 'CompletionMain.class');
const PYTHON_HELPER = path.join(__dirname, 'python_completion.py');
const JAVA = process.env.JAVA_PATH || 'java';
const JAVAC = process.env.JAVAC_PATH || 'javac';
const PYTHON = process.env.PYTHON_PATH || 'python';
const MAX_CODE_BYTES = 64 * 1024;
const HELPER_TIMEOUT_MS = Math.max(3000, parseInt(process.env.COMPLETION_TIMEOUT_MS || '10000', 10));

let javaCompilePromise = null;
let statusCache = null;
let statusCacheAt = 0;

function killTree(child) {
  if (!child || !child.pid) return;
  try {
    if (process.platform === 'win32') {
      const killer = spawn('taskkill', ['/PID', String(child.pid), '/T', '/F'], {
        windowsHide: true, stdio: 'ignore', env: executionEnv(),
      });
      killer.on('error', () => { try { child.kill(); } catch (_) {} });
    } else {
      child.kill('SIGKILL');
    }
  } catch (_) {}
}

function runProcess(command, args, input, timeoutMs = HELPER_TIMEOUT_MS) {
  return new Promise((resolve) => {
    let child;
    try {
      child = spawn(command, args, {
        windowsHide: true, env: executionEnv(), stdio: ['pipe', 'pipe', 'pipe'],
      });
    } catch (err) {
      resolve({ ok: false, code: -1, stdout: '', stderr: err.message });
      return;
    }
    let stdout = '';
    let stderr = '';
    let done = false;
    const cap = 2 * 1024 * 1024;
    const timer = setTimeout(() => {
      if (done) return;
      done = true;
      killTree(child);
      resolve({ ok: false, code: -1, stdout, stderr: `${stderr}\nTimed out after ${timeoutMs} ms` });
    }, timeoutMs);
    child.stdout.on('data', (chunk) => {
      if (stdout.length < cap) stdout += chunk.toString('utf8');
    });
    child.stderr.on('data', (chunk) => {
      if (stderr.length < cap) stderr += chunk.toString('utf8');
    });
    child.on('error', (err) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve({ ok: false, code: -1, stdout, stderr: err.message });
    });
    child.on('close', (code) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve({ ok: code === 0, code, stdout, stderr });
    });
    try { child.stdin.end(input == null ? '' : String(input)); } catch (_) {}
  });
}

function parseJsonOutput(result) {
  if (!result.stdout) return null;
  const lines = String(result.stdout).trim().split(/\r?\n/).filter(Boolean);
  for (let i = lines.length - 1; i >= 0; i--) {
    try {
      const parsed = JSON.parse(lines[i]);
      if (parsed && typeof parsed === 'object') return parsed;
    } catch (_) { /* try the previous line */ }
  }
  return null;
}

function ensureJavaHelper() {
  if (javaCompilePromise) return javaCompilePromise;
  javaCompilePromise = (async () => {
    try {
      const sourceStat = fs.statSync(JAVA_SOURCE);
      if (fs.existsSync(JAVA_CLASS)) {
        const classStat = fs.statSync(JAVA_CLASS);
        if (classStat.mtimeMs >= sourceStat.mtimeMs) {
          return { ok: true, cached: true };
        }
      }
      fs.mkdirSync(JAVA_CACHE, { recursive: true });
      const result = await runProcess(JAVAC, ['-encoding', 'UTF-8', '-d', JAVA_CACHE, JAVA_SOURCE], '', 30000);
      if (!result.ok) {
        return { ok: false, error: (result.stderr || result.stdout || 'javac failed').slice(0, 1000) };
      }
      return { ok: true, cached: false };
    } catch (err) {
      return { ok: false, error: String(err.message || err) };
    }
  })();
  return javaCompilePromise;
}

function normalizeInput(body) {
  const languageId = String(body?.languageId || '');
  if (!['java', 'python', 'c', 'cpp'].includes(languageId)) {
    return { error: 'Unsupported language.' };
  }
  const code = typeof body?.code === 'string' ? body.code : '';
  if (Buffer.byteLength(code, 'utf8') > MAX_CODE_BYTES) {
    return { error: 'Source is too large for completion.' };
  }
  const line = Number(body?.line);
  const column = Number(body?.column);
  if (!Number.isFinite(line) || !Number.isFinite(column) || line < 1 || column < 1) {
    return { error: 'A valid line and column are required.' };
  }
  return { languageId, code, line: Math.floor(line), column: Math.floor(column) };
}

async function pythonRequest(mode, code, line, column) {
  const payload = JSON.stringify({ mode, code, line, column });
  const result = await runProcess(PYTHON, [PYTHON_HELPER], payload, HELPER_TIMEOUT_MS);
  const parsed = parseJsonOutput(result);
  if (!parsed) {
    return {
      ok: false, engine: 'jedi', unavailable: true,
      error: (result.stderr || 'Jedi helper produced no output').slice(0, 800),
    };
  }
  return parsed;
}

async function javaRequest(mode, code, line, column) {
  const helper = await ensureJavaHelper();
  if (!helper.ok) {
    return { ok: false, engine: 'javac', unavailable: true, error: helper.error };
  }
  const result = await runProcess(
    JAVA,
    [`-Xmx${parseInt(process.env.JAVA_MAX_HEAP_MB || '256', 10)}m`, '-cp', JAVA_CACHE, 'CompletionMain', mode, String(line), String(column)],
    code,
    HELPER_TIMEOUT_MS,
  );
  const parsed = parseJsonOutput(result);
  if (!parsed) {
    return {
      ok: false, engine: 'javac',
      error: (result.stderr || 'javac helper produced no output').slice(0, 800),
    };
  }
  return parsed;
}

async function complete(body) {
  const input = normalizeInput(body);
  if (input.error) return { ok: false, error: input.error };
  const { languageId, code, line, column } = input;
  if (languageId === 'java') return javaRequest('complete', code, line, column);
  if (languageId === 'python') return pythonRequest('complete', code, line, column);
  return clangd.runClangd(languageId, code, line, column, 'complete');
}

async function definition(body) {
  const input = normalizeInput(body);
  if (input.error) return { ok: false, error: input.error };
  const { languageId, code, line, column } = input;
  if (languageId === 'java') return javaRequest('definition', code, line, column);
  if (languageId === 'python') return pythonRequest('definition', code, line, column);
  return clangd.runClangd(languageId, code, line, column, 'definition');
}

async function probePython() {
  const result = await runProcess(
    PYTHON,
    ['-c', 'import jedi; print(jedi.__version__)'],
    '',
    8000,
  );
  return {
    available: result.ok,
    engine: 'jedi',
    version: result.ok ? String(result.stdout).trim() : undefined,
    error: result.ok ? undefined : (result.stderr || 'Jedi is not installed').slice(0, 500),
  };
}

async function probeJava() {
  const helper = await ensureJavaHelper();
  const version = await runProcess(JAVA, ['-version'], '', 8000);
  return {
    available: helper.ok,
    engine: 'javac',
    version: String(version.stderr || version.stdout || '').split(/\r?\n/)[0].trim() || undefined,
    error: helper.ok ? undefined : helper.error,
  };
}

async function status({ fresh = false } = {}) {
  if (!fresh && statusCache && Date.now() - statusCacheAt < 60000) return statusCache;
  const [python, java, cpp] = await Promise.all([probePython(), probeJava(), clangd.probe()]);
  statusCache = {
    ok: true,
    engines: {
      java: { ...java, language: 'Java', tool: 'JDK compiler + reflection' },
      python: { ...python, language: 'Python', tool: 'Jedi' },
      c: { ...cpp, language: 'C', tool: 'clangd' },
      cpp: { ...cpp, language: 'C++', tool: 'clangd' },
    },
  };
  statusCacheAt = Date.now();
  return statusCache;
}

module.exports = {
  complete, definition, status,
  ensureJavaHelper, probePython, probeJava,
  JAVA_SOURCE, JAVA_CACHE, PYTHON_HELPER,
};
