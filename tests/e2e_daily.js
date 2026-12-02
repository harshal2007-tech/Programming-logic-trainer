'use strict';
/**
 * Real-browser proof for the Daily Challenge.
 *
 * Requires a running server and Chrome/Chromium:
 *   PLT_DATA_DIR=... PORT=3100 node backend/src/index.js
 *   PLT_DATA_DIR=... node tests/e2e_daily.js
 *
 * Covers the Arena preview card, the shared five-question set, start/resume,
 * choice and code answers, scoring, result review, leaderboard, history,
 * audio mute/volume/music persistence, stop-on-leave and mobile layout.
 */
const { chromium } = require('@playwright/test');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const bank = require('../backend/src/game_bank');
const daily = require('../backend/src/daily');

const BASE = process.env.BASE_URL || 'http://localhost:3100';
const CHROME = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const DATA_DIR = process.env.PLT_DATA_DIR || path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'app.db');
const PASSWORD = 'DailyE2e123!';
const stamp = Date.now().toString(36);
const username = `dailye2e${stamp}`.slice(0, 24);
const today = daily.__test.indianDateKey();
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
  const settle = async () => {
    await page.waitForTimeout(650);
    // Infinite ambience animations (the pulsing daily badge) never finish, so
    // wait for finite animations only, with a hard cap so screenshots cannot
    // hang a test run.
    await page.evaluate(() => Promise.race([
      Promise.all(document.getAnimations()
        .filter((animation) => {
          const timing = animation.effect?.getComputedTiming?.();
          return timing && Number.isFinite(timing.endTime);
        })
        .map((animation) => animation.finished.catch(() => {}))),
      new Promise((resolve) => { setTimeout(resolve, 1500); }),
    ]));
  };
  const shot = async (name) => {
    await settle();
    await page.screenshot({ path: path.join(__dirname, name), fullPage: false });
  };

  try {
    await page.goto(`${BASE}/register`, { waitUntil: 'networkidle' });
    await page.fill('#username', username);
    await page.fill('#email', `${username}@daily.test`);
    await page.fill('#password', PASSWORD);
    await Promise.all([page.waitForURL('**/dashboard'), page.click('#auth-submit')]);
    const me = await page.evaluate(async () => (await fetch('/api/auth/me', { credentials: 'same-origin' })).json());
    userId = me.user?.id || null;
    check(Boolean(userId), 'throwaway account registered');

    // ---- Arena preview + existing Arena regression ------------------------
    await page.goto(`${BASE}/arena`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.game-hero');
    check((await page.locator('.game-hero h1').innerText()) === 'Programming Game Arena', 'existing Arena setup still renders');
    check(await page.locator('#game-start').count() === 1, 'existing game start control is intact');
    await page.waitForSelector('.daily-preview');
    const previewText = await page.locator('.daily-preview').innerText();
    check(/Daily Challenge/i.test(previewText), 'daily preview card is visible on the Arena');
    check(await page.locator('[data-audio-controls]').count() >= 1, 'audio controls are mounted');
    await shot('e2e-daily-preview.png');

    await page.click('.daily-preview a[href="/arena/daily"]');
    await page.waitForSelector('.daily-intro-view');
    check(await page.locator('.daily-slot-list li').count() === 5, 'the day mix shows exactly five slots');
    check(await page.locator('#daily-start').count() === 1, 'the start control is available');
    check(/Asia\/Kolkata|IST/.test(await page.locator('.daily-intro-view').innerText()), 'the page states the Indian-time reset');
    await shot('e2e-daily-intro.png');

    await page.click('#daily-start');
    await page.waitForSelector('.daily-play-view');
    check(await page.locator('.daily-dots .daily-dot').count() === 5, 'the progress strip shows five questions');
    check((await page.locator('.daily-play-view').innerText()).includes('1 / 5'), 'the first question is open');

    const db = new DatabaseSync(DB_FILE, { readOnly: true });
    const rows = db.prepare('SELECT position, question_key FROM daily_challenge_questions WHERE challenge_date = ? ORDER BY position').all(today);
    db.close();
    check(rows.length === 5, 'the server stored five questions for today');
    const questions = rows.map((row) => bank.getQuestion(row.question_key));
    check(questions.every(Boolean), 'every stored question resolves in the bank');

    for (let index = 0; index < questions.length; index += 1) {
      const question = questions[index];
      if (question.type === 'choice') {
        await page.waitForSelector('.game-options');
        await page.click(`[data-game-choice="${question.answer}"]`);
        await page.click('#game-submit-choice');
      } else {
        await page.waitForSelector('.monaco-editor, #game-code-fallback', { timeout: 45000 });
        await page.waitForFunction(() => (window.monaco?.editor?.getModels() || []).length > 0, null, { timeout: 45000 }).catch(() => {});
        await page.evaluate((code) => {
          const models = window.monaco?.editor?.getModels() || [];
          if (models.length) {
            models[0].setValue(code);
            return;
          }
          const fallback = document.getElementById('game-code-fallback');
          if (fallback) {
            fallback.value = code;
            fallback.dispatchEvent(new Event('input', { bubbles: true }));
            return;
          }
          throw new Error('Code editor missing');
        }, question.reference);
        await page.click('#game-submit-code');
      }

      if (index < questions.length - 1) {
        await page.waitForSelector('.daily-feedback');
        const feedback = await page.locator('.daily-feedback').innerText();
        check(/points/.test(feedback), `question ${index + 1} returns scored feedback`);

        if (index === 0) {
          // Refresh in the feedback phase: the same attempt must resume.
          await page.reload({ waitUntil: 'networkidle' });
          await page.waitForSelector('.daily-feedback');
          check(await page.locator('#daily-next').count() === 1, 'refresh resumes the same saved attempt');
          check((await page.locator('.daily-play-view').innerText()).includes('1 answered'), 'saved answer count survives refresh');
        }

        await page.click('#daily-next');
        await page.waitForSelector('.daily-question');
      } else {
        await page.waitForSelector('.daily-result-view');
      }
    }

    // ---- result -----------------------------------------------------------
    const resultText = await page.locator('.daily-result-view').innerText();
    check(resultText.includes('100'), 'a fully correct run scores 100 points');
    check(resultText.includes('5/5'), 'all five answers are counted as correct');
    check(/#\d+/.test(resultText), 'the run receives a leaderboard rank');
    check(resultText.includes(username), 'the leaderboard includes the signed-in player');
    const myRow = await page.locator('.daily-board-row', { hasText: username }).innerText();
    check(myRow.includes('100'), 'the signed-in player shows 100 points on the board');
    check(await page.locator('.daily-review').count() === 5, 'all five questions appear in the review');
    check(await overflow() <= 0, 'desktop result has no horizontal overflow');
    await shot('e2e-daily-result.png');

    // ---- history ----------------------------------------------------------
    await page.click('a[href="/arena/daily/history"]');
    await page.waitForSelector('.daily-history-view');
    check(await page.locator('.daily-history-row').count() >= 1, 'the completed attempt is saved in daily history');
    const streakValue = await page.locator('.daily-history-stats div').nth(2).locator('strong').innerText();
    check(streakValue === '1', 'the history page reports a one-day streak');
    await shot('e2e-daily-history.png');

    // ---- audio ------------------------------------------------------------
    await page.goto(`${BASE}/arena/daily`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.daily-result-view');
    await page.click('[data-audio-mute]');
    check(await page.evaluate(() => window.PLT_Audio.state.muted) === true, 'mute updates the audio manager');
    check((await page.getAttribute('[data-audio-mute]', 'aria-pressed')) === 'true', 'mute is reflected in the control state');
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('.daily-result-view');
    check(await page.evaluate(() => window.PLT_Audio.state.muted) === true, 'mute preference survives a reload');

    await page.evaluate(() => window.PLT_Audio.setVolume(0.2));
    check(await page.evaluate(() => window.PLT_Audio.state.volume) === 0.2, 'sound-effect volume is adjustable');
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('.daily-result-view');
    check(await page.evaluate(() => window.PLT_Audio.state.volume) === 0.2, 'volume preference survives a reload');

    await page.evaluate(() => window.PLT_Audio.setMuted(false));
    await page.click('[data-audio-music]');
    check(await page.evaluate(() => window.PLT_Audio.state.musicEnabled) === true, 'optional music can be enabled');
    await page.waitForFunction(() => window.PLT_Audio.musicPlaying === true, null, { timeout: 8000 });
    check(await page.evaluate(() => window.PLT_Audio.musicPlaying) === true, 'music starts after a user gesture');
    await page.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.dashboard-view, .view');
    check(await page.evaluate(() => window.PLT_Audio.musicPlaying) === false, 'leaving the Arena stops the music');

    // ---- mobile -----------------------------------------------------------
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${BASE}/arena/daily`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.daily-result-view');
    check(await overflow() <= 0, 'mobile daily result has no horizontal overflow');
    await shot('e2e-daily-mobile.png');

    check(pageErrors.length === 0, `no page errors (${pageErrors.join(' | ')})`);
    check(consoleErrors.length === 0, `no console errors (${consoleErrors.slice(0, 3).join(' | ')})`);

    console.log(JSON.stringify({ ok: true, checks: passed, username, date: today }, null, 2));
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
