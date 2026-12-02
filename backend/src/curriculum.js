'use strict';
/**
 * curriculum.js — curriculum-aware reference solutions.
 *
 * A question belongs to a topic, and topics have a `sort_order` that defines
 * the order in which concepts are taught. The canonical `solutions` row is
 * always kept, but it may use a construct (most often a loop) that the learner
 * has not reached yet. `solution_variants` stores additional, verified answers
 * with explicit concept requirements, so the API can recommend the simplest
 * answer that is actually available at the learner's current position.
 *
 * This module never claims that a solution is correct because it exists. The
 * `verified` flag is set only by scripts/verify_solution_variants.js after the
 * variant passes every public and hidden test in a real execution.
 */
const fs = require('fs');
const path = require('path');
const { db } = require('./db');
const { stripNonCode, functionBodies } = require('./requirements');

const VARIANT_FILE = path.join(__dirname, '../../data/solution-variants.json');

const CONCEPTS = {
  loops: { label: 'loops', patterns: [/loop/i] },
  arrays: { label: 'arrays/lists', patterns: [/array/i, /list/i, /dictionar/i] },
  strings: { label: 'strings', patterns: [/string/i] },
  methods: { label: 'methods/functions', patterns: [/method/i, /function/i] },
  classes: { label: 'classes/objects', patterns: [/\boop\b/i, /class/i, /object/i, /inherit/i, /abstract/i] },
  recursion: { label: 'recursion', patterns: [/recursion/i] },
  switch: { label: 'switch', patterns: [/switch/i] },
  exceptions: { label: 'exceptions', patterns: [/exception/i] },
};

const topicRows = db.prepare('SELECT id, language_id, name, sort_order FROM topics WHERE language_id = ? ORDER BY sort_order');
const questionTopic = db.prepare(`
  SELECT q.id, q.title, q.level, q.verified, q.topic_id, t.language_id, t.name AS topic_name, t.sort_order AS topic_order
  FROM questions q JOIN topics t ON t.id = q.topic_id WHERE q.id = ?`);
const completedThrough = db.prepare(`
  SELECT MAX(t.sort_order) AS n
  FROM progress p
  JOIN questions q ON q.id = p.question_id
  JOIN topics t ON t.id = q.topic_id
  WHERE p.user_id = ? AND p.status = 'completed' AND t.language_id = ?`);
const variantsFor = db.prepare(`
  SELECT question_id, slug, label, level, requires_concepts, code,
         explanation_en, explanation_hi, verified, sort_order
  FROM solution_variants WHERE question_id = ? ORDER BY sort_order, level`);
const upsertVariant = db.prepare(`
  INSERT INTO solution_variants
    (question_id, slug, label, level, requires_concepts, code, explanation_en, explanation_hi, verified, sort_order)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(question_id, slug) DO UPDATE SET
    label = excluded.label, level = excluded.level, requires_concepts = excluded.requires_concepts,
    code = excluded.code, explanation_en = excluded.explanation_en, explanation_hi = excluded.explanation_hi,
    verified = excluded.verified, sort_order = excluded.sort_order`);
const markVerifiedStmt = db.prepare('UPDATE solution_variants SET verified = 1 WHERE question_id = ? AND slug = ?');

const gateCache = new Map();

function topicsFor(languageId) {
  return topicRows.all(languageId);
}

/** First topic in the track that introduces a concept, or null. */
function conceptTopic(languageId, concept) {
  const key = `${languageId}:${concept}`;
  if (gateCache.has(key)) return gateCache.get(key);
  const rule = CONCEPTS[concept];
  let result = null;
  if (rule) {
    for (const topic of topicsFor(languageId)) {
      if (rule.patterns.some((re) => re.test(topic.name))) { result = topic; break; }
    }
  }
  gateCache.set(key, result);
  return result;
}

function conceptGate(languageId, concept) {
  const topic = conceptTopic(languageId, concept);
  return topic ? topic.sort_order : Number.POSITIVE_INFINITY;
}

function conceptLabel(concept) {
  return CONCEPTS[concept]?.label || concept;
}

/**
 * Concepts reliably visible in source code. Deliberately conservative:
 * strings and arrays are used by starter code itself, so flagging them would
 * create noise rather than useful guidance.
 */
function detectConcepts(code, languageId) {
  const clean = stripNonCode(code, languageId);
  const found = new Set();
  if (languageId === 'python') {
    if (/^\s*(for|while)\b/m.test(clean)) found.add('loops');
    if (/^\s*try\s*:/m.test(clean)) found.add('exceptions');
  } else {
    if (/\b(for|while)\s*\(/.test(clean)) found.add('loops');
    if (/\bswitch\s*\(/.test(clean)) found.add('switch');
    if (/\btry\s*\{/.test(clean)) found.add('exceptions');
  }
  // A function that calls itself is recursion, regardless of topic.
  try {
    for (const fn of functionBodies(clean, languageId)) {
      if (!fn || !fn.name || fn.name === 'main') continue;
      const call = new RegExp(`\\b${fn.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\(`, 'g');
      if ((fn.text.match(call) || []).length > 1) found.add('recursion');
    }
    // User-defined functions other than main are a real curriculum step.
    if (functionBodies(clean, languageId).some((fn) => fn.name && fn.name !== 'main')) found.add('methods');
  } catch (_) { /* conservative: no false method/recursion claim */ }
  if (languageId === 'python') {
    if (/^\s*class\s+\w+/m.test(clean)) found.add('classes');
  } else {
    const classes = [...clean.matchAll(/\b(?:class|interface|enum)\s+([A-Za-z_]\w*)/g)].map((m) => m[1]);
    if (classes.some((name) => name !== 'Main')) found.add('classes');
  }
  return found;
}

function assessCode(code, languageId, taughtOrder) {
  const concepts = [...detectConcepts(code, languageId)];
  const beyond = concepts.filter((c) => conceptGate(languageId, c) > taughtOrder);
  return {
    concepts,
    beyond,
    aligned: beyond.length === 0,
  };
}

function taughtThrough(userId, q) {
  const completed = completedThrough.get(userId, q.language_id)?.n || 0;
  return Math.max(q.topic_order || 0, completed);
}

function parseRequires(raw) {
  try {
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) ? parsed.filter((c) => typeof c === 'string') : [];
  } catch (_) {
    return [];
  }
}

function variantView(row, languageId, taughtOrder, questionOrder) {
  const requires = parseRequires(row.requires_concepts);
  const missing = requires.filter((c) => conceptGate(languageId, c) > taughtOrder);
  const requiredTopics = requires.map((c) => ({
    concept: c,
    label: conceptLabel(c),
    topic: conceptTopic(languageId, c)?.name || null,
    order: conceptTopic(languageId, c)?.sort_order ?? null,
  }));
  return {
    slug: row.slug,
    label: row.label,
    level: row.level,
    requiresConcepts: requires,
    requiredTopics,
    available: missing.length === 0,
    missingConcepts: missing,
    code: row.code,
    explanationEn: row.explanation_en,
    explanationHi: row.explanation_hi || null,
    verified: Boolean(row.verified),
    recommended: false,
    inCurrentTopic: requires.every((c) => (conceptGate(languageId, c) || Infinity) <= questionOrder),
  };
}

/**
 * Pick the reference solution for a learner.
 *
 * Order of preference:
 *  1. an available variant with the lowest level (simplest) and lowest order;
 *  2. the canonical solution when no variant exists;
 *  3. the canonical solution with an explicit curriculum warning when it uses a
 *     concept the learner has not reached.
 */
function selectSolution(questionId, userId) {
  const q = questionTopic.get(String(questionId));
  if (!q) return null;
  const canonical = db.prepare('SELECT code, explanation_en, explanation_hi FROM solutions WHERE question_id = ?').get(String(questionId));
  if (!canonical) return null;

  const taughtOrder = taughtThrough(userId, q);
  const rows = variantsFor.all(String(questionId));
  const variants = rows.map((row) => variantView(row, q.language_id, taughtOrder, q.topic_order));
  const available = variants.filter((v) => v.available)
    .sort((a, b) => a.level - b.level || a.slug.localeCompare(b.slug));
  const primaryVariant = available[0] || null;
  const canonicalAssessment = assessCode(canonical.code, q.language_id, taughtOrder);

  let primary;
  if (primaryVariant) {
    primary = { ...primaryVariant, recommended: true, source: 'variant' };
  } else {
    primary = {
      slug: 'canonical',
      label: 'Reference solution',
      level: 3,
      requiresConcepts: canonicalAssessment.concepts,
      requiredTopics: canonicalAssessment.concepts.map((c) => ({
        concept: c,
        label: conceptLabel(c),
        topic: conceptTopic(q.language_id, c)?.name || null,
        order: conceptTopic(q.language_id, c)?.sort_order ?? null,
      })),
      available: true,
      missingConcepts: canonicalAssessment.beyond,
      code: canonical.code,
      explanationEn: canonical.explanation_en,
      explanationHi: canonical.explanation_hi || null,
      verified: Boolean(q.verified),
      recommended: true,
      source: 'canonical',
    };
  }

  const alternatives = variants
    .filter((v) => v.slug !== primary.slug)
    .map((v) => ({ ...v, recommended: false }));
  // If the canonical answer is not already represented by a variant, expose it
  // as an advanced alternative rather than hiding a valid answer. Whitespace is
  // ignored so a reformatted copy of the same algorithm is not duplicated.
  const squash = (code) => String(code || '').replace(/\s+/g, '');
  if (primary.source === 'variant' &&
      !variants.some((v) => squash(v.code) === squash(canonical.code))) {
    alternatives.push({
      slug: 'canonical',
      label: 'Canonical reference',
      level: 3,
      requiresConcepts: canonicalAssessment.concepts,
      requiredTopics: canonicalAssessment.concepts.map((c) => ({
        concept: c,
        label: conceptLabel(c),
        topic: conceptTopic(q.language_id, c)?.name || null,
        order: conceptTopic(q.language_id, c)?.sort_order ?? null,
      })),
      available: canonicalAssessment.aligned,
      missingConcepts: canonicalAssessment.beyond,
      code: canonical.code,
      explanationEn: canonical.explanation_en,
      explanationHi: canonical.explanation_hi || null,
      verified: Boolean(q.verified),
      recommended: false,
      source: 'canonical',
    });
  }

  const beyondLabels = primary.source === 'canonical'
    ? canonicalAssessment.beyond.map(conceptLabel)
    : [];
  let note;
  if (primary.source === 'variant') {
    note = `Recommended for your current position: ${primary.label.toLowerCase()}. ` +
      `It uses concepts from topics up to "${q.topic_name}" (topic ${q.topic_order}).`;
    const locked = alternatives.filter((a) => !a.available);
    if (locked.length) {
      const names = [...new Set(locked.flatMap((a) => a.requiredTopics.map((r) => r.topic).filter(Boolean)))];
      note += ` Advanced alternatives unlock after ${names.join(', ')}.`;
    }
  } else if (beyondLabels.length) {
    note = `This reference uses ${beyondLabels.join(', ')}, which are introduced later in this track. ` +
      `Your current topic is "${q.topic_name}" (topic ${q.topic_order}). Treat this as an advanced reference.`;
  } else {
    note = `This reference stays within the concepts introduced up to "${q.topic_name}" (topic ${q.topic_order}).`;
  }

  return {
    title: q.title,
    code: primary.code,
    explanationEn: primary.explanationEn,
    explanationHi: primary.explanationHi,
    primary,
    alternatives,
    curriculum: {
      languageId: q.language_id,
      questionTopic: { id: q.topic_id, name: q.topic_name, order: q.topic_order },
      taughtThroughOrder: taughtOrder,
      currentTopicOrder: q.topic_order,
      concepts: canonicalAssessment.concepts,
      beyondConcepts: canonicalAssessment.beyond,
      aligned: primary.source === 'variant' ? true : canonicalAssessment.aligned,
      note,
    },
  };
}

/** Idempotent seed from data/solution-variants.json. */
function seedVariants({ quiet = true } = {}) {
  if (!fs.existsSync(VARIANT_FILE)) return { seeded: 0, skipped: 0 };
  let data;
  try { data = JSON.parse(fs.readFileSync(VARIANT_FILE, 'utf8')); }
  catch (err) {
    console.error('solution variants: invalid JSON:', err.message);
    return { seeded: 0, skipped: 0, error: err.message };
  }
  if (!Array.isArray(data)) return { seeded: 0, skipped: 0, error: 'expected an array' };
  let seeded = 0;
  let skipped = 0;
  for (const entry of data) {
    if (!entry || !entry.questionId || !entry.slug || !entry.code) { skipped += 1; continue; }
    const question = db.prepare('SELECT id FROM questions WHERE id = ?').get(entry.questionId);
    if (!question) { skipped += 1; continue; }
    const requires = Array.isArray(entry.requires) ? entry.requires : [];
    upsertVariant.run(
      entry.questionId,
      entry.slug,
      entry.label || entry.slug,
      Number(entry.level) || 1,
      JSON.stringify(requires),
      String(entry.code),
      entry.explanationEn || '',
      entry.explanationHi || '',
      entry.verified ? 1 : 0,
      Number(entry.sortOrder) || 0,
    );
    seeded += 1;
  }
  if (!quiet && seeded) console.log(`solution variants: seeded ${seeded}`);
  return { seeded, skipped };
}

function markVerified(questionId, slug) {
  markVerifiedStmt.run(String(questionId), String(slug));
}

module.exports = {
  CONCEPTS,
  conceptTopic,
  conceptGate,
  conceptLabel,
  detectConcepts,
  assessCode,
  selectSolution,
  seedVariants,
  markVerified,
  VARIANT_FILE,
};
