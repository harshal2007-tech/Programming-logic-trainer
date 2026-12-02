'use strict';
/**
 * Programming Game Arena API regression suite.
 *
 * Requires a running server:
 *   node backend/src/index.js
 *   node tests/game_api.js
 *
 * Covers the rules the browser must not be trusted to enforce:
 *   - catalogue metadata and the four independent categories
 *   - solo and 2/3/4-player local sessions
 *   - no duplicate questions inside one session
 *   - category isolation and the mixed five-question format
 *   - server-side choice and code grading
 *   - turn order, ranking, ties, explanations and saved statistics
 *   - rotation after a finished game, account isolation and abandonment
 *
 * Throwaway accounts are deleted afterwards. If PLT_DATA_DIR is set when the
 * server starts, pass the same value to this process so cleanup finds the DB.
 */
const assert = require('node:assert/strict');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const arenaBank = require('../backend/src/arena_bank');

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const DATA_DIR = process.env.PLT_DATA_DIR || path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'app.db');
const PASSWORD = 'GameTest123!';
const users = [];
const checks = [];
let ipCounter = 1;

function ip() {
  ipCounter += 1;
  return `198.51.100.${(ipCounter % 220) + 10}`;
}

async function request(pathname, { method = 'GET', body, cookie, headers = {} } = {}) {
  const h = { ...headers };
  if (body !== undefined) h['content-type'] = 'application/json';
  if (cookie) h.cookie = cookie;
  h['x-forwarded-for'] = ip();
  const res = await fetch(`${BASE}${pathname}`, {
    method, headers: h, body: body === undefined ? undefined : JSON.stringify(body),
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

async function check(name, fn) {
  checks.push(name);
  await fn();
}

async function register(prefix) {
  const stamp = `${Date.now().toString(36)}${Math.floor(Math.random() * 10000).toString(36)}`;
  const username = `${prefix}${stamp}`.slice(0, 24);
  const res = await request('/api/auth/register', {
    method: 'POST',
    body: { username, email: `${username}@game.test`, password: PASSWORD },
  });
  assert.equal(res.status, 200, `register ${username}: ${JSON.stringify(res.body)}`);
  assert.ok(res.cookie, 'registration must set a session cookie');
  const user = { id: res.body.user.id, username, cookie: res.cookie };
  users.push(user);
  return user;
}

function createGame(user, body) {
  return request('/api/game/sessions', { method: 'POST', cookie: user.cookie, body });
}

function gameState(user, sessionId) {
  return request(`/api/game/sessions/${sessionId}`, { cookie: user.cookie });
}

function answer(user, sessionId, body) {
  return request(`/api/game/sessions/${sessionId}/answer`, {
    method: 'POST', cookie: user.cookie, body,
  });
}

function next(user, sessionId) {
  return request(`/api/game/sessions/${sessionId}/next`, {
    method: 'POST', cookie: user.cookie, body: {},
  });
}

/** Read persisted selection rows (the API never reveals future questions). */
function sessionRows(sessionId) {
  const db = new DatabaseSync(DB_FILE);
  try {
    return db.prepare(`
      SELECT round, question_key, category, language_id, level, source, type, points
      FROM game_session_questions WHERE session_id = ? ORDER BY round
    `).all(sessionId);
  } finally {
    db.close();
  }
}

/** Complete a choice-only game and return every question key in order. */
async function completeChoiceGame(user, sessionId) {
  const seen = [];
  let state = (await gameState(user, sessionId)).body;
  for (let guard = 0; guard < 200; guard += 1) {
    if (state.session.status === 'finished') return { state, seen };
    assert.equal(state.session.status, 'active', `game ended as ${state.session.status}`);
    if (state.session.phase === 'feedback') {
      const res = await next(user, sessionId);
      assert.equal(res.status, 200, `next: ${JSON.stringify(res.body)}`);
      state = res.body.state;
      continue;
    }
    assert.equal(state.question.type, 'choice', `unexpected code question ${state.question.key}`);
    if (!seen.includes(state.question.key)) seen.push(state.question.key);
    const res = await answer(user, sessionId, { answerIndex: 0 });
    assert.equal(res.status, 200, `answer: ${JSON.stringify(res.body)}`);
    state = res.body.state;
  }
  throw new Error('game did not finish within 200 turns');
}

async function main() {
  const user = await register('game');
  const other = await register('gameother');

  const metaRes = await request('/api/game/meta', { cookie: user.cookie });
  await check('meta is authenticated and exposes the catalogue', () => {
    assert.equal(metaRes.status, 200);
    const meta = metaRes.body;
    assert.ok(meta.catalogue >= 1300, `catalogue was ${meta.catalogue}`);
    assert.deepEqual(meta.categories.map((row) => row.id), ['mixed', 'mcq', 'program', 'debug', 'logic']);
    assert.equal(meta.maxScore, 100);
    assert.equal(meta.pointsPerQuestion, 20);
    assert.deepEqual(meta.levels.map((row) => row.id), [1, 2, 3]);
    assert.equal(meta.languages.length, 4);
  });

  const publicStats = await request('/api/stats');
  await check('public stats include real Arena catalogue metadata', () => {
    assert.equal(publicStats.status, 200);
    assert.ok(publicStats.body.game, 'stats.game missing');
    assert.ok(publicStats.body.game.catalogue >= 1300);
    assert.equal(publicStats.body.game.pointsPerQuestion, 20);
  });

  await check('anonymous requests are rejected', async () => {
    const res = await request('/api/game/meta');
    assert.equal(res.status, 401);
  });

  const categorySessions = {};
  for (const category of ['mcq', 'program', 'debug', 'logic']) {
    const res = await createGame(user, {
      mode: 'solo', category, language: 'mixed', difficulty: 1,
    });
    assert.equal(res.status, 201, `${category}: ${JSON.stringify(res.body)}`);
    categorySessions[category] = res.body;
    await check(`${category} game contains only ${category} questions`, () => {
      const state = res.body.state;
      assert.equal(state.session.totalQuestions, 5);
      const rows = sessionRows(res.body.sessionId);
      assert.equal(rows.length, 5);
      assert.equal(new Set(rows.map((row) => row.question_key)).size, 5, 'duplicate question in one session');
      assert.ok(rows.every((row) => row.category === category), `categories: ${rows.map((row) => row.category)}`);
      assert.equal(state.question.category, category);
      if (category === 'program') assert.ok(rows.every((row) => row.type === 'code'));
      else assert.ok(rows.every((row) => row.type === 'choice'));
    });
  }

  const mixedRes = await createGame(user, {
    mode: 'solo', category: 'mixed', language: 'mixed', difficulty: 2,
  });
  assert.equal(mixedRes.status, 201, `mixed: ${JSON.stringify(mixedRes.body)}`);
  await check('mixed mode uses all four categories exactly once plus one extra', () => {
    const rows = sessionRows(mixedRes.body.sessionId);
    assert.equal(rows.length, 5);
    assert.equal(new Set(rows.map((row) => row.question_key)).size, 5);
    assert.deepEqual([...new Set(rows.map((row) => row.category))].sort(), ['debug', 'logic', 'mcq', 'program']);
    assert.equal(mixedRes.body.state.session.totalQuestions, 5);
  });

  for (const count of [2, 3, 4]) {
    const names = Array.from({ length: count }, (_, index) => `Player ${index + 1}`);
    const res = await createGame(user, {
      mode: 'local', category: 'mcq', language: 'mixed', difficulty: 1, players: names,
    });
    assert.equal(res.status, 201, `${count} players: ${JSON.stringify(res.body)}`);
    await check(`${count}-player local session keeps names, slots and zeroed scores`, () => {
      const state = res.body.state;
      assert.equal(state.session.mode, 'local');
      assert.equal(state.players.length, count);
      assert.deepEqual(state.players.map((row) => row.slot), Array.from({ length: count }, (_, i) => i + 1));
      assert.deepEqual(state.players.map((row) => row.name), names);
      assert.ok(state.players.every((row) => row.score === 0 && row.answeredCount === 0));
      assert.equal(state.turn.slot, 1);
      assert.equal(state.turn.totalTurns, count * 5);
    });
  }

  const threePlayer = await createGame(user, {
    mode: 'local', category: 'mcq', language: 'mixed', difficulty: 1,
    players: ['Asha', 'Ben', 'Chitra'],
  });
  const threeId = threePlayer.body.sessionId;

  await check('answering is server-authoritative and turn-locked', async () => {
    const badIndex = await answer(user, threeId, { answerIndex: 99 });
    assert.equal(badIndex.status, 400, JSON.stringify(badIndex.body));
    const missing = await answer(user, threeId, {});
    assert.equal(missing.status, 400);
    const good = await answer(user, threeId, { answerIndex: 0 });
    assert.equal(good.status, 200);
    const twice = await answer(user, threeId, { answerIndex: 0 });
    assert.equal(twice.status, 409, 'second answer in one turn must be rejected');
    const skip = await next(user, threeId);
    assert.equal(skip.status, 200, 'next after feedback must advance');
    assert.equal(skip.body.state.turn.slot, 2);
    const outOfOrderNext = await next(user, threeId);
    assert.equal(outOfOrderNext.status, 409, 'next while answering must be rejected');
  });

  const { state: finished, seen } = await completeChoiceGame(user, threeId);
  await check('a 3-player game produces a complete ranking and review', () => {
    assert.equal(finished.session.status, 'finished');
    assert.equal(seen.length, 5);
    assert.equal(new Set(seen).size, 5);
    const rows = sessionRows(threeId);
    assert.deepEqual(seen.sort(), rows.map((row) => row.question_key).sort());
    assert.equal(finished.result.leaderboard.length, 3);
    const ranks = finished.result.leaderboard.map((row) => row.rank);
    assert.deepEqual(ranks, [...ranks].sort((a, b) => a - b), `ranks: ${ranks}`);
    assert.equal(ranks[0], 1);
    const topScore = finished.result.leaderboard[0].score;
    assert.ok(finished.result.leaderboard
      .filter((row) => row.score === topScore)
      .every((row) => row.winner), 'every joint leader must be marked as a winner');
    assert.equal(finished.result.maxScore, 100);
    assert.equal(finished.result.reviews.length, 5);
    assert.ok(finished.result.reviews.every((row) => row.explanation));
    assert.ok(finished.result.reviews.every((row) => row.players.length === 3));
    const totalPoints = finished.result.leaderboard.reduce((sum, row) => sum + row.score, 0);
    assert.ok(totalPoints >= 0 && totalPoints <= 300);
    assert.ok(finished.result.winners.length >= 1);
    assert.equal(finished.result.tie, finished.result.winners.length > 1);
  });

  const statsAfter = await request('/api/game/stats', { cookie: user.cookie });
  await check('finished-game statistics are real and slot-1 only', () => {
    const stats = statsAfter.body;
    assert.equal(stats.games, 1);
    assert.equal(stats.answeredQuestions, 5);
    assert.ok(stats.bestScore >= 0 && stats.bestScore <= 100);
    assert.equal(stats.byCategory.length, 1);
    assert.equal(stats.recent.length, 1);
    assert.equal(stats.recent[0].players, 3);
    assert.ok(stats.achievements.find((row) => row.id === 'first-game').earned);
    assert.equal(stats.questionsPlayed, 5);
    assert.ok(stats.catalogue >= 1300);
  });

  // Complete one 2-player and one 4-player local game on a separate account so
  // the player-count variants are proven end to end, not only at setup time.
  const countsUser = await register('gamecounts');
  for (const count of [2, 4]) {
    const names = Array.from({ length: count }, (_, index) => `Count ${index + 1}`);
    const res = await createGame(countsUser, {
      mode: 'local', category: 'mcq', language: 'mixed', difficulty: 1, players: names,
    });
    assert.equal(res.status, 201, `${count} players: ${JSON.stringify(res.body)}`);
    const { state: completed, seen: completedKeys } = await completeChoiceGame(countsUser, res.body.sessionId);
    await check(`${count}-player local game completes with a full ranking`, () => {
      assert.equal(completed.session.status, 'finished');
      assert.equal(completed.result.leaderboard.length, count);
      assert.equal(completed.result.reviews.length, 5);
      assert.equal(completedKeys.length, 5);
      assert.equal(new Set(completedKeys).size, 5);
      assert.ok(completed.result.winners.length >= 1);
      assert.equal(completed.result.tie, completed.result.winners.length > 1);
    });
  }

  const rotationRes = await createGame(user, {
    mode: 'local', category: 'mcq', language: 'mixed', difficulty: 1,
    players: ['Asha', 'Ben', 'Chitra'],
  });
  await check('a fresh game does not repeat the previous session while unseen questions remain', () => {
    assert.equal(rotationRes.status, 201, JSON.stringify(rotationRes.body));
    const keys = sessionRows(rotationRes.body.sessionId).map((row) => row.question_key);
    assert.equal(new Set(keys).size, keys.length);
    const repeated = keys.filter((key) => seen.includes(key));
    assert.equal(repeated.length, 0, `repeated: ${repeated}`);
    assert.match(rotationRes.body.rotation.note, /Fresh rotation/);
  });

  await check('invalid local configurations are rejected', async () => {
    const one = await createGame(other, { mode: 'local', category: 'mcq', players: ['Only'] });
    assert.equal(one.status, 400);
    const five = await createGame(other, { mode: 'local', category: 'mcq', players: ['A', 'B', 'C', 'D', 'E'] });
    assert.equal(five.status, 400);
    const duplicate = await createGame(other, { mode: 'local', category: 'mcq', players: ['Sam', 'sam'] });
    assert.equal(duplicate.status, 400);
    const badCategory = await createGame(other, { mode: 'solo', category: 'nope' });
    assert.equal(badCategory.status, 400);
    const badLanguage = await createGame(other, { mode: 'solo', language: 'rust' });
    assert.equal(badLanguage.status, 400);
  });

  await check('games are isolated between accounts', async () => {
    const foreign = await gameState(other, threeId);
    assert.equal(foreign.status, 404);
    const foreignStats = await request('/api/game/stats', { cookie: other.cookie });
    assert.equal(foreignStats.status, 200);
    assert.equal(foreignStats.body.games, 0);
    assert.equal(foreignStats.body.questionsPlayed, 0);
    assert.equal(foreignStats.body.recent.length, 0);
  });

  await check('abandoned games are excluded from statistics', async () => {
    const abandoned = await request(`/api/game/sessions/${categorySessions.logic.sessionId}/abandon`, {
      method: 'POST', cookie: user.cookie, body: {},
    });
    assert.equal(abandoned.status, 200);
    const state = await gameState(user, categorySessions.logic.sessionId);
    assert.equal(state.body.session.status, 'abandoned');
    assert.equal(state.body.result, null);
    const stats = await request('/api/game/stats', { cookie: user.cookie });
    assert.equal(stats.body.games, 1, 'abandonment must not add a finished game');
  });

  const codeSession = categorySessions.program.sessionId;
  const codeState = categorySessions.program.state;
  await check('program category starts with a code question and public samples only', () => {
    assert.equal(codeState.question.type, 'code');
    assert.equal(codeState.question.category, 'program');
    assert.ok(codeState.question.starterCode != null);
    assert.ok(Array.isArray(codeState.question.publicTests));
    assert.ok(codeState.question.publicTests.length >= 1);
    assert.ok(!('reference' in codeState.question), 'reference solution must stay server-side');
    assert.ok(!('tests' in codeState.question), 'hidden tests must stay server-side');
  });

  const question = codeState.question;
  let reference = null;
  if (question.source === 'practice') {
    const solution = await request(`/api/solution/${encodeURIComponent(question.id)}`, { cookie: user.cookie });
    assert.equal(solution.status, 200, `solution: ${JSON.stringify(solution.body)}`);
    reference = solution.body.code;
  } else {
    reference = arenaBank.QUESTIONS[question.id]?.reference || null;
  }
  assert.ok(reference, 'a known-correct reference must be available for the test');

  const run = await request(`/api/game/sessions/${codeSession}/run`, {
    method: 'POST', cookie: user.cookie, body: { code: reference },
  });
  await check('sample runs execute the submitted code on the server', () => {
    assert.equal(run.status, 200, JSON.stringify(run.body));
    assert.ok(run.body.total >= 1);
    assert.equal(run.body.passed, run.body.total, `sample run: ${JSON.stringify(run.body)}`);
    assert.ok(!JSON.stringify(run.body).includes('reference'), 'run payload must not leak the reference');
  });

  const submit = await answer(user, codeSession, { code: reference });
  await check('code submissions are graded server-side with partial-credit fields', () => {
    assert.equal(submit.status, 200, JSON.stringify(submit.body));
    const feedback = submit.body.answer;
    assert.equal(feedback.status, 'accepted', JSON.stringify(feedback));
    assert.equal(feedback.passed, feedback.total, 'the reference solution must pass every test');
    assert.equal(feedback.points, 20);
    assert.ok(Array.isArray(feedback.cases));
    assert.ok(feedback.cases.length >= 1);
    assert.ok(feedback.cases.some((row) => row.hidden), 'hidden tests should be reported without input');
    assert.ok(feedback.explanation, 'code feedback should include an explanation');
  });

  const afterCode = await request('/api/game/stats', { cookie: user.cookie });
  await check('code answers update the saved history honestly', () => {
    assert.ok(afterCode.body.questionsPlayed >= 6);
    // Only finished games count as answered statistics; the code game is still
    // active, so answeredQuestions must remain the five from the finished game.
    assert.equal(afterCode.body.answeredQuestions, 5);
    assert.equal(afterCode.body.games, 1);
  });

  const summary = {
    ok: true,
    checks: checks.length,
    users: users.length,
    names: checks,
  };
  console.log(JSON.stringify(summary, null, 2));
}

main()
  .catch((err) => {
    console.error(err.stack || err);
    process.exitCode = 1;
  })
  .finally(() => {
    try {
      const db = new DatabaseSync(DB_FILE);
      db.exec('PRAGMA foreign_keys = ON;');
      for (const user of users) {
        db.prepare('DELETE FROM users WHERE id = ?').run(user.id);
      }
      db.close();
    } catch (err) {
      console.error('cleanup failed:', err.message);
    }
  });
