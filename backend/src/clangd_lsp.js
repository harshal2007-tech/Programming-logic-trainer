'use strict';
/**
 * clangd_lsp.js — a small, bounded LSP client for the bundled clangd.
 *
 * clangd is a real C/C++ language server. Each request gets a fresh temporary
 * directory, a real source file and a compile_flags.txt built from the local
 * GCC/MinGW include search path. The server is started, initialized, asked for
 * one completion/definition, then shut down. This is slower than a persistent
 * server but keeps requests isolated and guarantees no state leaks between
 * learners.
 *
 * If clangd is absent the caller receives an explicit `unavailable` result; no
 * hardcoded C/C++ member list is invented here.
 */
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');
const { executionEnv } = require('./executor');

const ROOT = path.join(__dirname, '../..');
const CLANGD_CANDIDATES = [
  process.env.CLANGD_PATH,
  path.join(ROOT, 'vendor/clangd/clangd_23.1.0/bin/clangd.exe'),
  path.join(ROOT, 'vendor/clangd/bin/clangd.exe'),
].filter(Boolean);
const CLANGD = CLANGD_CANDIDATES.find((candidate) => fs.existsSync(candidate)) || null;
const GCC = process.env.GCC_PATH || 'gcc';
const GXX = process.env.GXX_PATH || 'g++';
const REQUEST_TIMEOUT_MS = Math.max(3000, parseInt(process.env.CLANGD_TIMEOUT_MS || '12000', 10));
const MAX_MESSAGE_BYTES = 4 * 1024 * 1024;
const flagCache = new Map();

function available() {
  return Boolean(CLANGD);
}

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

function runCompiler(command, args, timeoutMs = 8000) {
  return new Promise((resolve) => {
    let child;
    try {
      child = spawn(command, args, { windowsHide: true, env: executionEnv(), stdio: ['pipe', 'pipe', 'pipe'] });
    } catch (err) {
      resolve({ ok: false, stderr: err.message });
      return;
    }
    let stdout = '';
    let stderr = '';
    let done = false;
    const timer = setTimeout(() => {
      if (done) return;
      done = true;
      killTree(child);
      resolve({ ok: false, stderr: 'compiler probe timed out', stdout });
    }, timeoutMs);
    child.stdout.on('data', (chunk) => { if (stdout.length < 256 * 1024) stdout += chunk.toString(); });
    child.stderr.on('data', (chunk) => { if (stderr.length < 256 * 1024) stderr += chunk.toString(); });
    child.on('error', (err) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve({ ok: false, stderr: err.message, stdout });
    });
    child.on('close', (code) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve({ ok: code === 0, code, stdout, stderr });
    });
    try { child.stdin.end(''); } catch (_) {}
  });
}

/** Real include search paths from GCC/G++, used by clangd via compile_flags.txt. */
async function compilerFlags(languageId) {
  const key = languageId === 'c' ? 'c' : 'cpp';
  if (flagCache.has(key)) return flagCache.get(key);
  const command = key === 'c' ? GCC : GXX;
  const args = ['-E', '-x', key === 'c' ? 'c' : 'c++', '-', '-v'];
  const probe = await runCompiler(command, args, 10000);
  const lines = String(probe.stderr || '').replace(/\r\n/g, '\n').split('\n');
  const flags = [key === 'c' ? '-std=c11' : '-std=c++14'];
  let inSearch = false;
  for (const line of lines) {
    if (/^#include <\.\.\.> search starts here:/.test(line)) { inSearch = true; continue; }
    if (/^End of search list\./.test(line)) { inSearch = false; continue; }
    if (inSearch) {
      const dir = line.trim().replace(/\s+\(framework directory\)$/, '');
      if (dir) flags.push('-isystem', dir);
    }
  }
  // Always let clangd use its own resource directory headers as a fallback.
  flags.push('-ferror-limit=0');
  flagCache.set(key, flags);
  return flags;
}

function lspKind(kind) {
  const map = {
    2: 'Method', 3: 'Function', 4: 'Constructor', 5: 'Field', 6: 'Variable',
    7: 'Class', 8: 'Interface', 9: 'Module', 10: 'Property', 13: 'Enum',
    14: 'Keyword', 15: 'Snippet', 20: 'EnumMember', 21: 'Constant',
    22: 'Struct', 23: 'Event', 24: 'Operator', 25: 'TypeParameter',
  };
  return map[Number(kind)] || 'Text';
}

function docText(documentation) {
  if (!documentation) return '';
  if (typeof documentation === 'string') return documentation.slice(0, 800);
  if (typeof documentation === 'object') return String(documentation.value || '').slice(0, 800);
  return '';
}

function normalizeCompletion(result) {
  const list = Array.isArray(result) ? result : (result && Array.isArray(result.items) ? result.items : []);
  const items = [];
  for (const raw of list.slice(0, 300)) {
    if (!raw || typeof raw.label !== 'string') continue;
    const fullLabel = raw.label.trim();
    if (!fullLabel) continue;
    // clangd labels include the full signature (e.g. "printf(const char *, ...)").
    // Show the short name in the list and keep the signature in the detail.
    const paren = fullLabel.indexOf('(');
    const name = paren > 0 ? fullLabel.slice(0, paren).trim() : fullLabel;
    const edit = raw.textEdit && (raw.textEdit.newText ? raw.textEdit : raw.textEdit.textEdit);
    const range = edit && edit.range;
    let replaceLength = 0;
    if (range && range.start && range.end && range.start.line === range.end.line) {
      replaceLength = Math.max(0, Number(range.end.character) - Number(range.start.character));
    }
    items.push({
      label: name,
      filterText: name,
      kind: lspKind(raw.kind),
      detail: [raw.detail, fullLabel].filter(Boolean).join(' · ').slice(0, 300),
      documentation: docText(raw.documentation),
      insertText: String(edit?.newText || raw.insertText || fullLabel),
      replaceLength,
      snippet: Number(raw.insertTextFormat) === 2,
    });
  }
  return items;
}

function normalizeDefinition(result) {
  const locations = Array.isArray(result) ? result : (result ? [result] : []);
  for (const location of locations) {
    const uri = location.uri || location.targetUri;
    const range = location.range || location.targetSelectionRange || location.targetRange;
    if (!uri || !range || !range.start) continue;
    let file = uri;
    try { file = decodeURIComponent(new URL(uri).pathname).replace(/^\/([A-Za-z]:)/, '$1'); } catch (_) {}
    return {
      found: true,
      file,
      line: Number(range.start.line) + 1,
      column: Number(range.start.character) + 1,
      external: true,
    };
  }
  return { found: false };
}

/** Windows paths differ in separators, drive-letter case and 8.3 short names. */
function canonicalPath(value) {
  try { return fs.realpathSync.native(value); } catch (_) { return path.resolve(value); }
}

function sameFile(a, b) {
  if (!a || !b) return false;
  try {
    const left = canonicalPath(a);
    const right = canonicalPath(b);
    return process.platform === 'win32'
      ? left.toLowerCase() === right.toLowerCase()
      : left === right;
  } catch (_) {
    return a === b;
  }
}

class LspConnection {
  constructor(child) {
    this.child = child;
    this.buffer = Buffer.alloc(0);
    this.nextId = 1;
    this.pending = new Map();
    this.stderr = '';
    child.stdout.on('data', (chunk) => this.onData(chunk));
    child.stderr.on('data', (chunk) => { if (this.stderr.length < 8192) this.stderr += chunk.toString(); });
    child.stdin.on('error', () => { /* clangd may exit while a shutdown notification is in flight */ });
    child.on('error', (err) => this.failAll(err));
    child.on('close', () => this.failAll(new Error('clangd exited')));
  }

  onData(chunk) {
    this.buffer = Buffer.concat([this.buffer, chunk]);
    for (;;) {
      const headerEnd = this.buffer.indexOf('\r\n\r\n');
      if (headerEnd < 0) return;
      const header = this.buffer.slice(0, headerEnd).toString('ascii');
      const match = /Content-Length:\s*(\d+)/i.exec(header);
      if (!match) {
        this.buffer = this.buffer.slice(headerEnd + 4);
        continue;
      }
      const length = Number(match[1]);
      if (!Number.isFinite(length) || length < 0 || length > MAX_MESSAGE_BYTES) {
        this.failAll(new Error('Invalid clangd message length'));
        return;
      }
      const start = headerEnd + 4;
      if (this.buffer.length < start + length) return;
      const body = this.buffer.slice(start, start + length).toString('utf8');
      this.buffer = this.buffer.slice(start + length);
      let message;
      try { message = JSON.parse(body); } catch (_) { continue; }
      this.handle(message);
    }
  }

  handle(message) {
    if (message.id != null && message.method) {
      // Server -> client request. Answer the few clangd uses; never leave it
      // waiting for a response.
      if (message.method === 'workspace/configuration') {
        const count = Array.isArray(message.params?.items) ? message.params.items.length : 1;
        this.send({ jsonrpc: '2.0', id: message.id, result: Array.from({ length: count }, () => ({})) });
      } else if (message.method === 'workspace/workspaceFolders') {
        this.send({ jsonrpc: '2.0', id: message.id, result: null });
      } else {
        this.send({ jsonrpc: '2.0', id: message.id, result: null });
      }
      return;
    }
    if (message.id != null && this.pending.has(message.id)) {
      const pending = this.pending.get(message.id);
      this.pending.delete(message.id);
      clearTimeout(pending.timer);
      if (message.error) pending.reject(new Error(message.error.message || 'clangd request failed'));
      else pending.resolve(message.result);
    }
  }

  send(message) {
    if (!this.child.stdin.writable) return;
    const json = JSON.stringify(message);
    const body = Buffer.from(json, 'utf8');
    try {
      this.child.stdin.write(`Content-Length: ${body.length}\r\n\r\n`);
      this.child.stdin.write(body);
    } catch (_) {}
  }

  request(method, params, timeoutMs = REQUEST_TIMEOUT_MS) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`clangd ${method} timed out`));
      }, timeoutMs);
      this.pending.set(id, { resolve, reject, timer });
      this.send({ jsonrpc: '2.0', id, method, params });
    });
  }

  notify(method, params) {
    this.send({ jsonrpc: '2.0', method, params });
  }

  failAll(err) {
    for (const pending of this.pending.values()) {
      clearTimeout(pending.timer);
      pending.reject(err);
    }
    this.pending.clear();
  }

  close() {
    try { this.notify('shutdown', null); } catch (_) {}
    try { this.notify('exit', null); } catch (_) {}
    killTree(this.child);
  }
}

async function runClangd(languageId, code, line, column, mode) {
  if (!CLANGD) {
    return { ok: false, engine: 'clangd', unavailable: true, error: 'clangd is not installed or bundled.' };
  }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'plt-clangd-'));
  const fileName = languageId === 'c' ? 'main.c' : 'main.cpp';
  const file = path.join(dir, fileName);
  try {
    fs.writeFileSync(file, String(code), 'utf8');
    const flags = await compilerFlags(languageId);
    fs.writeFileSync(path.join(dir, 'compile_flags.txt'), flags.join('\n') + '\n', 'utf8');
    const args = [
      '--background-index=0', '--clang-tidy=0', '--completion-style=detailed',
      '--header-insertion=never', '--pch-storage=memory', '--log=error',
      '--limit-results=300',
      `--query-driver=${GCC},${GXX}`,
    ];
    const child = spawn(CLANGD, args, {
      cwd: dir, windowsHide: true, env: executionEnv(), stdio: ['pipe', 'pipe', 'pipe'],
    });
    const connection = new LspConnection(child);
    try {
      await connection.request('initialize', {
        processId: process.pid,
        rootUri: pathToFileURL(dir).href,
        rootPath: dir,
        capabilities: {
          workspace: { configuration: false, workspaceFolders: false },
          textDocument: {
            completion: {
              completionItem: {
                snippetSupport: true,
                documentationFormat: ['plaintext'],
                insertReplaceSupport: false,
              },
              contextSupport: false,
            },
            definition: { linkSupport: false },
          },
        },
        workspaceFolders: null,
      }, REQUEST_TIMEOUT_MS);
      connection.notify('initialized', {});
      const uri = pathToFileURL(file).href;
      connection.notify('textDocument/didOpen', {
        textDocument: { uri, languageId: languageId === 'c' ? 'c' : 'cpp', version: 1, text: String(code) },
      });
      // clangd builds the preamble/AST asynchronously after didOpen. A short
      // settle window avoids asking for completion against an empty AST.
      await new Promise((resolve) => setTimeout(resolve, 250));
      const position = { line: Math.max(0, Number(line) - 1), character: Math.max(0, Number(column) - 1) };
      if (mode === 'definition') {
        const result = await connection.request('textDocument/definition', {
          textDocument: { uri }, position,
        }, REQUEST_TIMEOUT_MS);
        const normalized = normalizeDefinition(result);
        if (normalized.found && sameFile(normalized.file, file)) normalized.external = false;
        if (normalized.found && normalized.external) normalized.container = normalized.file;
        return { ok: true, engine: 'clangd', ...normalized };
      }
      const result = await connection.request('textDocument/completion', {
        textDocument: { uri }, position,
        context: { triggerKind: 1 },
      }, REQUEST_TIMEOUT_MS);
      if (process.env.PLT_DEBUG_CLANGD) {
        console.error('clangd completion raw:', JSON.stringify(result).slice(0, 4000));
      }
      return { ok: true, engine: 'clangd', items: normalizeCompletion(result) };
    } finally {
      connection.close();
    }
  } catch (err) {
    return {
      ok: false,
      engine: 'clangd',
      error: String(err.message || err),
    };
  } finally {
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (_) {}
  }
}

async function probe() {
  if (!CLANGD) {
    return { available: false, engine: 'clangd', error: 'clangd is not installed or bundled.' };
  }
  const result = await runCompiler(CLANGD, ['--version'], 8000);
  return {
    available: result.ok,
    engine: 'clangd',
    path: CLANGD,
    version: (result.stdout || result.stderr || '').split('\n')[0].trim(),
    error: result.ok ? undefined : (result.stderr || 'clangd did not start'),
  };
}

module.exports = {
  available, probe, runClangd, normalizeCompletion, normalizeDefinition, CLANGD,
};
