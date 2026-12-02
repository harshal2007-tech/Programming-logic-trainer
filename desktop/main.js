'use strict';
/**
 * desktop/main.js — Electron shell for Programming Logic Trainer.
 *
 * The renderer is the existing browser SPA, served by a private backend that is
 * started automatically on 127.0.0.1 with an ephemeral port. The window has no
 * Node integration, a sandboxed renderer, a narrow preload bridge, a strict CSP
 * and a request filter that only permits the local backend origin.
 */
const { app, BrowserWindow, dialog, ipcMain, Menu, session, shell } = require('electron');
const { spawn } = require('child_process');
const fs = require('fs');
const net = require('net');
const path = require('path');

// Tests and portable deployments can keep the profile and database in an
// explicit directory instead of sharing the per-user application data.
if (process.env.PLT_USER_DATA_DIR) {
  app.setPath('userData', path.resolve(process.env.PLT_USER_DATA_DIR));
} else {
  // Keep the historical profile folder so existing desktop installs retain
  // their accounts and progress after the product name change. This is a
  // storage identifier only; the visible application name is Programming
  // Logic Trainer.
  app.setPath('userData', path.join(app.getPath('appData'), 'java-logic-trainer'));
}

const APP_ROOT = app.isPackaged
  ? path.join(process.resourcesPath, 'app')
  : path.join(__dirname, '..');
const BACKEND_ENTRY = path.join(APP_ROOT, 'backend', 'src', 'index.js');
const CLANGD = path.join(APP_ROOT, 'vendor', 'clangd', 'clangd_23.1.0', 'bin', 'clangd.exe');
const USER_DATA = app.getPath('userData');
const DATA_DIR = path.join(USER_DATA, 'data');
const LOG_DIR = path.join(USER_DATA, 'logs');
const LOG_FILE = path.join(LOG_DIR, 'backend.log');
const ICON = path.join(__dirname, 'icon.ico');

let mainWindow = null;
let backend = null;
let backendPort = null;
let baseOrigin = null;
let backendLog = null;
let backendTail = [];
let quitting = false;

function logLine(line) {
  const text = String(line || '').replace(/\r?\n$/, '');
  if (!text) return;
  console.log(`[backend] ${text}`);
  backendTail.push(text);
  if (backendTail.length > 40) backendTail.shift();
  try { backendLog?.write(`${new Date().toISOString()} ${text}\n`); } catch (_) {}
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function findFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const port = server.address().port;
      server.close(() => resolve(port));
    });
  });
}

async function startBackend() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(LOG_DIR, { recursive: true });
  backendLog = fs.createWriteStream(LOG_FILE, { flags: 'a' });
  backendPort = await findFreePort();
  baseOrigin = `http://127.0.0.1:${backendPort}`;

  const env = {
    ...process.env,
    ELECTRON_RUN_AS_NODE: '1',
    NODE_ENV: 'production',
    PORT: String(backendPort),
    PLT_BIND_HOST: '127.0.0.1',
    PLT_DATA_DIR: DATA_DIR,
  };
  // A packaged install contains the clangd binary next to the app. In a source
  // checkout the completion layer finds it through its normal candidate list.
  if (fs.existsSync(CLANGD)) env.CLANGD_PATH = CLANGD;

  backend = spawn(process.execPath, [BACKEND_ENTRY], {
    cwd: APP_ROOT,
    env,
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  backend.stdout.on('data', (chunk) => logLine(chunk.toString('utf8')));
  backend.stderr.on('data', (chunk) => logLine(chunk.toString('utf8')));
  backend.on('error', (err) => logLine(`failed to start: ${err.message}`));
  backend.on('exit', (code, signal) => {
    logLine(`backend exited (code ${code}, signal ${signal})`);
    if (!quitting && mainWindow && !mainWindow.isDestroyed()) {
      dialog.showErrorBox(
        'Programming Logic Trainer',
        `The local backend stopped unexpectedly.\n\nExit code: ${code}\n\nLog: ${LOG_FILE}`,
      );
    }
  });

  const deadline = Date.now() + 60000;
  let lastError = 'no response';
  while (Date.now() < deadline) {
    if (backend.exitCode != null) {
      throw new Error(`The local backend exited with code ${backend.exitCode}.\n\n${backendTail.join('\n')}`);
    }
    try {
      const res = await fetch(`${baseOrigin}/api/health`, { signal: AbortSignal.timeout(2500) });
      if (res.ok) return;
      lastError = `health check returned HTTP ${res.status}`;
    } catch (err) {
      lastError = err.message;
    }
    await delay(300);
  }
  throw new Error(`The local backend did not become ready (${lastError}).\n\n${backendTail.join('\n')}`);
}

function stopBackend() {
  return new Promise((resolve) => {
    const child = backend;
    if (!child || child.exitCode != null) {
      backend = null;
      try { backendLog?.end(); } catch (_) {}
      resolve();
      return;
    }
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      backend = null;
      try { backendLog?.end(); } catch (_) {}
      resolve();
    };
    child.once('exit', finish);
    if (process.platform === 'win32') {
      try {
        const killer = spawn('taskkill', ['/PID', String(child.pid), '/T', '/F'], {
          windowsHide: true, stdio: 'ignore',
        });
        killer.on('error', () => { try { child.kill(); } catch (_) {} });
      } catch (_) {
        try { child.kill(); } catch (_) {}
      }
    } else {
      try { child.kill('SIGTERM'); } catch (_) {}
    }
    setTimeout(() => {
      try { child.kill('SIGKILL'); } catch (_) {}
      finish();
    }, 4000).unref?.();
  });
}

function installSecurity() {
  const ses = session.defaultSession;
  ses.setPermissionRequestHandler((_webContents, _permission, callback) => callback(false));
  ses.setPermissionCheckHandler(() => false);

  // The renderer only needs its own local origin. This blocks accidental or
  // injected requests to the internet, including remote scripts and beacons.
  ses.webRequest.onBeforeRequest({ urls: ['*://*/*'] }, (details, callback) => {
    try {
      const url = new URL(details.url);
      callback({ cancel: url.origin !== baseOrigin });
    } catch (_) {
      callback({ cancel: true });
    }
  });

  ses.webRequest.onHeadersReceived((details, callback) => {
    if (!details.url.startsWith(baseOrigin)) {
      callback({ responseHeaders: details.responseHeaders });
      return;
    }
    const csp = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-eval' blob:",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "font-src 'self' data:",
      `connect-src 'self' ${baseOrigin}`,
      "worker-src 'self' blob:",
      "frame-src 'none'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; ');
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [csp],
      },
    });
  });
}

function trustedSender(event) {
  try {
    const url = event.senderFrame?.url || event.sender.getURL();
    return Boolean(baseOrigin && url.startsWith(baseOrigin));
  } catch (_) {
    return false;
  }
}

function registerIpc() {
  ipcMain.handle('desktop:info', (event) => {
    if (!trustedSender(event)) throw new Error('Untrusted IPC sender');
    return {
      version: app.getVersion(),
      platform: process.platform,
      packaged: app.isPackaged,
      backendOrigin: baseOrigin,
    };
  });
  ipcMain.handle('desktop:open-logs', async (event) => {
    if (!trustedSender(event)) throw new Error('Untrusted IPC sender');
    const error = await shell.openPath(LOG_DIR);
    return error || 'ok';
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 940,
    minWidth: 1080,
    minHeight: 680,
    show: false,
    backgroundColor: '#070b14',
    title: 'Programming Logic Trainer',
    icon: fs.existsSync(ICON) ? ICON : undefined,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      nodeIntegrationInWorker: false,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
      webviewTag: false,
      spellcheck: false,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith(baseOrigin)) event.preventDefault();
  });
  mainWindow.webContents.on('will-attach-webview', (event) => event.preventDefault());
  mainWindow.once('ready-to-show', () => mainWindow?.show());
  mainWindow.on('closed', () => { mainWindow = null; });

  mainWindow.loadURL(`${baseOrigin}/`).catch((err) => {
    dialog.showErrorBox('Programming Logic Trainer', `Could not load the interface.\n\n${err.message}`);
  });
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.setAppUserModelId('com.plt.trainer');
  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });

  app.whenReady().then(async () => {
    Menu.setApplicationMenu(null);
    try {
      await startBackend();
      installSecurity();
      registerIpc();
      createWindow();
    } catch (err) {
      try { backendLog?.end(); } catch (_) {}
      dialog.showErrorBox(
        'Programming Logic Trainer could not start',
        `${err.message}\n\nLog: ${LOG_FILE}`,
      );
      app.quit();
    }
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0 && baseOrigin) createWindow();
  });

  app.on('before-quit', (event) => {
    if (quitting) return;
    if (!backend || backend.exitCode != null) return;
    event.preventDefault();
    quitting = true;
    stopBackend().finally(() => app.quit());
  });

  app.on('window-all-closed', () => app.quit());
}
