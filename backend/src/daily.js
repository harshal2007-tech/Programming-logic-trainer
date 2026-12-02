'use strict';
/**
 * Daily Challenge - one centrally stored five-question set per Indian date.
 *
 * The date is always calculated on the server with the Asia/Kolkata time zone.
 * The set is persisted before it is returned, so every account receives the
 * same questions for the whole day and a refresh cannot reshuffle them. The
 * selection is deterministic for a given date + question pool, but the stored
 * rows are the source of truth after creation.
 *
 * Scoring is server-authoritative. A participation can answer each position
 * once; the unique (participation_id, position) constraint is the replay guard.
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

const TZ = 'Asia/Kolkata';
const QUESTIONS_PER_DAY = 5;
const POINTS = 20;
const MAX_CODE_BYTES = 64 * 1024;
const MAX_QUESTION_MS = 30 * 60 * 1000;
const now = () => Date.now();

const SLOTS = [
  {
    id: 'mcq',
    category: 'mcq',
    quizTypes: ['mcq', 'choose_logic', 'algorithm_design'],
    fallback: ['logic'],
    label: 'Concept check',
  },
  {
    id: 'logic',
    category: 'logic',
    quizTypes: ['predict_output', 'dry_run', 'complete_code', 'arrange_steps'],
    fallback: ['mcq'],
    label: 'Logic and output',
  },
  {
    id: 'debug',
    category: 'debug',
    quizTypes: ['find_bug', 'spot_mistake', 'edge_case'],
    fallback: ['logic', 'mcq'],
    label: 'Debugging',
  },
  {
    id: 'program',
    category: 'program',
    quizTypes: ['coding'],
    fallback: [],
    label: 'Program solving',
  },
  {
    id: 'extra',
    category: 'logic',
    quizTypes: ['complete_code', 'arrange_steps', 'predict_output', 'dry_run'],
    fallback: ['mcq'],
    label: 'Extra challenge',
  },
];

function fail(res, status, message) {
  return res.status(status).json({ error: message });
}

function pad(value) {
  return String(value).padStart(2, '0');
}

/** Official daily date key in Asia/Kolkata, independent of browser time. */
function indianDateKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const map = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${map.year}-${map.month}-${map.day}`;
}

function validDateKey(value) {
  const text = String(value || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const parsed = new Date(`${text}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === text;
}

function addDays(dateKey, days) {
  const parsed = new Date(`${dateKey}T00:00:00Z`);
  parsed.setUTCDate(parsed.getUTCDate() + days);
  return parsed.toISOString().slice(0, 10);
}

function dateLabel(dateKey) {
  const parsed = new Date(`${dateKey}T12:00:00+05:30`);
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: TZ,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parsed);
}

function challengeTitle(dateKey) {
  return `Daily Challenge - ${dateLabel(dateKey)}`;
}

function hash32(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed) {
  let value = seed >>> 0;
  return function random() {
    value += 0x6D2B79F5;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle(items, seed) {
  const copy = [...items];
  const random = mulberry32(hash32(seed));
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function compareRank(a, b) {
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return a[i] - b[i];
  }
  return 0;
}

function parseDetail(value) {
  try { return value ? JSON.parse(value) : null; } catch (_) { return null; }
}

/* ------------------------------- persistence ------------------------------ */

function challengeRow(dateKey) {
  return db.prepare('SELECT * FROM daily_challenges WHERE challenge_date = ?').get(dateKey) || null;
}

function challengeQuestions(dateKey) {
  return db.prepare(`
    SELECT position, question_key, category, language_id, level, source, type, points
    FROM daily_challenge_questions
    WHERE challenge_date = ?
    ORDER BY position
  `).all(dateKey);
}

function participationRow(dateKey, userId) {
  return db.prepare('SELECT * FROM daily_participations WHERE challenge_date = ? AND user_id = ?')
    .get(dateKey, userId) || null;
}

function answersFor(participationId) {
  return db.prepare('SELECT * FROM daily_answers WHERE participation_id = ? ORDER BY position')
    .all(participationId);
}

function answerFor(participationId, position) {
  return db.prepare('SELECT * FROM daily_answers WHERE participation_id = ? AND position = ?')
    .get(participationId, position) || null;
}

function preferencesFor(userId) {
  const row = db.prepare('SELECT * FROM user_preferences WHERE user_id = ?').get(userId);
  return {
    muted: Boolean(row?.audio_muted),
    volume: row ? Number(row.audio_volume) : 0.55,
    musicEnabled: Boolean(row?.music_enabled),
    musicVolume: row ? Number(row.music_volume) : 0.16,
  };
}

/* ------------------------------- selection -------------------------------- */

function recentDailyKeys(dateKey) {
  const rows = db.prepare(`
    SELECT question_key FROM daily_challenge_questions
    WHERE challenge_date < ?
    ORDER BY challenge_date DESC
    LIMIT 120
  `).all(dateKey);
  return new Set(rows.map((row) => row.question_key));
}

function usableCandidate(question, slot) {
  if (!question || !question.key) return false;
  if (!['java', 'python', 'c', 'cpp'].includes(question.language)) return false;
  if (!['1', '2', '3'].includes(String(question.level))) return false;
  if (slot.category === 'program') {
    return question.type === 'code';
  }
  return question.type === 'choice'
    && Array.isArray(question.options)
    && question.options.length >= 2
    && Number.isInteger(question.answer)
    && question.answer >= 0
    && question.answer < question.options.length;
}

function candidateScore(question, slot, usedLanguages, recent, random) {
  const typeMatch = slot.category === 'program'
    ? (question.type === 'code' ? 0 : 1)
    : (question.type === 'choice' ? 0 : 1);
  const languageReuse = usedLanguages.has(question.language) ? 1 : 0;
  const quizMatch = (
    slot.quizTypes.includes(question.quizType)
    || (slot.category === 'program' && question.source === 'practice')
  ) ? 0 : 1;
  const levelScore = Number(question.level) === 2 ? 0 : Number(question.level) === 1 ? 1 : 2;
  const sourceScore = question.source === 'quiz' ? 0 : question.source === 'arena' ? 1 : 2;
  const recentPenalty = recent.has(question.key) ? 1 : 0;
  return [typeMatch, languageReuse, quizMatch, levelScore, recentPenalty, sourceScore, random()];
}

function pickForSlot(slot, { usedKeys, usedLanguages, recent, seed, allowRecent = false }) {
  const rows = bank.candidatesFor(slot.category, 'mixed')
    .filter((question) => usableCandidate(question, slot))
    .filter((question) => !usedKeys.has(question.key))
    .filter((question) => allowRecent || !recent.has(question.key));
  if (!rows.length) return null;
  const random = mulberry32(hash32(`${seed}:${slot.id}:${allowRecent ? 'recent' : 'fresh'}`));
  const ranked = rows
    .map((question) => ({ question, rank: candidateScore(question, slot, usedLanguages, recent, random) }))
    .sort((a, b) => compareRank(a.rank, b.rank));
  return ranked[0]?.question || null;
}

/**
 * Select five unique questions with a balanced category mix. The date seed makes
 * the choice reproducible; the caller stores it once, which is what guarantees
 * a stable set for every user.
 */
function selectDailyQuestions(dateKey) {
  const seed = `plt-daily-v1:${dateKey}`;
  const recent = recentDailyKeys(dateKey);
  const usedKeys = new Set();
  const usedLanguages = new Set();
  const picked = [];

  const add = (question) => {
    if (!question || usedKeys.has(question.key)) return false;
    usedKeys.add(question.key);
    usedLanguages.add(question.language);
    picked.push(question);
    return true;
  };

  for (const slot of SLOTS) {
    let question = pickForSlot(slot, { usedKeys, usedLanguages, recent, seed });
    if (!question) {
      question = pickForSlot(slot, { usedKeys, usedLanguages, recent, seed, allowRecent: true });
    }
    if (question) add(question);
  }

  // If a narrow pool left a hole, fill it with any unused verified question.
  if (picked.length < QUESTIONS_PER_DAY) {
    const fallback = bank.candidatesFor('program', 'mixed')
      .filter((question) => usableCandidate(question, { category: 'program' }))
      .concat(bank.candidatesFor('mcq', 'mixed').filter((question) => usableCandidate(question, { category: 'mcq' })))
      .concat(bank.candidatesFor('logic', 'mixed').filter((question) => usableCandidate(question, { category: 'logic' })))
      .concat(bank.candidatesFor('debug', 'mixed').filter((question) => usableCandidate(question, { category: 'debug' })));
    for (const question of fallback) {
      if (picked.length >= QUESTIONS_PER_DAY) break;
      add(question);
    }
  }

  // A daily set must contain at least one program-solving question.
  if (picked.length && !picked.some((question) => question.type === 'code')) {
    const code = bank.candidatesFor('program', 'mixed')
      .filter((question) => usableCandidate(question, { category: 'program' }))
      .find((question) => !usedKeys.has(question.key));
    if (code) {
      picked[picked.length - 1] = code;
      usedKeys.add(code.key);
    }
  }

  return picked.slice(0, QUESTIONS_PER_DAY);
}

// Kept as a tiny helper so the fresh/recent decision is explicit at the call site.
function allowRecentFallback(slot, context) {
  return Boolean(pickForSlot(slot, { ...context, allowRecent: true }));
}

function ensureChallenge(dateKey) {
  const existing = challengeRow(dateKey);
  if (existing) return existing;
  transaction(() => {
    if (challengeRow(dateKey)) return;
    const selected = selectDailyQuestions(dateKey);
    if (selected.length < QUESTIONS_PER_DAY) {
      throw new Error(`Only ${selected.length} verified daily questions are available.`);
    }
    const at = now();
    const maxScore = selected.length * POINTS;
    db.prepare(`INSERT INTO daily_challenges
      (challenge_date, timezone, title, total_questions, max_score, seed, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)`)
      .run(dateKey, TZ, challengeTitle(dateKey), selected.length, maxScore, `plt-daily-v1:${dateKey}`, at);
    const insert = db.prepare(`INSERT INTO daily_challenge_questions
      (challenge_date, position, question_key, category, language_id, level, source, type, points)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    selected.forEach((question, index) => {
      insert.run(
        dateKey, index + 1, question.key, question.category, question.language,
        question.level, question.source, question.type, POINTS,
      );
    });
  });
  const created = challengeRow(dateKey);
  if (!created) throw new Error('The daily challenge could not be created.');
  return created;
}

/* ------------------------------- public state ----------------------------- */

function challengeMeta(row) {
  if (!row) return null;
  return {
    date: row.challenge_date,
    timezone: row.timezone,
    title: row.title,
    totalQuestions: row.total_questions,
    maxScore: row.max_score,
    createdAt: row.created_at,
    pointsPerQuestion: POINTS,
    label: dateLabel(row.challenge_date),
  };
}

function feedbackFor(question, answer) {
  if (!question || !answer) return null;
  const detail = parseDetail(answer.detail);
  const correct = ['correct', 'accepted'].includes(answer.status);
  return {
    position: answer.position,
    questionKey: answer.question_key,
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

function leaderboardFor(dateKey, userId, limit = 50) {
  const rows = db.prepare(`
    SELECT p.user_id, p.score, p.correct_count, p.answered_count, p.total_questions,
           p.status, p.total_ms, p.started_at, p.completed_at, p.updated_at,
           u.username
    FROM daily_participations p
    JOIN users u ON u.id = p.user_id
    WHERE p.challenge_date = ? AND p.answered_count > 0
    ORDER BY p.score DESC, p.correct_count DESC,
             CASE WHEN p.status = 'completed' THEN 0 ELSE 1 END,
             p.total_ms ASC,
             COALESCE(p.completed_at, p.updated_at) ASC,
             u.username COLLATE NOCASE ASC
    LIMIT ?
  `).all(dateKey, Math.max(1, Math.min(200, Number(limit) || 50)));

  let previousKey = null;
  let previousRank = 0;
  return rows.map((row, index) => {
    const completed = row.status === 'completed';
    const key = `${row.score}|${row.correct_count}|${completed ? 1 : 0}|${row.total_ms}|${row.completed_at ?? row.updated_at}`;
    const rank = previousKey !== null && key === previousKey ? previousRank : index + 1;
    previousKey = key;
    previousRank = rank;
    return {
      rank,
      username: row.username,
      score: Number(row.score),
      correctCount: Number(row.correct_count),
      answeredCount: Number(row.answered_count),
      totalQuestions: Number(row.total_questions),
      completed,
      completion: completed ? 'Completed' : `${row.answered_count}/${row.total_questions} answered`,
      accuracy: row.answered_count ? Math.round((row.correct_count / row.answered_count) * 100) : 0,
      timeMs: Number(row.total_ms),
      completedAt: row.completed_at,
      you: row.user_id === userId,
    };
  });
}

function historyFor(userId, limit = 20) {
  return db.prepare(`
    SELECT p.*, c.title
    FROM daily_participations p
    JOIN daily_challenges c ON c.challenge_date = p.challenge_date
    WHERE p.user_id = ?
    ORDER BY p.started_at DESC
    LIMIT ?
  `).all(userId, Math.max(1, Math.min(100, Number(limit) || 20))).map((row) => ({
    date: row.challenge_date,
    title: row.title,
    status: row.status,
    completed: row.status === 'completed',
    score: Number(row.score),
    maxScore: Number(row.max_score),
    correctCount: Number(row.correct_count),
    answeredCount: Number(row.answered_count),
    totalQuestions: Number(row.total_questions),
    accuracy: row.answered_count ? Math.round((row.correct_count / row.answered_count) * 100) : 0,
    percent: row.max_score ? Math.round((Number(row.score) / Number(row.max_score)) * 100) : 0,
    startedAt: row.started_at,
    completedAt: row.completed_at,
    durationMs: row.completed_at ? Math.max(0, row.completed_at - row.started_at) : Math.max(0, row.updated_at - row.started_at),
  }));
}

function dailyStreak(history, today) {
  const completed = new Set(history.filter((row) => row.completed).map((row) => row.date));
  let cursor = completed.has(today) ? today : addDays(today, -1);
  let streak = 0;
  while (completed.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

function resultFor(dateKey, participation, userId) {
  const questions = challengeQuestions(dateKey);
  const answers = answersFor(participation.id);
  const byPosition = new Map(answers.map((answer) => [answer.position, answer]));
  const reviews = questions.map((row) => {
    const question = bank.getQuestion(row.question_key);
    const answer = byPosition.get(row.position);
    const review = {
      position: row.position,
      category: row.category,
      categoryName: bank.categoryName(row.category),
      language: row.language_id,
      languageName: bank.languageName(row.language_id),
      level: row.level,
      source: row.source,
      maxPoints: row.points,
      answered: Boolean(answer),
      question: bank.publicQuestion(question),
    };
    if (answer) {
      review.points = answer.points;
      review.status = answer.status;
      review.correct = ['correct', 'accepted'].includes(answer.status);
      review.answerIndex = answer.answer_index;
      review.passed = answer.passed;
      review.total = answer.total;
      review.cases = parseDetail(answer.detail)?.cases || null;
      review.summary = parseDetail(answer.detail)?.summary || '';
      review.explanation = question?.explanation || '';
    }
    if (question?.type === 'choice') {
      review.correctIndex = question.answer;
      review.correctOption = question.options[question.answer];
    } else if (question) {
      review.reference = question.reference || '';
      review.publicTests = (question.tests || []).filter((test) => !test.hidden).map((test) => ({
        input: test.input,
        expected: test.expected_output,
      }));
    }
    return review;
  });

  const board = leaderboardFor(dateKey, userId, 50);
  const you = board.find((row) => row.you) || null;
  const byCategory = new Map();
  for (const review of reviews) {
    if (!review.answered) continue;
    const entry = byCategory.get(review.category) || {
      category: review.category,
      categoryName: review.categoryName,
      answered: 0,
      correct: 0,
      points: 0,
      maxPoints: 0,
    };
    entry.answered += 1;
    if (review.correct) entry.correct += 1;
    entry.points += Number(review.points) || 0;
    entry.maxPoints += Number(review.maxPoints) || 0;
    byCategory.set(review.category, entry);
  }

  const practise = reviews
    .filter((review) => review.answered && !review.correct && review.source === 'practice' && review.question?.id)
    .map((review) => ({
      key: review.question.key,
      title: review.question.title,
      category: review.category,
      categoryName: review.categoryName,
      language: review.language,
      level: review.level,
      href: `/q/${encodeURIComponent(review.question.id)}`,
    }));

  return {
    score: Number(participation.score),
    maxScore: Number(participation.max_score),
    correctCount: Number(participation.correct_count),
    answeredCount: Number(participation.answered_count),
    totalQuestions: Number(participation.total_questions),
    accuracy: participation.answered_count
      ? Math.round((Number(participation.correct_count) / Number(participation.answered_count)) * 100)
      : 0,
    percent: participation.max_score
      ? Math.round((Number(participation.score) / Number(participation.max_score)) * 100)
      : 0,
    rank: you?.rank || null,
    durationMs: participation.completed_at
      ? Math.max(0, participation.completed_at - participation.started_at)
      : Math.max(0, participation.updated_at - participation.started_at),
    startedAt: participation.started_at,
    completedAt: participation.completed_at,
    leaderboard: board,
    reviews,
    byCategory: [...byCategory.values()].map((entry) => ({
      ...entry,
      accuracy: entry.answered ? Math.round((entry.correct / entry.answered) * 100) : 0,
    })),
    practise,
  };
}

function stateFor(dateKey, userId, { allowPast = false } = {}) {
  const today = indianDateKey();
  const isToday = dateKey === today;
  if (isToday && !allowPast) ensureChallenge(dateKey);
  const challenge = challengeRow(dateKey);
  if (!challenge) return null;
  const questions = challengeQuestions(dateKey);
  const participation = participationRow(dateKey, userId);
  const history = historyFor(userId, 20);
  const board = leaderboardFor(dateKey, userId, 10);
  const preferences = preferencesFor(userId);
  const base = {
    date: dateKey,
    today,
    isToday,
    challenge: challengeMeta(challenge),
    started: Boolean(participation),
    completed: participation?.status === 'completed',
    editable: Boolean(participation && isToday && participation.status === 'in_progress'),
    participation: participation ? {
      id: participation.id,
      status: participation.status,
      phase: participation.phase,
      score: participation.score,
      correctCount: participation.correct_count,
      answeredCount: participation.answered_count,
      totalQuestions: participation.total_questions,
      maxScore: participation.max_score,
      currentPosition: participation.current_position,
      startedAt: participation.started_at,
      questionStartedAt: participation.question_started_at,
      updatedAt: participation.updated_at,
      completedAt: participation.completed_at,
    } : null,
    leaderboard: board,
    history,
    streak: dailyStreak(history, today),
    preferences,
    mix: questions.map((row) => ({
      position: Number(row.position),
      category: row.category,
      categoryName: bank.categoryName(row.category),
      language: row.language_id,
      languageName: bank.languageName(row.language_id),
      level: Number(row.level),
      type: row.type,
    })),
    serverNow: now(),
  };

  if (!participation) {
    return {
      ...base,
      question: null,
      lastAnswer: null,
      progress: {
        position: 1,
        totalQuestions: challenge.total_questions,
        answered: 0,
        remaining: challenge.total_questions,
        percent: 0,
      },
      result: null,
    };
  }

  const current = questions.find((row) => Number(row.position) === Number(participation.current_position))
    || questions[0];
  const currentQuestion = current ? bank.getQuestion(current.question_key) : null;
  const currentAnswer = current ? answerFor(participation.id, current.position) : null;
  const showQuestion = Boolean(current && (base.editable || (isToday && participation.status === 'in_progress')));
  const answered = Number(participation.answered_count);
  const result = participation.status === 'completed'
    ? resultFor(dateKey, participation, userId)
    : null;

  return {
    ...base,
    question: showQuestion ? bank.publicQuestion(currentQuestion) : null,
    lastAnswer: participation.phase === 'feedback' && currentAnswer
      ? feedbackFor(currentQuestion, currentAnswer)
      : null,
    progress: {
      position: current?.position || 1,
      totalQuestions: Number(challenge.total_questions),
      answered,
      remaining: Math.max(0, Number(challenge.total_questions) - answered),
      percent: Math.round((answered / Math.max(1, Number(challenge.total_questions))) * 100),
    },
    result,
  };
}

/* -------------------------------- grading --------------------------------- */

async function gradeAnswer(question, body) {
  if (question.type === 'choice') {
    const selected = Number(body.answerIndex);
    if (!Number.isInteger(selected) || selected < 0 || selected >= question.options.length) {
      return { error: 'Choose one of the answer options.' };
    }
    const correct = selected === question.answer;
    return {
      status: correct ? 'correct' : 'incorrect',
      points: correct ? POINTS : 0,
      passed: null,
      total: null,
      detail: { correctIndex: question.answer, selected },
      answerIndex: selected,
      code: null,
    };
  }

  const code = body.code;
  if (typeof code !== 'string' || !code.trim()) return { error: 'Write some code before submitting.' };
  if (Buffer.byteLength(code, 'utf8') > MAX_CODE_BYTES) return { error: 'Code is too large (64 KB limit).', status: 413 };
  const tests = bank.allTests(question);
  if (!tests.length) return { error: 'This question has no evaluation tests configured.', status: 409 };
  let result;
  try {
    result = await executor.runSubmission(question.language, code, tests, null);
  } catch (err) {
    console.error('daily evaluation:', err);
    return { error: 'The evaluator could not run this submission. Nothing was scored; please try again.', status: 502 };
  }
  if (result.status === 'error') {
    return { error: 'The evaluator could not run this submission. Nothing was scored; please try again.', status: 502 };
  }
  const points = result.total > 0
    ? Math.round((POINTS * Number(result.passed)) / Number(result.total))
    : 0;
  return {
    status: result.status,
    points,
    passed: result.passed,
    total: result.total,
    detail: {
      cases: core.publicCases(result.results),
      summary: result.summary || '',
      stderr: executor.publicFailureDetail(result),
      status: result.status,
    },
    answerIndex: null,
    code,
  };
}

/* --------------------------------- routes --------------------------------- */

router.get('/today', async (req, res) => {
  await ready;
  const dateKey = indianDateKey();
  let challenge;
  try {
    challenge = ensureChallenge(dateKey);
  } catch (err) {
    console.error('daily create:', err);
    return fail(res, 503, 'Today\'s Daily Challenge is not available yet. Please try again in a moment.');
  }
  const state = stateFor(dateKey, req.user.id);
  res.json({ ok: true, ...state, challenge: challengeMeta(challenge) });
});

router.post('/start', async (req, res) => {
  await ready;
  const rl = rateLimit(`daily-start:${req.user.id}`, 12, 5 * 60 * 1000);
  if (!rl.allowed) return fail(res, 429, 'Too many starts. Wait a moment.');
  const dateKey = indianDateKey();
  let challenge;
  try {
    challenge = ensureChallenge(dateKey);
  } catch (err) {
    console.error('daily create:', err);
    return fail(res, 503, 'Today\'s Daily Challenge is not available yet. Please try again in a moment.');
  }
  const at = now();
  transaction(() => {
    const existing = participationRow(dateKey, req.user.id);
    if (existing) return;
    db.prepare(`INSERT INTO daily_participations
      (id, challenge_date, user_id, status, score, correct_count, answered_count, total_questions,
       max_score, current_position, phase, total_ms, question_started_at, started_at, completed_at, updated_at)
      VALUES (?, ?, ?, 'in_progress', 0, 0, 0, ?, ?, 1, 'answering', 0, ?, ?, NULL, ?)`)
      .run(
        crypto.randomUUID(), dateKey, req.user.id, challenge.total_questions,
        challenge.max_score, at, at, at,
      );
  });
  res.json({ ok: true, ...stateFor(dateKey, req.user.id) });
});

router.post('/answer', async (req, res) => {
  await ready;
  const rl = rateLimit(`daily-answer:${req.user.id}`, 40, 5 * 60 * 1000);
  if (!rl.allowed) return fail(res, 429, 'Too many answers. Wait a moment.');
  const dateKey = indianDateKey();
  const participation = participationRow(dateKey, req.user.id);
  if (!participation) return fail(res, 409, 'Start today\'s challenge before answering.');
  if (participation.status !== 'in_progress') return fail(res, 409, 'Today\'s challenge is already complete.');
  if (participation.phase !== 'answering') return fail(res, 409, 'Continue to the next question first.');
  const questions = challengeQuestions(dateKey);
  const row = questions.find((item) => Number(item.position) === Number(participation.current_position));
  if (!row) return fail(res, 409, 'The current daily question is not available.');
  const question = bank.getQuestion(row.question_key);
  if (!question) return fail(res, 409, 'The current daily question is not available.');
  if (answerFor(participation.id, row.position)) {
    return fail(res, 409, 'This question has already been answered.');
  }

  const graded = await gradeAnswer(question, req.body || {});
  if (graded.error) return fail(res, graded.status || 400, graded.error);

  const at = now();
  const durationMs = Math.min(
    MAX_QUESTION_MS,
    Math.max(0, at - Number(participation.question_started_at || at)),
  );
  const completed = Number(participation.answered_count) + 1 >= Number(participation.total_questions);
  try {
    transaction(() => {
      if (answerFor(participation.id, row.position)) {
        const err = new Error('already-answered');
        err.code = 'ALREADY_ANSWERED';
        throw err;
      }
      db.prepare(`INSERT INTO daily_answers
        (participation_id, position, question_key, answer_index, code, status, passed, total,
         points, duration_ms, detail, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
        .run(
          participation.id, row.position, row.question_key, graded.answerIndex, graded.code,
          graded.status, graded.passed, graded.total, graded.points, durationMs,
          graded.detail ? JSON.stringify(graded.detail) : null, at,
        );
      db.prepare(`UPDATE daily_participations
        SET score = score + ?, correct_count = correct_count + ?, answered_count = answered_count + 1,
            total_ms = total_ms + ?, phase = 'feedback', status = ?, completed_at = ?, updated_at = ?
        WHERE id = ? AND status = 'in_progress'`)
        .run(
          graded.points, ['correct', 'accepted'].includes(graded.status) ? 1 : 0,
          durationMs, completed ? 'completed' : 'in_progress', completed ? at : null, at, participation.id,
        );
    });
  } catch (err) {
    if (err.code === 'ALREADY_ANSWERED' || /UNIQUE constraint failed/.test(err.message || '')) {
      return fail(res, 409, 'This question has already been answered.');
    }
    console.error('daily answer save:', err);
    return fail(res, 500, 'The answer was evaluated but could not be saved.');
  }

  const state = stateFor(dateKey, req.user.id);
  res.json({
    ok: true,
    answer: state?.lastAnswer || feedbackFor(question, answerFor(participation.id, row.position)),
    state,
  });
});

router.post('/next', async (req, res) => {
  await ready;
  const dateKey = indianDateKey();
  const participation = participationRow(dateKey, req.user.id);
  if (!participation) return fail(res, 409, 'Start today\'s challenge first.');
  if (participation.status === 'completed') {
    return res.json({ ok: true, state: stateFor(dateKey, req.user.id) });
  }
  if (participation.phase !== 'feedback') return fail(res, 409, 'Answer the current question first.');
  const questions = challengeQuestions(dateKey);
  const answered = new Set(answersFor(participation.id).map((row) => Number(row.position)));
  const next = questions.find((row) => !answered.has(Number(row.position)));
  if (!next) {
    db.prepare(`UPDATE daily_participations
      SET status = 'completed', completed_at = ?, updated_at = ? WHERE id = ?`)
      .run(now(), now(), participation.id);
    return res.json({ ok: true, state: stateFor(dateKey, req.user.id) });
  }
  const at = now();
  db.prepare(`UPDATE daily_participations
    SET current_position = ?, phase = 'answering', question_started_at = ?, updated_at = ?
    WHERE id = ? AND status = 'in_progress'`)
    .run(next.position, at, at, participation.id);
  res.json({ ok: true, state: stateFor(dateKey, req.user.id) });
});

router.post('/run', async (req, res) => {
  await ready;
  const rl = rateLimit(`daily-run:${req.user.id}`, 30, 5 * 60 * 1000);
  if (!rl.allowed) return fail(res, 429, 'Too many sample runs. Wait a moment.');
  const dateKey = indianDateKey();
  const participation = participationRow(dateKey, req.user.id);
  if (!participation || participation.status !== 'in_progress' || participation.phase !== 'answering') {
    return fail(res, 409, 'This daily question is not open for a sample run.');
  }
  const row = challengeQuestions(dateKey)
    .find((item) => Number(item.position) === Number(participation.current_position));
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
    console.error('daily sample run:', err);
    fail(res, 502, 'The evaluator could not run the sample tests.');
  }
});

router.get('/leaderboard', async (req, res) => {
  await ready;
  const requested = req.query.date ? String(req.query.date) : indianDateKey();
  if (!validDateKey(requested)) return fail(res, 400, 'Use a valid date in YYYY-MM-DD format.');
  const today = indianDateKey();
  if (requested > today) return fail(res, 400, 'That date has not happened yet.');
  if (requested === today) {
    try { ensureChallenge(today); } catch (err) { console.error('daily create:', err); }
  }
  const challenge = challengeRow(requested);
  if (!challenge) {
    return res.json({
      ok: true,
      date: requested,
      challenge: null,
      entries: [],
      you: null,
      serverNow: now(),
    });
  }
  const entries = leaderboardFor(requested, req.user.id, 50);
  res.json({
    ok: true,
    date: requested,
    challenge: challengeMeta(challenge),
    entries,
    you: entries.find((entry) => entry.you) || null,
    serverNow: now(),
  });
});

router.get('/history', async (req, res) => {
  await ready;
  const today = indianDateKey();
  const history = historyFor(req.user.id, 30);
  res.json({
    ok: true,
    today,
    entries: history,
    streak: dailyStreak(history, today),
    serverNow: now(),
  });
});

router.get('/history/:date', async (req, res) => {
  await ready;
  const dateKey = String(req.params.date || '');
  if (!validDateKey(dateKey)) return fail(res, 400, 'Use a valid date in YYYY-MM-DD format.');
  if (dateKey > indianDateKey()) return fail(res, 400, 'That date has not happened yet.');
  const participation = participationRow(dateKey, req.user.id);
  if (!participation) return fail(res, 404, 'You did not take part in that Daily Challenge.');
  const state = stateFor(dateKey, req.user.id, { allowPast: true });
  if (!state) return fail(res, 404, 'That Daily Challenge is not available.');
  res.json({ ok: true, ...state });
});

module.exports = router;
module.exports.__test = {
  indianDateKey,
  validDateKey,
  addDays,
  selectDailyQuestions,
  ensureChallenge,
  stateFor,
  leaderboardFor,
  historyFor,
  dailyStreak,
};
