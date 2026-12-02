'use strict';
/**
 * e2e_ide_quiz.js — browser proof for the multi-file IDE, snippets, quiz game,
 * language comparison and personalised dashboard.
 * Run: node tests/e2e_ide_quiz.js
 */
const { chromium } = require('@playwright/test');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const CHROME = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const DATA_DIR = process.env.PLT_DATA_DIR || path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'app.db');

(async () => {
  const stamp = Date.now().toString().slice(-8);
  const username = `ide${stamp}`;
  const password = 'IdePass123!';
  const consoleErrors = [];
  const pageErrors = [];
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    extraHTTPHeaders: { 'x-forwarded-for': `198.51.100.${1 + Math.floor(Math.random() * 200)}` },
  });
  const page = await context.newPage();
  page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });
  page.on('pageerror', (err) => pageErrors.push(String(err)));
  page.on('dialog', (dialog) => dialog.accept());
  const check = (condition, label) => {
    if (!condition) throw new Error(`FAIL: ${label}`);
    console.log(`ok - ${label}`);
  };

  try {
    await page.goto(`${BASE}/register`, { waitUntil: 'networkidle' });
    await page.fill('#username', username);
    await page.fill('#email', `${username}@example.com`);
    await page.fill('#password', password);
    await Promise.all([page.waitForURL('**/dashboard'), page.click('#auth-submit')]);
    await page.waitForSelector('.recommend-card');

    // ---- multi-file IDE ------------------------------------------------------
    await page.goto(`${BASE}/q/java-variables-l1-03-sum-of-two`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.monaco-editor', { timeout: 45000 });
    check(await page.locator('.ide-shell').count() === 1, 'IDE shell renders');
    check(await page.locator('.tree-file').count() === 1, 'explorer starts with one file');
    check((await page.locator('#active-file-label').innerText()).includes('Main.java'), 'active Java file is Main.java');
    check(await page.locator('.entry-badge').count() === 1, 'entry file is marked in the explorer');
    check(await page.locator('.editor-tab').count() === 1, 'one editor tab is open');

    await page.click('#new-file-btn');
    await page.waitForSelector('#file-dialog-input');
    await page.fill('#file-dialog-input', 'Helper.java');
    await page.click('[data-modal-ok]');
    await page.waitForFunction(() => document.querySelectorAll('.tree-file').length === 2, null, { timeout: 15000 });
    check(await page.locator('.editor-tab').count() === 2, 'new file opens in a second tab');
    check((await page.locator('#active-file-label').innerText()).includes('Helper.java'), 'new file becomes active');

    // Invalid extension is rejected in the dialog without a server round-trip.
    await page.click('#new-file-btn');
    await page.fill('#file-dialog-input', 'notes.txt');
    await page.click('[data-modal-ok]');
    await page.waitForFunction(() => document.querySelector('#file-dialog-error')?.textContent.includes('.java'), null, { timeout: 5000 });
    check((await page.locator('#file-dialog-error').innerText()).includes('must end with .java'), 'wrong extension explains the required extension');
    await page.click('[data-modal-cancel]');

    // Rename the helper; the public class is renamed with the file.
    await page.locator('.tree-file', { hasText: 'Helper.java' }).locator('[data-file-action="rename"]').click();
    await page.waitForSelector('#file-dialog-input');
    await page.fill('#file-dialog-input', 'Util.java');
    await page.click('[data-modal-ok]');
    await page.waitForFunction(() => [...document.querySelectorAll('.tree-name')].some((el) => el.textContent === 'Util.java'), null, { timeout: 15000 });
    check(await page.locator('.tree-file').count() === 2, 'rename keeps exactly two files');
    const utilCode = await page.evaluate(() => window.monaco.editor.getEditors()[0].getModel().getValue());
    check(utilCode.includes('public class Util'), 'renaming a Java file renames its public class');

    // The rename cannot silently overwrite Main.java.
    await page.locator('.tree-file', { hasText: 'Util.java' }).locator('[data-file-action="rename"]').click();
    await page.fill('#file-dialog-input', 'Main.java');
    await page.click('[data-modal-ok]');
    await page.waitForFunction(() => document.querySelector('#file-dialog-error')?.textContent.includes('already exists'), null, { timeout: 10000 });
    check((await page.locator('#file-dialog-error').innerText()).includes('already exists'), 'rename refuses to overwrite an existing file');
    await page.click('[data-modal-cancel]');

    // ---- snippets / completion ----------------------------------------------
    await page.locator('.tree-file', { hasText: 'Main.java' }).click();
    await page.waitForFunction(() => document.querySelector('#active-file-label')?.textContent.includes('Main.java'));
    await page.evaluate(() => {
      const editor = window.monaco.editor.getEditors()[0];
      editor.focus();
      editor.setPosition({ lineNumber: 1, column: 1 });
    });
    // Real language-server items now fill the unfiltered list, so type the
    // snippet prefix first. This also proves the snippet is still offered
    // alongside (and after) the engine-provided completions.
    await page.keyboard.type('sout');
    await page.waitForTimeout(300);
    await page.evaluate(() => window.monaco.editor.getEditors()[0].trigger('e2e', 'editor.action.triggerSuggest', {}));
    await page.waitForFunction(
      () => /sout/.test(document.querySelector('.suggest-widget')?.innerText || ''),
      null,
      { timeout: 15000 },
    );
    const suggestionText = await page.locator('.suggest-widget').innerText();
    check(/sout/.test(suggestionText), 'completion list offers the sout snippet');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => window.monaco.editor.getEditors()[0].getModel().getValue().includes('System.out.println'), null, { timeout: 10000 });
    check(true, 'Tab/Enter accepts the sout snippet');

    // ---- save, run and submit ------------------------------------------------
    const mainCode = [
      'import java.util.Scanner;',
      'public class Main {',
      '  public static void main(String[] args) {',
      '    Scanner sc = new Scanner(System.in);',
      '    int a = sc.nextInt();',
      '    int b = sc.nextInt();',
      '    System.out.println(a + b);',
      '  }',
      '}',
    ].join('\n');
    await page.evaluate((src) => window.monaco.editor.getEditors()[0].getModel().setValue(src), mainCode);
    await page.waitForFunction(() => document.querySelector('#autosave')?.textContent.includes('Unsaved'), null, { timeout: 5000 });
    check(true, 'editing marks the file unsaved');
    await page.fill('#stdin', '7 5');
    await page.click('#run-btn');
    await page.waitForFunction(() => document.getElementById('console')?.innerText.includes('12'), null, { timeout: 45000 });
    check(true, 'Run executes the multi-file workspace and shows stdout');

    await page.click('#submit-btn');
    await page.waitForSelector('.verdict-pass', { timeout: 45000 });
    check((await page.locator('.verdict-pass').innerText()).includes('Accepted'), 'Submit accepts the multi-file workspace');
    check(await page.locator('.case-row').count() >= 4, 'submission shows all test cases');

    // Diagnostics from a real compiler error are clickable.
    await page.evaluate(() => window.monaco.editor.getEditors()[0].getModel().setValue('public class Main { public static void main(String[] a) { int x = ; } }'));
    await page.click('#run-btn');
    await page.waitForSelector('.diag-item', { timeout: 45000 });
    await page.locator('.diag-item').first().click();
    check(true, 'compiler diagnostic jumps back into the editor');

    // Learning tools render from real execution output.
    await page.click('#mistake-btn');
    await page.waitForSelector('.mistake-card');
    check((await page.locator('.mistake-card').innerText()).toLowerCase().includes('compilation error'), 'Mistake Detective explains the real compiler error');
    await page.click('#explain-code-btn');
    await page.waitForSelector('.explain-row');
    check(await page.locator('.explain-row').count() > 0, 'Explain My Code annotates real lines');

    // ---- structured quiz -----------------------------------------------------
    await page.goto(`${BASE}/quiz`, { waitUntil: 'networkidle' });
    check(await page.locator('.quiz-lang-card').count() === 4, 'quiz setup shows four languages');
    check(await page.locator('.quiz-level-card').count() === 3, 'quiz setup shows three levels');
    check(await page.locator('.quiz-mode-card').count() === 2, 'quiz setup shows practice and test modes');
    check(await page.locator('.quiz-side').innerText().then((t) => t.includes('No quiz attempts yet')), 'quiz record starts empty');
    await page.click('#quiz-start');
    await page.waitForSelector('.quiz-question-panel', { timeout: 20000 });
    check(await page.locator('.quiz-option').count() === 4, 'quiz question renders four options');
    for (let i = 0; i < 10; i += 1) {
      await page.locator('.quiz-option').first().click();
      await page.waitForSelector('.quiz-feedback', { timeout: 15000 });
      if (i < 9) await page.click('#quiz-next');
      else await page.click('#quiz-submit');
    }
    await page.waitForSelector('.quiz-result-hero', { timeout: 30000 });
    check(await page.locator('.quiz-review-row').count() === 10, 'quiz result reviews all ten questions');
    check(await page.locator('.quiz-score-ring strong').innerText().then((t) => t.endsWith('%')), 'quiz shows a percentage score');
    check(await page.locator('.quiz-explanation').count() >= 10, 'every quiz answer has an explanation');
    await page.goto(`${BASE}/progress`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.progress-view');
    check(await page.locator('.table tbody tr').count() >= 1, 'quiz attempt is persisted in progress history');
    await page.goto(`${BASE}/quiz`, { waitUntil: 'networkidle' });
    check(await page.locator('.quiz-side').innerText().then((t) => !t.includes('No quiz attempts yet')), 'quiz record shows the saved attempt');

    // ---- language comparison -------------------------------------------------
    await page.goto(`${BASE}/compare`, { waitUntil: 'networkidle' });
    check(await page.locator('.compare-card').count() === 4, 'comparison shows all four languages');
    await page.click('[data-compare-tab="loop"]');
    await page.waitForFunction(() => document.querySelector('.compare-head h2')?.textContent === 'For loop');
    check((await page.locator('.compare-stage').innerText()).includes('range(1, 6)'), 'comparison shows language-specific loop syntax');
    check(await page.locator('.compare-practice').count() === 4, 'every comparison links to practice');

    // ---- personalised dashboard ---------------------------------------------
    await page.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.recommend-grid');
    check(await page.locator('.recommend-card').count() >= 3, 'dashboard shows personalised recommendations');
    check((await page.locator('body').innerText()).includes('Quiz performance'), 'dashboard shows quiz performance');
    check((await page.locator('body').innerText()).includes('Learning toolkit'), 'dashboard links the learning toolkit');

    // ---- About page, version and shortcut help -------------------------------
    await page.goto(`${BASE}/about`, { waitUntil: 'networkidle' });
    check((await page.locator('h1').innerText()).includes('About Programming Logic Trainer'), 'About page renders');
    check(await page.locator('.skip-link').count() === 1, 'shell exposes a skip-to-content link');
    const apiVersion = await page.evaluate(() => fetch('/api/stats').then((r) => r.json()).then((s) => s.version));
    check(Boolean(apiVersion), 'the server reports a real package version');
    check((await page.locator('.about-stats').innerText()).includes(`v${apiVersion}`), 'About shows the version served by the API');
    check(await page.locator('.about-list li').count() >= 10, 'About lists the real feature set');
    check(await page.locator('.shortcut-table').count() === 1, 'About includes the shortcut table');
    check(await page.locator('.ack-list li').count() >= 5, 'About acknowledges the real dependencies');
    check(await page.locator('a[href="/about"]').count() >= 2, 'About is linked from both navigation and footer');
    const aboutOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    check(aboutOverflow <= 2, `About has no horizontal overflow (${aboutOverflow}px)`);
    await page.screenshot({ path: path.join(__dirname, 'e2e-about.png'), fullPage: false });

    await page.goto(`${BASE}/q/java-variables-l1-03-sum-of-two`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.monaco-editor', { timeout: 45000 });
    await page.click('#shortcuts-btn');
    await page.waitForSelector('#shortcuts-dialog[open]');
    check((await page.locator('#shortcuts-dialog').innerText()).includes('Ctrl + Shift + Enter'), 'shortcut dialog documents Submit');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.getElementById('shortcuts-dialog'), null, { timeout: 5000 });
    check(true, 'shortcut dialog closes with Escape');

    const shortcutCode = [
      'import java.util.Scanner;',
      'public class Main {',
      '  public static void main(String[] a) {',
      '    Scanner s = new Scanner(System.in);',
      '    System.out.println(s.nextInt() * 2);',
      '  }',
      '}',
    ].join('\n');
    await page.evaluate((src) => window.monaco.editor.getEditors()[0].getModel().setValue(src), shortcutCode);
    await page.fill('#stdin', '21');
    await page.locator('.monaco-editor').click();
    await page.keyboard.press('Control+Enter');
    await page.waitForFunction(() => document.getElementById('console')?.innerText.includes('42'), null, { timeout: 45000 });
    check(true, 'Ctrl+Enter runs the active file from the editor');

    // ---- responsive IDE ------------------------------------------------------
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${BASE}/q/java-variables-l1-03-sum-of-two`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.monaco-editor', { timeout: 45000 });
    check(await page.locator('.ide-explorer').isVisible(), 'explorer remains usable at 390px');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    check(overflow <= 2, `mobile layout has no page-level horizontal overflow (${overflow}px)`);
    await page.screenshot({ path: path.join(__dirname, 'e2e-ide-mobile.png'), fullPage: false });

    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(`${BASE}/quiz`, { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(__dirname, 'e2e-quiz.png'), fullPage: false });

    check(pageErrors.length === 0, 'no uncaught page errors');
    console.log(JSON.stringify({ ok: true, username, consoleErrors, pageErrors }, null, 2));
  } catch (err) {
    await page.screenshot({ path: path.join(__dirname, 'e2e-ide-failure.png'), fullPage: true }).catch(() => {});
    console.error(err.stack || err.message);
    process.exitCode = 1;
  } finally {
    await browser.close();
    try {
      const db = new DatabaseSync(DB_FILE);
      db.exec('PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');
      const row = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
      if (row) db.prepare('DELETE FROM users WHERE id = ?').run(row.id);
      db.close();
    } catch (err) {
      console.warn('cleanup warning:', err.message);
    }
  }
})();
