'use strict';
/**
 * PLT Logic Arena - server-authoritative rooms, rounds, timers and scoring.
 *
 * Trust model:
 *   - the client never supplies points, time, question order or a winner;
 *   - answer keys and hidden tests stay on the server until a round is closed;
 *   - one row per (room, player, round) is enforced by a UNIQUE constraint;
 *   - room membership is checked on every read and write.
 *
 * Real-time transport is SSE (same cookie session as the rest of the app) with
 * a polling fallback in the browser. The existing execution service is reused
 * unchanged for Java, Python, C and C++.
 */
const express = require('express');
const crypto = require('crypto');

const { db, transaction } = require('./db');
const auth = require('./auth');
const { rateLimit, LIMITS } = require('./rateLimit');
const executor = require('./executor');
const bank = require('./arena_bank');
const core = require('./arena_core');

const router = express.Router();
router.use(auth.requireAuth);

// Tests can shorten the clock with PLT_ARENA_TIME_SCALE. Production must leave
// it unset (scale 1). It never changes scoring, only wall-clock duration.
const TIME_SCALE = (() => {
  const raw = Number.parseFloat(process.env.PLT_ARENA_TIME_SCALE || '1');
  if (!Number.isFinite(raw)) return 1;
  return Math.min(1, Math.max(0.01, raw));
})();
const roundDurationMs = (round) => Math.max(400, Math.round(round.timeLimitSec * 1000 * TIME_SCALE));
const COUNTDOWN_MS = Math.max(100, Math.round(3000 * TIME_SCALE));
const REVEAL_MS = Math.max(80, Math.round(1800 * TIME_SCALE));
const EVALUATION_GRACE_MS = 120000;
const MAX_TOTAL_SCORE = bank.ROUNDS.reduce(
  (sum, round) => sum + round.points + Math.round(round.points * core.MAX_SPEED_BONUS_RATE), 0,
);

/* ----------------------------- prepared SQL ----------------------------- */
const SQL = {
  roomById: db.prepare('SELECT * FROM arena_rooms WHERE id = ?'),
  roomByCode: db.prepare('SELECT * FROM arena_rooms WHERE code = ?'),
  players: db.prepare('SELECT * FROM arena_players WHERE room_id = ? ORDER BY slot'),
  player: db.prepare('SELECT * FROM arena_players WHERE room_id = ? AND user_id = ?'),
  playerCount: db.prepare('SELECT COUNT(*) AS n FROM arena_players WHERE room_id = ?'),
  question: db.prepare('SELECT * FROM arena_room_questions WHERE room_id = ? AND round = ?'),
  questions: db.prepare('SELECT * FROM arena_room_questions WHERE room_id = ? ORDER BY round'),
  submission: db.prepare('SELECT * FROM arena_submissions WHERE room_id = ? AND user_id = ? AND round = ?'),
  roundSubmissions: db.prepare('SELECT * FROM arena_submissions WHERE room_id = ? AND round = ?'),
  submissionsForUser: db.prepare('SELECT * FROM arena_submissions WHERE room_id = ? AND user_id = ? ORDER BY round'),
  insertRoom: db.prepare(`INSERT INTO arena_rooms
    (id, code, host_user_id, mode, language, max_players, status, seed, current_round,
     round_started_at, round_deadline_at, started_at, finished_at, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`),
  insertQuestion: db.prepare(`INSERT INTO arena_room_questions
    (room_id, round, question_id, language_id, sort_order) VALUES (?, ?, ?, ?, ?)`),
  insertPlayer: db.prepare(`INSERT INTO arena_players
    (room_id, user_id, username, slot, is_host, score, correct_count, joined_at, last_seen_at)
    VALUES (?, ?, ?, ?, ?, 0, 0, ?, ?)`),
  insertSubmission: db.prepare(`INSERT INTO arena_submissions
    (room_id, user_id, round, question_id, language_id, answer, code, status, passed, total,
     points, speed_bonus, duration_ms, detail, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`),
  updateSubmission: db.prepare(`UPDATE arena_submissions
    SET status = ?, passed = ?, total = ?, points = ?, speed_bonus = ?, duration_ms = ?, detail = ?
    WHERE id = ?`),
  deleteSubmission: db.prepare('DELETE FROM arena_submissions WHERE id = ?'),
  addScore: db.prepare(`UPDATE arena_players
    SET score = score + ?, correct_count = correct_count + ? WHERE room_id = ? AND user_id = ?`),
  completePlayer: db.prepare('UPDATE arena_players SET completed_at = ? WHERE room_id = ? AND user_id = ?'),
  touchPlayer: db.prepare('UPDATE arena_players SET last_seen_at = ? WHERE room_id = ? AND user_id = ?'),
  deletePlayer: db.prepare('DELETE FROM arena_players WHERE room_id = ? AND user_id = ?'),
  setRoomStatus: db.prepare('UPDATE arena_rooms SET status = ?, updated_at = ? WHERE id = ?'),
  startRoom: db.prepare(`UPDATE arena_rooms SET status = 'playing', current_round = 1,
    started_at = ?, round_started_at = ?, round_deadline_at = ?, updated_at = ?
    WHERE id = ? AND status = 'lobby'`),
  advanceRoom: db.prepare(`UPDATE arena_rooms SET current_round = ?, round_started_at = ?,
    round_deadline_at = ?, updated_at = ? WHERE id = ? AND status = 'playing' AND current_round = ?`),
  finishRoom: db.prepare(`UPDATE arena_rooms SET status = 'finished', finished_at = ?, updated_at = ?
    WHERE id = ? AND status = 'playing'`),
  historyExists: db.prepare('SELECT 1 FROM arena_history WHERE room_id = ? AND user_id = ?'),
  insertHistory: db.prepare(`INSERT INTO arena_history
    (room_id, user_id, mode, language, players, score, max_score, correct_count, rank, winner,
     completion_ms, detail, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`),
};

const now = () => Date.now();

function fail(res, status, message) {
  return res.status(status).json({ error: message });
}

function codeForRoom() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let attempt = 0; attempt < 30; attempt += 1) {
    let code = '';
    for (let i = 0; i < 6; i += 1) code += alphabet[crypto.randomInt(alphabet.length)];
    if (!SQL.roomByCode.get(code)) return code;
  }
  throw new Error('Could not allocate a unique room code.');
}

function member(roomId, userId) {
  return SQL.player.get(roomId, userId) || null;
}

function roomOrNull(roomId) {
  return SQL.roomById.get(String(roomId)) || null;
}

function questionFor(room, roundNumber = room.current_round) {
  const row = SQL.question.get(room.id, roundNumber);
  if (!row) return null;
  return { row, question: bank.getQuestion(row.question_id) };
}

function parseDetail(value) {
  try { return value ? JSON.parse(value) : null; } catch (_) { return null; }
}

function touch(roomId, userId, at = now()) {
  const player = member(roomId, userId);
  if (player && at - player.last_seen_at > 15000) SQL.touchPlayer.run(at, roomId, userId);
}

function publicPlayers(room, userId, currentSubmissionByUser = new Map()) {
  return SQL.players.all(room.id).map((player) => ({
    username: player.username,
    you: player.user_id === userId,
    isHost: Boolean(player.is_host),
    score: player.score,
    correctCount: player.correct_count,
    submitted: currentSubmissionByUser.has(player.user_id),
    finished: Boolean(player.completed_at),
  }));
}

function roundReview(room, userId, roundNumber) {
  if (!roundNumber || roundNumber < 1 || roundNumber > 5) return null;
  if (room.status !== 'finished' && roundNumber >= room.current_round) return null;
  const item = questionFor(room, roundNumber);
  if (!item) return null;
  const submission = SQL.submission.get(room.id, userId, roundNumber);
  const round = bank.roundFor(roundNumber);
  const key = bank.answerKey(item.question);
  const detail = submission ? parseDetail(submission.detail) : null;
  return {
    round: roundNumber,
    roundName: round.name,
    questionId: item.question.id,
    questionTitle: item.question.title,
    language: item.row.language_id,
    type: item.question.type,
    prompt: item.question.prompt,
    options: item.question.options || null,
    code: item.question.code || null,
    maxPoints: round.points,
    submitted: Boolean(submission),
    status: submission ? submission.status : 'timeout',
    points: submission ? submission.points : 0,
    speedBonus: submission ? submission.speed_bonus : 0,
    total: submission ? submission.points + submission.speed_bonus : 0,
    passed: submission ? submission.passed : null,
    totalTests: submission ? submission.total : null,
    durationMs: submission ? submission.duration_ms : null,
    selectedAnswer: submission && submission.answer != null ? Number(submission.answer) : null,
    correct: submission ? ['correct', 'accepted'].includes(submission.status) : false,
    cases: detail?.cases || null,
    summary: detail?.summary || (submission?.status === 'timeout' ? 'Time ran out before a submission.' : ''),
    stderr: detail?.stderr || '',
    explanation: key?.explanation || '',
    correctAnswer: key && key.answer != null ? key.answer : null,
    correctAnswerText: key && key.answerText != null ? key.answerText : null,
    reference: key?.reference || null,
  };
}

function resultFor(room, userId) {
  const players = SQL.players.all(room.id);
  const board = core.computeLeaderboard({
    players: players.map((player) => ({
      userId: player.user_id,
      username: player.username,
      score: player.score,
      correctCount: player.correct_count,
      completedAt: player.completed_at,
      isHost: player.is_host,
    })),
    startedAt: room.started_at,
    finishedAt: room.finished_at || now(),
  });
  const you = board.rows.find((row) => row.userId === userId) || null;
  return {
    leaderboard: board.rows.map((row) => ({
      rank: row.rank,
      username: row.username,
      score: row.score,
      correctCount: row.correctCount,
      completionMs: row.completionMs,
      winner: row.winner,
      you: row.userId === userId,
    })),
    winners: board.winners.map((row) => row.username),
    tie: board.tie,
    maxScore: MAX_TOTAL_SCORE,
    yourRank: you ? you.rank : null,
    yourScore: you ? you.score : 0,
    reviews: [1, 2, 3, 4, 5].map((roundNumber) => roundReview(room, userId, roundNumber)).filter(Boolean),
  };
}

/**
 * Advance or finish a room when all final submissions are present, or when the
 * round deadline has passed. Called on every state read and by a 1s sweeper so
 * a disconnected player cannot freeze the game.
 */
function syncRoom(roomId, at = now()) {
  let room = roomOrNull(roomId);
  if (!room || room.status !== 'playing') return room;
  if (!room.round_started_at || !room.round_deadline_at) return room;

  const item = questionFor(room, room.current_round);
  if (!item) return room;
  const players = SQL.players.all(room.id);

  let submissions = SQL.roundSubmissions.all(room.id, room.current_round);
  // A reservation left behind by a crashed evaluation must not freeze the room.
  for (const submission of submissions) {
    if (submission.status === 'evaluating' && at - submission.created_at > EVALUATION_GRACE_MS) {
      SQL.updateSubmission.run('error', 0, submission.total, 0, 0, null,
        JSON.stringify({ summary: 'Evaluation did not complete; this round scored 0.' }), submission.id);
    }
  }
  submissions = SQL.roundSubmissions.all(room.id, room.current_round);
  const byUser = new Map(submissions.map((submission) => [submission.user_id, submission]));

  if (at >= room.round_deadline_at) {
    transaction(() => {
      for (const player of players) {
        if (byUser.has(player.user_id)) continue;
        SQL.insertSubmission.run(
          room.id, player.user_id, room.current_round, item.row.question_id, item.row.language_id,
          null, null, 'timeout', 0, bank.allTests(item.question).length, 0, 0,
          roundDurationMs(bank.roundFor(room.current_round)),
          JSON.stringify({ summary: 'Time ran out before a submission.' }), at,
        );
        byUser.set(player.user_id, { status: 'timeout' });
      }
    });
    room = roomOrNull(room.id);
    submissions = SQL.roundSubmissions.all(room.id, room.current_round);
    for (const submission of submissions) byUser.set(submission.user_id, submission);
  }

  const allFinal = players.length > 0 && players.every((player) => {
    const submission = byUser.get(player.user_id);
    return submission && submission.status !== 'evaluating';
  });
  if (!allFinal) return room;

  if (room.current_round >= 5) {
    finishRoom(room.id, at);
    return roomOrNull(room.id);
  }

  const next = bank.roundFor(room.current_round + 1);
  const nextStart = at + REVEAL_MS;
  SQL.advanceRoom.run(next.round, nextStart, nextStart + roundDurationMs(next), at, room.id, room.current_round);
  return roomOrNull(room.id);
}

function finishRoom(roomId, at = now()) {
  const room = roomOrNull(roomId);
  if (!room || room.status !== 'playing') return;
  const players = SQL.players.all(room.id);
  const board = core.computeLeaderboard({
    players: players.map((player) => ({
      userId: player.user_id,
      username: player.username,
      score: player.score,
      correctCount: player.correct_count,
      completedAt: player.completed_at,
      isHost: player.is_host,
    })),
    startedAt: room.started_at,
    finishedAt: at,
  });

  transaction(() => {
    const changed = SQL.finishRoom.run(at, at, room.id);
    if (!changed.changes) return;
    for (const row of board.rows) {
      if (SQL.historyExists.get(room.id, row.userId)) continue;
      const submissions = SQL.submissionsForUser.all(room.id, row.userId);
      const rounds = submissions.map((submission) => {
        const round = bank.roundFor(submission.round);
        const question = bank.getQuestion(submission.question_id);
        return {
          round: submission.round,
          roundName: round?.name || '',
          question: question?.title || submission.question_id,
          language: submission.language_id,
          status: submission.status,
          passed: submission.passed,
          total: submission.total,
          points: submission.points,
          speedBonus: submission.speed_bonus,
        };
      });
      SQL.insertHistory.run(
        room.id, row.userId, room.mode, room.language, players.length, row.score, MAX_TOTAL_SCORE,
        row.correctCount, row.rank, row.winner ? 1 : 0, row.completionMs,
        JSON.stringify({ rounds }), at,
      );
    }
  });
}

function stateFor(roomId, userId) {
  let room = syncRoom(roomId);
  if (!room) return null;
  const player = member(room.id, userId);
  if (!player) return null;
  touch(room.id, userId);
  room = roomOrNull(room.id);

  const item = room.status === 'playing' ? questionFor(room) : null;
  const submission = item ? SQL.submission.get(room.id, userId, room.current_round) : null;
  const currentSubmissions = item ? SQL.roundSubmissions.all(room.id, room.current_round) : [];
  const byUser = new Map(currentSubmissions.map((row) => [row.user_id, row]));
  const at = now();
  const board = room.status === 'finished'
    ? core.computeLeaderboard({
      players: SQL.players.all(room.id).map((row) => ({
        userId: row.user_id, username: row.username, score: row.score,
        correctCount: row.correct_count, completedAt: row.completed_at, isHost: row.is_host,
      })),
      startedAt: room.started_at, finishedAt: room.finished_at || at,
    })
    : null;
  const rankMap = new Map((board?.rows || []).map((row) => [row.userId, row]));

  const players = SQL.players.all(room.id).map((row) => ({
    username: row.username,
    you: row.user_id === userId,
    isHost: Boolean(row.is_host),
    score: row.score,
    correctCount: row.correct_count,
    submitted: byUser.has(row.user_id),
    finished: Boolean(row.completed_at),
    rank: rankMap.get(row.user_id)?.rank || null,
    winner: Boolean(rankMap.get(row.user_id)?.winner),
  }));

  const roundStartedAt = room.round_started_at;
  const roundDeadlineAt = room.round_deadline_at;
  const canAct = room.status === 'playing' && item && at >= roundStartedAt && at < roundDeadlineAt && !submission;

  return {
    room: {
      id: room.id,
      code: room.code,
      mode: room.mode,
      language: room.language,
      maxPlayers: room.max_players,
      status: room.status,
      currentRound: room.current_round,
      totalRounds: 5,
      roundStartedAt,
      roundDeadlineAt,
      startedAt: room.started_at,
      finishedAt: room.finished_at,
      serverNow: at,
      minPlayers: room.mode === 'multi' ? 2 : 1,
    },
    players,
    you: {
      username: player.username,
      isHost: Boolean(player.is_host),
      score: player.score,
      correctCount: player.correct_count,
      submitted: Boolean(submission),
      submissionStatus: submission?.status || null,
      canAnswer: Boolean(canAct && ['mcq', 'choice'].includes(item.question.type)),
      canSubmit: Boolean(canAct && item.question.type === 'code'),
      finished: Boolean(player.completed_at),
      rank: rankMap.get(userId)?.rank || null,
      winner: Boolean(rankMap.get(userId)?.winner),
    },
    question: item ? bank.publicQuestion(item.question) : null,
    roundReview: (room.status === 'finished' || room.current_round > 1)
      ? roundReview(room, userId, room.status === 'finished' ? 5 : room.current_round - 1)
      : null,
    result: room.status === 'finished' ? resultFor(room, userId) : null,
  };
}

function createRoomFor(user, body) {
  const mode = String(body.mode || 'solo');
  const language = String(body.language || 'java');
  let maxPlayers = Number(body.maxPlayers);
  if (!['solo', 'multi'].includes(mode)) return { error: 'Mode must be solo or multi.' };
  if (![...bank.LANGUAGES, 'mixed'].includes(language)) return { error: 'Choose Java, Python, C, C++ or Mixed.' };
  if (mode === 'solo') {
    if (body.maxPlayers != null && Number(body.maxPlayers) !== 1) return { error: 'Solo games have exactly one player.' };
    maxPlayers = 1;
  } else {
    if (!Number.isInteger(maxPlayers) || maxPlayers < 2 || maxPlayers > 4) {
      return { error: 'Multiplayer rooms need 2, 3 or 4 players.' };
    }
  }
  const seed = crypto.randomBytes(12).toString('hex');
  const sequence = bank.sequenceFor(language, seed);
  const id = crypto.randomUUID();
  const code = codeForRoom();
  const at = now();
  const solo = mode === 'solo';
  const firstRound = bank.roundFor(1);
  const startedAt = solo ? at : null;
  const roundStartedAt = solo ? at : null;
  const roundDeadlineAt = solo ? at + roundDurationMs(firstRound) : null;

  transaction(() => {
    SQL.insertRoom.run(
      id, code, user.id, mode, language, maxPlayers, solo ? 'playing' : 'lobby', seed,
      solo ? 1 : 0, roundStartedAt, roundDeadlineAt, startedAt, null, at, at,
    );
    sequence.forEach((question, index) => {
      SQL.insertQuestion.run(id, index + 1, question.id, question.language, index + 1);
    });
    SQL.insertPlayer.run(id, user.id, user.username, 1, 1, at, at);
  });
  return { id, code };
}

/* --------------------------------- routes -------------------------------- */
router.get('/meta', (req, res) => {
  const active = db.prepare(`SELECT r.id, r.code, r.status, r.mode, r.language
    FROM arena_rooms r JOIN arena_players p ON p.room_id = r.id
    WHERE p.user_id = ? AND r.status IN ('lobby','playing')
    ORDER BY r.created_at DESC LIMIT 1`).get(req.user.id);
  const history = db.prepare('SELECT COUNT(*) AS n FROM arena_history WHERE user_id = ?').get(req.user.id);
  res.json({
    rounds: bank.ROUNDS,
    languages: bank.LANGUAGES.map((id) => ({ id, name: bank.LANGUAGE_NAMES[id] })),
    mixed: { id: 'mixed', name: 'Mixed language' },
    maxScore: MAX_TOTAL_SCORE,
    activeRoom: active || null,
    gamesPlayed: history.n,
  });
});

router.post('/rooms', (req, res) => {
  const rl = rateLimit(`arena-create:${req.user.id}`, 10, 5 * 60 * 1000);
  if (!rl.allowed) return fail(res, 429, 'Too many rooms created. Try again in a few minutes.');
  try {
    const created = createRoomFor(req.user, req.body || {});
    if (created.error) return fail(res, 400, created.error);
    const state = stateFor(created.id, req.user.id);
    res.status(201).json({ ok: true, roomId: created.id, code: created.code, state });
  } catch (err) {
    console.error('arena create room:', err);
    fail(res, 500, 'Could not create the room.');
  }
});

router.post('/rooms/join', (req, res) => {
  const rl = rateLimit(`arena-join:${req.user.id}`, 30, 5 * 60 * 1000);
  if (!rl.allowed) return fail(res, 429, 'Too many join attempts. Try again shortly.');
  const code = core.normalizeRoomCode((req.body || {}).code);
  if (code.length !== 6) return fail(res, 400, 'Enter the 6-character room code.');
  const room = SQL.roomByCode.get(code);
  if (!room) return fail(res, 404, 'Room not found. Check the code and try again.');

  const existing = member(room.id, req.user.id);
  if (existing) {
    return res.json({ ok: true, roomId: room.id, code: room.code, state: stateFor(room.id, req.user.id) });
  }
  if (room.status !== 'lobby') return fail(res, 409, 'This game has already started or finished.');
  const count = SQL.playerCount.get(room.id).n;
  if (count >= room.max_players) return fail(res, 409, 'This room is full.');

  try {
    transaction(() => {
      const used = new Set(SQL.players.all(room.id).map((player) => player.slot));
      let slot = 1;
      while (used.has(slot)) slot += 1;
      if (slot > room.max_players) throw new Error('Room is full.');
      const at = now();
      SQL.insertPlayer.run(room.id, req.user.id, req.user.username, slot, 0, at, at);
    });
    res.json({ ok: true, roomId: room.id, code: room.code, state: stateFor(room.id, req.user.id) });
  } catch (err) {
    if (String(err.message).includes('UNIQUE') || String(err.message).includes('full')) {
      return fail(res, 409, 'This room is full.');
    }
    console.error('arena join room:', err);
    fail(res, 500, 'Could not join the room.');
  }
});

router.get('/rooms/:roomId', (req, res) => {
  const state = stateFor(req.params.roomId, req.user.id);
  if (!state) return fail(res, 404, 'Room not found or you are not a player in it.');
  res.json(state);
});

router.get('/rooms/:roomId/stream', (req, res) => {
  const roomId = String(req.params.roomId);
  if (!member(roomId, req.user.id)) return fail(res, 403, 'You are not a player in this room.');
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });
  res.write(': connected\n\n');

  let closed = false;
  let interval = null;
  let heartbeat = null;
  const cleanup = () => {
    closed = true;
    if (interval) clearInterval(interval);
    if (heartbeat) clearInterval(heartbeat);
  };
  const send = () => {
    if (closed) return;
    try {
      const state = stateFor(roomId, req.user.id);
      if (!state) {
        res.write(`event: error\ndata: ${JSON.stringify({ error: 'Room is no longer available.' })}\n\n`);
        cleanup();
        res.end();
        return;
      }
      res.write(`event: state\ndata: ${JSON.stringify(state)}\n\n`);
      if (state.room.status === 'finished' || state.room.status === 'abandoned') {
        cleanup();
        res.end();
      }
    } catch (err) {
      console.error('arena stream:', err);
      cleanup();
      res.end();
    }
  };
  send();
  interval = setInterval(send, 1200);
  heartbeat = setInterval(() => { if (!closed) res.write(': ping\n\n'); }, 15000);
  req.on('close', cleanup);
});

router.post('/rooms/:roomId/start', (req, res) => {
  const rl = rateLimit(`arena-start:${req.user.id}`, 20, 5 * 60 * 1000);
  if (!rl.allowed) return fail(res, 429, 'Too many start attempts.');
  const room = roomOrNull(req.params.roomId);
  if (!room) return fail(res, 404, 'Room not found.');
  if (room.host_user_id !== req.user.id) return fail(res, 403, 'Only the host can start the game.');
  if (room.status !== 'lobby') return fail(res, 409, 'This room is not in the lobby.');
  const count = SQL.playerCount.get(room.id).n;
  if (room.mode === 'multi' && count < 2) return fail(res, 409, 'Wait for at least one more player.');
  const at = now();
  const start = at + COUNTDOWN_MS;
  const first = bank.roundFor(1);
  const changed = SQL.startRoom.run(start, start, start + roundDurationMs(first), at, room.id);
  if (!changed.changes) return fail(res, 409, 'The game has already started.');
  res.json({ ok: true, state: stateFor(room.id, req.user.id) });
});

router.post('/rooms/:roomId/answer', (req, res) => {
  const roomId = String(req.params.roomId);
  let room = syncRoom(roomId);
  if (!room) return fail(res, 404, 'Room not found.');
  const player = member(room.id, req.user.id);
  if (!player) return fail(res, 403, 'You are not a player in this room.');
  if (room.status !== 'playing') return fail(res, 409, 'The game is not accepting answers.');
  const item = questionFor(room);
  if (!item) return fail(res, 409, 'This round is not ready.');
  if (!['mcq', 'choice'].includes(item.question.type)) return fail(res, 400, 'This round requires code, not a choice.');
  const at = now();
  if (at < room.round_started_at) return fail(res, 409, 'The round has not started yet.');
  if (at >= room.round_deadline_at) return fail(res, 409, 'Time is up for this round.');
  if (SQL.submission.get(room.id, req.user.id, room.current_round)) {
    return fail(res, 409, 'You already submitted an answer for this round.');
  }
  const rawAnswer = (req.body || {}).answer;
  if (typeof rawAnswer !== 'number' || !Number.isInteger(rawAnswer) || rawAnswer < 0 || rawAnswer >= item.question.options.length) {
    return fail(res, 400, 'Choose one of the available options.');
  }
  const answer = rawAnswer;
  const round = bank.roundFor(room.current_round);
  const correct = answer === item.question.answer;
  const score = core.choiceScore({
    correct, basePoints: round.points,
    startedAt: room.round_started_at, deadlineAt: room.round_deadline_at, submittedAt: at,
  });
  try {
    transaction(() => {
      SQL.insertSubmission.run(
        room.id, req.user.id, room.current_round, item.question.id, item.question.language,
        String(answer), null, correct ? 'correct' : 'wrong', null, null,
        score.points, score.speedBonus, at - room.round_started_at, null, at,
      );
      SQL.addScore.run(score.total, correct ? 1 : 0, room.id, req.user.id);
    });
    syncRoom(room.id, now());
    res.json({ ok: true, state: stateFor(room.id, req.user.id) });
  } catch (err) {
    if (String(err.message).includes('UNIQUE')) return fail(res, 409, 'You already submitted an answer for this round.');
    console.error('arena answer:', err);
    fail(res, 500, 'Could not save the answer.');
  }
});

router.post('/rooms/:roomId/run', async (req, res) => {
  const rl = rateLimit(`arena-run:${req.user.id}`, 60, 5 * 60 * 1000);
  if (!rl.allowed) return fail(res, 429, 'Too many sample runs. Wait a moment.');
  const roomId = String(req.params.roomId);
  let room = syncRoom(roomId);
  if (!room) return fail(res, 404, 'Room not found.');
  const player = member(room.id, req.user.id);
  if (!player) return fail(res, 403, 'You are not a player in this room.');
  if (room.status !== 'playing') return fail(res, 409, 'The game is not running.');
  const item = questionFor(room);
  if (!item || item.question.type !== 'code') return fail(res, 400, 'This round does not use code.');
  const at = now();
  if (at < room.round_started_at) return fail(res, 409, 'The round has not started yet.');
  if (at >= room.round_deadline_at) return fail(res, 409, 'Time is up for this round.');
  const code = (req.body || {}).code;
  if (typeof code !== 'string' || !code.trim()) return fail(res, 400, 'Write some code first.');
  if (Buffer.byteLength(code, 'utf8') > 64 * 1024) return fail(res, 413, 'Code is too large (64 KB limit).');

  try {
    const result = await executor.runSubmission(item.question.language, code, bank.publicTests(item.question));
    res.json({
      ok: result.status === 'accepted',
      status: result.status,
      passed: result.passed,
      total: result.total,
      summary: result.summary || '',
      stderr: executor.publicFailureDetail(result),
      diagnostics: result.diagnostics || [],
      durationMs: result.durationMs,
      executionMode: result.executionMode || 'local',
      cases: core.publicCases(result.results),
    });
  } catch (err) {
    console.error('arena sample run:', err);
    fail(res, 500, 'The sample runner is unavailable. Try again.');
  }
});

router.post('/rooms/:roomId/submit', async (req, res) => {
  const rl = rateLimit(`arena-submit:${req.user.id}`, 30, 5 * 60 * 1000);
  if (!rl.allowed) return fail(res, 429, 'Too many submissions. Wait a moment.');
  const roomId = String(req.params.roomId);
  let room = syncRoom(roomId);
  if (!room) return fail(res, 404, 'Room not found.');
  const player = member(room.id, req.user.id);
  if (!player) return fail(res, 403, 'You are not a player in this room.');
  if (room.status !== 'playing') return fail(res, 409, 'The game is not accepting submissions.');
  const item = questionFor(room);
  if (!item || item.question.type !== 'code') return fail(res, 400, 'This round requires a choice, not code.');
  const at = now();
  if (at < room.round_started_at) return fail(res, 409, 'The round has not started yet.');
  if (at >= room.round_deadline_at) return fail(res, 409, 'Time is up for this round.');
  if (SQL.submission.get(room.id, req.user.id, room.current_round)) {
    return fail(res, 409, 'You already submitted for this round. Only one submission is scored.');
  }
  const code = (req.body || {}).code;
  if (typeof code !== 'string' || !code.trim()) return fail(res, 400, 'Write some code before submitting.');
  if (Buffer.byteLength(code, 'utf8') > 64 * 1024) return fail(res, 413, 'Code is too large (64 KB limit).');

  const round = bank.roundFor(room.current_round);
  const tests = bank.allTests(item.question);
  let reservation;
  try {
    reservation = SQL.insertSubmission.run(
      room.id, req.user.id, room.current_round, item.question.id, item.question.language,
      null, code, 'evaluating', 0, tests.length, 0, 0, null, null, at,
    );
  } catch (err) {
    if (String(err.message).includes('UNIQUE')) return fail(res, 409, 'You already submitted for this round.');
    console.error('arena submit reservation:', err);
    return fail(res, 500, 'Could not reserve the submission.');
  }

  let result;
  try {
    result = await executor.runSubmission(item.question.language, code, tests, null);
  } catch (err) {
    SQL.deleteSubmission.run(reservation.lastInsertRowid);
    console.error('arena evaluation:', err);
    return fail(res, 500, 'Evaluation service error. Nothing was scored; please submit again.');
  }

  if (result.status === 'error') {
    // Infrastructure failure, not a learner failure. Release the slot so a
    // retry is possible; no points were awarded.
    SQL.deleteSubmission.run(reservation.lastInsertRowid);
    return fail(res, 502, 'The evaluator could not run this submission. Nothing was scored; please try again.');
  }

  const score = core.codeScore({
    passed: result.passed, total: result.total, basePoints: round.points,
    accepted: result.status === 'accepted',
    startedAt: room.round_started_at, deadlineAt: room.round_deadline_at, submittedAt: at,
  });
  const detail = {
    cases: core.publicCases(result.results),
    summary: result.summary || '',
    stderr: executor.publicFailureDetail(result),
    coverage: result.coverage || null,
    executionMode: result.executionMode || 'local',
  };
  try {
    transaction(() => {
      SQL.updateSubmission.run(
        result.status, result.passed, result.total, score.points, score.speedBonus,
        result.durationMs || 0, JSON.stringify(detail), reservation.lastInsertRowid,
      );
      SQL.addScore.run(score.total, result.status === 'accepted' ? 1 : 0, room.id, req.user.id);
      if (room.current_round === 5) SQL.completePlayer.run(at, room.id, req.user.id);
    });
    syncRoom(room.id, now());
    res.json({
      ok: true,
      submission: {
        status: result.status,
        passed: result.passed,
        total: result.total,
        points: score.points,
        speedBonus: score.speedBonus,
        totalPoints: score.total,
        summary: result.summary || '',
      },
      state: stateFor(room.id, req.user.id),
    });
  } catch (err) {
    console.error('arena submit finalize:', err);
    fail(res, 500, 'The submission was evaluated but could not be saved. Contact the administrator.');
  }
});

router.post('/rooms/:roomId/leave', (req, res) => {
  const room = roomOrNull(req.params.roomId);
  if (!room) return fail(res, 404, 'Room not found.');
  const player = member(room.id, req.user.id);
  if (!player) return fail(res, 403, 'You are not a player in this room.');
  if (room.status !== 'lobby') return fail(res, 409, 'A running game cannot be left; the round timer will finish your turn.');
  if (player.is_host) {
    SQL.setRoomStatus.run('abandoned', now(), room.id);
    return res.json({ ok: true, left: true, roomClosed: true });
  }
  SQL.deletePlayer.run(room.id, req.user.id);
  res.json({ ok: true, left: true, roomClosed: false });
});

router.post('/rooms/:roomId/cancel', (req, res) => {
  const room = roomOrNull(req.params.roomId);
  if (!room) return fail(res, 404, 'Room not found.');
  if (room.host_user_id !== req.user.id) return fail(res, 403, 'Only the host can cancel this room.');
  if (room.status !== 'lobby') return fail(res, 409, 'Only a lobby can be cancelled.');
  SQL.setRoomStatus.run('abandoned', now(), room.id);
  res.json({ ok: true, cancelled: true });
});

router.get('/history', (req, res) => {
  const rows = db.prepare(`SELECT h.room_id, h.mode, h.language, h.players, h.score, h.max_score,
      h.correct_count, h.rank, h.winner, h.completion_ms, h.created_at, r.code
    FROM arena_history h LEFT JOIN arena_rooms r ON r.id = h.room_id
    WHERE h.user_id = ? ORDER BY h.created_at DESC LIMIT 20`).all(req.user.id);
  res.json({
    games: rows.map((row) => ({
      roomId: row.room_id,
      code: row.code || null,
      mode: row.mode,
      language: row.language,
      players: row.players,
      score: row.score,
      maxScore: row.max_score,
      correctCount: row.correct_count,
      rank: row.rank,
      winner: Boolean(row.winner),
      completionMs: row.completion_ms,
      createdAt: row.created_at,
    })),
  });
});

/* ------------------------------ maintenance ------------------------------ */
const sweeper = setInterval(() => {
  try {
    const active = db.prepare("SELECT id FROM arena_rooms WHERE status = 'playing'").all();
    for (const row of active) syncRoom(row.id, now());
  } catch (err) {
    console.error('arena sweeper:', err.message);
  }
}, 1000);
if (sweeper.unref) sweeper.unref();

const cleaner = setInterval(() => {
  try {
    const at = now();
    db.prepare("UPDATE arena_rooms SET status = 'abandoned', updated_at = ? WHERE status = 'lobby' AND updated_at < ?")
      .run(at, at - 2 * 60 * 60 * 1000);
    db.prepare("UPDATE arena_rooms SET status = 'abandoned', updated_at = ? WHERE status = 'playing' AND updated_at < ?")
      .run(at, at - 6 * 60 * 60 * 1000);
  } catch (err) {
    console.error('arena cleaner:', err.message);
  }
}, 10 * 60 * 1000);
if (cleaner.unref) cleaner.unref();

module.exports = router;
module.exports.__test = {
  syncRoom, finishRoom, stateFor, createRoomFor, MAX_TOTAL_SCORE,
  roundDurationMs, COUNTDOWN_MS, REVEAL_MS, TIME_SCALE,
};
