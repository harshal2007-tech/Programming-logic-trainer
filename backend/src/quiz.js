'use strict';
/**
 * quiz.js — structured, server-scored quiz bank.
 *
 * The active bank lives in data/quiz/<language>.json. Each question carries a
 * language, level, topic, type, answer key, explanation, misconception, hint
 * and estimated solving time. Answers never leave the server until a practice
 * answer is checked or an attempt is submitted.
 *
 * Deterministic execution and fixed answer keys are the authority. No AI model
 * decides whether an answer is correct.
 */
const fs = require('fs');
const path = require('path');
const { db } = require('./db');

const BANK_DIR = path.join(__dirname, '../../data/quiz');
const LANGUAGES = {
  java: { id: 'java', name: 'Java', order: 1 },
  python: { id: 'python', name: 'Python', order: 2 },
  c: { id: 'c', name: 'C', order: 3 },
  cpp: { id: 'cpp', name: 'C++', order: 4 },
};
const LEVELS = {
  1: { id: 1, label: 'Fundamentals', hint: 'Types, operators, conditions, loops, strings, arrays and functions.' },
  2: { id: 2, label: 'Logic Building', hint: 'Trace code, nested loops, patterns, dry runs and logical bugs.' },
  3: { id: 3, label: 'Intermediate Problem Solving', hint: 'Recursion, searching, sorting, OOP and small data structures.' },
};
const TYPES = {
  predict_output: { id: 'predict_output', label: 'Predict the Output', hint: 'Read the code and choose exactly what it prints.' },
  find_bug: { id: 'find_bug', label: 'Find the Bug', hint: 'Identify the syntax, runtime or logical error.' },
  choose_logic: { id: 'choose_logic', label: 'Choose the Correct Logic', hint: 'Pick the approach that solves the problem correctly.' },
  complete_code: { id: 'complete_code', label: 'Complete the Code', hint: 'Choose the missing statement or expression.' },
  arrange_steps: { id: 'arrange_steps', label: 'Arrange the Steps', hint: 'Put the algorithm in a correct order.' },
  mcq: { id: 'mcq', label: 'Concept Check', hint: 'Test one important programming concept.' },
  dry_run: { id: 'dry_run', label: 'Dry Run', hint: 'Track variables and loop state step by step.' },
  edge_case: { id: 'edge_case', label: 'Edge Case', hint: 'Reason about boundaries, empty inputs and unusual values.' },
  algorithm_design: { id: 'algorithm_design', label: 'Algorithm Design', hint: 'Choose the logical sequence that solves the problem.' },
  spot_mistake: { id: 'spot_mistake', label: 'Spot the Logical Mistake', hint: 'The code runs, but the result is wrong. Find out why.' },
};
const LEGACY_MODES = {
  quick: { label: 'Quick Quiz', types: ['mcq', 'concept'], seconds: 0 },
  predict: { label: 'Predict the Output', types: ['predict_output'], seconds: 0 },
  bug: { label: 'Find the Bug', types: ['find_bug', 'spot_mistake'], seconds: 0 },
  timed: { label: 'Timed Challenge', types: Object.keys(TYPES), seconds: 300 },
};
const MODES = {
  practice: { id: 'practice', label: 'Practice', hint: 'Check each answer as you go. Explanations appear immediately.' },
  test: { id: 'test', label: 'Test', hint: 'Answers stay hidden until you submit. Then review everything.' },
};

let bank = [];
let byId = new Map();

function fail(message) {
  throw new Error(`Quiz bank: ${message}`);
}

function validateQuestion(q, file) {
  const where = `${file}:${q && q.id ? q.id : 'unknown'}`;
  if (!q || typeof q !== 'object') fail(`${where} is not an object`);
  for (const key of ['id', 'language', 'topic', 'topicLabel', 'type', 'prompt', 'explanation', 'misconception', 'hint']) {
    if (typeof q[key] !== 'string' || !q[key].trim()) fail(`${where} has no ${key}`);
  }
  if (!LANGUAGES[q.language]) fail(`${where} has unknown language ${q.language}`);
  if (![1, 2, 3].includes(q.level)) fail(`${where} has invalid level`);
  if (!TYPES[q.type]) fail(`${where} has unknown type ${q.type}`);
  if (!Array.isArray(q.options) || q.options.length !== 4) fail(`${where} must have exactly 4 options`);
  if (q.options.some((option) => typeof option !== 'string' || !option.trim())) fail(`${where} has an empty option`);
  if (new Set(q.options.map((option) => option.trim())).size !== 4) fail(`${where} has duplicate options`);
  if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3) fail(`${where} has invalid answer index`);
  if (!Number.isFinite(Number(q.estimatedSeconds)) || Number(q.estimatedSeconds) < 10 || Number(q.estimatedSeconds) > 600) {
    fail(`${where} has invalid estimatedSeconds`);
  }
  if (['predict_output', 'find_bug', 'complete_code', 'spot_mistake', 'dry_run'].includes(q.type)) {
    if (typeof q.code !== 'string' || q.code.trim().length < 5) fail(`${where} needs code`);
  }
  if (q.optionFeedback != null) {
    if (!Array.isArray(q.optionFeedback) || q.optionFeedback.length !== 4) fail(`${where} optionFeedback must have 4 entries`);
    if (q.optionFeedback.some((text) => typeof text !== 'string' || !text.trim())) fail(`${where} has an empty optionFeedback`);
  }
  if (q.practiceTopicId != null && (typeof q.practiceTopicId !== 'string' || !q.practiceTopicId.trim())) {
    fail(`${where} has invalid practiceTopicId`);
  }
  if (q.expectedOutput != null && typeof q.expectedOutput !== 'string') fail(`${where} expectedOutput must be text`);
  return q;
}

function loadBank() {
  if (!fs.existsSync(BANK_DIR)) fail(`directory not found: ${BANK_DIR}`);
  const loaded = [];
  for (const language of Object.keys(LANGUAGES)) {
    const file = path.join(BANK_DIR, `${language}.json`);
    if (!fs.existsSync(file)) fail(`missing file: ${file}`);
    let raw;
    try {
      raw = JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch (err) {
      fail(`${file} is not valid JSON: ${err.message}`);
    }
    const questions = Array.isArray(raw) ? raw : raw.questions;
    if (!Array.isArray(questions) || !questions.length) fail(`${file} has no questions`);
    for (const question of questions) {
      validateQuestion(question, path.basename(file));
      if (question.language !== language) fail(`${file}:${question.id} belongs to ${question.language}, not ${language}`);
      loaded.push(question);
    }
  }
  const ids = new Set();
  const fingerprints = new Set();
  for (const question of loaded) {
    if (ids.has(question.id)) fail(`duplicate id ${question.id}`);
    ids.add(question.id);
    // A shared generic prompt ("What does this program print?") is fine when
    // the code and choices differ. Only identical content is a duplicate.
    const fingerprint = [
      question.language,
      question.prompt,
      question.code || '',
      question.options.join('\u0000'),
    ].join('\u0001').toLowerCase().replace(/\s+/g, ' ').trim();
    if (fingerprints.has(fingerprint)) fail(`duplicate question content: ${question.id}`);
    fingerprints.add(fingerprint);
  }
  bank = loaded;
  byId = new Map(bank.map((question) => [question.id, question]));
  return bank;
}

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function topicLabel(question) {
  return question.topicLabel || question.topic;
}

function practiceTopicFor(question) {
  if (question.practiceTopicId) return question.practiceTopicId;
  const prefixes = { java: 'java', python: 'py', c: 'c', cpp: 'cpp' };
  return `${prefixes[question.language] || question.language}-${question.topic}`;
}

function publicQuestion(question, mode) {
  return {
    id: question.id,
    language: question.language,
    languageName: LANGUAGES[question.language]?.name || question.language,
    level: question.level,
    levelLabel: LEVELS[question.level]?.label || `Level ${question.level}`,
    topic: question.topic,
    topicLabel: topicLabel(question),
    practiceTopicId: practiceTopicFor(question),
    type: question.type,
    typeLabel: TYPES[question.type]?.label || question.type,
    prompt: question.prompt,
    code: question.code || null,
    codeLanguage: question.codeLanguage || question.language,
    options: question.options,
    estimatedSeconds: Number(question.estimatedSeconds),
    hint: mode === 'practice' ? question.hint : null,
  };
}

function bankSummary() {
  const languages = {};
  for (const id of Object.keys(LANGUAGES)) {
    const questions = bank.filter((question) => question.language === id);
    const levels = {};
    for (const level of [1, 2, 3]) levels[level] = questions.filter((question) => question.level === level).length;
    const types = {};
    for (const type of Object.keys(TYPES)) types[type] = questions.filter((question) => question.type === type).length;
    languages[id] = { total: questions.length, levels, types };
  }
  return { total: bank.length, languages, levels: LEVELS, types: TYPES };
}

function catalog() {
  const languages = Object.values(LANGUAGES).map((language) => {
    const questions = bank.filter((question) => question.language === language.id);
    const topics = new Map();
    for (const question of questions) {
      if (!topics.has(question.topic)) {
        topics.set(question.topic, {
          id: question.topic,
          label: topicLabel(question),
          practiceTopicId: practiceTopicFor(question),
          total: 0,
          levels: { 1: 0, 2: 0, 3: 0 },
        });
      }
      const topic = topics.get(question.topic);
      topic.total += 1;
      topic.levels[question.level] += 1;
    }
    return {
      ...language,
      total: questions.length,
      levels: Object.fromEntries([1, 2, 3].map((level) => {
        const scoped = questions.filter((question) => question.level === level);
        return [level, {
          ...LEVELS[level],
          total: scoped.length,
          topics: [...new Set(scoped.map((question) => question.topic))].length,
        }];
      })),
      topics: [...topics.values()].sort((a, b) => a.label.localeCompare(b.label)),
    };
  });
  return {
    version: 2,
    total: bank.length,
    languages,
    levels: LEVELS,
    types: TYPES,
    modes: MODES,
  };
}

function legacyTypes(mode) {
  return LEGACY_MODES[mode]?.types || null;
}

function labelFor({ language, level, topic, mode, legacy }) {
  if (legacy) return LEGACY_MODES[legacy].label;
  const lang = LANGUAGES[language]?.name || 'Mixed';
  const levelLabel = LEVELS[level]?.label;
  const topicText = topic ? topicLabel(bank.find((q) => q.language === language && q.topic === topic) || {}) : '';
  if (language && level && topicText) return `${lang} · ${levelLabel} · ${topicText}`;
  if (language && level) return `${lang} · ${levelLabel}`;
  if (language) return `${lang} quiz`;
  return 'Mixed quiz';
}

function getQuestions({ mode = 'test', language = '', level = null, topic = '', count = 10, types = null } = {}) {
  const legacy = LEGACY_MODES[mode] ? mode : null;
  const quizMode = legacy ? 'test' : (MODES[mode] ? mode : 'test');
  const typeFilter = legacy ? legacyTypes(legacy) : (Array.isArray(types) && types.length ? types : null);
  let pool = bank.filter((question) => TYPES[question.type]);
  if (language) pool = pool.filter((question) => question.language === language);
  if (level != null) pool = pool.filter((question) => question.level === Number(level));
  if (topic) pool = pool.filter((question) => question.topic === topic);
  if (typeFilter) pool = pool.filter((question) => typeFilter.includes(question.type));
  const requested = Math.max(1, Math.min(20, Number(count) || 10));
  if (!pool.length) return { error: 'No questions match that language, level and topic yet.' };
  const picked = shuffle(pool).slice(0, requested);
  return {
    mode: quizMode,
    legacyMode: legacy,
    label: labelFor({ language, level: level == null ? null : Number(level), topic, mode: quizMode, legacy }),
    description: legacy
      ? 'A mixed round from the curated quiz bank.'
      : MODES[quizMode].hint,
    language: language || null,
    languageName: language ? LANGUAGES[language]?.name : null,
    level: level == null ? null : Number(level),
    levelLabel: level == null ? null : LEVELS[Number(level)]?.label,
    topic: topic || null,
    topicLabel: topic ? (pool[0] ? topicLabel(pool[0]) : topic) : null,
    seconds: legacy ? LEGACY_MODES[legacy].seconds : 0,
    totalAvailable: pool.length,
    questions: picked.map((question) => publicQuestion(question, quizMode)),
  };
}

function answerFeedback(question, selected) {
  return {
    id: question.id,
    correct: selected === question.answer,
    selected,
    correctIndex: question.answer,
    correctOption: question.options[question.answer],
    explanation: question.explanation,
    misconception: question.misconception,
    hint: question.hint,
    concept: topicLabel(question),
    optionFeedback: question.optionFeedback || null,
    selectedFeedback: selected !== question.answer
      ? (question.optionFeedback?.[selected] || question.misconception)
      : null,
  };
}

function checkAnswer({ questionId, answer, mode = 'practice' } = {}) {
  if (mode !== 'practice') return { error: 'Answers are only revealed in Practice mode.' };
  const question = byId.get(String(questionId || ''));
  if (!question) return { error: 'Question not found.' };
  const selected = Number(answer);
  if (!Number.isInteger(selected) || selected < 0 || selected >= question.options.length) {
    return { error: 'Choose an answer first.' };
  }
  return answerFeedback(question, selected);
}

function hintFor({ questionId, mode = 'practice' } = {}) {
  if (mode !== 'practice') return { error: 'Hints are only available in Practice mode.' };
  const question = byId.get(String(questionId || ''));
  if (!question) return { error: 'Question not found.' };
  return { id: question.id, hint: question.hint };
}

function scopeMatches(question, { language, level, topic }) {
  if (language && question.language !== language) return false;
  if (level != null && question.level !== Number(level)) return false;
  if (topic && question.topic !== topic) return false;
  return true;
}

function topicBreakdown(details) {
  const map = new Map();
  for (const detail of details) {
    const key = `${detail.language}:${detail.topic}`;
    if (!map.has(key)) map.set(key, {
      language: detail.language,
      topic: detail.topic,
      topicLabel: detail.topicLabel || detail.topic,
      practiceTopicId: detail.practiceTopicId || null,
      score: 0,
      total: 0,
    });
    const item = map.get(key);
    item.total += 1;
    if (detail.correct) item.score += 1;
  }
  return [...map.values()].map((item) => ({ ...item, accuracy: item.total ? Math.round((item.score / item.total) * 100) : 0 }));
}

function gradeAttempt(userId, { mode = 'test', language = '', level = null, topic = '', answers = [], durationMs = null } = {}) {
  const legacy = LEGACY_MODES[mode] ? mode : null;
  const quizMode = legacy ? 'test' : (MODES[mode] ? mode : 'test');
  if (!Array.isArray(answers) || answers.length === 0) return { error: 'No answers submitted.' };
  if (answers.length > 50) return { error: 'Too many answers.' };
  const seen = new Set();
  const details = [];
  for (const item of answers) {
    if (!item || typeof item.id !== 'string' || seen.has(item.id)) continue;
    const question = byId.get(item.id);
    if (!question) continue;
    if (!scopeMatches(question, { language, level, topic })) {
      return { error: 'One or more questions do not belong to this quiz.' };
    }
    seen.add(item.id);
    const selected = Number(item.answer);
    const valid = Number.isInteger(selected) && selected >= 0 && selected < question.options.length;
    const feedback = answerFeedback(question, valid ? selected : -1);
    details.push({
      ...feedback,
      selected: valid ? selected : null,
      correct: valid && selected === question.answer,
      type: question.type,
      typeLabel: TYPES[question.type]?.label || question.type,
      language: question.language,
      level: question.level,
      topic: question.topic,
      topicLabel: topicLabel(question),
      practiceTopicId: practiceTopicFor(question),
      prompt: question.prompt,
      code: question.code || null,
      codeLanguage: question.codeLanguage || question.language,
      options: question.options,
      estimatedSeconds: Number(question.estimatedSeconds),
    });
  }
  if (!details.length) return { error: 'No valid answers submitted.' };
  const score = details.filter((detail) => detail.correct).length;
  const total = details.length;
  const inferredLanguage = language || (details.every((detail) => detail.language === details[0].language) ? details[0].language : null);
  const inferredLevel = level != null
    ? Number(level)
    : (details.every((detail) => detail.level === details[0].level) ? details[0].level : null);
  const inferredTopic = topic || (details.every((detail) => detail.topic === details[0].topic) ? details[0].topic : null);
  const safeDuration = Number.isFinite(Number(durationMs)) ? Math.max(0, Math.min(3_600_000, Number(durationMs))) : null;
  const attemptId = db.prepare(`INSERT INTO quiz_attempts
    (user_id, mode, language_id, level, topic, quiz_mode, score, total, duration_ms, detail, created_at)
    VALUES (?,?,?,?,?,?,?,?,?,?,?)`).run(
    userId, legacy || quizMode, inferredLanguage, inferredLevel, inferredTopic, quizMode,
    score, total, safeDuration, JSON.stringify(details).slice(0, 120_000), Date.now(),
  ).lastInsertRowid;
  const breakdown = topicBreakdown(details);
  return {
    attemptId,
    mode: legacy || quizMode,
    quizMode,
    legacyMode: legacy,
    label: labelFor({ language: inferredLanguage, level: inferredLevel, topic: inferredTopic, mode: quizMode, legacy }),
    score,
    total,
    percent: total ? Math.round((score / total) * 100) : 0,
    durationMs: safeDuration,
    language: inferredLanguage,
    level: inferredLevel,
    topic: inferredTopic,
    details,
    topicBreakdown: breakdown,
    weakTopics: breakdown.filter((item) => item.accuracy < 60),
  };
}

function safeDetail(row) {
  try {
    const parsed = JSON.parse(row.detail || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function attemptSummary(row) {
  const language = row.languageId || null;
  const level = row.level || null;
  const topic = row.topic || null;
  return {
    id: row.id,
    mode: row.mode,
    quizMode: row.quizMode || (MODES[row.mode] ? row.mode : 'test'),
    language,
    languageName: LANGUAGES[language]?.name || null,
    level,
    topic,
    label: labelFor({
      language,
      level,
      topic,
      mode: row.quizMode || row.mode,
      legacy: LEGACY_MODES[row.mode] ? row.mode : null,
    }),
    score: row.score,
    total: row.total,
    percent: row.total ? Math.round((row.score / row.total) * 100) : 0,
    durationMs: row.durationMs,
    createdAt: row.createdAt,
  };
}

function buildRecommendation(byLanguage, byLevel, weakTopics) {
  const languageOrder = Object.values(LANGUAGES);
  const ranked = languageOrder.map((language) => {
    const row = byLanguage.find((item) => item.language === language.id) || {
      language: language.id, attempts: 0, accuracy: 0, coverage: 0, seen: 0, available: 0,
    };
    const levelRows = byLevel.filter((item) => item.language === language.id);
    const weakestLevel = [1, 2, 3].map((level) => {
      const found = levelRows.find((item) => item.level === level);
      return found || { level, attempts: 0, accuracy: 0, completion: 0 };
    }).sort((a, b) => (a.total ? a.accuracy : -1) - (b.total ? b.accuracy : -1))[0];
    return { ...row, languageName: language.name, weakestLevel };
  });
  const neverTried = ranked.filter((row) => row.attempts === 0);
  const target = neverTried[0] || ranked.slice().sort((a, b) => a.accuracy - b.accuracy)[0];
  const level = target.weakestLevel?.level || 1;
  const weak = weakTopics.find((topic) => topic.language === target.language && topic.level === level)
    || weakTopics.find((topic) => topic.language === target.language)
    || null;
  const topic = weak?.topic || null;
  return {
    language: target.language,
    languageName: target.languageName,
    level,
    levelLabel: LEVELS[level]?.label || `Level ${level}`,
    topic,
    topicLabel: weak?.topicLabel || null,
    practiceTopicId: weak?.practiceTopicId || null,
    mode: 'practice',
    reason: neverTried.length
      ? `You have not tried ${target.languageName} yet. Start with a short ${LEVELS[level].label.toLowerCase()} quiz.`
      : weak
        ? `Your accuracy in ${weak.topicLabel} is ${weak.accuracy}%. A short practice quiz will help.`
        : `Your weakest language so far is ${target.languageName}. A mixed practice round is a good next step.`,
  };
}

function stats(userId) {
  const rows = db.prepare(`SELECT id, mode, language_id AS languageId, level, topic, quiz_mode AS quizMode,
      score, total, duration_ms AS durationMs, detail, created_at AS createdAt
    FROM quiz_attempts WHERE user_id = ? ORDER BY created_at DESC LIMIT 200`).all(userId);
  const totalAttempts = rows.length;
  const totalScore = rows.reduce((sum, row) => sum + row.score, 0);
  const totalQuestions = rows.reduce((sum, row) => sum + row.total, 0);
  const best = rows.reduce((bestRow, row) => {
    if (!bestRow) return row;
    const ratio = row.total ? row.score / row.total : 0;
    const bestRatio = bestRow.total ? bestRow.score / bestRow.total : 0;
    // Prefer the higher percentage, then the attempt with more correct answers.
    return ratio > bestRatio || (ratio === bestRatio && row.score > bestRow.score) ? row : bestRow;
  }, null);
  const byModeMap = new Map();
  const byLanguageMap = new Map();
  const byLevelMap = new Map();
  const byTopicMap = new Map();
  const seen = new Map();
  const correctSeen = new Map();
  const improvement = [];
  const detailsById = new Map();
  const languageAttempts = new Map();
  const levelAttempts = new Map();
  for (const row of rows) {
    const details = safeDetail(row);
    const attemptLanguages = new Set();
    const attemptLevels = new Set();
    const mode = row.quizMode || (MODES[row.mode] ? row.mode : 'test');
    if (!byModeMap.has(mode)) byModeMap.set(mode, { mode, attempts: 0, score: 0, total: 0, best: 0 });
    const modeRow = byModeMap.get(mode);
    modeRow.attempts += 1;
    modeRow.score += row.score;
    modeRow.total += row.total;
    modeRow.best = Math.max(modeRow.best, row.score);
    for (const detail of details) {
      const language = detail.language || row.languageId;
      const level = Number(detail.level || row.level) || null;
      const topic = detail.topic || row.topic || 'general';
      const topicLabelText = detail.topicLabel || topic;
      if (language) {
        attemptLanguages.add(language);
        if (!byLanguageMap.has(language)) byLanguageMap.set(language, { language, attempts: 0, score: 0, total: 0, seen: new Set(), correct: new Set() });
        const langRow = byLanguageMap.get(language);
        langRow.score += detail.correct ? 1 : 0;
        langRow.total += 1;
        langRow.seen.add(detail.id);
        if (detail.correct) langRow.correct.add(detail.id);
      }
      if (language && level) {
        const key = `${language}:${level}`;
        attemptLevels.add(key);
        if (!byLevelMap.has(key)) byLevelMap.set(key, { language, level, attempts: 0, score: 0, total: 0, seen: new Set(), correct: new Set() });
        const levelRow = byLevelMap.get(key);
        levelRow.score += detail.correct ? 1 : 0;
        levelRow.total += 1;
        levelRow.seen.add(detail.id);
        if (detail.correct) levelRow.correct.add(detail.id);
      }
      const topicKey = `${language || 'mixed'}:${topic}`;
      if (!byTopicMap.has(topicKey)) byTopicMap.set(topicKey, {
        language: language || null, level, topic, topicLabel: topicLabelText,
        practiceTopicId: detail.practiceTopicId || null, score: 0, total: 0,
      });
      const topicRow = byTopicMap.get(topicKey);
      topicRow.score += detail.correct ? 1 : 0;
      topicRow.total += 1;
      if (!seen.has(detail.id)) seen.set(detail.id, true);
      if (detail.correct && !correctSeen.has(detail.id)) correctSeen.set(detail.id, true);
      detailsById.set(detail.id, detail);
    }
    for (const language of attemptLanguages) {
      languageAttempts.set(language, (languageAttempts.get(language) || 0) + 1);
    }
    for (const key of attemptLevels) {
      levelAttempts.set(key, (levelAttempts.get(key) || 0) + 1);
    }
    if (improvement.length < 20) {
      improvement.push({
        id: row.id,
        percent: row.total ? Math.round((row.score / row.total) * 100) : 0,
        score: row.score,
        total: row.total,
        label: labelFor({ language: row.languageId, level: row.level, topic: row.topic, mode, legacy: LEGACY_MODES[row.mode] ? row.mode : null }),
        createdAt: row.createdAt,
      });
    }
  }
  for (const [languageId, language] of Object.entries(LANGUAGES)) {
    const questions = bank.filter((question) => question.language === languageId);
    if (!byLanguageMap.has(languageId)) {
      byLanguageMap.set(languageId, { language: languageId, attempts: 0, score: 0, total: 0, seen: new Set(), correct: new Set() });
    }
    const row = byLanguageMap.get(languageId);
    row.name = language.name;
    row.available = questions.length;
    row.coverage = questions.length ? Math.round((row.correct.size / questions.length) * 100) : 0;
    row.accuracy = row.total ? Math.round((row.score / row.total) * 100) : 0;
    row.attempts = languageAttempts.get(languageId) || 0;
    row.seenCount = row.seen.size;
    row.correctCount = row.correct.size;
    delete row.seen;
    delete row.correct;
  }
  for (const languageId of Object.keys(LANGUAGES)) {
    for (const level of [1, 2, 3]) {
      const key = `${languageId}:${level}`;
      const available = bank.filter((question) => question.language === languageId && question.level === level).length;
      if (!byLevelMap.has(key)) byLevelMap.set(key, { language: languageId, level, attempts: 0, score: 0, total: 0, seen: new Set(), correct: new Set() });
      const row = byLevelMap.get(key);
      row.available = available;
      row.attempts = levelAttempts.get(key) || 0;
      row.completion = available ? Math.round((row.correct.size / available) * 100) : 0;
      row.accuracy = row.total ? Math.round((row.score / row.total) * 100) : 0;
      row.seenCount = row.seen.size;
      row.correctCount = row.correct.size;
      delete row.seen;
      delete row.correct;
    }
  }
  const byTopic = [...byTopicMap.values()].map((row) => ({
    ...row,
    accuracy: row.total ? Math.round((row.score / row.total) * 100) : 0,
  }));
  const weakTopics = byTopic
    .filter((row) => row.total >= 2 && row.accuracy < 60)
    .sort((a, b) => a.accuracy - b.accuracy || b.total - a.total)
    .slice(0, 6);
  const byLanguage = [...byLanguageMap.values()].sort((a, b) => LANGUAGES[a.language].order - LANGUAGES[b.language].order);
  const byLevel = [...byLevelMap.values()].sort((a, b) => LANGUAGES[a.language].order - LANGUAGES[b.language].order || a.level - b.level);
  return {
    attempts: totalAttempts,
    score: totalScore,
    questions: totalQuestions,
    accuracy: totalQuestions ? Math.round((totalScore / totalQuestions) * 100) : 0,
    best: best ? { id: best.id, score: best.score, total: best.total, mode: best.quizMode || best.mode, at: best.createdAt } : null,
    byMode: [...byModeMap.values()].map((row) => ({ ...row, accuracy: row.total ? Math.round((row.score / row.total) * 100) : 0 })),
    byLanguage,
    byLevel,
    byTopic,
    weakTopics,
    improvement: improvement.reverse(),
    recent: rows.slice(0, 20).map(attemptSummary),
    recommended: buildRecommendation(byLanguage, byLevel, weakTopics),
    uniqueQuestionsSeen: seen.size,
    uniqueQuestionsCorrect: correctSeen.size,
  };
}

function getAttempt(userId, attemptId) {
  const row = db.prepare(`SELECT id, mode, language_id AS languageId, level, topic, quiz_mode AS quizMode,
      score, total, duration_ms AS durationMs, detail, created_at AS createdAt
    FROM quiz_attempts WHERE id = ? AND user_id = ?`).get(Number(attemptId), userId);
  if (!row) return null;
  const details = safeDetail(row);
  return {
    ...attemptSummary(row),
    label: labelFor({ language: row.languageId, level: row.level, topic: row.topic, mode: row.quizMode || row.mode, legacy: LEGACY_MODES[row.mode] ? row.mode : null }),
    details,
    topicBreakdown: topicBreakdown(details),
  };
}

loadBank();

/** Internal bank access for trusted server modules (Game Arena selection).
 *  Never send these objects to a client without publicQuestion(). */
function bankQuestions() {
  return bank.slice();
}

module.exports = {
  LANGUAGES, LEVELS, TYPES, MODES, LEGACY_MODES,
  loadBank, validateQuestion, bankSummary, catalog, getQuestions, checkAnswer, hintFor,
  gradeAttempt, stats, getAttempt, publicQuestion, bankQuestions,
};
