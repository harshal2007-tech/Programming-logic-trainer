'use strict';
/**
 * Programming Game Arena question catalogue and rotation.
 *
 * The catalogue reuses verified content that already exists in the product:
 *   - 120 structured quiz questions (data/quiz/*.json)
 *   - 48 curated Arena questions (arena_bank.js)
 *   - 1,150 execution-verified practice questions (SQLite)
 *
 * The online Arena is intentionally untouched. This module is for the
 * turn-based solo/local game only. It exposes public question data and a
 * server-only answer key; callers must never serialize an answer key while a
 * question is still live.
 */
const { db } = require('./db');
const quiz = require('./quiz');
const arenaBank = require('./arena_bank');

const LANGUAGES = Object.freeze({
  java: 'Java',
  python: 'Python',
  c: 'C',
  cpp: 'C++',
});
const LEVELS = Object.freeze({
  1: { label: 'Level 1', name: 'Easy', hint: 'Variables, types, conditions, loops and simple programs.' },
  2: { label: 'Level 2', name: 'Easy to Intermediate', hint: 'Tracing, nested logic, small patterns and debugging.' },
  3: { label: 'Level 3', name: 'Intermediate', hint: 'Arrays, strings, functions, recursion and small algorithms.' },
});
const CATEGORIES = Object.freeze({
  mixed: {
    id: 'mixed', name: 'Mixed Game', short: 'Mixed',
    description: 'Five rounds: MCQ, logic, debugging, program solving and one extra category.',
    icon: '✦',
  },
  mcq: {
    id: 'mcq', name: 'MCQ Game', short: 'MCQ',
    description: 'Multiple-choice concept checks. One correct answer with a short explanation.',
    icon: '◉',
  },
  program: {
    id: 'program', name: 'Program Solving', short: 'Program',
    description: 'Write a working program and submit it against server-side tests.',
    icon: '</>',
  },
  debug: {
    id: 'debug', name: 'Debugging', short: 'Debug',
    description: 'Find the bug or fix a short program with a beginner-level mistake.',
    icon: '⌁',
  },
  logic: {
    id: 'logic', name: 'Logic Building', short: 'Logic',
    description: 'Predict output, dry-run code, complete logic and choose the right approach.',
    icon: '◇',
  },
});

const QUIZ_CATEGORY = Object.freeze({
  mcq: 'mcq',
  choose_logic: 'mcq',
  algorithm_design: 'mcq',
  predict_output: 'logic',
  dry_run: 'logic',
  complete_code: 'logic',
  arrange_steps: 'logic',
  find_bug: 'debug',
  spot_mistake: 'debug',
  edge_case: 'debug',
});

const POINTS_PER_QUESTION = 20;
const staticQuestions = new Map();
const staticPools = new Map();
const practiceCache = new Map();
let practiceMeta = null;

function normalizeLanguage(value) {
  const id = String(value || '').toLowerCase();
  return id === 'mixed' || LANGUAGES[id] ? id : null;
}

function normalizeCategory(value) {
  const id = String(value || '').toLowerCase();
  return CATEGORIES[id] ? id : null;
}

function normalizeLevel(value) {
  const level = Number(value);
  return [1, 2, 3].includes(level) ? level : 1;
}

function languageName(id) {
  return LANGUAGES[id] || 'Mixed';
}

function categoryName(id) {
  return CATEGORIES[id]?.name || String(id || 'Question');
}

function titleForQuiz(question) {
  return question.topicLabel || question.topic || quiz.TYPES[question.type]?.label || 'Concept question';
}

function titleForArena(question) {
  return question.title || `Arena ${question.key || 'question'}`;
}

function arenaLevel(question) {
  if (question.round <= 2) return 1;
  if (question.round <= 4) return 2;
  return 3;
}

function registerStatic(question) {
  if (!question || !question.key) throw new Error('Game question needs a key.');
  if (staticQuestions.has(question.key)) throw new Error(`Duplicate game question: ${question.key}`);
  staticQuestions.set(question.key, Object.freeze(question));
  if (!staticPools.has(question.category)) staticPools.set(question.category, []);
  staticPools.get(question.category).push(question);
}

function buildStaticCatalogue() {
  for (const question of quiz.bankQuestions()) {
    const category = QUIZ_CATEGORY[question.type];
    if (!category) continue;
    registerStatic({
      key: `quiz:${question.id}`,
      id: question.id,
      source: 'quiz',
      category,
      quizType: question.type,
      type: 'choice',
      language: question.language,
      level: Number(question.level) || 1,
      title: titleForQuiz(question),
      prompt: question.prompt,
      code: question.code || null,
      options: question.options.slice(),
      answer: question.answer,
      explanation: question.explanation,
      misconception: question.misconception || '',
      hint: question.hint || '',
      concept: question.topicLabel || question.topic || '',
      estimatedSeconds: Number(question.estimatedSeconds) || 45,
      points: POINTS_PER_QUESTION,
    });
  }

  for (const question of Object.values(arenaBank.QUESTIONS)) {
    let category;
    if (question.round === 1) category = 'mcq';
    else if (question.round === 2) category = 'logic';
    else if (question.round === 3) category = 'debug';
    else category = 'program';
    const code = question.type === 'code';
    registerStatic({
      key: `arena:${question.id}`,
      id: question.id,
      source: 'arena',
      category,
      quizType: question.key,
      type: code ? 'code' : 'choice',
      language: question.language,
      level: arenaLevel(question),
      title: titleForArena(question),
      prompt: question.prompt,
      code: question.code || null,
      options: code ? null : question.options.slice(),
      answer: code ? null : question.answer,
      explanation: question.explanation || '',
      hint: question.statement || question.explanation || '',
      concept: question.statement || '',
      statement: question.statement || question.prompt || '',
      inputFormat: question.inputFormat || '',
      outputFormat: question.outputFormat || '',
      examples: (question.examples || []).map((example) => ({
        input: example.input,
        output: example.output,
      })),
      starterCode: question.starterCode || '',
      tests: (question.tests || []).map((test) => ({
        input: test.input,
        expected_output: test.expected_output,
        hidden: Boolean(test.hidden),
      })),
      reference: question.reference || '',
      estimatedSeconds: code ? 180 : 60,
      points: POINTS_PER_QUESTION,
    });
  }
}

buildStaticCatalogue();

function practiceRows() {
  if (practiceMeta) return practiceMeta;
  practiceMeta = db.prepare(`
    SELECT q.id, q.level, q.title, q.objective, q.concept, q.statement,
           t.language_id, t.name AS topic_name
    FROM questions q
    JOIN topics t ON t.id = q.topic_id
    WHERE q.verified = 1
      AND EXISTS (SELECT 1 FROM test_cases tc WHERE tc.question_id = q.id)
    ORDER BY t.language_id, q.level, q.seq
  `).all();
  return practiceMeta;
}

function practiceMetaForLanguage(language) {
  const rows = practiceRows();
  return language === 'mixed' ? rows : rows.filter((row) => row.language_id === language);
}

function staticForCategory(category) {
  return staticPools.get(category) || [];
}

function candidates(category, language) {
  if (category === 'program') {
    const fromPractice = practiceMetaForLanguage(language).map((row) => ({
      key: `practice:${row.id}`,
      id: row.id,
      source: 'practice',
      category: 'program',
      type: 'code',
      language: row.language_id,
      level: Number(row.level) || 1,
      title: row.title,
      prompt: row.objective || row.title,
      points: POINTS_PER_QUESTION,
    }));
    const fromArena = staticForCategory('program').filter((row) => language === 'mixed' || row.language === language);
    return [...fromArena, ...fromPractice];
  }
  return staticForCategory(category).filter((row) => language === 'mixed' || row.language === language);
}

function loadPracticeQuestion(id) {
  const key = String(id);
  if (practiceCache.has(key)) return practiceCache.get(key);
  const row = db.prepare(`
    SELECT q.*, t.language_id, t.name AS topic_name
    FROM questions q JOIN topics t ON t.id = q.topic_id
    WHERE q.id = ? AND q.verified = 1
  `).get(key);
  if (!row) return null;
  const tests = db.prepare(`
    SELECT input, expected_output, hidden, sort_order
    FROM test_cases WHERE question_id = ? ORDER BY sort_order, id
  `).all(key).map((test) => ({
    input: test.input,
    expected_output: test.expected_output,
    hidden: Boolean(test.hidden),
  }));
  if (!tests.length) return null;
  const examples = db.prepare(`
    SELECT input, output, explanation FROM question_examples
    WHERE question_id = ? ORDER BY sort_order, id
  `).all(key);
  const hints = db.prepare('SELECT text FROM hints WHERE question_id = ? ORDER BY level, id').all(key);
  const solution = db.prepare('SELECT code, explanation_en FROM solutions WHERE question_id = ?').get(key);
  const question = {
    key: `practice:${row.id}`,
    id: row.id,
    source: 'practice',
    category: 'program',
    quizType: 'coding',
    type: 'code',
    language: row.language_id,
    level: Number(row.level) || 1,
    title: row.title,
    prompt: row.objective || row.title,
    concept: row.concept || '',
    statement: row.statement,
    inputFormat: row.input_format || '',
    outputFormat: row.output_format || '',
    examples: examples.map((example) => ({
      input: example.input,
      output: example.output,
      explanation: example.explanation || '',
    })),
    starterCode: row.starter_code || '',
    tests,
    reference: solution?.code || '',
    explanation: solution?.explanation_en || row.concept || '',
    hint: hints[0]?.text || row.concept || '',
    topic: row.topic_name,
    estimatedSeconds: 180,
    points: POINTS_PER_QUESTION,
  };
  practiceCache.set(key, question);
  return question;
}

function getQuestion(key) {
  const value = String(key || '');
  if (staticQuestions.has(value)) return staticQuestions.get(value);
  if (value.startsWith('practice:')) return loadPracticeQuestion(value.slice('practice:'.length));
  return null;
}

function publicQuestion(question) {
  if (!question) return null;
  const base = {
    key: question.key,
    id: question.id,
    source: question.source,
    category: question.category,
    categoryName: categoryName(question.category),
    type: question.type,
    language: question.language,
    languageName: languageName(question.language),
    level: question.level,
    levelLabel: LEVELS[question.level]?.label || `Level ${question.level}`,
    levelName: LEVELS[question.level]?.name || '',
    title: question.title,
    prompt: question.prompt,
    points: question.points,
    hint: question.hint || '',
  };
  if (question.type === 'choice') {
    base.options = question.options.slice();
    if (question.code) base.code = question.code;
    base.quizType = question.quizType || null;
  } else {
    base.statement = question.statement || question.prompt || '';
    base.inputFormat = question.inputFormat || '';
    base.outputFormat = question.outputFormat || '';
    base.examples = (question.examples || []).map((example) => ({
      input: example.input,
      output: example.output,
    }));
    base.starterCode = question.starterCode || '';
    base.publicTests = (question.tests || [])
      .filter((test) => !test.hidden)
      .map((test) => ({ input: test.input, expected: test.expected_output }));
  }
  return base;
}

function allTests(question) {
  return (question?.tests || []).map((test) => ({
    input: test.input,
    expected_output: test.expected_output,
    hidden: Boolean(test.hidden),
  }));
}

function answerFeedback(question, { correct, selected, passed, total, detail }) {
  if (!question) return null;
  if (question.type === 'choice') {
    return {
      correct: Boolean(correct),
      selected: Number.isInteger(selected) ? selected : null,
      correctIndex: question.answer,
      correctOption: question.options[question.answer],
      explanation: question.explanation || '',
      misconception: question.misconception || '',
      hint: question.hint || '',
    };
  }
  return {
    correct: Boolean(correct),
    status: detail?.status || (correct ? 'accepted' : 'failed'),
    passed: Number(passed) || 0,
    total: Number(total) || 0,
    explanation: question.explanation || '',
    summary: detail?.summary || '',
    stderr: detail?.stderr || '',
    cases: detail?.cases || [],
    reference: question.reference || '',
  };
}

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function historyFor(userId) {
  const rows = db.prepare(`
    SELECT question_key, last_played_at, last_session_id, times_played
    FROM game_question_history WHERE user_id = ?
  `).all(userId);
  return new Map(rows.map((row) => [row.question_key, row]));
}

function lastFinishedSessionKeys(userId) {
  const session = db.prepare(`
    SELECT id FROM game_sessions
    WHERE user_id = ? AND status = 'finished'
    ORDER BY finished_at DESC, created_at DESC LIMIT 1
  `).get(userId);
  if (!session) return new Set();
  return new Set(db.prepare('SELECT question_key FROM game_session_questions WHERE session_id = ?')
    .all(session.id).map((row) => row.question_key));
}

function rankCandidate(question, { difficulty, history, recentSession }) {
  const distance = Math.abs(question.level - difficulty);
  const seen = history.has(question.key) ? 1 : 0;
  const recent = recentSession.has(question.key) ? 1 : 0;
  const lastPlayed = history.get(question.key)?.last_played_at || 0;
  // Rotation order: unseen first, then questions outside the previous session,
  // then the closest difficulty, then least-recently-played. Difficulty is a
  // preference rather than a hard filter so a narrow pool can still produce a
  // full session; the returned rotation note states when that happens.
  return [seen, recent, distance, lastPlayed, Math.random()];
}

function compareRank(a, b) {
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return a[i] - b[i];
  }
  return 0;
}

function pickOne(category, language, difficulty, used, history, recentSession) {
  const pool = candidates(category, language)
    .filter((question) => !used.has(question.key))
    .map((question) => ({ question, rank: rankCandidate(question, { difficulty, history, recentSession }) }))
    .sort((a, b) => compareRank(a.rank, b.rank));
  return pool[0]?.question || null;
}

/**
 * Select a fresh, duplicate-free session. Exact difficulty is preferred, then
 * unseen questions, then questions not used in the previous finished session,
 * then least-recently-played. This means a narrow level filter degrades
 * gracefully instead of failing or repeating a question immediately.
 */
function selectQuestions({ userId, language = 'java', category = 'mixed', difficulty = 1, count = 5 } = {}) {
  const lang = normalizeLanguage(language);
  const cat = normalizeCategory(category);
  const level = normalizeLevel(difficulty);
  if (!lang) return { error: 'Choose Java, Python, C, C++ or Mixed.' };
  if (!cat) return { error: 'Choose a valid game category.' };
  const requested = Math.max(1, Math.min(10, Number(count) || 5));
  const history = historyFor(userId);
  const recentSession = lastFinishedSessionKeys(userId);
  const used = new Set();
  const picked = [];
  const add = (question) => {
    if (!question || used.has(question.key)) return false;
    used.add(question.key);
    picked.push(question);
    return true;
  };

  if (cat === 'mixed') {
    const required = ['mcq', 'logic', 'debug', 'program'];
    for (const categoryId of required) {
      if (picked.length >= requested) break;
      add(pickOne(categoryId, lang, level, used, history, recentSession));
    }
    const extraOrder = shuffle(['logic', 'program', 'mcq', 'debug']);
    let guard = 0;
    while (picked.length < requested && guard < 40) {
      guard += 1;
      let added = false;
      for (const categoryId of extraOrder) {
        if (picked.length >= requested) break;
        if (add(pickOne(categoryId, lang, level, used, history, recentSession))) added = true;
      }
      if (!added) break;
    }
  } else {
    while (picked.length < requested) {
      const question = pickOne(cat, lang, level, used, history, recentSession);
      if (!add(question)) break;
    }
  }

  if (!picked.length) {
    return { error: 'No verified questions match that language, category and difficulty yet. Try Mixed language or another category.' };
  }

  const unseen = picked.filter((question) => !history.has(question.key)).length;
  const reused = picked.length - unseen;
  const levelFallback = picked.filter((question) => question.level !== level).length;
  const categories = [...new Set(picked.map((question) => question.category))];
  const notes = [];
  if (picked.length < requested) notes.push(`Only ${picked.length} verified question(s) matched this filter, so the session is shorter.`);
  if (levelFallback) notes.push(`${levelFallback} question(s) come from nearby levels because the selected level pool is small.`);
  if (reused) notes.push(`${reused} question(s) are revisited from your least-recently-played history because the filtered bank is nearly exhausted.`);
  if (!notes.length) notes.push(`Fresh rotation: all ${picked.length} questions are new to this account.`);

  return {
    questions: picked,
    rotation: {
      requested,
      selected: picked.length,
      unseen,
      reused,
      levelFallback,
      categories,
      note: notes.join(' '),
    },
  };
}

function categorySummary(language = 'mixed') {
  const lang = normalizeLanguage(language) || 'mixed';
  return Object.values(CATEGORIES).map((category) => {
    if (category.id === 'mixed') return { ...category, total: null };
    const pool = candidates(category.id, lang);
    return { ...category, total: pool.length };
  });
}

function catalogueSize() {
  return staticQuestions.size + practiceRows().length;
}

module.exports = {
  LANGUAGES,
  LEVELS,
  CATEGORIES,
  POINTS_PER_QUESTION,
  normalizeLanguage,
  normalizeCategory,
  normalizeLevel,
  languageName,
  categoryName,
  publicQuestion,
  getQuestion,
  allTests,
  answerFeedback,
  candidatesFor: candidates,
  selectQuestions,
  categorySummary,
  catalogueSize,
};
