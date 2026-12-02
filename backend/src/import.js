'use strict';
/**
 * import.js — idempotent importer for the question bank.
 *
 * Source of truth: data/bank/<language>/*.json
 * File shape:
 * {
 *   "language": "java",
 *   "topic": { "id": "java-variables", "name": "…", "description": "…", "sort_order": 1 },
 *   "questions": [ { q, ... } ]
 * }
 * Question fields:
 *   id (slug), title, level (1|2|3), seq, type, statement, objective, concept,
 *   inputFormat, outputFormat, constraints, complexity, starterCode,
 *   examples [{input, output, explanation}], tests [{input, output, hidden}],
 *   hints [text...], solution {code, explanationEn, explanationHi},
 *   edgeCases [], tags [], source {}
 *
 * Import is transactional per topic file; questions are keyed by slug and re-import
 * bumps `version` + `updated_at`. Child rows (examples/tests/hints/solution) are replaced.
 */
const fs = require('fs');
const path = require('path');
const { db, transaction } = require('./db');

const BANK_DIR = path.join(__dirname, '../../data/bank');

const qGet = db.prepare('SELECT id, version FROM questions WHERE id = ?');
const qInsert = db.prepare(`INSERT INTO questions
  (id, topic_id, level, seq, title, type, statement, objective, concept, input_format, output_format,
   constraints, complexity, starter_code, edge_cases, tags, source, verified, version, created_at, updated_at)
  VALUES (@id, @topicId, @level, @seq, @title, @type, @statement, @objective, @concept, @inputFormat,
   @outputFormat, @constraints, @complexity, @starterCode, @edgeCases, @tags, @source, 0, 1, @now, @now)`);
const qUpdate = db.prepare(`UPDATE questions SET
  topic_id=@topicId, level=@level, seq=@seq, title=@title, type=@type, statement=@statement, objective=@objective,
  concept=@concept, input_format=@inputFormat, output_format=@outputFormat, constraints=@constraints,
  complexity=@complexity, starter_code=@starterCode, edge_cases=@edgeCases, tags=@tags, source=@source,
  updated_at=@now, version=version+1 WHERE id=@id`);

const delChildren = {
  examples: db.prepare('DELETE FROM question_examples WHERE question_id = ?'),
  tests: db.prepare('DELETE FROM test_cases WHERE question_id = ?'),
  hints: db.prepare('DELETE FROM hints WHERE question_id = ?'),
  solution: db.prepare('DELETE FROM solutions WHERE question_id = ?'),
};

const insExample = db.prepare(
  'INSERT INTO question_examples (question_id, input, output, explanation, sort_order) VALUES (?,?,?,?,?)');
const insTest = db.prepare(
  'INSERT INTO test_cases (question_id, input, expected_output, hidden, sort_order) VALUES (?,?,?,?,?)');
const insHint = db.prepare(
  'INSERT INTO hints (question_id, level, text) VALUES (?,?,?)');
const insSolution = db.prepare(
  'INSERT INTO solutions (question_id, code, explanation_en, explanation_hi) VALUES (?,?,?,?)');

const topicUpsert = db.prepare(
  `INSERT INTO topics (id, language_id, name, description, sort_order)
   VALUES (?, ?, ?, ?, ?)
   ON CONFLICT(id) DO UPDATE SET name=excluded.name, description=excluded.description,
     sort_order=excluded.sort_order, language_id=excluded.language_id`);

function normalizeLineEndings(s) { return String(s ?? '').replace(/\r\n/g, '\n'); }

function importQuestion(q, topicId, now) {
  const existing = qGet.get(q.id);
  const row = {
    id: q.id, topicId, level: q.level, seq: q.seq, title: q.title,
    type: q.type || 'coding', statement: normalizeLineEndings(q.statement),
    objective: q.objective || null, concept: q.concept || null,
    inputFormat: normalizeLineEndings(q.inputFormat || ''), outputFormat: normalizeLineEndings(q.outputFormat || ''),
    constraints: normalizeLineEndings(q.constraints || ''), complexity: q.complexity || null,
    starterCode: normalizeLineEndings(q.starterCode || ''),
    edgeCases: JSON.stringify(q.edgeCases || []), tags: JSON.stringify(q.tags || []),
    source: JSON.stringify(q.source || null), now,
  };
  if (existing) { qUpdate.run(row); }
  else { qInsert.run(row); }

  // Replace children
  delChildren.examples.run(q.id);
  delChildren.tests.run(q.id);
  delChildren.hints.run(q.id);
  delChildren.solution.run(q.id);

  (q.examples || []).forEach((e, i) =>
    insExample.run(q.id, normalizeLineEndings(e.input || ''), normalizeLineEndings(e.output || ''), normalizeLineEndings(e.explanation || ''), i));
  (q.tests || []).forEach((t, i) =>
    insTest.run(q.id, normalizeLineEndings(t.input || ''), normalizeLineEndings(t.output || ''), t.hidden ? 1 : 0, i));
  (q.hints || []).forEach((h, i) => insHint.run(q.id, i + 1, normalizeLineEndings(h)));
  if (q.solution && q.solution.code) {
    insSolution.run(q.id, normalizeLineEndings(q.solution.code),
      normalizeLineEndings(q.solution.explanationEn || ''), normalizeLineEndings(q.solution.explanationHi || ''));
  }
}

function importTopicFile(filePath) {
  if (!fs.existsSync(filePath)) throw new Error(`File not found: ${filePath}`);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  if (!data.language || !data.topic || !Array.isArray(data.questions)) {
    throw new Error(`Invalid topic file structure: ${filePath}`);
  }
  const now = Date.now();
  transaction(() => {
    topicUpsert.run(data.topic.id, data.language, data.topic.name, data.topic.description, data.topic.sort_order ?? 0);
    for (const q of data.questions) {
      importQuestion(q, data.topic.id, now);
    }
  });
  return { topicId: data.topic.id, count: data.questions.length };
}

function importAll() {
  if (!fs.existsSync(BANK_DIR)) return { imported: 0, files: [] };
  const files = [];
  for (const lang of fs.readdirSync(BANK_DIR)) {
    const langDir = path.join(BANK_DIR, lang);
    if (!fs.statSync(langDir).isDirectory()) continue;
    for (const f of fs.readdirSync(langDir)) {
      if (f.endsWith('.json')) files.push(path.join(langDir, f));
    }
  }
  const results = [];
  for (const f of files) {
    try {
      results.push(importTopicFile(f));
    } catch (err) {
      console.error(`IMPORT FAILED for ${f}: ${err.message}`);
      results.push({ error: path.basename(f), message: err.message });
    }
  }
  return { files: files.length, results };
}

/** Verification status update: mark verified after successful verifier run. */
const setVerified = db.prepare('UPDATE questions SET verified = ? WHERE id = ?');

function markQuestionVerified(questionId) {
  setVerified.run(1, questionId);
}

function markQuestionUnverified(questionId) {
  setVerified.run(0, questionId);
}

module.exports = { importAll, importTopicFile, importQuestion, markQuestionVerified, markQuestionUnverified, BANK_DIR };
