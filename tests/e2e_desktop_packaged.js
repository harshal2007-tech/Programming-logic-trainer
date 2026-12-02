'use strict';
/**
 * e2e_desktop_packaged.js — launches the built Windows app (win-unpacked)
 * through Playwright and proves that the packaged Electron shell starts its
 * own backend, serves the seeded curriculum, uses the real Java language
 * engine, and executes an interactive Scanner program with live stdin.
 *
 * Run `npm run desktop:build` first, then:
 *   node tests/e2e_desktop_packaged.js
 */
const { _electron: electron } = require('@playwright/test');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const EXE = path.join(ROOT, 'dist', 'desktop', 'win-unpacked', 'Programming Logic Trainer.exe');
const SETUP = path.join(ROOT, 'dist', 'desktop', 'Programming-Logic-Trainer-Setup-1.0.0.exe');
const PORTABLE = path.join(ROOT, 'dist', 'desktop', 'Programming-Logic-Trainer-Portable-1.0.0.exe');
const USER_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'plt-packaged-e2e-'));
const stamp = Date.now().toString().slice(-8);
let checks = 0;

function check(condition, label) {
  if (!condition) throw new Error(`FAIL: ${label}`);
  checks += 1;
  console.log(`ok ${checks} - ${label}`);
}

(async () => {
  if (!fs.existsSync(EXE)) {
    throw new Error(`Packaged app not found: ${EXE}\nRun: npm run desktop:build`);
  }
  check(fs.statSync(EXE).size > 100 * 1024 * 1024, 'packaged Electron executable is present');
  check(fs.existsSync(SETUP) && fs.statSync(SETUP).size > 50 * 1024 * 1024, 'NSIS installer artifact is present');
  check(fs.existsSync(PORTABLE) && fs.statSync(PORTABLE).size > 50 * 1024 * 1024, 'portable executable artifact is present');

  let app = null;
  let page = null;
  let origin = '';
  try {
    app = await electron.launch({
      executablePath: EXE,
      args: [],
      env: { ...process.env, NODE_ENV: 'production', PLT_USER_DATA_DIR: USER_DATA },
      timeout: 120000,
    });
    const pageErrors = [];
    const consoleErrors = [];
    page = await app.firstWindow({ timeout: 120000 });
    page.on('pageerror', (err) => pageErrors.push(String(err)));
    page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });
    await page.waitForSelector('#app .view', { timeout: 90000 });

    const info = await page.evaluate(() => window.pltDesktop.getInfo());
    origin = info.backendOrigin;
    check(info.packaged === true, 'app reports the packaged runtime');
    check(origin.startsWith('http://127.0.0.1:'), 'packaged backend listens on loopback only');
    check(await page.evaluate(() => typeof window.process === 'undefined'), 'packaged renderer has no Node process object');

    const health = await page.evaluate(async () => (await fetch('/api/health')).json());
    check(health.ok === true && health.topics >= 50, 'packaged backend bootstraps the question bank');

    await page.goto(`${origin}/register`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#auth-submit', { timeout: 30000 });
    await page.fill('#username', `pkg${stamp}`);
    await page.fill('#email', `pkg${stamp}@example.com`);
    await page.fill('#password', 'PkgPass123!');
    await Promise.all([page.waitForURL('**/dashboard'), page.click('#auth-submit')]);
    await page.waitForSelector('.recommend-card', { timeout: 30000 });
    check(true, 'registration and dashboard work in the packaged app');

    await page.goto(`${origin}/q/java-variables-l1-03-sum-of-two`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.monaco-editor', { timeout: 60000 });
    await page.waitForFunction(() => {
      const badge = document.querySelector('#lang-service');
      return badge && !/checking/i.test(badge.textContent || '');
    }, null, { timeout: 30000 });
    check(/JDK|javac/i.test(await page.locator('#lang-service').innerText()), 'packaged IDE reports the real Java engine');

    await page.evaluate(() => {
      const editor = window.monaco.editor.getEditors()[0];
      editor.getModel().setValue([
        'import java.util.Scanner;',
        '',
        'public class Main {',
        '    public static void main(String[] args) {',
        '        Scanner sc = new Scanner(System.in);',
        '        sc.next',
        '    }',
        '}',
      ].join('\n'));
      editor.focus();
      editor.setPosition({ lineNumber: 6, column: 16 });
      editor.trigger('e2e', 'editor.action.triggerSuggest', {});
    });
    await page.waitForFunction(() => {
      const widget = document.querySelector('.suggest-widget');
      return widget?.classList.contains('visible') && /nextInt/.test(widget.innerText || '');
    }, null, { timeout: 30000 });
    check(true, 'real Java completion works in the packaged app');
    await page.keyboard.press('Escape');

    await page.evaluate(() => {
      const editor = window.monaco.editor.getEditors()[0];
      editor.getModel().setValue([
        'import java.util.Scanner;',
        'public class Main {',
        '  public static void main(String[] args) {',
        '    Scanner sc = new Scanner(System.in);',
        '    System.out.print("First: ");',
        '    int a = sc.nextInt();',
        '    System.out.print("Second: ");',
        '    int b = sc.nextInt();',
        '    System.out.println("Sum = " + (a + b));',
        '  }',
        '}',
      ].join('\n'));
      editor.setPosition({ lineNumber: 1, column: 1 });
    });
    await page.click('#run-btn');
    await page.waitForFunction(() => document.getElementById('console')?.innerText.includes('First:'), null, { timeout: 60000 });
    check(true, 'packaged app streams the first prompt from real javac/java');
    await page.fill('#console-input', '10');
    await page.press('#console-input', 'Enter');
    await page.waitForFunction(() => document.getElementById('console')?.innerText.includes('Second:'), null, { timeout: 30000 });
    await page.fill('#console-input', '20');
    await page.press('#console-input', 'Enter');
    await page.waitForFunction(() => document.getElementById('console')?.innerText.includes('Sum = 30'), null, { timeout: 30000 });
    check(true, 'live stdin reaches the packaged program and it prints Sum = 30');
    await page.waitForFunction(() => /Process finished with exit code 0/.test(document.getElementById('console-exit')?.textContent || ''), null, { timeout: 30000 });
    check(true, 'packaged run reports the real exit code 0');

    check(pageErrors.length === 0, `no renderer page errors (${pageErrors.slice(0, 2).join(' | ')})`);
    const unexpected = consoleErrors.filter((text) => !/Content Security Policy/i.test(text));
    check(unexpected.length === 0, `no renderer console errors (${unexpected.slice(0, 2).join(' | ')})`);
  } finally {
    if (app) {
      try { await page?.close(); } catch (_) {}
      const closed = await Promise.race([
        app.close().then(() => true),
        new Promise((resolve) => setTimeout(() => resolve(false), 20000)),
      ]);
      if (!closed) console.warn('warning: packaged Electron did not close within 20s');
    }
  }

  let stopped = false;
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`${origin}/api/health`, { signal: AbortSignal.timeout(1000) });
      if (!res.ok) { stopped = true; break; }
    } catch (_) {
      stopped = true;
      break;
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  check(stopped, 'closing the packaged window stops its backend');

  fs.rmSync(USER_DATA, { recursive: true, force: true });
  console.log(`\n${checks} packaged desktop checks passed.`);
})().catch((err) => {
  try { fs.rmSync(USER_DATA, { recursive: true, force: true }); } catch (_) {}
  console.error(err.stack || err);
  process.exit(1);
});
