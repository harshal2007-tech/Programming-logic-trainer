'use strict';
/**
 * Real-browser proof for PLT Logic Arena.
 *
 * Covers the entry page, solo game, all five rounds, Monaco editor, sample run,
 * server-authoritative result/review, mobile layout, 2-player lobby with a real
 * room code, identical questions, SSE updates, winner announcement and
 * unauthorised room access.
 *
 * Requires a running server. Shorten the clock for CI:
 *   $env:PLT_ARENA_TIME_SCALE='0.2'; node backend/src/index.js
 *   node tests/e2e_arena.js
 */
const { chromium } = require('@playwright/test');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const bank = require('../backend/src/arena_bank');

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const CHROME = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const DATA_DIR = process.env.PLT_DATA_DIR || path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'app.db');
const PASSWORD = 'ArenaE2e123!';
const stamp = Date.now().toString(36);
const prefix = `arenae2e${stamp}`;

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const consoleErrors = [];
  const pageErrors = [];
  const contexts = [];
  let passed = 0;

  function check(condition, label) {
    if (!condition) throw new Error(`FAIL: ${label}`);
    passed += 1;
    console.log(`ok - ${label}`);
  }
  const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  const screenshot = async (page, name) => {
    await page.screenshot({ path: path.join(__dirname, name), fullPage: false });
  };

  async function newUserPage(label, viewport = { width: 1440, height: 1000 }) {
    const context = await browser.newContext({
      viewport,
      extraHTTPHeaders: { 'x-forwarded-for': `198.51.100.${20 + Math.floor(Math.random() * 200)}` },
    });
    contexts.push(context);
    const page = await context.newPage();
    page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(`${label}: ${msg.text()}`); });
    page.on('pageerror', (err) => pageErrors.push(`${label}: ${String(err)}`));
    await page.goto(`${BASE}/register`, { waitUntil: 'networkidle' });
    await page.fill('#username', `${prefix}${label}`.slice(0, 24));
    await page.fill('#email', `${prefix}${label}@arena.test`);
    await page.fill('#password', PASSWORD);
    await Promise.all([page.waitForURL('**/dashboard'), page.click('#auth-submit')]);
    await page.waitForSelector('.dash-grid');
    return page;
  }

  async function openArena(page) {
    await page.goto(`${BASE}/arena?online=1`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.arena-hero');
  }

  async function createSolo(page, language = 'java') {
    await openArena(page);
    await page.click(`#arena-language [data-language="${language}"]`);
    await page.click('#arena-create');
    await page.waitForURL('**/arena/room/**');
    await page.waitForSelector('.arena-game-head');
    return new URL(page.url()).pathname.split('/').pop();
  }

  async function waitRound(page, round, timeout = 45000) {
    await page.waitForFunction(
      (value) => document.querySelector('.arena-round-pill')?.textContent.includes(`Round ${value} of 5`),
      round,
      { timeout },
    );
  }

  async function waitResult(page, timeout = 60000) {
    await page.waitForSelector('.arena-winner-card', { timeout });
  }

  async function answerFirst(page) {
    await page.waitForSelector('.arena-option:not([disabled])');
    await page.locator('.arena-option').first().click();
    await page.click('#arena-answer-submit');
  }

  async function submitViaApi(page, roomId, code) {
    const result = await page.evaluate(async ({ id, source }) => {
      const res = await fetch(`/api/arena/rooms/${id}/submit`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: source }),
      });
      return { status: res.status, body: await res.json().catch(() => null) };
    }, { id: roomId, source: code });
    check(result.status === 200, `API submission accepted (${result.status})`);
    return result.body;
  }

  async function currentQuestion(page, roomId) {
    const state = await page.evaluate(async (id) => {
      const res = await fetch(`/api/arena/rooms/${id}`, { credentials: 'same-origin' });
      return res.ok ? res.json() : null;
    }, roomId);
    check(Boolean(state?.question?.id), 'live room state exposes the current question id');
    return bank.getQuestion(state.question.id);
  }

  try {
    /* ====================================================================
     * Solo desktop flow
     * ================================================================== */
    const solo = await newUserPage('solo');
    await openArena(solo);
    check(await solo.locator('.arena-round-card').count() === 5, 'entry page shows five rounds');
    check(await solo.locator('.arena-choice').count() === 5, 'entry page offers four languages plus mixed');
    check(await solo.locator('#arena-create').isVisible(), 'create-game action is visible');
    check(await solo.locator('#arena-join').isVisible(), 'join-room action is visible');
    check(await solo.locator('.nav-link.active').innerText() === 'Game Arena', 'Game Arena is the active navigation item');
    check(await overflow(solo) <= 1, 'entry page has no horizontal overflow at 1440px');

    const soloRoomId = await createSolo(solo, 'java');
    check(Boolean(soloRoomId), 'solo room created and opened');
    await solo.waitForSelector('.arena-option');
    check(await solo.locator('.arena-option').count() === 4, 'MCQ round shows four options');
    check((await solo.locator('.arena-round-pill').innerText()).includes('MCQ Challenge'), 'round 1 is the MCQ challenge');
    check((await solo.locator('#arena-timer').innerText()).match(/\d+:\d\d/) !== null, 'server timer is displayed');
    check(await solo.locator('.arena-player').count() === 1, 'solo leaderboard shows one player');
    await screenshot(solo, 'e2e-arena-round1.png');

    await answerFirst(solo);
    await waitRound(solo, 2);
    check((await solo.locator('.arena-round-pill').innerText()).includes('Output Prediction'), 'round 2 is output prediction');
    await solo.waitForSelector('.arena-code');
    check((await solo.locator('.arena-code').innerText()).includes('int x = 5'), 'output round shows the program snippet');
    await answerFirst(solo);

    await waitRound(solo, 3);
    await solo.waitForSelector('.monaco-editor', { timeout: 45000 });
    check(await solo.locator('.monaco-editor').isVisible(), 'round 3 mounts the Monaco editor');
    const editorLanguage = await solo.evaluate(() => window.monaco.editor.getModels()[0].getLanguageId());
    check(editorLanguage === 'java', 'round 3 editor uses the Java language mode');
    const round3Content = await solo.content();
    check(!round3Content.includes('5050'), 'hidden debug test data is not sent to the browser');
    check(!round3Content.includes('for (int i = 1; i <= n; i++)'), 'reference solution is not sent while the round is live');
    check((await solo.locator('.arena-public-tests').innerText()).includes('Visible sample tests'), 'public sample tests are shown');
    await solo.waitForSelector('#arena-run:not([disabled])', { timeout: 45000 });
    await solo.click('#arena-run');
    await solo.waitForSelector('#arena-run-output:not([hidden]) .arena-case', { timeout: 45000 });
    check(await solo.locator('#arena-run-output .arena-case').count() === 3, 'sample run evaluates the three public tests');
    await screenshot(solo, 'e2e-arena-editor.png');
    const soloDebug = await currentQuestion(solo, soloRoomId);
    check(soloDebug.round === 3, 'live state identifies the debugging question');
    await submitViaApi(solo, soloRoomId, soloDebug.reference);

    await waitRound(solo, 4);
    await solo.waitForSelector('.monaco-editor', { timeout: 45000 });
    await solo.waitForSelector('#arena-submit:not([disabled])', { timeout: 45000 });
    check((await solo.locator('.arena-round-pill').innerText()).includes('Logic Building'), 'round 4 is logic building');
    const soloLogic = await currentQuestion(solo, soloRoomId);
    check(soloLogic.round === 4, 'live state identifies the logic question');
    await submitViaApi(solo, soloRoomId, soloLogic.reference);

    await waitRound(solo, 5);
    await solo.waitForSelector('.monaco-editor', { timeout: 45000 });
    await solo.waitForSelector('#arena-submit:not([disabled])', { timeout: 45000 });
    check((await solo.locator('.arena-round-pill').innerText()).includes('Final Coding Challenge'), 'round 5 is the final coding challenge');
    const soloCoding = await currentQuestion(solo, soloRoomId);
    check(soloCoding.round === 5, 'live state identifies the final coding question');
    await submitViaApi(solo, soloRoomId, soloCoding.reference);

    await waitResult(solo);
    check((await solo.locator('.arena-winner-card').innerText()).includes('You win!'), 'solo winner card announces the win');
    check(await solo.locator('.arena-podium-row').count() === 1, 'result leaderboard contains the solo player');
    check(await solo.locator('.arena-review').count() === 5, 'result includes a review for all five rounds');
    const reviewText = await solo.locator('.arena-review').nth(2).textContent();
    check(reviewText.includes('Reference solution'), 'round review reveals the reference solution after the game');
    check(reviewText.includes('i <= n'), 'debugging review explains the correct fix');
    const scoreText = await solo.locator('.arena-result-stats strong').first().innerText();
    check(Number(scoreText) > 0, 'result shows a positive final score');
    check(await solo.locator('#arena-play-again').isVisible(), 'play-again action is visible');
    check(await solo.locator('a[href="/dashboard"]').count() >= 1, 'dashboard navigation is available');
    await screenshot(solo, 'e2e-arena-result.png');

    await solo.setViewportSize({ width: 390, height: 844 });
    await solo.waitForTimeout(400);
    const mobileOverflow = await overflow(solo);
    if (mobileOverflow > 1) {
      const detail = await solo.evaluate(() => {
        const pick = (sel) => {
          const element = document.querySelector(sel);
          if (!element) return null;
          const rect = element.getBoundingClientRect();
          const css = getComputedStyle(element);
          return {
            left: Math.round(rect.left), right: Math.round(rect.right), width: Math.round(rect.width),
            cssWidth: css.width, gridCols: css.gridTemplateColumns, minWidth: css.minWidth,
            display: css.display, overflowX: css.overflowX, padding: css.padding,
          };
        };
        return {
          innerWidth: window.innerWidth,
          clientWidth: document.documentElement.clientWidth,
          scrollWidth: document.documentElement.scrollWidth,
          bodyScrollWidth: document.body.scrollWidth,
          media900: matchMedia('(max-width: 900px)').matches,
          media760: matchMedia('(max-width: 760px)').matches,
          viewCount: document.querySelectorAll('.view').length,
          monaco: document.querySelectorAll('.monaco-editor').length,
          appClass: document.getElementById('app')?.className,
          app: pick('#app'),
          view: pick('.arena-result-view'),
          grid: pick('.arena-result-grid'),
          podium: pick('.arena-podium-panel'),
          summary: pick('.arena-result-summary'),
          winner: pick('.arena-winner-card'),
          topbar: pick('.topbar'),
          offenders: [...document.querySelectorAll('*')]
            .map((element) => ({
              tag: element.tagName.toLowerCase(),
              cls: element.className && typeof element.className === 'string' ? element.className : '',
              right: Math.round(element.getBoundingClientRect().right),
              width: Math.round(element.getBoundingClientRect().width),
              text: (element.textContent || '').trim().slice(0, 60),
            }))
            .filter((item) => item.right > window.innerWidth + 1)
            .slice(0, 12),
        };
      });
      console.log('mobile overflow', mobileOverflow, JSON.stringify(detail, null, 2));
    }
    check(mobileOverflow <= 1, 'result page has no horizontal overflow at 390px');
    check(await solo.locator('.arena-winner-card').isVisible(), 'winner card remains visible on mobile');
    await screenshot(solo, 'e2e-arena-mobile-result.png');
    await solo.setViewportSize({ width: 1440, height: 1000 });
    await solo.click('#arena-play-again');
    await solo.waitForURL('**/arena?**');
    await solo.waitForSelector('.arena-hero');
    check(true, 'play again returns to the Arena setup');

    /* ====================================================================
     * Two-player lobby and game
     * ================================================================== */
    const host = await newUserPage('host');
    const guest = await newUserPage('guest');
    const outsider = await newUserPage('outsider');

    await openArena(host);
    await host.click('#arena-mode [data-mode="multi"]');
    await host.click('#arena-player-count [data-players="2"]');
    await host.click('#arena-create');
    await host.waitForURL('**/arena/room/**');
    await host.waitForSelector('.arena-lobby-main');
    const roomId = new URL(host.url()).pathname.split('/').pop();
    const code = (await host.locator('#arena-code').innerText()).trim();
    check(code.length === 6, 'lobby shows a six-character room code');
    check(await host.locator('.arena-player').count() === 1, 'host is alone in the lobby');

    await openArena(guest);
    await guest.fill('#arena-code-input', code);
    await guest.click('#arena-join');
    await guest.waitForURL('**/arena/room/**');
    await guest.waitForSelector('.arena-lobby-main');
    await host.waitForFunction(() => document.querySelectorAll('.arena-player').length === 2);
    await guest.waitForFunction(() => document.querySelectorAll('.arena-player').length === 2);
    check(await host.locator('.arena-player').count() === 2, 'host sees both lobby players');
    check(await guest.locator('.arena-player').count() === 2, 'guest sees both lobby players');
    check(await guest.locator('#arena-start').count() === 0, 'only the host can start the game');
    check(await guest.locator('#arena-leave').isVisible(), 'guest can leave the lobby');
    await guest.setViewportSize({ width: 390, height: 844 });
    await guest.waitForTimeout(400);
    check(await overflow(guest) <= 1, 'lobby has no horizontal overflow at 390px');
    await guest.setViewportSize({ width: 1440, height: 1000 });

    await outsider.goto(`${BASE}/arena/room/${roomId}`, { waitUntil: 'networkidle' });
    await outsider.waitForSelector('.auth-card');
    check((await outsider.locator('.auth-card').innerText()).includes('Room unavailable'), 'unauthorised user cannot open the room');
    await outsider.goto(`${BASE}/arena?online=1`, { waitUntil: 'networkidle' });
    await outsider.waitForSelector('.arena-hero');

    await host.waitForSelector('#arena-start:not([disabled])');
    await host.click('#arena-start');
    await host.waitForSelector('.arena-game-head');
    await guest.waitForSelector('.arena-game-head');
    const countdownVisible = await host.locator('#arena-countdown').isVisible();
    if (countdownVisible) check(true, 'a short server countdown is shown');
    else console.log('ok - countdown finished before the assertion (server timer still governs the round)');
    await host.waitForSelector('.arena-option');
    await guest.waitForSelector('.arena-option');
    const hostQuestion = await host.locator('.arena-question h2').innerText();
    const guestQuestion = await guest.locator('.arena-question h2').innerText();
    check(hostQuestion === guestQuestion, 'both players receive the same question');
    check((await host.locator('.arena-round-pill').innerText()).includes('MCQ Challenge'), 'multiplayer starts at round 1');

    await answerFirst(host);
    await answerFirst(guest);
    await waitRound(host, 2);
    await waitRound(guest, 2);
    check((await host.locator('.arena-question h2').innerText()) === (await guest.locator('.arena-question h2').innerText()),
      'both players receive the same round 2 question');
    await answerFirst(host);
    await answerFirst(guest);

    await waitRound(host, 3);
    await waitRound(guest, 3);
    await host.waitForSelector('.monaco-editor', { timeout: 45000 });
    await guest.waitForSelector('.monaco-editor', { timeout: 45000 });
    await host.waitForSelector('#arena-submit:not([disabled])', { timeout: 45000 });
    await guest.waitForSelector('#arena-submit:not([disabled])', { timeout: 45000 });
    check(true, 'both players get the coding editor');
    await host.setViewportSize({ width: 390, height: 844 });
    await host.waitForTimeout(400);
    check(await overflow(host) <= 1, 'live coding round has no horizontal overflow at 390px');
    await host.setViewportSize({ width: 1440, height: 1000 });

    const debugQuestion = await currentQuestion(host, roomId);
    check(debugQuestion.round === 3, 'host live state identifies the debugging question');
    await Promise.all([
      submitViaApi(host, roomId, debugQuestion.reference),
      submitViaApi(guest, roomId, debugQuestion.reference),
    ]);
    await waitRound(host, 4);
    await waitRound(guest, 4);
    await host.waitForSelector('#arena-submit:not([disabled])', { timeout: 45000 });
    await guest.waitForSelector('#arena-submit:not([disabled])', { timeout: 45000 });
    const logicQuestion = await currentQuestion(host, roomId);
    check(logicQuestion.round === 4, 'host live state identifies the logic question');
    await Promise.all([
      submitViaApi(host, roomId, logicQuestion.reference),
      submitViaApi(guest, roomId, logicQuestion.reference),
    ]);
    await waitRound(host, 5);
    await waitRound(guest, 5);
    await host.waitForSelector('#arena-submit:not([disabled])', { timeout: 45000 });
    await guest.waitForSelector('#arena-submit:not([disabled])', { timeout: 45000 });
    const codingQuestion = await currentQuestion(host, roomId);
    check(codingQuestion.round === 5, 'host live state identifies the final coding question');
    const simultaneous = await Promise.all([
      submitViaApi(host, roomId, codingQuestion.reference),
      submitViaApi(guest, roomId, codingQuestion.reference),
    ]);
    check(simultaneous.every((result) => result && result.ok), 'simultaneous final submissions are both scored');

    await waitResult(host);
    await waitResult(guest);
    check(await host.locator('.arena-podium-row').count() === 2, 'multiplayer leaderboard contains two players');
    check(await host.locator('.arena-review').count() === 5, 'multiplayer result includes five reviews');
    check((await host.locator('.arena-winner-card').innerText()).match(/wins!|tie/) !== null, 'winner or tie is announced');
    check(await guest.locator('.arena-podium-row').count() === 2, 'guest also sees the final leaderboard');
    await screenshot(host, 'e2e-arena-multi-result.png');

    check(pageErrors.length === 0, `no uncaught page errors (${pageErrors.join(' | ')})`);
    const relevantConsoleErrors = consoleErrors.filter((line) => !/ERR_INCOMPLETE_CHUNKED_ENCODING|net::ERR_ABORTED/i.test(line)
      && !/^outsider: Failed to load resource: the server responded with a status of 404/i.test(line));
    check(relevantConsoleErrors.length === 0, `no browser console errors (${relevantConsoleErrors.join(' | ')})`);

    console.log(JSON.stringify({ ok: true, checks: passed, roomId, code, prefix }, null, 2));
  } finally {
    await browser.close().catch(() => {});
    try {
      const db = new DatabaseSync(DB_FILE);
      db.exec('PRAGMA foreign_keys = ON;');
      const removed = db.prepare('DELETE FROM users WHERE username LIKE ?').run(`${prefix}%`);
      db.close();
      if (removed.changes) console.log(`cleaned up ${removed.changes} test users`);
    } catch (err) {
      console.error('cleanup failed:', err.message);
    }
  }
})().catch((err) => {
  console.error(err.stack || err.message);
  process.exitCode = 1;
});
