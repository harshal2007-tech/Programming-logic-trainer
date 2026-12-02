'use strict';
/**
 * e2e_quiz.js — browser proof for the structured quiz system.
 *
 * Covers setup, practice feedback, test secrecy, marking, submission,
 * saved-attempt review, the progress dashboard, weak-topic practice links,
 * recommendations and mobile overflow on setup, runner, result and review.
 *
 * Run: node tests/e2e_quiz.js
 */
const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const CHROME = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  const stamp = Date.now().toString().slice(-8);
  const username = `qse${stamp}`;
  const password = 'QuizE2e123!';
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
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

  try {
    await page.goto(`${BASE}/register`, { waitUntil: 'networkidle' });
    await page.fill('#username', username);
    await page.fill('#email', `${username}@example.com`);
    await page.fill('#password', password);
    await Promise.all([page.waitForURL('**/dashboard'), page.click('#auth-submit')]);
    await page.waitForSelector('.recommend-card');

    // ---- setup ---------------------------------------------------------------
    await page.goto(`${BASE}/quiz`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.quiz-setup-main');
    check(await page.locator('.quiz-lang-card').count() === 4, 'setup shows four languages');
    check(await page.locator('.quiz-level-card').count() === 3, 'setup shows three levels');
    check(await page.locator('.quiz-mode-card').count() === 2, 'setup shows practice and test modes');
    check((await page.locator('.quiz-side').innerText()).includes('No quiz attempts yet'), 'quiz record starts empty');

    await page.click('[data-setup-language="python"]');
    await page.waitForFunction(() => document.querySelector('[data-setup-language="python"]')?.classList.contains('selected'));
    await page.click('[data-setup-level="2"]');
    await page.waitForFunction(() => document.querySelector('[data-setup-level="2"]')?.classList.contains('selected'));
    await page.selectOption('#quiz-topic', '');
    await page.selectOption('#quiz-focus', '');
    check((await page.locator('.quiz-start-bar').innerText()).includes('All question types'), 'setup summary reflects the question focus');
    check((await page.locator('.quiz-start-bar').innerText()).includes('Python'), 'setup summary reflects the chosen language');
    check((await page.locator('.quiz-start-bar').innerText()).includes('Logic Building'), 'setup summary reflects the chosen level');

    // ---- practice mode -------------------------------------------------------
    await page.click('#quiz-start');
    await page.waitForSelector('.quiz-question-panel', { timeout: 20000 });
    check((await page.locator('.quiz-progress-head').innerText()).includes('Question 1 of'), 'runner shows a question counter');
    check(await page.locator('.progress-track').count() >= 1, 'runner shows a progress bar');
    check(await page.locator('.quiz-option').count() === 4, 'runner shows four answer options');
    const highlighted = await page.evaluate(() => highlightCode('for (int i = 0; i < 3; i++) { System.out.println("x"); }', 'java'));
    check(highlighted.includes('tok-kw') && highlighted.includes('tok-str') && highlighted.includes('tok-num'), 'quiz code highlighter marks keywords, strings and numbers');
    const totalPractice = Number((await page.locator('.quiz-progress-head').innerText()).match(/of (\d+)/)[1]);
    check(totalPractice === 10, 'mixed practice round contains ten questions');

    await page.click('#quiz-hint');
    await page.waitForSelector('.quiz-hint');
    check((await page.locator('.quiz-hint').innerText()).length > 5, 'practice hint is available');
    await page.click('#quiz-mark');
    await page.waitForFunction(() => document.querySelector('#quiz-mark')?.textContent.includes('Marked'));
    check(await page.locator('.quiz-dot.marked').count() === 1, 'mark-for-review is visible in the question map');

    await page.locator('.quiz-option').first().click();
    await page.waitForSelector('.quiz-feedback', { timeout: 15000 });
    check((await page.locator('.quiz-feedback').innerText()).match(/Correct|Not quite/) != null, 'practice mode gives immediate feedback');
    check((await page.locator('.quiz-explanation').innerText()).length > 10, 'feedback includes a detailed explanation');
    check((await page.locator('.quiz-feedback').innerText()).toLowerCase().includes('misconception'), 'feedback names the common misconception');
    check(await page.locator('.quiz-option.correct').count() === 1, 'feedback marks the correct option');

    await page.click('#quiz-next');
    await page.waitForFunction(() => document.querySelector('.quiz-progress-head')?.textContent.includes('Question 2 of'));
    check(true, 'next moves to the next question');
    await page.click('#quiz-prev');
    await page.waitForFunction(() => document.querySelector('.quiz-progress-head')?.textContent.includes('Question 1 of'));
    check(true, 'previous returns to the earlier question');
    check(await page.locator('.quiz-feedback').count() === 1, 'practice feedback survives navigation');

    for (let i = 1; i < totalPractice; i += 1) {
      await page.click('#quiz-next');
      await page.waitForFunction((n) => document.querySelector('.quiz-progress-head')?.textContent.includes(`Question ${n} of`), i + 1);
      if (await page.locator('.quiz-feedback').count() === 0) {
        await page.locator('.quiz-option').first().click();
        await page.waitForSelector('.quiz-feedback', { timeout: 15000 });
      }
    }
    await page.click('#quiz-submit-side');
    await page.waitForSelector('.quiz-result-hero', { timeout: 30000 });
    check(await page.locator('.quiz-review-row').count() === totalPractice, 'result reviews every practice question');
    check((await page.locator('.quiz-score-ring strong').innerText()).endsWith('%'), 'result shows a percentage score');
    check(await page.locator('.quiz-review-row .quiz-explanation').count() >= totalPractice, 'review explains every answer');
    check(await page.locator('.quiz-recommend-card').count() >= 1, 'result offers a recommended next step');
    check((await page.locator('body').innerText()).includes('saved to your account'), 'result states the attempt was saved');

    // ---- progress dashboard --------------------------------------------------
    await page.goto(`${BASE}/progress`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.progress-view');
    check(await page.locator('.progress-lang-card').count() === 4, 'progress shows all four languages');
    check(await page.locator('.level-row').count() === 4, 'progress shows level completion for each language');
    check((await page.locator('body').innerText()).includes('Recommended next quiz'), 'progress shows a recommended next quiz');
    check((await page.locator('body').innerText()).includes('Quiz history'), 'progress shows quiz history');
    check(await page.locator('.trend-row').count() >= 1, 'progress shows the accuracy trend');
    check((await page.locator('body').innerText()).includes('Topic performance'), 'progress shows topic performance');
    check(await page.locator('.table tbody tr').count() >= 1, 'progress history table has the saved attempt');

    // ---- test mode secrecy ---------------------------------------------------
    await page.goto(`${BASE}/quiz`, { waitUntil: 'networkidle' });
    await page.click('[data-setup-language="java"]');
    await page.click('[data-setup-level="1"]');
    await page.click('[data-setup-mode="test"]');
    await page.click('#quiz-start');
    await page.waitForSelector('.quiz-question-panel', { timeout: 20000 });
    const totalTest = Number((await page.locator('.quiz-progress-head').innerText()).match(/of (\d+)/)[1]);
    check(totalTest === 10, 'test mode contains ten questions');
    check(await page.locator('#quiz-hint').count() === 0, 'test mode hides hints');
    await page.locator('.quiz-option').first().click();
    check(await page.locator('.quiz-feedback').count() === 0, 'test mode hides feedback after selecting an answer');
    check((await page.locator('.quiz-option.selected').count()) === 1, 'test mode keeps the selected answer');
    await page.click('#quiz-mark');
    await page.waitForFunction(() => document.querySelector('#quiz-mark')?.textContent.includes('Marked'));
    check(true, 'test mode supports mark-for-review');
    await page.click('#quiz-submit-side');
    await page.waitForSelector('.quiz-result-hero', { timeout: 30000 });
    check(await page.locator('.quiz-review-row').count() === totalTest, 'test mode reveals the full review after submission');

    // ---- weak topic -> coding practice link ----------------------------------
    const javaBank = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/quiz/java.json'), 'utf8'));
    const conditionals = new Map(javaBank
      .filter((q) => q.language === 'java' && q.level === 1 && q.topic === 'conditionals')
      .map((q) => [q.prompt, q]));
    await page.goto(`${BASE}/quiz?language=java&level=1&topic=conditionals&mode=test&start=1`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.quiz-question-panel', { timeout: 20000 });
    const focusedTotal = Number((await page.locator('.quiz-progress-head').innerText()).match(/of (\d+)/)[1]);
    check(focusedTotal === 2, 'focused topic round contains both conditionals questions');
    for (let i = 0; i < focusedTotal; i += 1) {
      if (i > 0) {
        await page.click('#quiz-next');
        await page.waitForFunction((n) => document.querySelector('.quiz-progress-head')?.textContent.includes(`Question ${n} of`), i + 1);
      }
      const prompt = (await page.locator('.quiz-prompt').innerText()).trim();
      const bankQuestion = conditionals.get(prompt);
      check(Boolean(bankQuestion), `focused question ${i + 1} matches the active bank`);
      const wrong = (bankQuestion.answer + 1) % 4;
      await page.click(`[data-quiz-option="${wrong}"]`);
      await page.waitForFunction((idx) => document.querySelector(`[data-quiz-option="${idx}"]`)?.classList.contains('selected'), wrong);
    }
    await page.click('#quiz-submit');
    await page.waitForSelector('.quiz-result-hero', { timeout: 30000 });
    check(await page.locator('.quiz-review-row').count() === focusedTotal, 'focused round is scored and reviewed');

    await page.goto(`${BASE}/progress`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.progress-view');
    const weakCard = page.locator('.weak-topic', { hasText: 'Conditional' }).first();
    check(await weakCard.count() === 1, 'a sub-60% topic appears as a weak topic');
    const practiceLink = weakCard.locator('a', { hasText: 'Practice' });
    check(await practiceLink.count() === 1, 'weak topic offers a coding practice link');
    const practiceHref = await practiceLink.getAttribute('href');
    check(practiceHref === '/t/java-conditionals', `weak topic links to the matching coding topic (${practiceHref})`);
    await practiceLink.click();
    await page.waitForURL('**/t/java-conditionals');
    await page.waitForSelector('.page-head h1');
    check((await page.locator('.page-head h1').innerText()).toLowerCase().includes('conditional'), 'practice link opens the matching coding topic');

    // ---- saved attempt review ------------------------------------------------
    await page.goto(`${BASE}/progress`, { waitUntil: 'networkidle' });
    const reviewLink = page.locator('a[href^="/quiz?attempt="]').first();
    check(await reviewLink.count() >= 1, 'history exposes a review link');
    await reviewLink.click();
    await page.waitForSelector('.quiz-result-hero');
    check((await page.locator('body').innerText()).includes('Review answers'), 'saved attempt opens in review view');

    // ---- responsive ----------------------------------------------------------
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${BASE}/quiz`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.quiz-setup-main');
    const overflowSetup = await overflow();
    check(overflowSetup <= 2, `mobile quiz setup has no horizontal overflow (${overflowSetup}px)`);
    await page.click('#quiz-start');
    await page.waitForSelector('.quiz-question-panel', { timeout: 20000 });
    const overflowRunner = await overflow();
    check(overflowRunner <= 2, `mobile quiz runner has no horizontal overflow (${overflowRunner}px)`);
    await page.click('#quiz-submit-side');
    await page.waitForSelector('.quiz-result-hero', { timeout: 30000 });
    check(await page.locator('.quiz-review-row').count() === 10, 'mobile result still reviews all ten questions');
    const overflowResult = await overflow();
    check(overflowResult <= 2, `mobile quiz result and review have no horizontal overflow (${overflowResult}px)`);
    await page.screenshot({ path: path.join(__dirname, 'e2e-quiz-v2-mobile.png'), fullPage: false });

    check(pageErrors.length === 0, `no page errors (${pageErrors.join(' | ')})`);
    check(consoleErrors.length === 0, `no console errors (${consoleErrors.join(' | ')})`);
    console.log('PASS structured quiz setup, practice feedback, test secrecy, weak-topic practice link, review, progress dashboard and responsive layout');
  } finally {
    await browser.close();
    try {
      const db = new DatabaseSync(path.join(__dirname, '../data/app.db'));
      db.exec('PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');
      const row = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
      if (row) db.prepare('DELETE FROM users WHERE id = ?').run(row.id);
      db.close();
    } catch (err) {
      console.warn('cleanup warning:', err.message);
    }
  }
})().catch((err) => {
  console.error('FAIL:', err.stack || err.message);
  process.exit(1);
});
