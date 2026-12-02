'use strict';
/**
 * Programming Game Arena - solo and local pass-and-play.
 *
 * The existing online Arena (arena.js) remains a separate shared-timer room
 * experience. This router owns turn-based games played by one signed-in user
 * and up to three named friends on the same device. Everything that matters
 * is server-authoritative: question selection, answer checking, code tests,
 * scoring, turn order, rankings and saved history.
 */
const express = require('express');
const crypto = require('crypto');

const { db, transaction, ready } = require('./db');
const auth = require('./auth');
const { rateLimit } = require('./rateLimit');
const executor = require('./executor');
const core = require('./arena_core');
const bank = require('./game_bank');

const router = express.Router();
router.use(auth.requireAuth);

const MAX_CODE_BYTES = 64 * 1024;
const ACTIVE_ABANDON_MS = 6 * 60 * 60 * 1000;
const now = () => Date.now();

function fail(res, status, message) {
  return res.status(status).json({ error: message });
}

function cleanName(value, fallback) {
  const text = String(value || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
  return (text || fallback).slice(0, 24);
}

function sessionById(id) {
  return db.prepare('SELECT * FROM game_sessions WHERE id = ?').get(String(id || '')) || null;
}

function playersFor(sessionId) {
  return db.prepare('SELECT * FROM game_players WHERE session_id = ? ORDER BY slot').all(sessionId);
}

function questionsFor(sessionId) {
  return db.prepare('SELECT * FROM game_session_questions WHERE session_id = ? ORDER BY sort_order, round').all(sessionId);
}

function answersFor(sessionId) {
  return db.prepare(`
    SELECT a.*, p.slot, p.name
    FROM game_answers a JOIN game_players p ON p.id = a.player_id
    WHERE a.session_id = ? ORDER BY a.round, p.slot, a.id
  `).all(sessionId);
}

function answersForRound(sessionId, round) {
  return db.prepare(`
    SELECT a.*, p.slot, p.name
    FROM game_answers a JOIN game_players p ON p.id = a.player_id
    WHERE a.session_id = ? AND a.round = ? ORDER BY p.slot
  `).all(sessionId, round);
}

function answerFor(sessionId, playerId, round) {
  return db.prepare('SELECT * FROM game_answers WHERE session_id = ? AND player_id = ? AND round = ?')
    .get(sessionId, playerId, round) || null;
}

function parseDetail(value) {
  try { return value ? JSON.parse(value) : null; } catch (_) { return null; }
}

function playerForSlot(players, slot) {
  return players.find((player) => Number(player.slot) === Number(slot)) || null;
}

function questionRowFor(questions, round) {
  return questions.find((row) => Number(row.round) === Number(round)) || null;
}

function feedbackFor(question, answer) {
  if (!question || !answer) return null;
  const detail = parseDetail(answer.detail);
  const correct = ['correct', 'accepted'].includes(answer.status);
  return {
    playerSlot: answer.slot,
    playerName: answer.name,
    round: answer.round,
    points: answer.points,
    status: answer.status,
    durationMs: answer.duration_ms,
    ...bank.answerFeedback(question, {
      correct,
      selected: answer.answer_index,
      passed: answer.passed,
      total: answer.total,
      detail,
    }),
  };
}

function sessionMeta(session) {
  return {
    id: session.id,
    mode: session.mode,
    category: session.category,
    categoryName: bank.categoryName(session.category),
    language: session.language,
    languageName: bank.languageName(session.language),
    difficulty: session.difficulty,
    difficultyLabel: bank.LEVELS[session.difficulty]?.label || `Level ${session.difficulty}`,
    totalQuestions: session.total_questions,
    status: session.status,
    currentRound: session.current_round,
    currentPlayerSlot: session.current_player_slot,
    phase: session.phase,
    maxScore: session.max_score,
    rotationNote: session.rotation_note || '',
    startedAt: session.started_at,
    finishedAt: session.finished_at,
    turnStartedAt: session.turn_started_at,
    serverNow: now(),
  };
}

function leaderboardFor(players) {
  const rows = [...players].sort((a, b) => (
    Number(b.score) - Number(a.score)
    || Number(b.correct_count) - Number(a.correct_count)
    || Number(a.total_ms) - Number(b.total_ms)
    || String(a.name).localeCompare(String(b.name))
  ));
  const topScore = rows.length ? Number(rows[0].score) : 0;
  let previousScore = null;
  let previousRank = 0;
  return rows.map((player, index) => {
    const score = Number(player.score);
    // Equal scores share a rank. The displayed order still uses the
    // tie-breakers above, but a 40-40-40 game is three joint first places,
    // not an invented 1st/2nd/3rd hierarchy.
    const rank = previousScore !== null && score === previousScore ? previousRank : index + 1;
    previousScore = score;
    previousRank = rank;
    return {
      slot: player.slot,
      name: player.name,
      score: player.score,
      correctCount: player.correct_count,
      answeredCount: player.answered_count,
      timeMs: player.total_ms,
      accuracy: player.answered_count ? Math.round((player.correct_count / player.answered_count) * 100) : 0,
      rank,
      winner: score === topScore,
      you: Number(player.slot) === 1,
    };
  });
}

function resultFor(session, players, questions, answers) {
  const board = leaderboardFor(players);
  const winners = board.filter((row) => row.winner).map((row) => row.name);
  const answersByRound = new Map();
  for (const answer of answers) {
    if (!answersByRound.has(answer.round)) answersByRound.set(answer.round, []);
    answersByRound.get(answer.round).push(answer);
  }
  const questionsByRound = new Map(questions.map((row) => [row.round, row]));
  const maxScore = questions.reduce((sum, row) => sum + Number(row.points || 0), 0);

  const reviews = questions.map((row) => {
    const question = bank.getQuestion(row.question_key);
    const publicQuestion = bank.publicQuestion(question);
    const roundAnswers = answersByRound.get(row.round) || [];
    const review = {
      round: row.round,
      category: row.category,
      categoryName: bank.categoryName(row.category),
      language: row.language_id,
      languageName: bank.languageName(row.language_id),
      level: row.level,
      source: row.source,
      maxPoints: row.points,
      question: publicQuestion,
      players: roundAnswers.map((answer) => ({
        slot: answer.slot,
        name: answer.name,
        points: answer.points,
        status: answer.status,
        correct: ['correct', 'accepted'].includes(answer.status),
        answerIndex: answer.answer_index,
        passed: answer.passed,
        total: answer.total,
        cases: parseDetail(answer.detail)?.cases || null,
        summary: parseDetail(answer.detail)?.summary || '',
      })),
    };
    if (question?.type === 'choice') {
      review.correctIndex = question.answer;
      review.correctOption = question.options[question.answer];
      review.explanation = question.explanation || '';
    } else if (question) {
      review.explanation = question.explanation || '';
      review.reference = question.reference || '';
      review.publicTests = (question.tests || []).filter((test) => !test.hidden).map((test) => ({
        input: test.input,
        expected: test.expected_output,
      }));
    }
    return review;
  });

  const byCategoryMap = new Map();
  for (const answer of answers) {
    const row = questionsByRound.get(answer.round);
    if (!row) continue;
    const entry = byCategoryMap.get(row.category) || {
      category: row.category,
      categoryName: bank.categoryName(row.category),
      answered: 0,
      correct: 0,
      points: 0,
      maxPoints: 0,
    };
    entry.answered += 1;
    if (['correct', 'accepted'].includes(answer.status)) entry.correct += 1;
    entry.points += Number(answer.points) || 0;
    entry.maxPoints += Number(row.points) || 0;
    byCategoryMap.set(row.category, entry);
  }
  const byCategory = [...byCategoryMap.values()].map((entry) => ({
    ...entry,
    accuracy: entry.answered ? Math.round((entry.correct / entry.answered) * 100) : 0,
  }));

  const playerBreakdown = players.map((player) => {
    const playerAnswers = answers.filter((answer) => answer.slot === player.slot);
    const catMap = new Map();
    for (const answer of playerAnswers) {
      const row = questionsByRound.get(answer.round);
      if (!row) continue;
      const entry = catMap.get(row.category) || {
        category: row.category,
        categoryName: bank.categoryName(row.category),
        answered: 0,
        correct: 0,
        points: 0,
        maxPoints: 0,
      };
      entry.answered += 1;
      if (['correct', 'accepted'].includes(answer.status)) entry.correct += 1;
      entry.points += Number(answer.points) || 0;
      entry.maxPoints += Number(row.points) || 0;
      catMap.set(row.category, entry);
    }
    return {
      slot: player.slot,
      name: player.name,
      score: player.score,
      correctCount: player.correct_count,
      answeredCount: player.answered_count,
      accuracy: player.answered_count ? Math.round((player.correct_count / player.answered_count) * 100) : 0,
      timeMs: player.total_ms,
      byCategory: [...catMap.values()].map((entry) => ({
        ...entry,
        accuracy: entry.answered ? Math.round((entry.correct / entry.answered) * 100) : 0,
      })),
    };
  });

  const practise = questions
    .filter((row) => {
      const roundAnswers = answersByRound.get(row.round) || [];
      return roundAnswers.some((answer) => !['correct', 'accepted'].includes(answer.status));
    })
    .map((row) => {
      const question = bank.getQuestion(row.question_key);
      return {
        key: row.question_key,
        title: question?.title || row.question_key,
        category: row.category,
        categoryName: bank.categoryName(row.category),
        language: row.language_id,
        level: row.level,
        href: row.source === 'practice' ? `/q/${encodeURIComponent(question?.id || '')}` : null,
      };
    });

  return {
    leaderboard: board,
    winners,
    tie: winners.length > 1,
    maxScore,
    byCategory,
    playerBreakdown,
    reviews,
    practise,
    durationMs: Math.max(0, (session.finished_at || now()) - session.started_at),
    startedAt: session.started_at,
    finishedAt: session.finished_at,
  };
}

function stateFor(sessionId, userId) {
  const session = sessionById(sessionId);
  if (!session || session.user_id !== userId) return null;
  const players = playersFor(session.id);
  const questions = questionsFor(session.id);
  const answers = answersFor(session.id);
  const player = playerForSlot(players, session.current_player_slot);
  const questionRow = questionRowFor(questions, session.current_round);
  const question = questionRow ? bank.getQuestion(questionRow.question_key) : null;
  const currentAnswer = player ? answerFor(session.id, player.id, session.current_round) : null;
  const answeredTurns = answers.length;
  const totalTurns = Math.max(1, players.length * session.total_questions);
  const meta = sessionMeta(session);

  const state = {
    session: meta,
    players: players.map((row) => ({
      slot: row.slot,
      name: row.name,
      score: row.score,
      correctCount: row.correct_count,
      answeredCount: row.answered_count,
      timeMs: row.total_ms,
      you: Number(row.slot) === 1,
      current: Number(row.slot) === Number(session.current_player_slot),
    })),
    turn: player ? {
      slot: player.slot,
      name: player.name,
      number: answeredTurns + 1,
      totalTurns,
    } : null,
    progress: {
      round: session.current_round,
      totalQuestions: session.total_questions,
      answeredTurns,
      totalTurns,
      percent: Math.round((answeredTurns / totalTurns) * 100),
    },
    question: session.status === 'active' ? bank.publicQuestion(question) : null,
    lastAnswer: (session.status === 'active' && session.phase === 'feedback')
      ? feedbackFor(question, currentAnswer)
      : null,
    result: session.status === 'finished' ? resultFor(session, players, questions, answers) : null,
  };
  if (session.status === 'finished' && currentAnswer) {
    state.lastAnswer = feedbackFor(question, currentAnswer);
  }
  return state;
}

function finishSession(sessionId, at = now()) {
  const session = sessionById(sessionId);
  if (!session || session.status !== 'active') return session;
  transaction(() => {
    db.prepare(`UPDATE game_sessions
      SET status = 'finished', phase = 'feedback', finished_at = ?, updated_at = ?
      WHERE id = ? AND status = 'active'`).run(at, at, session.id);
    db.prepare('UPDATE game_players SET finished_at = ? WHERE session_id = ?').run(at, session.id);
  });
  return sessionById(session.id);
}

function markAbandoned(sessionId, at = now()) {
  db.prepare("UPDATE game_sessions SET status = 'abandoned', updated_at = ? WHERE id = ? AND status = 'active'")
    .run(at, sessionId);
}

function validatePlayers(mode, input, username) {
  if (mode === 'solo') return { names: [cleanName(username, 'Player 1')] };
  const source = Array.isArray(input) ? input : [];
  if (source.length < 2 || source.length > 4) return { error: 'Local games need 2, 3 or 4 player names.' };
  const names = source.map((value, index) => cleanName(value, `Player ${index + 1}`));
  const seen = new Set();
  for (const name of names) {
    const key = name.toLowerCase();
    if (seen.has(key)) return { error: 'Give every player a different name.' };
    seen.add(key);
  }
  return { names };
}

function statsFor(userId) {
  const summary = db.prepare(`
    SELECT COUNT(*) AS games,
           COALESCE(SUM(p.score), 0) AS total_score,
           COALESCE(MAX(p.score), 0) AS best_score,
           COALESCE(SUM(p.correct_count), 0) AS correct_answers,
           COALESCE(SUM(p.answered_count), 0) AS answered_questions,
           COALESCE(SUM(p.total_ms), 0) AS total_time_ms
    FROM game_sessions s
    JOIN game_players p ON p.session_id = s.id AND p.slot = 1
    WHERE s.user_id = ? AND s.status = 'finished'
  `).get(userId);

  const recentRows = db.prepare(`
    SELECT s.*, p.score, p.correct_count, p.answered_count, p.total_ms
    FROM game_sessions s
    JOIN game_players p ON p.session_id = s.id AND p.slot = 1
    WHERE s.user_id = ? AND s.status = 'finished'
    ORDER BY s.finished_at DESC, s.created_at DESC
    LIMIT 20
  `).all(userId);

  const recent = recentRows.map((row) => {
    const players = playersFor(row.id);
    const board = leaderboardFor(players);
    const you = board.find((player) => player.you) || null;
    return {
      sessionId: row.id,
      mode: row.mode,
      category: row.category,
      categoryName: bank.categoryName(row.category),
      language: row.language,
      languageName: bank.languageName(row.language),
      difficulty: row.difficulty,
      difficultyLabel: bank.LEVELS[row.difficulty]?.label || `Level ${row.difficulty}`,
      players: players.length,
      score: row.score,
      maxScore: row.max_score,
      correctCount: row.correct_count,
      answeredCount: row.answered_count,
      accuracy: row.answered_count ? Math.round((row.correct_count / row.answered_count) * 100) : 0,
      percent: row.max_score ? Math.round((row.score / row.max_score) * 100) : 0,
      rank: you?.rank || null,
      winner: Boolean(you?.winner),
      timeMs: row.total_ms,
      createdAt: row.created_at,
      finishedAt: row.finished_at,
    };
  });

  const byCategory = db.prepare(`
    SELECT sq.category,
           COUNT(*) AS answered,
           SUM(CASE WHEN a.status IN ('correct','accepted') THEN 1 ELSE 0 END) AS correct,
           COALESCE(SUM(a.points), 0) AS points,
           COALESCE(SUM(sq.points), 0) AS max_points,
           COUNT(DISTINCT s.id) AS games
    FROM game_sessions s
    JOIN game_players p ON p.session_id = s.id AND p.slot = 1
    JOIN game_answers a ON a.session_id = s.id AND a.player_id = p.id
    JOIN game_session_questions sq ON sq.session_id = a.session_id AND sq.round = a.round
    WHERE s.user_id = ? AND s.status = 'finished'
    GROUP BY sq.category
    ORDER BY sq.category
  `).all(userId).map((row) => ({
    category: row.category,
    categoryName: bank.categoryName(row.category),
    games: row.games,
    answered: row.answered,
    correct: row.correct,
    points: row.points,
    maxPoints: row.max_points,
    accuracy: row.answered ? Math.round((row.correct / row.answered) * 100) : 0,
  }));

  const byLanguage = db.prepare(`
    SELECT s.language, COUNT(*) AS games,
           COALESCE(SUM(p.score), 0) AS score,
           COALESCE(SUM(p.correct_count), 0) AS correct,
           COALESCE(SUM(p.answered_count), 0) AS answered
    FROM game_sessions s
    JOIN game_players p ON p.session_id = s.id AND p.slot = 1
    WHERE s.user_id = ? AND s.status = 'finished'
    GROUP BY s.language ORDER BY s.language
  `).all(userId).map((row) => ({
    language: row.language,
    languageName: bank.languageName(row.language),
    games: row.games,
    score: row.score,
    correct: row.correct,
    answered: row.answered,
    accuracy: row.answered ? Math.round((row.correct / row.answered) * 100) : 0,
  }));

  const categoriesPlayed = new Set();
  const languagesPlayed = new Set();
  for (const row of recentRows) {
    if (row.category === 'mixed') {
      ['mcq', 'program', 'debug', 'logic'].forEach((item) => categoriesPlayed.add(item));
    } else {
      categoriesPlayed.add(row.category);
    }
    if (row.language === 'mixed') {
      Object.keys(bank.LANGUAGES).forEach((item) => languagesPlayed.add(item));
    } else {
      languagesPlayed.add(row.language);
    }
  }

  const debugCorrect = db.prepare(`
    SELECT COUNT(*) AS n
    FROM game_answers a
    JOIN game_sessions s ON s.id = a.session_id
    JOIN game_players p ON p.id = a.player_id AND p.slot = 1
    JOIN game_session_questions sq ON sq.session_id = a.session_id AND sq.round = a.round
    WHERE s.user_id = ? AND s.status = 'finished' AND sq.category = 'debug'
      AND a.status IN ('correct','accepted')
  `).get(userId).n;
  const perfectGames = recent.filter((row) => (
    row.answeredCount === row.maxScore / bank.POINTS_PER_QUESTION
    && row.correctCount === row.answeredCount
  )).length;
  const localWins = recent.filter((row) => row.mode === 'local' && row.winner).length;
  const currentStreak = (() => {
    let streak = 0;
    for (const row of recent) {
      if (row.percent >= 60) streak += 1;
      else break;
    }
    return streak;
  })();
  const totalGames = summary.games || 0;
  const totalAnswered = summary.answered_questions || 0;
  const totalCorrect = summary.correct_answers || 0;
  const accuracy = totalAnswered ? Math.round((totalCorrect / totalAnswered) * 100) : 0;
  const questionsPlayed = db.prepare('SELECT COUNT(*) AS n FROM game_question_history WHERE user_id = ?').get(userId).n;

  const achievements = [
    { id: 'first-game', icon: '▶', title: 'First Move', description: 'Complete your first Arena game.', earned: totalGames >= 1, progress: Math.min(totalGames, 1), target: 1 },
    { id: 'first-win', icon: '★', title: 'Local Champion', description: 'Win a 2–4 player pass-and-play game.', earned: localWins >= 1, progress: Math.min(localWins, 1), target: 1 },
    { id: 'perfect', icon: '◆', title: 'Perfect Run', description: 'Answer every question in a game correctly.', earned: perfectGames >= 1, progress: Math.min(perfectGames, 1), target: 1 },
    { id: 'five-games', icon: '⬢', title: 'Five Sessions', description: 'Complete five Arena games.', earned: totalGames >= 5, progress: Math.min(totalGames, 5), target: 5 },
    { id: 'ten-correct', icon: '✓', title: 'Ten Correct', description: 'Answer ten questions correctly.', earned: totalCorrect >= 10, progress: Math.min(totalCorrect, 10), target: 10 },
    { id: 'category-explorer', icon: '✦', title: 'Category Explorer', description: 'Play every game category.', earned: categoriesPlayed.size >= 4, progress: Math.min(categoriesPlayed.size, 4), target: 4 },
    { id: 'language-explorer', icon: '⌘', title: 'Language Explorer', description: 'Play games in at least three languages.', earned: languagesPlayed.size >= 3, progress: Math.min(languagesPlayed.size, 3), target: 3 },
    { id: 'debugger', icon: '⌁', title: 'Bug Hunter', description: 'Answer three debugging questions correctly.', earned: debugCorrect >= 3, progress: Math.min(debugCorrect, 3), target: 3 },
    { id: 'streak', icon: '↗', title: 'On a Roll', description: 'Score at least 60% in three games in a row.', earned: currentStreak >= 3, progress: Math.min(currentStreak, 3), target: 3 },
  ];

  const online = db.prepare(`
    SELECT COUNT(*) AS games, COALESCE(MAX(score), 0) AS best_score
    FROM arena_history WHERE user_id = ?
  `).get(userId);

  return {
    games: totalGames,
    completedGames: totalGames,
    bestScore: summary.best_score || 0,
    averageScore: totalGames ? Math.round((summary.total_score || 0) / totalGames) : 0,
    correctAnswers: totalCorrect,
    answeredQuestions: totalAnswered,
    accuracy,
    totalTimeMs: summary.total_time_ms || 0,
    questionsPlayed,
    byCategory,
    byLanguage,
    recent,
    improvement: recent.slice().reverse().map((row) => ({
      sessionId: row.sessionId,
      percent: row.percent,
      score: row.score,
      maxScore: row.maxScore,
      createdAt: row.createdAt,
    })),
    currentStreak,
    achievements,
    online: { games: online.games || 0, bestScore: online.best_score || 0 },
    catalogue: bank.catalogueSize(),
  };
}

/* --------------------------------- routes -------------------------------- */

router.get('/meta', async (req, res) => {
  await ready;
  const active = db.prepare(`
    SELECT id, mode, category, language, difficulty, total_questions, created_at, updated_at
    FROM game_sessions WHERE user_id = ? AND status = 'active'
    ORDER BY updated_at DESC LIMIT 1
  `).get(req.user.id) || null;
  const online = db.prepare('SELECT COUNT(*) AS games FROM arena_history WHERE user_id = ?').get(req.user.id);
  res.json({
    categories: Object.values(bank.CATEGORIES),
    categoryTotals: bank.categorySummary('mixed'),
    languages: Object.entries(bank.LANGUAGES).map(([id, name]) => ({ id, name })),
    mixed: { id: 'mixed', name: 'Mixed' },
    levels: Object.entries(bank.LEVELS).map(([id, value]) => ({ id: Number(id), ...value })),
    pointsPerQuestion: bank.POINTS_PER_QUESTION,
    maxScore: bank.POINTS_PER_QUESTION * 5,
    catalogue: bank.catalogueSize(),
    activeSession: active,
    onlineGames: online.games || 0,
  });
});

router.get('/stats', async (req, res) => {
  await ready;
  res.json(statsFor(req.user.id));
});

router.post('/sessions', async (req, res) => {
  await ready;
  const rl = rateLimit(`game-create:${req.user.id}`, 12, 5 * 60 * 1000);
  if (!rl.allowed) return fail(res, 429, 'Too many games started. Try again in a few minutes.');
  const body = req.body || {};
  const mode = String(body.mode || 'solo');
  if (!['solo', 'local'].includes(mode)) return fail(res, 400, 'Choose Solo or a local pass-and-play game.');
  const category = bank.normalizeCategory(body.category || 'mixed');
  const language = bank.normalizeLanguage(body.language || 'java');
  const difficulty = bank.normalizeLevel(body.difficulty);
  if (!category) return fail(res, 400, 'Choose a valid game category.');
  if (!language) return fail(res, 400, 'Choose Java, Python, C, C++ or Mixed.');
  const playerResult = validatePlayers(mode, body.players, req.user.username);
  if (playerResult.error) return fail(res, 400, playerResult.error);

  let selection;
  try {
    selection = bank.selectQuestions({
      userId: req.user.id,
      language,
      category,
      difficulty,
      count: 5,
    });
  } catch (err) {
    console.error('game selection:', err);
    return fail(res, 500, 'Could not select questions for this game.');
  }
  if (selection.error) return fail(res, 400, selection.error);

  const sessionId = crypto.randomUUID();
  const at = now();
  const totalQuestions = selection.questions.length;
  const maxScore = totalQuestions * bank.POINTS_PER_QUESTION;
  const names = playerResult.names;
  const rotationNote = selection.rotation.note;

  try {
    transaction(() => {
      db.prepare(`INSERT INTO game_sessions
        (id, user_id, mode, category, language, difficulty, total_questions, status,
         current_round, current_player_slot, phase, max_score, rotation_note,
         turn_started_at, started_at, finished_at, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'active', 1, 1, 'answering', ?, ?, ?, ?, NULL, ?, ?)`)
        .run(sessionId, req.user.id, mode, category, language, difficulty, totalQuestions,
          maxScore, rotationNote, at, at, at, at);
      const insertPlayer = db.prepare(`INSERT INTO game_players
        (session_id, slot, name, score, correct_count, answered_count, total_ms, finished_at)
        VALUES (?, ?, ?, 0, 0, 0, 0, NULL)`);
      names.forEach((name, index) => insertPlayer.run(sessionId, index + 1, name));
      const insertQuestion = db.prepare(`INSERT INTO game_session_questions
        (session_id, round, question_key, category, language_id, level, source, type, points, sort_order)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
      selection.questions.forEach((question, index) => {
        insertQuestion.run(
          sessionId, index + 1, question.key, question.category, question.language,
          question.level, question.source, question.type, question.points, index + 1,
        );
      });
    });
  } catch (err) {
    console.error('game create:', err);
    return fail(res, 500, 'Could not save the game.');
  }

  const state = stateFor(sessionId, req.user.id);
  res.status(201).json({ ok: true, sessionId, rotation: selection.rotation, state });
});

router.get('/sessions/:sessionId', async (req, res) => {
  await ready;
  const session = sessionById(req.params.sessionId);
  if (!session || session.user_id !== req.user.id) return fail(res, 404, 'Game not found.');
  if (session.status === 'active' && now() - session.updated_at > ACTIVE_ABANDON_MS) {
    markAbandoned(session.id);
  }
  const state = stateFor(session.id, req.user.id);
  if (!state) return fail(res, 404, 'Game not found.');
  res.json(state);
});

router.post('/sessions/:sessionId/answer', async (req, res) => {
  await ready;
  const rl = rateLimit(`game-answer:${req.user.id}`, 60, 5 * 60 * 1000);
  if (!rl.allowed) return fail(res, 429, 'Too many answers. Wait a moment.');
  const session = sessionById(req.params.sessionId);
  if (!session || session.user_id !== req.user.id) return fail(res, 404, 'Game not found.');
  if (session.status !== 'active') return fail(res, 409, 'This game is no longer accepting answers.');
  if (session.phase !== 'answering') return fail(res, 409, 'Continue to the next turn first.');
  const players = playersFor(session.id);
  const player = playerForSlot(players, session.current_player_slot);
  if (!player) return fail(res, 409, 'The current turn is not available.');
  const questions = questionsFor(session.id);
  const row = questionRowFor(questions, session.current_round);
  const question = row ? bank.getQuestion(row.question_key) : null;
  if (!row || !question) return fail(res, 409, 'The current question is not available.');
  if (answerFor(session.id, player.id, session.current_round)) {
    return fail(res, 409, 'This player has already answered the current question.');
  }

  const at = now();
  const durationMs = Math.max(0, at - Number(session.turn_started_at || at));
  let status;
  let points;
  let passed = null;
  let total = null;
  let detail = null;

  if (question.type === 'choice') {
    const selected = Number((req.body || {}).answerIndex);
    if (!Number.isInteger(selected) || selected < 0 || selected >= question.options.length) {
      return fail(res, 400, 'Choose one of the answer options.');
    }
    const correct = selected === question.answer;
    status = correct ? 'correct' : 'incorrect';
    points = correct ? Number(row.points) : 0;
    detail = { correctIndex: question.answer, selected };
  } else {
    const code = (req.body || {}).code;
    if (typeof code !== 'string' || !code.trim()) return fail(res, 400, 'Write some code before submitting.');
    if (Buffer.byteLength(code, 'utf8') > MAX_CODE_BYTES) return fail(res, 413, 'Code is too large (64 KB limit).');
    const tests = bank.allTests(question);
    if (!tests.length) return fail(res, 409, 'This question has no evaluation tests configured.');
    let result;
    try {
      result = await executor.runSubmission(question.language, code, tests, null);
    } catch (err) {
      console.error('game evaluation:', err);
      return fail(res, 502, 'The evaluator could not run this submission. Nothing was scored; please try again.');
    }
    if (result.status === 'error') {
      return fail(res, 502, 'The evaluator could not run this submission. Nothing was scored; please try again.');
    }
    status = result.status;
    passed = result.passed;
    total = result.total;
    points = result.total > 0 ? Math.round((Number(row.points) * Number(result.passed)) / Number(result.total)) : 0;
    detail = {
      cases: core.publicCases(result.results),
      summary: result.summary || '',
      stderr: executor.publicFailureDetail(result),
      status: result.status,
    };
  }

  try {
    transaction(() => {
      db.prepare(`INSERT INTO game_answers
        (session_id, player_id, round, question_key, answer_index, code, status, passed, total,
         points, duration_ms, detail, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
        .run(
          session.id, player.id, session.current_round, row.question_key,
          question.type === 'choice' ? Number(req.body.answerIndex) : null,
          question.type === 'code' ? String(req.body.code) : null,
          status, passed, total, points, durationMs, detail ? JSON.stringify(detail) : null, at,
        );
      db.prepare(`UPDATE game_players
        SET score = score + ?, correct_count = correct_count + ?, answered_count = answered_count + ?,
            total_ms = total_ms + ?
        WHERE id = ?`).run(
          points, ['correct', 'accepted'].includes(status) ? 1 : 0, 1, durationMs, player.id,
        );
      db.prepare(`INSERT INTO game_question_history
        (user_id, question_key, category, language_id, level, source, last_session_id, last_played_at, times_played)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
        ON CONFLICT(user_id, question_key) DO UPDATE SET
          category = excluded.category,
          language_id = excluded.language_id,
          level = excluded.level,
          source = excluded.source,
          last_session_id = excluded.last_session_id,
          last_played_at = excluded.last_played_at,
          times_played = game_question_history.times_played + 1`)
        .run(req.user.id, row.question_key, row.category, row.language_id, row.level, row.source, session.id, at);
      const roundAnswers = answersForRound(session.id, session.current_round);
      if (roundAnswers.length >= players.length && session.current_round >= session.total_questions) {
        db.prepare(`UPDATE game_sessions
          SET status = 'finished', phase = 'feedback', finished_at = ?, updated_at = ?
          WHERE id = ? AND status = 'active'`).run(at, at, session.id);
        db.prepare('UPDATE game_players SET finished_at = ? WHERE session_id = ?').run(at, session.id);
      } else {
        db.prepare(`UPDATE game_sessions
          SET phase = 'feedback', updated_at = ? WHERE id = ? AND status = 'active'`).run(at, session.id);
      }
    });
  } catch (err) {
    console.error('game answer save:', err);
    return fail(res, 500, 'The answer was evaluated but could not be saved.');
  }

  const state = stateFor(session.id, req.user.id);
  const answer = state?.lastAnswer || null;
  res.json({ ok: true, answer, state });
});

router.post('/sessions/:sessionId/next', async (req, res) => {
  await ready;
  const session = sessionById(req.params.sessionId);
  if (!session || session.user_id !== req.user.id) return fail(res, 404, 'Game not found.');
  if (session.status !== 'active') return fail(res, 409, 'This game is already finished.');
  if (session.phase !== 'feedback') return fail(res, 409, 'Answer the current question first.');
  const players = playersFor(session.id);
  const roundAnswers = answersForRound(session.id, session.current_round);
  const at = now();
  if (roundAnswers.length >= players.length) {
    if (session.current_round >= session.total_questions) {
      finishSession(session.id, at);
      return res.json({ ok: true, state: stateFor(session.id, req.user.id) });
    }
    db.prepare(`UPDATE game_sessions
      SET current_round = current_round + 1, current_player_slot = 1, phase = 'answering',
          turn_started_at = ?, updated_at = ?
      WHERE id = ? AND status = 'active'`).run(at, at, session.id);
  } else {
    const answered = new Set(roundAnswers.map((answer) => Number(answer.slot)));
    const nextPlayer = players.find((player) => !answered.has(Number(player.slot)));
    if (!nextPlayer) return fail(res, 409, 'No player is waiting for a turn.');
    db.prepare(`UPDATE game_sessions
      SET current_player_slot = ?, phase = 'answering', turn_started_at = ?, updated_at = ?
      WHERE id = ? AND status = 'active'`).run(nextPlayer.slot, at, at, session.id);
  }
  res.json({ ok: true, state: stateFor(session.id, req.user.id) });
});

router.post('/sessions/:sessionId/run', async (req, res) => {
  await ready;
  const rl = rateLimit(`game-run:${req.user.id}`, 40, 5 * 60 * 1000);
  if (!rl.allowed) return fail(res, 429, 'Too many sample runs. Wait a moment.');
  const session = sessionById(req.params.sessionId);
  if (!session || session.user_id !== req.user.id) return fail(res, 404, 'Game not found.');
  if (session.status !== 'active' || session.phase !== 'answering') return fail(res, 409, 'This turn is not open.');
  const questions = questionsFor(session.id);
  const row = questionRowFor(questions, session.current_round);
  const question = row ? bank.getQuestion(row.question_key) : null;
  if (!question || question.type !== 'code') return fail(res, 400, 'This question does not use the code editor.');
  const code = (req.body || {}).code;
  if (typeof code !== 'string' || !code.trim()) return fail(res, 400, 'Write some code before running samples.');
  if (Buffer.byteLength(code, 'utf8') > MAX_CODE_BYTES) return fail(res, 413, 'Code is too large (64 KB limit).');
  const publicTests = bank.allTests(question).filter((test) => !test.hidden);
  const tests = publicTests.length ? publicTests : bank.allTests(question).slice(0, 2);
  try {
    const result = await executor.runSubmission(question.language, code, tests, null);
    if (result.status === 'error') return fail(res, 502, 'The evaluator could not run the sample tests.');
    res.json({
      ok: true,
      status: result.status,
      passed: result.passed,
      total: result.total,
      durationMs: result.durationMs || 0,
      summary: result.summary || '',
      stderr: executor.publicFailureDetail(result),
      cases: core.publicCases(result.results),
      executionMode: result.executionMode || 'local',
    });
  } catch (err) {
    console.error('game sample run:', err);
    fail(res, 502, 'The evaluator could not run the sample tests.');
  }
});

router.post('/sessions/:sessionId/abandon', async (req, res) => {
  await ready;
  const session = sessionById(req.params.sessionId);
  if (!session || session.user_id !== req.user.id) return fail(res, 404, 'Game not found.');
  if (session.status !== 'active') return fail(res, 409, 'This game is already finished.');
  markAbandoned(session.id);
  res.json({ ok: true, abandoned: true });
});

/* ------------------------------ maintenance ------------------------------ */
const cleaner = setInterval(() => {
  try {
    db.prepare("UPDATE game_sessions SET status = 'abandoned', updated_at = ? WHERE status = 'active' AND updated_at < ?")
      .run(now(), now() - ACTIVE_ABANDON_MS);
  } catch (err) {
    console.error('game cleaner:', err.message);
  }
}, 15 * 60 * 1000);
if (cleaner.unref) cleaner.unref();

module.exports = router;
module.exports.__test = { stateFor, statsFor, finishSession, validatePlayers };
