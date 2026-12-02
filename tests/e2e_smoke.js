'use strict';
/**
 * Real-browser smoke test for frontend v2 + API + Java execution.
 * Uses the locally installed Chrome via Playwright's executablePath.
 * Run: node tests/e2e_smoke.js
 */
const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const CHROME = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  const stamp = Date.now().toString().slice(-8);
  const username = `e2e${stamp}`;
  const password = 'E2ePass123!';
  const consoleErrors = [];
  const pageErrors = [];
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  // Give each run its own trusted-proxy client address so the fixed-window
  // login/registration limiters cannot make repeated local test runs flaky.
  const testIp = `198.51.100.${1 + Math.floor(Math.random() * 200)}`;
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    extraHTTPHeaders: { 'x-forwarded-for': testIp },
  });
  const page = await context.newPage();
  page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });
  page.on('pageerror', (err) => pageErrors.push(String(err)));

  const check = (condition, label) => {
    if (!condition) throw new Error(`FAIL: ${label}`);
    console.log(`ok - ${label}`);
  };

  try {
    await page.goto(BASE, { waitUntil: 'networkidle' });
    check((await page.title()).includes('Programming Logic Trainer'), 'landing title');
    check(await page.locator('.lang-card').count() === 4, 'landing shows 4 language cards');
    check(await page.locator('.hero-stat').count() >= 3, 'hero stats render');

    await page.goto(`${BASE}/login.html`, { waitUntil: 'networkidle' });
    check(new URL(page.url()).pathname === '/login' && await page.locator('#auth-form').count() === 1,
      'legacy login URL redirects to the current login page');

    await page.goto(`${BASE}/register`, { waitUntil: 'networkidle' });
    const signupPassword = page.locator('#password');
    const signupToggle = page.locator('[data-password-toggle="password"]');
    check(await signupPassword.getAttribute('type') === 'password', 'signup password hidden by default');
    check(await signupToggle.getAttribute('aria-label') === 'Show password', 'signup toggle announces Show password');
    await signupToggle.click();
    check(await signupPassword.getAttribute('type') === 'text', 'signup toggle reveals password');
    check(await signupToggle.getAttribute('aria-label') === 'Hide password', 'signup toggle announces Hide password');
    check(await signupToggle.getAttribute('aria-pressed') === 'true', 'signup toggle exposes pressed state');
    check(await page.locator('.password-toggle .icon-eye-off').isVisible() && !(await page.locator('.password-toggle .icon-eye').isVisible()), 'signup toggle swaps to crossed-eye icon');
    check(await page.evaluate(() => document.activeElement && document.activeElement.id === 'password'), 'signup toggle keeps focus in password field');
    check(new URL(page.url()).pathname === '/register', 'signup toggle does not submit the form');
    await signupToggle.click();
    check(await signupPassword.getAttribute('type') === 'password', 'signup toggle hides password again');
    check(await page.locator('.password-toggle .icon-eye').isVisible() && !(await page.locator('.password-toggle .icon-eye-off').isVisible()), 'signup toggle swaps back to open-eye icon');
    await page.fill('#username', username);
    await page.fill('#email', `${username}@example.com`);
    await page.fill('#password', password);
    await Promise.all([page.waitForURL('**/dashboard'), page.click('#auth-submit')]);
    await page.waitForSelector('.dash-grid');
    check((await page.locator('h1').first().innerText()).toLowerCase().includes('good'), 'dashboard greeting after register');

    await page.click('#logout-btn');
    await page.waitForURL(`${BASE}/`);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
    const loginPassword = page.locator('#password');
    const loginToggle = page.locator('[data-password-toggle="password"]');
    check(await loginPassword.getAttribute('type') === 'password', 'login password hidden by default');
    await loginToggle.click();
    check(await loginPassword.getAttribute('type') === 'text', 'login toggle reveals password on mobile');
    check(await page.evaluate(() => document.activeElement && document.activeElement.id === 'password'), 'login toggle keeps focus on mobile');
    const inputBox = await loginPassword.boundingBox();
    const toggleBox = await loginToggle.boundingBox();
    check(Boolean(inputBox && toggleBox) && toggleBox.x >= inputBox.x && toggleBox.x + toggleBox.width <= inputBox.x + inputBox.width + 1,
      'mobile toggle sits inside the password input');
    await loginToggle.click();
    check(await loginPassword.getAttribute('type') === 'password', 'login toggle hides password again');
    await page.fill('#username', username);
    await page.fill('#password', 'WrongPass123!');
    await page.click('#auth-submit');
    await page.waitForSelector('#auth-error:not(.hidden)');
    check((await page.locator('#auth-error').innerText()).includes('Invalid username or password'), 'invalid login still rejected');
    await page.fill('#username', username.toUpperCase());
    await page.fill('#password', password);
    await Promise.all([page.waitForURL('**/dashboard'), page.click('#auth-submit')]);
    await page.waitForSelector('.dash-grid');
    check((await page.locator('h1').first().innerText()).toLowerCase().includes('good'), 'uppercase username login succeeds');
    await page.setViewportSize({ width: 1440, height: 1000 });

    await page.goto(`${BASE}/l/java`, { waitUntil: 'networkidle' });
    check(await page.locator('.topic-card').count() === 16, 'Java language page shows 16 topics');
    await page.locator('.topic-card').first().click();
    await page.waitForURL('**/t/java-variables');
    await page.waitForFunction(() => document.querySelectorAll('.q-row').length === 20, null, { timeout: 30000 });
    check(await page.locator('.q-row').count() === 20, 'Java variables topic shows 20 questions');

    await page.goto(`${BASE}/q/java-variables-l1-01-greeting`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.monaco-editor', { timeout: 45000 });
    check(await page.locator('.monaco-editor').isVisible(), 'Monaco editor mounted');
    const javaLanguage = await page.evaluate(() => window.monaco.editor.getModels()[0].getLanguageId());
    check(javaLanguage === 'java', 'Java editor uses the Java language mode');

    await page.evaluate(() => {
      const model = window.monaco.editor.getModels()[0];
      model.setValue('public class Main { public static void main(String[] args) { int x = ; } }');
    });
    await page.click('#run-btn');
    await page.waitForSelector('.diag-item', { timeout: 45000 });
    const diagnosticText = await page.locator('.diag-item').first().innerText();
    check(/Main\.java:\d+:\d+/.test(diagnosticText), 'compiler diagnostics show file, line and column');
    const markerCount = await page.evaluate(() => window.monaco.editor.getModelMarkers({ owner: 'plt-diagnostics' }).length);
    check(markerCount > 0, 'compiler diagnostics mark the failing editor line');

    const code = 'public class Main { public static void main(String[] args) { System.out.println("hello from e2e"); } }';
    await page.evaluate((src) => {
      const model = window.monaco.editor.getModels()[0];
      model.setValue(src);
    }, code);
    await page.click('#run-btn');
    await page.waitForFunction(() => document.getElementById('console')?.innerText.includes('hello from e2e'), null, { timeout: 45000 });
    check(true, 'Run executes Java and shows stdout');

    const solutionResponse = await page.request.get(`${BASE}/api/solution/java-variables-l1-01-greeting`);
    check(solutionResponse.ok(), 'solution endpoint authenticated via browser session');
    const solution = await solutionResponse.json();
    await page.evaluate((src) => {
      const model = window.monaco.editor.getModels()[0];
      model.setValue(src);
    }, solution.code);
    await page.click('#submit-btn');
    await page.waitForSelector('.verdict-pass', { timeout: 45000 });
    check((await page.locator('.verdict-pass').innerText()).includes('Accepted'), 'Submit accepted after running reference solution');
    const markersAfterSubmit = await page.evaluate(() => window.monaco.editor.getModelMarkers({ owner: 'plt-diagnostics' }).length);
    check(markersAfterSubmit === 0, 'diagnostics clear after an accepted submission');

    await page.goto(`${BASE}/q/c-variables-l1-01-read-label-trio`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.monaco-editor', { timeout: 45000 });
    const cLanguage = await page.evaluate(() => window.monaco.editor.getModels()[0].getLanguageId());
    check(cLanguage === 'cpp', 'C editor uses a C/C++ grammar instead of plain text');

    await page.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.stat-grid');
    check((await page.locator('body').innerText()).includes(username), 'dashboard reflects logged-in user');
    check(await page.locator('.table tbody tr').count() > 0, 'dashboard shows recent submission');

    await page.goto(`${BASE}/profile`, { waitUntil: 'networkidle' });
    check((await page.locator('.profile-card').innerText()).includes(username), 'profile page renders user');

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(BASE, { waitUntil: 'networkidle' });
    check(await page.locator('.menu-btn').isVisible(), 'mobile menu button visible at 390px');
    await page.screenshot({ path: path.join(__dirname, 'e2e-mobile.png'), fullPage: false });

    const errors = pageErrors.concat(consoleErrors.filter((e) => !/favicon|Download the React DevTools/i.test(e)));
    if (errors.length) {
      console.log('Browser console/page errors:', errors.slice(0, 10));
    }
    check(pageErrors.length === 0, 'no uncaught page errors');
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(__dirname, 'e2e-landing.png'), fullPage: false });

    console.log(JSON.stringify({ ok: true, username, consoleErrors, pageErrors }, null, 2));
  } catch (err) {
    await page.screenshot({ path: path.join(__dirname, 'e2e-failure.png'), fullPage: true }).catch(() => {});
    console.error(err.stack || err.message);
    process.exit(1);
  } finally {
    await browser.close();
  }
})();
