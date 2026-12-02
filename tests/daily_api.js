'use strict';
/**
 * Daily Challenge and audio-preference API regression suite.
 *
 * Requires a running server:
 *   PLT_DATA_DIR=tmp/daily-test-data PORT=3100 node backend/src/index.js
 *   PLT_DATA_DIR=tmp/daily-test-data BASE_URL=http://localhost:3100 node tests/daily_api.js
 *
 * The suite uses throwaway accounts and deletes them afterwards. It proves the
 * server-owned rules: one shared persisted set per Indian date, stable resume,
 * replay protection, full scoring, leaderboard/history, and account-scoped audio
 * preferences. It never trusts browser time or a browser-calculated score.
 */
const assert = require('node:assert/strict');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const bank = require('../backend/src/game_bank');
const daily = require('../backend/src/daily');

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const DATA_DIR = process.env.PLT_DATA_DIR || path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'app.db');
const PASSWORD = 'DailyApi123!';
const users = [];
const checks = [];
let ipCounter = 1;

function ip() {
  ipCounter += 1;
  return `198.51.100.${(ipCounter % 230) + 20}`;
}

async function request(pathname, { method = 'GET', body, cookie, headers = {} } = {}) {
  const h = { ...headers };
  if (body !== undefined) h['content-type'] = 'application/json';
  if (cookie) h.cookie = cookie;
  h['x-forwarded-for'] = ip();
  const res = await fetch(`${BASE}${pathname}`, {
    method,
    headers: h,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch (_) { data = text; }
  const setCookie = typeof res.headers.getSetCookie === 'function'
    ? res.headers.getSetCookie()
    : (res.headers.get('set-cookie') ? [res.headers.get('set-cookie')] : []);
  return {
    status: res.status,
    body: data,
    cookie: setCookie.map((value) => value.split(';')[0]).join('; '),
  };
}

function check(label, condition, detail = '') {
  checks.push(label);
  assert.ok(condition, detail ? `${label}: ${detail}` : label);
  console.log(`ok - ${label}`);
}

async function register(prefix) {
  const stamp = `${Date.now().toString(36)}${Math.floor(Math.random() * 10000).toString(36)}`;
  const username = `${prefix}${stamp}`.slice(0, 24);
  const res = await request('/api/auth/register', {
    method: 'POST',
    body: { username, email: `${username}@daily-api.test`, password: PASSWORD },
  });
  assert.equal(res.status, 200, `register ${username}: ${JSON.stringify(res.body)}`);
  assert.ok(res.cookie, 'registration must set a session cookie');
  const user = { id: res.body.user.id, username, cookie: res.cookie };
  users.push(user);
  return user;
}

function tomorrow(dateKey) {
  const parsed = new Date(`${dateKey}T00:00:00Z`);
  parsed.setUTCDate(parsed.getUTCDate() + 1);
  return parsed.toISOString().slice(0, 10);
}

function cleanup() {
  if (!users.length) return;
  const db = new DatabaseSync(DB_FILE);
  try {
    db.exec('PRAGMA foreign_keys = ON;');
    const remove = db.prepare('DELETE FROM users WHERE id = ?');
    for (const user of users) remove.run(user.id);
  } finally {
    db.close();
  }
}

(async () => {
  const today = daily.__test.indianDateKey();
  try {
    const anonToday = await request('/api/daily/today');
    check('daily preview requires a signed-in session', anonToday.status === 401);
    const anonPrefs = await request('/api/preferences/audio');
    check('audio preferences require a signed-in session', anonPrefs.status === 401);

    const alice = await register('dailyapi');
    const bob = await register('dailyapi');
    const carol = await register('dailyapi');

    const todayA = await request('/api/daily/today', { cookie: alice.cookie });
    check('today returns a daily challenge', todayA.status === 200 && todayA.body.ok === true);
    check('the challenge uses the Indian time zone', todayA.body.challenge?.timezone === 'Asia/Kolkata');
    check('the challenge has five positions', todayA.body.mix?.length === 5);
    check(
      'positions are numbered one through five',
      todayA.body.mix?.map((row) => row.position).join(',') === '1,2,3,4,5',
    );
    check('the preview exposes no live question', todayA.body.question === null);
    check(
      'the mix hides titles and answer keys',
      todayA.body.mix.every((row) => !('title' in row) && !('questionKey' in row) && !('answer' in row)),
    );
    check(
      'the mix covers MCQ, logic, debugging and program solving',
      new Set(todayA.body.mix.map((row) => row.category)).size >= 4
        && todayA.body.mix.some((row) => row.category === 'program'),
    );
    check('the challenge starts with five unanswered questions', todayA.body.progress?.remaining === 5);

    const todayB = await request('/api/daily/today', { cookie: bob.cookie });
    check(
      'two users receive exactly the same persisted set',
      JSON.stringify(todayA.body.mix) === JSON.stringify(todayB.body.mix),
    );

    const db = new DatabaseSync(DB_FILE, { readOnly: true });
    const rows = db.prepare(`
      SELECT position, question_key, category, language_id, level, type
      FROM daily_challenge_questions WHERE challenge_date = ? ORDER BY position
    `).all(today);
    db.close();
    check('the server stored exactly five question rows', rows.length === 5);
    check('the stored set has no duplicate question', new Set(rows.map((row) => row.question_key)).size === 5);
    check('the stored set has one program-solving slot', rows.filter((row) => row.category === 'program').length === 1);
    check(
      'every stored question resolves in the verified bank',
      rows.every((row) => bank.getQuestion(row.question_key)),
    );

    const startA = await request('/api/daily/start', { method: 'POST', cookie: alice.cookie });
    check('start creates an in-progress attempt', startA.status === 200 && startA.body.started === true);
    check('start opens the first question', Boolean(startA.body.question?.key));
    check('start reports the answering phase', startA.body.participation?.phase === 'answering');
    const firstKey = startA.body.question.key;
    const participationId = startA.body.participation.id;

    const resumeA = await request('/api/daily/start', { method: 'POST', cookie: alice.cookie });
    check('starting again resumes the same attempt', resumeA.body.participation?.id === participationId);
    check('a refresh keeps the same first question', resumeA.body.question?.key === firstKey);

    const startB = await request('/api/daily/start', { method: 'POST', cookie: bob.cookie });
    check('a second user starts the same shared set', startB.body.question?.key === firstKey);
    check('each user gets a separate participation', startB.body.participation?.id !== participationId);

    let state = startA.body;
    for (let index = 0; index < 5; index += 1) {
      const question = bank.getQuestion(state.question.key);
      check(`question ${index + 1} resolves before answering`, Boolean(question));
      const payload = question.type === 'choice'
        ? { answerIndex: question.answer }
        : { code: question.reference };
      const answer = await request('/api/daily/answer', {
        method: 'POST', cookie: alice.cookie, body: payload,
      });
      check(`question ${index + 1} is graded correctly`, answer.status === 200, JSON.stringify(answer.body));
      check(`question ${index + 1} awards 20 points`, answer.body.answer?.points === 20);
      check(`question ${index + 1} updates the answered count`, answer.body.state?.progress?.answered === index + 1);

      if (index === 0) {
        const replay = await request('/api/daily/answer', {
          method: 'POST', cookie: alice.cookie, body: payload,
        });
        check('submitting the same question twice is rejected', replay.status === 409);
        const afterReplay = await request('/api/daily/today', { cookie: alice.cookie });
        check('a rejected replay cannot change the score', afterReplay.body.participation?.score === 20);
      }

      if (index < 4) {
        const next = await request('/api/daily/next', { method: 'POST', cookie: alice.cookie });
        check(`next opens question ${index + 2}`, next.status === 200 && Boolean(next.body.state?.question?.key));
        state = next.body.state;
      } else {
        state = answer.body.state;
      }
    }

    check('the fifth answer completes the challenge', state.completed === true);
    check('a fully correct run scores 100', state.result?.score === 100);
    check('all five questions count as correct', state.result?.correctCount === 5);
    check('accuracy is 100 percent', state.result?.accuracy === 100);
    check('the result contains five reviews', state.result?.reviews?.length === 5);
    check('the result has a leaderboard rank', Number.isInteger(state.result?.rank) && state.result.rank >= 1);

    const leaderboard = await request('/api/daily/leaderboard', { cookie: alice.cookie });
    const boardRow = leaderboard.body.entries?.find((entry) => entry.username === alice.username);
    check('the leaderboard lists the signed-in player', leaderboard.status === 200 && Boolean(boardRow));
    check('the leaderboard row shows the saved score', boardRow?.score === 100);
    check('the leaderboard row is completed', boardRow?.completed === true);
    check('the leaderboard exposes no private user data', boardRow && !('email' in boardRow) && !('userId' in boardRow));
    check('the leaderboard marks the current user', leaderboard.body.you?.username === alice.username);

    const history = await request('/api/daily/history', { cookie: alice.cookie });
    const historyRow = history.body.entries?.find((entry) => entry.date === today);
    check('the attempt appears in daily history', Boolean(historyRow));
    check('history stores the completed score', historyRow?.score === 100 && historyRow?.completed === true);
    check('the streak includes today', history.body.streak >= 1);

    const detail = await request(`/api/daily/history/${today}`, { cookie: alice.cookie });
    check('the dated history page returns the result', detail.status === 200 && detail.body.result?.score === 100);
    check('the dated history page returns all reviews', detail.body.result?.reviews?.length === 5);

    const carolDetail = await request(`/api/daily/history/${today}`, { cookie: carol.cookie });
    check('a user without a participation cannot read a private attempt', carolDetail.status === 404);

    const invalidDate = await request('/api/daily/leaderboard?date=2026-02-30', { cookie: alice.cookie });
    check('invalid leaderboard dates are rejected', invalidDate.status === 400);
    const futureDate = await request(`/api/daily/leaderboard?date=${tomorrow(today)}`, { cookie: alice.cookie });
    check('future leaderboard dates are rejected', futureDate.status === 400);

    const prefs = await request('/api/preferences/audio', { cookie: alice.cookie });
    check('audio defaults are available', prefs.status === 200 && prefs.body.preferences?.volume === 0.55);
    const updated = await request('/api/preferences/audio', {
      method: 'PUT',
      cookie: alice.cookie,
      body: { muted: true, volume: 0.25, musicEnabled: true, musicVolume: 0.4 },
    });
    check(
      'audio preferences update',
      updated.status === 200
        && updated.body.preferences?.muted === true
        && updated.body.preferences?.volume === 0.25
        && updated.body.preferences?.musicEnabled === true
        && updated.body.preferences?.musicVolume === 0.4,
    );
    const reread = await request('/api/preferences/audio', { cookie: alice.cookie });
    check(
      'audio preferences persist across requests',
      reread.body.preferences?.muted === true && reread.body.preferences?.volume === 0.25,
    );
    const clamped = await request('/api/preferences/audio', {
      method: 'PUT',
      cookie: alice.cookie,
      body: { volume: 9, musicVolume: -4 },
    });
    check('out-of-range volumes are clamped', clamped.body.preferences?.volume === 1 && clamped.body.preferences?.musicVolume === 0);
    const bobPrefs = await request('/api/preferences/audio', { cookie: bob.cookie });
    check(
      'audio preferences are account-scoped',
      bobPrefs.body.preferences?.muted === false
        && bobPrefs.body.preferences?.volume === 0.55
        && bobPrefs.body.preferences?.musicEnabled === false,
    );

    console.log(JSON.stringify({ ok: true, checks: checks.length, date: today }, null, 2));
  } catch (err) {
    console.error(err.stack || err);
    process.exitCode = 1;
  } finally {
    try {
      cleanup();
    } catch (err) {
      console.error('cleanup failed:', err.message);
      process.exitCode = 1;
    }
  }
})();
