'use strict';
/**
 * e2e_desktop.js — proves the Electron desktop build starts its own backend,
 * loads the preserved SPA under a locked-down renderer, and shuts the backend
 * down when the window closes.
 *
 * Run: node tests/e2e_desktop.js
 */
const { _electron: electron } = require('@playwright/test');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const USER_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'plt-desktop-e2e-'));
const stamp = Date.now().toString().slice(-8);
let checks = 0;

function check(condition, label) {
  if (!condition) throw new Error(`FAIL: ${label}`);
  checks += 1;
  console.log(`ok ${checks} - ${label}`);
}

(async () => {
  let app = null;
  let page = null;
  let origin = '';
  try {
    app = await electron.launch({
      args: [ROOT],
      cwd: ROOT,
      // An isolated profile keeps the test independent of any signed-in app
      // instance and gives the backend a fresh database to bootstrap.
      env: { ...process.env, NODE_ENV: 'production', PLT_USER_DATA_DIR: USER_DATA },
      timeout: 90000,
    });
    const pageErrors = [];
    const consoleErrors = [];
    page = await app.firstWindow({ timeout: 90000 });
    page.on('pageerror', (err) => pageErrors.push(String(err)));
    page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });
    await page.waitForSelector('#app', { timeout: 60000 });
    // The SPA boots asynchronously (auth probe + stats). Navigating while the
    // first document is still loading can cancel Playwright's navigation, so
    // wait until the landing view has rendered before leaving the page.
    await page.waitForSelector('#app .view', { timeout: 60000 });

    const info = await page.evaluate(() => window.pltDesktop?.getInfo());
    origin = info?.backendOrigin || '';
    check(Boolean(origin.startsWith('http://127.0.0.1:')), 'desktop backend is bound to a private loopback origin');
    check(info?.packaged === false, 'source checkout exposes app metadata through the bridge');
    const nodeRequire = await page.evaluate(() => {
      try {
        const fs = window.require?.('fs');
        return Boolean(fs && typeof fs.readFileSync === 'function');
      } catch (_) {
        return false;
      }
    });
    check(nodeRequire === false, 'renderer AMD loader cannot load Node modules');
    check(await page.evaluate(() => typeof window.process === 'undefined'), 'renderer has no Node process object');
    check(await page.evaluate(() => Object.isFrozen(window.pltDesktop)), 'preload bridge is frozen');

    const health = await page.evaluate(async () => (await fetch('/api/health')).json());
    check(health.ok === true && health.topics >= 50, 'desktop backend serves the seeded curriculum');

    const csp = await page.evaluate(async () => {
      const res = await fetch(location.href, { cache: 'no-store' });
      return res.headers.get('content-security-policy') || '';
    });
    check(/default-src 'self'/.test(csp), 'CSP header is applied by the Electron session');
    check(/connect-src 'self'/.test(csp), 'CSP restricts network connections to the local origin');

    const external = await page.evaluate(async () => {
      try {
        await fetch('https://example.com/', { mode: 'no-cors' });
        return 'allowed';
      } catch (_) {
        return 'blocked';
      }
    });
    check(external === 'blocked', 'renderer cannot make arbitrary external requests');

    await page.goto(`${origin}/register`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#auth-submit', { timeout: 30000 });
    await page.fill('#username', `desk${stamp}`);
    await page.fill('#email', `desk${stamp}@example.com`);
    await page.fill('#password', 'DeskPass123!');
    await Promise.all([page.waitForURL('**/dashboard'), page.click('#auth-submit')]);
    await page.waitForSelector('.recommend-card', { timeout: 30000 });
    check(true, 'registration and dashboard work inside the desktop shell');

    await page.goto(`${origin}/q/java-variables-l1-03-sum-of-two`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.monaco-editor', { timeout: 45000 });
    await page.waitForFunction(() => {
      const badge = document.querySelector('#lang-service');
      return badge && !/checking/i.test(badge.textContent || '');
    }, null, { timeout: 20000 });
    check(/JDK|javac/i.test(await page.locator('#lang-service').innerText()), 'desktop IDE reports the real Java language engine');

    await page.evaluate(() => {
      const editor = window.monaco.editor.getEditors()[0];
      editor.getModel().setValue('import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        sc.next\n    }\n}');
      editor.focus();
      editor.setPosition({ lineNumber: 6, column: 16 });
      editor.trigger('e2e', 'editor.action.triggerSuggest', {});
    });
    await page.waitForFunction(() => {
      const widget = document.querySelector('.suggest-widget');
      return widget?.classList.contains('visible') && /nextInt/.test(widget.innerText || '');
    }, null, { timeout: 20000 });
    check(true, 'real Java completion works inside the desktop shell');

    check(pageErrors.length === 0, `no renderer page errors (${pageErrors.slice(0, 2).join(' | ')})`);
    // The deliberate external-fetch probe above is supposed to be blocked by
    // the CSP. Chromium reports that block as a console error; it is evidence
    // of the protection working, not an application failure.
    const unexpectedConsoleErrors = consoleErrors.filter(
      (text) => !/Content Security Policy|Refused to connect|example\.com/i.test(text),
    );
    check(unexpectedConsoleErrors.length === 0, `no renderer console errors (${unexpectedConsoleErrors.slice(0, 2).join(' | ')})`);
  } finally {
    if (app) {
      // Close the window the way a user does, so the app's real quit path
      // (backend shutdown) runs. Playwright's app.close() alone can wait for a
      // process that has already been asked to quit.
      try { await page?.close(); } catch (_) {}
      const closed = await Promise.race([
        app.close().then(() => true),
        new Promise((resolve) => setTimeout(() => resolve(false), 20000)),
      ]);
      if (!closed) console.warn('warning: Electron did not close within 20s');
    }
  }

  // The backend must stop with the app, not linger on a random port.
  let stopped = false;
  for (let i = 0; i < 30; i++) {
    try {
      const res = await fetch(`${origin}/api/health`, { signal: AbortSignal.timeout(1000) });
      if (!res.ok) { stopped = true; break; }
    } catch (_) {
      stopped = true;
      break;
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  check(stopped, 'desktop shutdown stops the local backend');

  fs.rmSync(USER_DATA, { recursive: true, force: true });
  console.log(`\n${checks} desktop checks passed.`);
})().catch((err) => {
  try { fs.rmSync(USER_DATA, { recursive: true, force: true }); } catch (_) {}
  console.error(err.stack || err);
  process.exit(1);
});
