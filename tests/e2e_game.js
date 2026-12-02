'use strict';
/**
 * Real-browser proof for the Programming Game Arena.
 *
 * Requires a running server and a Chrome/Chromium installation:
 *   node backend/src/index.js
 *   node tests/e2e_game.js
 *
 * Covers the setup screen, 3-player local pass-and-play, turn order, choice
 * feedback, final ranking/review, Play Again rotation, responsive layouts,
 * About content, the untouched online room Arena and a real code round with
 * Monaco, sample execution and server-side scoring.
 */
const { chromium } = require('@playwright/test');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const arenaBank = require('../backend/src/arena_bank');

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const CHROME = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const DATA_DIR = process.env.PLT_DATA_DIR || path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'app.db');
const PASSWORD = 'GameE2e123!';
const stamp = Date.now().toString(36);
const username = `gamee2e${stamp}`.slice(0, 24);
let userId = null;
let passed = 0;

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    extraHTTPHeaders: { 'x-forwarded-for': `198.51.100.${10 + Math.floor(Math.random() * 200)}` },
  });
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  const consoleErrors = [];
  const pageErrors = [];
  page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });
  page.on('pageerror', (err) => pageErrors.push(String(err)));
  page.on('dialog', (dialog) => dialog.accept());

  const check = (condition, label) => {
    if (!condition) throw new Error(`FAIL: ${label}`);
    passed += 1;
    console.log(`ok - ${label}`);
  };
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  const shot = (name) => page.screenshot({ path: path.join(__dirname, name), fullPage: false });

  try {
    await page.goto(`${BASE}/register`, { waitUntil: 'networkidle' });
    await page.fill('#username', username);
    await page.fill('#email', `${username}@game.test`);
    await page.fill('#password', PASSWORD);
    await Promise.all([page.waitForURL('**/dashboard'), page.click('#auth-submit')]);
    const me = await page.evaluate(async () => (await fetch('/api/auth/me', { credentials: 'same-origin' })).json());
    userId = me.user?.id || null;
    check(Boolean(userId), 'throwaway account registered');

    // ---- setup ------------------------------------------------------------
    await page.goto(`${BASE}/arena`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.game-hero');
    check((await page.locator('.game-hero h1').innerText()) === 'Programming Game Arena', 'new Arena setup renders');
    check(await page.locator('[data-game-category]').count() === 5, 'five category choices are visible');
    check(await page.locator('[data-game-language]').count() === 5, 'four languages plus mixed are visible');
    check(await page.locator('[data-game-difficulty]').count() === 3, 'three difficulty levels are visible');
    check(/local pass-and-play/i.test(await page.locator('.game-hero').innerText()), 'local mode is labelled honestly');
    await shot('e2e-game-setup.png');

    await page.click('[data-game-mode="local"]');
    await page.click('[data-game-count="3"]');
    await page.click('[data-game-category="mcq"]');
    await page.click('[data-game-language="mixed"]');
    await page.click('[data-game-difficulty="1"]');
    await page.fill('#game-player-name-1', 'Asha');
    await page.fill('#game-player-name-2', 'Ben');
    await page.fill('#game-player-name-3', 'Chitra');
    await page.click('#game-start');
    await page.waitForURL('**/arena/game/**');
    await page.waitForSelector('.game-question');
    const firstSessionId = new URL(page.url()).pathname.split('/').pop();
    const firstQuestionKey = await page.evaluate(async (sessionId) => {
      const res = await fetch(`/api/game/sessions/${sessionId}`, { credentials: 'same-origin' });
      const data = await res.json();
      return data.question?.key || null;
    }, firstSessionId);
    check(await page.locator('.game-player-card').count() === 3, '3-player game starts with three player cards');
    check((await page.locator('.game-turn-banner').innerText()).includes('Asha'), 'turn indicator starts with Asha');
    check((await page.locator('.game-play-head').innerText()).includes('1 / 5'), 'round counter starts at 1 / 5');
    check(await page.locator('[data-game-choice]').count() >= 2, 'choice options are rendered');
    check(await overflow() <= 0, 'gameplay has no horizontal overflow at 1440px');

    // ---- complete all 15 turns -------------------------------------------
    for (let turn = 0; turn < 15; turn += 1) {
      await page.waitForSelector('[data-game-choice]');
      await page.click('[data-game-choice="0"]');
      await page.click('#game-submit-choice');
      await page.waitForSelector('.game-feedback');
      if (turn === 0) {
        check((await page.locator('.game-feedback-explanation').innerText()).trim().length > 20, 'feedback includes an explanation');
        check((await page.locator('.game-feedback-points').innerText()).includes('+'), 'feedback shows the points awarded');
      }
      await page.click('#game-next');
      if (turn < 14) {
        await page.waitForSelector('[data-game-choice]');
        if (turn === 0) check((await page.locator('.game-turn-banner').innerText()).includes('Ben'), 'turn advances to Ben');
        if (turn === 1) check((await page.locator('.game-turn-banner').innerText()).includes('Chitra'), 'turn advances to Chitra');
      }
    }
    await page.waitForSelector('.game-winner-card');
    check(await page.locator('.game-rank-row').count() === 3, 'results rank all three players');
    check((await page.locator('.game-winner-card h1').innerText()).trim().length > 0, 'results announce a winner or tie');
    check(await page.locator('.game-review').count() === 5, 'results include five round reviews');
    check((await page.locator('.game-winner-card').innerText()).includes('Local pass-and-play'), 'results identify the local mode');
    check(await overflow() <= 0, 'results have no horizontal overflow at 1440px');
    await shot('e2e-game-result.png');

    // ---- responsive results and Play Again --------------------------------
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(150);
    check(await overflow() <= 0, 'results have no horizontal overflow at 390px');
    await shot('e2e-game-result-mobile.png');
    await page.setViewportSize({ width: 1440, height: 1000 });

    await page.click('#game-play-again');
    await page.waitForFunction((oldId) => location.pathname !== `/arena/game/${oldId}`, firstSessionId);
    await page.waitForSelector('.game-question');
    const secondSessionId = new URL(page.url()).pathname.split('/').pop();
    const secondQuestionKey = await page.evaluate(async (sessionId) => {
      const res = await fetch(`/api/game/sessions/${sessionId}`, { credentials: 'same-origin' });
      const data = await res.json();
      return data.question?.key || null;
    }, secondSessionId);
    check(secondSessionId !== firstSessionId, 'Play Again starts a new session');
    check(secondQuestionKey && secondQuestionKey !== firstQuestionKey, 'Play Again uses a different first question');
    await page.evaluate(async (sessionId) => {
      await fetch(`/api/game/sessions/${sessionId}/abandon`, {
        method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: '{}',
      });
    }, secondSessionId);

    // ---- saved statistics -------------------------------------------------
    await page.goto(`${BASE}/arena`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.game-hero');
    check((await page.locator('.game-stats').innerText()).includes('1 finished'), 'the finished game is counted once');
    check(await page.locator('.game-recent-row').count() === 1, 'recent games lists the finished session');
    check((await page.locator('.game-hero').innerText()).includes('best score'), 'the setup shows real record fields');

    // ---- About ------------------------------------------------------------
    await page.goto(`${BASE}/about`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.about-view');
    const aboutText = await page.locator('.about-view').innerText();
    check(aboutText.includes('About Programming Logic Trainer'), 'About names the product correctly');
    check(aboutText.includes('Programming Game Arena'), 'About explains the Game Arena');
    check(aboutText.includes('2–4 players, one device'), 'About explains local pass-and-play');
    check(!aboutText.includes('Java Logic Trainer'), 'About never uses the old Java-only name');
    check(await page.locator('.about-game-panel').count() === 1, 'About includes the dedicated Arena section');
    check(await overflow() <= 0, 'About has no horizontal overflow at 1440px');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(150);
    check(await overflow() <= 0, 'About has no horizontal overflow at 390px');
    await shot('e2e-game-about-mobile.png');
    await page.setViewportSize({ width: 1440, height: 1000 });

    // ---- untouched online room Arena --------------------------------------
    await page.goto(`${BASE}/arena?online=1`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.arena-hero');
    check((await page.locator('.arena-hero h1').innerText()).includes('Online Room Arena'), 'online room Arena still renders at ?online=1');
    check(await page.locator('a[href="/arena"][data-link]').count() >= 1, 'online Arena links back to the main Game Arena');

    // ---- code round with Monaco and server grading ------------------------
    await page.goto(`${BASE}/arena`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.game-hero');
    await page.click('[data-game-category="program"]');
    await page.click('[data-game-language="java"]');
    await page.click('[data-game-difficulty="1"]');
    await page.click('#game-start');
    await page.waitForURL('**/arena/game/**');
    await page.waitForSelector('.game-question');
    const codeSessionId = new URL(page.url()).pathname.split('/').pop();
    const codeState = await page.evaluate(async (sessionId) => (
      await fetch(`/api/game/sessions/${sessionId}`, { credentials: 'same-origin' })
    ).json(), codeSessionId);
    const question = codeState.question;
    check(question.type === 'code', 'program category starts with a code question');
    await page.waitForSelector('.monaco-editor, #game-code-fallback', { timeout: 45000 });
    check(await page.locator('.monaco-editor').count() === 1, 'Monaco editor mounts for the code round');
    check(!('reference' in question), 'the live question does not expose a reference solution');

    let reference = null;
    if (question.source === 'practice') {
      reference = await page.evaluate(async (questionId) => {
        const res = await fetch(`/api/solution/${encodeURIComponent(questionId)}`, { credentials: 'same-origin' });
        const data = await res.json();
        return data.code || null;
      }, question.id);
    } else {
      reference = arenaBank.QUESTIONS[question.id]?.reference || null;
    }
    check(Boolean(reference), 'a correct reference is available to the test');

    await page.evaluate((code) => {
      const models = window.monaco?.editor?.getModels() || [];
      if (!models.length) throw new Error('Monaco model missing');
      models[0].setValue(code);
    }, reference);

    await page.click('#game-run');
    await page.waitForSelector('#game-run-output:not([hidden])');
    const runText = await page.locator('#game-run-output').innerText();
    check(/sample tests passed/.test(runText), 'sample execution reports its result');
    check(!runText.includes('0 /'), 'the reference passes every public sample');
    await page.click('#game-submit-code');
    await page.waitForSelector('.game-feedback');
    const codeFeedback = await page.locator('.game-feedback').innerText();
    check(codeFeedback.includes('All tests passed'), 'the server accepts the reference solution');
    check(codeFeedback.includes('20 / 20 points'), 'the code round awards full points');
    check((await page.locator('.game-feedback-explanation').innerText()).trim().length > 20, 'code feedback includes an explanation');
    check(await overflow() <= 0, 'code round has no horizontal overflow');
    await shot('e2e-game-code.png');

    // Leave the active code game so cleanup is explicit.
    await page.click('#game-exit');
    await page.waitForURL('**/arena');

    check(pageErrors.length === 0, `no page errors (${pageErrors.join(' | ')})`);
    check(consoleErrors.length === 0, `no console errors (${consoleErrors.slice(0, 3).join(' | ')})`);

    console.log(JSON.stringify({ ok: true, checks: passed, username }, null, 2));
  } catch (err) {
    console.error(err.stack || err);
    console.error('page errors:', pageErrors);
    console.error('console errors:', consoleErrors.slice(0, 10));
    process.exitCode = 1;
  } finally {
    await browser.close();
    if (userId) {
      try {
        const db = new DatabaseSync(DB_FILE);
        db.exec('PRAGMA foreign_keys = ON;');
        db.prepare('DELETE FROM users WHERE id = ?').run(userId);
        db.close();
      } catch (err) {
        console.error('cleanup failed:', err.message);
      }
    }
  }
})();
