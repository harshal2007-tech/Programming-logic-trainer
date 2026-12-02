'use strict';
/**
 * PLT Logic Arena API regression suite.
 *
 * Requires a running server. Uses throwaway accounts and deletes them (and all
 * cascaded Arena rows) afterwards. Run with a short clock for fast rounds:
 *
 *   $env:PLT_ARENA_TIME_SCALE='0.05'; node backend/src/index.js
 *   node tests/arena_api.js
 *
 * The suite verifies the server-authoritative rules: question order, round
 * clock, one scored submission, partial coding credit, speed bonus, winner,
 * duplicate protection, authorisation and database rows.
 */
const assert = require('node:assert/strict');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const bank = require('../backend/src/arena_bank');
const core = require('../backend/src/arena_core');

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const DATA_DIR = process.env.PLT_DATA_DIR || path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'app.db');
const PASSWORD = 'ArenaTest123!';
const users = [];
const rooms = [];
const checks = [];
let ipCounter = 1;

function ip() {
  ipCounter += 1;
  return `198.51.100.${(ipCounter % 240) + 2}`;
}
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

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

function check(name, fn) {
  checks.push(name);
  return fn();
}

async function register(prefix) {
  const stamp = `${Date.now().toString(36)}${Math.floor(Math.random() * 10000).toString(36)}`;
  const username = `${prefix}${stamp}`.slice(0, 24);
  const res = await request('/api/auth/register', {
    method: 'POST',
    body: { username, email: `${username}@arena.test`, password: PASSWORD },
  });
  assert.equal(res.status, 200, `register ${username}: ${JSON.stringify(res.body)}`);
  assert.ok(res.cookie, 'registration must set a session cookie');
  const user = { id: res.body.user.id, username, cookie: res.cookie };
  users.push(user);
  return user;
}

async function createRoom(user, body) {
  const res = await request('/api/arena/rooms', { method: 'POST', cookie: user.cookie, body });
  assert.equal(res.status, 201, `create room: ${JSON.stringify(res.body)}`);
  rooms.push({ roomId: res.body.roomId, code: res.body.code });
  return res.body;
}

async function joinRoom(user, code) {
  return request('/api/arena/rooms/join', { method: 'POST', cookie: user.cookie, body: { code } });
}

async function startRoom(user, roomId) {
  return request(`/api/arena/rooms/${roomId}/start`, { method: 'POST', cookie: user.cookie });
}

async function state(user, roomId) {
  return request(`/api/arena/rooms/${roomId}`, { cookie: user.cookie });
}

async function waitState(user, roomId, predicate, label, timeoutMs = 30000) {
  const started = Date.now();
  let last = null;
  while (Date.now() - started < timeoutMs) {
    const res = await state(user, roomId);
    if (res.status === 200) {
      last = res.body;
      if (predicate(last)) return last;
    }
    await sleep(100);
  }
  throw new Error(`Timed out waiting for ${label}. Last room: ${JSON.stringify(last?.room || null)}`);
}

async function answer(user, roomId, answerIndex) {
  return request(`/api/arena/rooms/${roomId}/answer`, {
    method: 'POST', cookie: user.cookie, body: { answer: answerIndex },
  });
}

async function submitCode(user, roomId, code) {
  return request(`/api/arena/rooms/${roomId}/submit`, {
    method: 'POST', cookie: user.cookie, body: { code },
  });
}

async function runCode(user, roomId, code) {
  return request(`/api/arena/rooms/${roomId}/run`, {
    method: 'POST', cookie: user.cookie, body: { code },
  });
}

function questionOf(gameState) {
  assert.ok(gameState.question, 'state must contain a question while playing');
  const question = bank.getQuestion(gameState.question.id);
  assert.ok(question, `bank question ${gameState.question.id}`);
  return question;
}

async function actOnce(user, roomId, gameState, { partial = false, extra = {} } = {}) {
  const question = questionOf(gameState);
  if (gameState.question.type === 'mcq' || gameState.question.type === 'choice') {
    const res = await request(`/api/arena/rooms/${roomId}/answer`, {
      method: 'POST', cookie: user.cookie, body: { answer: question.answer, ...extra },
    });
    assert.equal(res.status, 200, `answer: ${JSON.stringify(res.body)}`);
    return res.body.state;
  }
  const code = partial ? question.starterCode : question.reference;
  const res = await submitCode(user, roomId, code);
  assert.equal(res.status, 200, `submit: ${JSON.stringify(res.body)}`);
  assert.ok(res.body.submission, 'submit must return an evaluation');
  return res.body.state;
}

/**
 * Play a complete solo game. Returns the finished state. When `partialRound`
 * is set, that coding round submits the buggy/incomplete starter instead of
 * the reference, which must produce partial credit and no speed bonus.
 */
async function playSolo({ language, partialRound = 0, timeoutFirstRound = false }) {
  const user = await register('arena-solo');
  const created = await createRoom(user, { mode: 'solo', language, maxPlayers: 1 });
  let game = created.state;
  assert.equal(game.room.status, 'playing');
  assert.equal(game.room.currentRound, 1);
  assert.equal(game.question.round, 1);

  if (timeoutFirstRound) {
    const duration = game.room.roundDeadlineAt - game.room.roundStartedAt;
    assert.ok(duration > 0, 'round must have a positive duration');
    await sleep(duration + 1200);
    game = await waitState(user, created.roomId, (s) => s.room.currentRound >= 2, 'round 1 timeout');
    assert.equal(game.roundReview.status, 'timeout');
    assert.equal(game.roundReview.points, 0);
  }

  for (let round = game.room.currentRound; round <= 5; round += 1) {
    game = await waitState(
      user, created.roomId,
      (s) => s.room.status === 'playing' && s.room.currentRound === round && (s.you.canAnswer || s.you.canSubmit),
      `round ${round} open`,
    );
    const question = questionOf(game);
    assert.equal(question.round, round);
    game = await actOnce(user, created.roomId, game, { partial: partialRound === round });
    if (round < 5) {
      game = await waitState(user, created.roomId, (s) => s.room.currentRound === round + 1 || s.room.status === 'finished', `round ${round + 1}`);
    }
  }

  game = await waitState(user, created.roomId, (s) => s.room.status === 'finished', 'finished game');
  assert.ok(game.result, 'finished game must include result');
  assert.equal(game.result.reviews.length, 5);
  assert.equal(game.result.leaderboard.length, 1);
  assert.equal(game.result.leaderboard[0].you, true);
  assert.equal(game.result.leaderboard[0].winner, true);
  assert.ok(game.result.leaderboard[0].score > 0);
  return { user, created, game };
}

async function main() {
  const health = await request('/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.body.ok, true);

  const meta = await request('/api/arena/meta', { cookie: (await register('arena-meta')).cookie });
  assert.equal(meta.status, 200);
  assert.equal(meta.body.rounds.length, 5);
  assert.equal(meta.body.maxScore, 126);
  assert.deepEqual(meta.body.rounds.map((round) => round.points), [10, 15, 20, 30, 30]);
  assert.equal(Object.keys(bank.QUESTIONS).length, 48, 'Arena bank must expose 48 curated questions');
  for (const language of bank.LANGUAGES) {
    assert.equal(bank.questionsFor(language, 4).length, 5, `${language} logic pool must cover five topics`);
    assert.equal(bank.questionsFor(language, 5).length, 4, `${language} coding pool must cover four topics`);
  }

  await check('solo Java full game, speed bonus, review and history', async () => {
    const { user, created, game } = await playSolo({ language: 'java' });
    assert.equal(game.result.leaderboard[0].score, 126, 'a fast perfect solo game should reach the maximum');
    assert.equal(game.result.reviews.every((review) => review.correct), true);
    assert.equal(game.result.reviews[0].correctAnswerText, 'double price = 19.99;');
    assert.ok(game.result.reviews[2].reference.includes('i <= n'));
    const history = await request('/api/arena/history', { cookie: user.cookie });
    assert.equal(history.status, 200);
    assert.equal(history.body.games.length, 1);
    assert.equal(history.body.games[0].winner, true);
    assert.equal(history.body.games[0].score, 126);
    assert.equal(history.body.games[0].roomId, created.roomId);
  });

  await check('solo Python full game', async () => {
    const { game } = await playSolo({ language: 'python' });
    assert.equal(game.result.leaderboard[0].score, 126);
    assert.equal(game.result.reviews[1].correctAnswerText, '4');
  });

  await check('solo C full game', async () => {
    const { game } = await playSolo({ language: 'c' });
    assert.equal(game.result.leaderboard[0].score, 126);
    assert.equal(game.result.reviews[0].correctAnswerText, '%d');
  });

  await check('solo C++ full game', async () => {
    const { game } = await playSolo({ language: 'cpp' });
    assert.equal(game.result.leaderboard[0].score, 126);
    assert.equal(game.result.reviews[1].correctAnswerText, '02');
  });

  await check('solo mixed-language full game uses one deterministic sequence', async () => {
    const { game } = await playSolo({ language: 'mixed' });
    const languages = new Set(game.result.reviews.map((review) => review.language));
    assert.ok(languages.size >= 4, `mixed mode should use all four languages, got ${[...languages]}`);
    assert.equal(game.result.leaderboard[0].score, 126);
  });

  await check('partial coding credit and no speed bonus for incomplete code', async () => {
    const { game } = await playSolo({ language: 'java', partialRound: 3 });
    const review = game.result.reviews.find((item) => item.round === 3);
    assert.equal(review.status, 'wrong_answer');
    assert.ok(review.points > 0 && review.points < 20, `expected partial points, got ${review.points}`);
    assert.equal(review.speedBonus, 0);
    assert.ok(review.passed > 0 && review.passed < review.totalTests);
    assert.ok(game.result.leaderboard[0].score < 126);
  });

  await check('server timer closes an unanswered round as timeout', async () => {
    const { game } = await playSolo({ language: 'java', timeoutFirstRound: true });
    assert.equal(game.result.reviews[0].status, 'timeout');
    assert.equal(game.result.reviews[0].points, 0);
  });

  await check('multiplayer 2 players: lobby, same questions, duplicate block, unauthorised access, winner', async () => {
    const host = await register('arena-host');
    const guest = await register('arena-guest');
    const outsider = await register('arena-outsider');
    const created = await createRoom(host, { mode: 'multi', language: 'java', maxPlayers: 2 });
    assert.equal(created.state.room.status, 'lobby');
    assert.equal(created.state.room.minPlayers, 2);

    const join = await joinRoom(guest, ` ${created.code.toLowerCase()} `);
    assert.equal(join.status, 200, JSON.stringify(join.body));
    assert.equal(join.body.state.players.length, 2);

    const full = await joinRoom(outsider, created.code);
    assert.equal(full.status, 409);

    const badStart = await startRoom(guest, created.roomId);
    assert.equal(badStart.status, 403);

    const started = await startRoom(host, created.roomId);
    assert.equal(started.status, 200, JSON.stringify(started.body));
    assert.equal(started.body.state.room.status, 'playing');
    let hostState = await waitState(host, created.roomId, (s) => s.you.canAnswer, 'host round 1 open');
    let guestState = await waitState(guest, created.roomId, (s) => s.you.canAnswer, 'guest round 1 open');
    assert.equal(hostState.question.id, guestState.question.id);
    assert.ok(hostState.room.roundDeadlineAt > hostState.room.roundStartedAt);

    const outsiderState = await state(outsider, created.roomId);
    assert.equal(outsiderState.status, 404);
    const outsiderAnswer = await answer(outsider, created.roomId, 0);
    assert.equal(outsiderAnswer.status, 403);
    const outsiderSubmit = await submitCode(outsider, created.roomId, 'x');
    assert.equal(outsiderSubmit.status, 403);

    const nullAnswer = await request(`/api/arena/rooms/${created.roomId}/answer`, {
      method: 'POST', cookie: host.cookie, body: { answer: null },
    });
    assert.equal(nullAnswer.status, 400);

    const firstQuestion = questionOf(hostState);
    const hostAnswer = await request(`/api/arena/rooms/${created.roomId}/answer`, {
      method: 'POST', cookie: host.cookie,
      body: { answer: firstQuestion.answer, points: 9999, speedBonus: 9999, durationMs: 1 },
    });
    assert.equal(hostAnswer.status, 200, JSON.stringify(hostAnswer.body));
    assert.ok(hostAnswer.body.state.you.score <= 12, 'client-supplied score fields must be ignored');
    const duplicateAnswer = await answer(host, created.roomId, firstQuestion.answer);
    assert.equal(duplicateAnswer.status, 409);

    const guestAnswer = await answer(guest, created.roomId, (firstQuestion.answer + 1) % firstQuestion.options.length);
    assert.equal(guestAnswer.status, 200);

    hostState = await waitState(host, created.roomId, (s) => s.room.currentRound === 2 && s.you.canAnswer, 'round 2 host');
    guestState = await waitState(guest, created.roomId, (s) => s.room.currentRound === 2 && s.you.canAnswer, 'round 2 guest');
    assert.equal(hostState.question.id, guestState.question.id);
    hostState = await actOnce(host, created.roomId, hostState);
    guestState = await actOnce(guest, created.roomId, guestState);

    hostState = await waitState(host, created.roomId, (s) => s.room.currentRound === 3 && s.you.canSubmit, 'round 3 host');
    guestState = await waitState(guest, created.roomId, (s) => s.room.currentRound === 3 && s.you.canSubmit, 'round 3 guest');
    assert.equal(hostState.question.id, guestState.question.id);

    const round3Host = await submitCode(host, created.roomId, questionOf(hostState).reference);
    assert.equal(round3Host.status, 200, JSON.stringify(round3Host.body));
    const duplicateSubmit = await submitCode(host, created.roomId, questionOf(hostState).reference);
    assert.equal(duplicateSubmit.status, 409);
    const round3Guest = await submitCode(guest, created.roomId, questionOf(guestState).starterCode);
    assert.equal(round3Guest.status, 200);

    hostState = await waitState(host, created.roomId, (s) => s.room.currentRound === 4 && s.you.canSubmit, 'round 4 host');
    guestState = await waitState(guest, created.roomId, (s) => s.room.currentRound === 4 && s.you.canSubmit, 'round 4 guest');
    hostState = await actOnce(host, created.roomId, hostState);
    guestState = await actOnce(guest, created.roomId, guestState);

    hostState = await waitState(host, created.roomId, (s) => s.room.currentRound === 5 && s.you.canSubmit, 'round 5 host');
    guestState = await waitState(guest, created.roomId, (s) => s.room.currentRound === 5 && s.you.canSubmit, 'round 5 guest');
    const simultaneous = await Promise.all([
      submitCode(host, created.roomId, questionOf(hostState).reference),
      submitCode(guest, created.roomId, questionOf(guestState).reference),
    ]);
    assert.equal(simultaneous[0].status, 200, JSON.stringify(simultaneous[0].body));
    assert.equal(simultaneous[1].status, 200, JSON.stringify(simultaneous[1].body));

    const finished = await waitState(host, created.roomId, (s) => s.room.status === 'finished', '2-player finish');
    assert.equal(finished.result.leaderboard.length, 2);
    assert.equal(finished.result.winners.length, 1);
    assert.equal(finished.result.leaderboard[0].winner, true);
    assert.equal(finished.result.leaderboard[0].username, host.username);
    assert.ok(finished.result.leaderboard[0].score > finished.result.leaderboard[1].score);
    assert.ok(finished.result.leaderboard[1].completionMs > 0);
    assert.equal(finished.result.reviews.length, 5);

    const guestFinished = await state(guest, created.roomId);
    assert.equal(guestFinished.status, 200);
    assert.equal(guestFinished.body.result.leaderboard.find((row) => row.you).winner, false);

    const joinStarted = await joinRoom(outsider, created.code);
    assert.equal(joinStarted.status, 409);

    const db = new DatabaseSync(DB_FILE);
    const submissions = db.prepare('SELECT COUNT(*) AS n FROM arena_submissions WHERE room_id = ?').get(created.roomId).n;
    const history = db.prepare('SELECT COUNT(*) AS n FROM arena_history WHERE room_id = ?').get(created.roomId).n;
    const duplicateRounds = db.prepare(`SELECT user_id, round, COUNT(*) AS n FROM arena_submissions
      WHERE room_id = ? GROUP BY user_id, round HAVING n > 1`).all(created.roomId);
    db.close();
    assert.equal(submissions, 10, 'two players x five rounds');
    assert.equal(history, 2);
    assert.equal(duplicateRounds.length, 0);
  });

  await check('3-player room completes and ranks all players', async () => {
    const host = await register('arena-p3h');
    const guests = [await register('arena-p3a'), await register('arena-p3b')];
    const created = await createRoom(host, { mode: 'multi', language: 'java', maxPlayers: 3 });
    for (const guest of guests) {
      const joined = await joinRoom(guest, created.code);
      assert.equal(joined.status, 200, JSON.stringify(joined.body));
    }
    const started = await startRoom(host, created.roomId);
    assert.equal(started.status, 200);
    const players = [host, ...guests];
    for (let round = 1; round <= 5; round += 1) {
      const states = await Promise.all(players.map((player) => waitState(
        player, created.roomId,
        (s) => s.room.status === 'playing' && s.room.currentRound === round && (s.you.canAnswer || s.you.canSubmit),
        `3p round ${round}`,
      )));
      const ids = new Set(states.map((s) => s.question.id));
      assert.equal(ids.size, 1, 'all players must receive the same question');
      await Promise.all(players.map((player, index) => actOnce(player, created.roomId, states[index])));
    }
    const finished = await waitState(host, created.roomId, (s) => s.room.status === 'finished', '3-player finish');
    assert.equal(finished.result.leaderboard.length, 3);
    assert.equal(finished.result.leaderboard.filter((row) => row.winner).length, 1);
    assert.deepEqual(finished.result.leaderboard.map((row) => row.rank), [1, 2, 3]);
  });

  await check('4-player room completes and ranks all players', async () => {
    const host = await register('arena-p4h');
    const guests = [await register('arena-p4a'), await register('arena-p4b'), await register('arena-p4c')];
    const created = await createRoom(host, { mode: 'multi', language: 'java', maxPlayers: 4 });
    for (const guest of guests) {
      const joined = await joinRoom(guest, created.code);
      assert.equal(joined.status, 200, JSON.stringify(joined.body));
    }
    const started = await startRoom(host, created.roomId);
    assert.equal(started.status, 200);
    const players = [host, ...guests];
    for (let round = 1; round <= 5; round += 1) {
      const states = await Promise.all(players.map((player) => waitState(
        player, created.roomId,
        (s) => s.room.status === 'playing' && s.room.currentRound === round && (s.you.canAnswer || s.you.canSubmit),
        `4p round ${round}`,
      )));
      await Promise.all(players.map((player, index) => actOnce(player, created.roomId, states[index])));
    }
    const finished = await waitState(host, created.roomId, (s) => s.room.status === 'finished', '4-player finish');
    assert.equal(finished.result.leaderboard.length, 4);
    assert.deepEqual(finished.result.leaderboard.map((row) => row.rank), [1, 2, 3, 4]);
    assert.equal(finished.result.leaderboard[0].score >= finished.result.leaderboard[1].score, true);
  });

  await check('mixed-language 2-player room shares the same language sequence', async () => {
    const host = await register('arena-mixh');
    const guest = await register('arena-mixg');
    const created = await createRoom(host, { mode: 'multi', language: 'mixed', maxPlayers: 2 });
    assert.equal((await joinRoom(guest, created.code)).status, 200);
    assert.equal((await startRoom(host, created.roomId)).status, 200);
    const seen = [];
    for (let round = 1; round <= 5; round += 1) {
      const hostState = await waitState(host, created.roomId, (s) => s.room.currentRound === round && (s.you.canAnswer || s.you.canSubmit), `mixed round ${round} host`);
      const guestState = await waitState(guest, created.roomId, (s) => s.room.currentRound === round && (s.you.canAnswer || s.you.canSubmit), `mixed round ${round} guest`);
      assert.equal(hostState.question.id, guestState.question.id);
      seen.push(hostState.question.language);
      await Promise.all([
        actOnce(host, created.roomId, hostState),
        actOnce(guest, created.roomId, guestState),
      ]);
    }
    assert.ok(new Set(seen).size >= 4, `mixed languages: ${seen.join(',')}`);
    const finished = await waitState(host, created.roomId, (s) => s.room.status === 'finished', 'mixed finish');
    assert.equal(finished.result.leaderboard.length, 2);
  });

  await check('lobby leave/cancel and validation', async () => {
    const host = await register('arena-lobby');
    const guest = await register('arena-lobby-g');
    const badMode = await request('/api/arena/rooms', {
      method: 'POST', cookie: host.cookie, body: { mode: 'team', language: 'java' },
    });
    assert.equal(badMode.status, 400);
    const badLanguage = await request('/api/arena/rooms', {
      method: 'POST', cookie: host.cookie, body: { mode: 'solo', language: 'rust' },
    });
    assert.equal(badLanguage.status, 400);
    const badSize = await request('/api/arena/rooms', {
      method: 'POST', cookie: host.cookie, body: { mode: 'multi', language: 'java', maxPlayers: 5 },
    });
    assert.equal(badSize.status, 400);
    const badCode = await request('/api/arena/rooms/join', {
      method: 'POST', cookie: guest.cookie, body: { code: 'ABC' },
    });
    assert.equal(badCode.status, 400);
    const missingCode = await request('/api/arena/rooms/join', {
      method: 'POST', cookie: guest.cookie, body: { code: 'ZZZZZZ' },
    });
    assert.equal(missingCode.status, 404);

    const created = await createRoom(host, { mode: 'multi', language: 'python', maxPlayers: 2 });
    assert.equal((await joinRoom(guest, created.code)).status, 200);
    const guestLeave = await request(`/api/arena/rooms/${created.roomId}/leave`, { method: 'POST', cookie: guest.cookie });
    assert.equal(guestLeave.status, 200);
    assert.equal(guestLeave.body.left, true);
    const afterLeave = await state(guest, created.roomId);
    assert.equal(afterLeave.status, 404);
    const cancel = await request(`/api/arena/rooms/${created.roomId}/cancel`, { method: 'POST', cookie: host.cookie });
    assert.equal(cancel.status, 200);
    assert.equal(cancel.body.cancelled, true);
    const cancelledState = await state(host, created.roomId);
    assert.equal(cancelledState.status, 200);
    assert.equal(cancelledState.body.room.status, 'abandoned');
  });

  await check('SSE room stream sends an authorised state frame', async () => {
    const host = await register('arena-sse');
    const created = await createRoom(host, { mode: 'solo', language: 'python', maxPlayers: 1 });
    const controller = new AbortController();
    const res = await fetch(`${BASE}/api/arena/rooms/${created.roomId}/stream`, {
      headers: { cookie: host.cookie }, signal: controller.signal,
    });
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type') || '', /text\/event-stream/);
    const reader = res.body.getReader();
    const first = await reader.read();
    const text = new TextDecoder().decode(first.value);
    controller.abort();
    assert.match(text, /event: state/);
    assert.match(text, /"status":"playing"/);
  });

  await check('run-samples endpoint only evaluates public tests', async () => {
    const user = await register('arena-run');
    const created = await createRoom(user, { mode: 'solo', language: 'java', maxPlayers: 1 });
    let game = created.state;
    // Answer the two choice rounds so the run endpoint is on a coding round.
    game = await actOnce(user, created.roomId, game);
    game = await waitState(user, created.roomId, (s) => s.room.currentRound === 2 && s.you.canAnswer, 'run round 2');
    game = await actOnce(user, created.roomId, game);
    game = await waitState(user, created.roomId, (s) => s.room.currentRound === 3 && s.you.canSubmit, 'run round 3');
    const question = questionOf(game);
    const run = await runCode(user, created.roomId, question.reference);
    assert.equal(run.status, 200, JSON.stringify(run.body));
    assert.equal(run.body.status, 'accepted');
    assert.equal(run.body.total, question.tests.filter((test) => !test.hidden).length);
    assert.equal(run.body.cases.every((test) => !test.hidden), true);
    assert.equal(run.body.cases.every((test) => test.input !== null), true);
  });

  const summary = {
    ok: true,
    checks: checks.length,
    users: users.length,
    rooms: rooms.length,
    names: checks,
  };
  console.log(JSON.stringify(summary, null, 2));
}

main()
  .catch((err) => {
    console.error(err.stack || err.message);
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
