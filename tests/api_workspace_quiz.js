'use strict';
/**
 * api_workspace_quiz.js — integration proof for multi-file workspaces and the
 * server-scored quiz. Run against a live server:
 *   node tests/api_workspace_quiz.js
 *
 * Creates two temporary accounts, exercises ownership isolation, then removes
 * both accounts (and all cascaded rows) from SQLite in the finally block.
 */
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const stamp = Date.now();
const userA = `wsa${stamp}`;
const userB = `wsb${stamp}`;
const password = 'TestPass123';
let cookieA = '';
let cookieB = '';

async function call(pathname, options = {}, cookie = cookieA) {
  const headers = { ...(options.headers || {}) };
  if (cookie) headers.cookie = cookie;
  if (/^https?:\/\/(localhost|127\.0\.0\.1)/.test(BASE)) {
    headers['x-forwarded-for'] = '198.51.100.' + (1 + Math.floor(Math.random() * 200));
  }
  const res = await fetch(BASE + pathname, { ...options, headers });
  const text = await res.text();
  let body;
  try { body = JSON.parse(text); } catch { body = text; }
  return { http: res.status, body, setCookie: res.headers.getSetCookie?.()[0] || res.headers.get('set-cookie') };
}

async function register(username) {
  const r = await call('/api/auth/register', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username, email: `${username}@example.com`, password }),
  }, '');
  assert.equal(r.http, 200, `register ${username}: ${JSON.stringify(r.body)}`);
  assert.ok(r.setCookie, 'registration must set a session cookie');
  return r.setCookie;
}

const json = (body) => ({ method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
const put = (body) => ({ method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

(async () => {
  const cleanupIds = [];
  try {
    cookieA = await register(userA);
    cookieB = await register(userB);

    // ---- workspace bootstrap -------------------------------------------------
    const qid = 'java-variables-l1-03-sum-of-two';
    const question = await call(`/api/questions/${encodeURIComponent(qid)}`);
    assert.equal(question.http, 200, 'the fixture question must exist');

    let r = await call(`/api/workspaces/question/${encodeURIComponent(qid)}`);
    assert.equal(r.http, 200);
    let ws = r.body.workspace;
    assert.ok(ws.id && ws.files.length === 1);
    assert.equal(ws.languageId, 'java');
    const mainFile = ws.files[0];
    assert.match(mainFile.path, /\.java$/);

    // Re-opening returns the same workspace and the same starter file.
    r = await call(`/api/workspaces/question/${encodeURIComponent(qid)}`);
    assert.equal(r.body.workspace.id, ws.id);
    assert.equal(r.body.workspace.files[0].id, mainFile.id);

    // ---- file creation validation -------------------------------------------
    r = await call(`/api/workspaces/${ws.id}/files`, json({ path: 'Helper.java', content: 'class Helper { static int twice(int x) { return x * 2; } }' }));
    assert.equal(r.http, 201, JSON.stringify(r.body));
    const helper = r.body.file;
    assert.equal(helper.path, 'Helper.java');

    r = await call(`/api/workspaces/${ws.id}/files`, json({ path: 'Helper.java', content: '' }));
    assert.equal(r.http, 409, 'duplicate file names must not overwrite');

    r = await call(`/api/workspaces/${ws.id}/files`, json({ path: '../Evil.java', content: 'class Evil {}' }));
    assert.equal(r.http, 400);
    assert.match(r.body.error, /\.\./);

    r = await call(`/api/workspaces/${ws.id}/files`, json({ path: 'evil.py', content: 'print(1)' }));
    assert.equal(r.http, 400);
    assert.match(r.body.error, /\.java/);

    r = await call(`/api/workspaces/${ws.id}/files`, json({ path: 'Bad.java', content: 'public class Different {}' }));
    assert.equal(r.http, 400);
    assert.equal(r.body.expectedName, 'Different.java');
    assert.match(r.body.error, /public class/i);

    r = await call(`/api/workspaces/${ws.id}/files`, json({ path: 'con.java', content: '' }));
    assert.equal(r.http, 400, 'reserved Windows names must be rejected');

    // ---- save and execute with a helper class -------------------------------
    const mainCode = [
      'import java.util.Scanner;',
      'public class Main {',
      '  public static void main(String[] args) {',
      '    Scanner sc = new Scanner(System.in);',
      '    int a = sc.nextInt();',
      '    int b = sc.nextInt();',
      '    System.out.println(Helper.twice(a + b) / 2);',
      '  }',
      '}',
    ].join('\n');
    r = await call(`/api/workspaces/${ws.id}/files/${mainFile.id}`, put({ content: mainCode }));
    assert.equal(r.http, 200, JSON.stringify(r.body));

    r = await call(`/api/workspaces/${ws.id}/execute`, json({ fileId: mainFile.id, input: '7 5' }));
    assert.equal(r.http, 200, JSON.stringify(r.body));
    assert.equal(r.body.status, 'success');
    assert.equal(String(r.body.stdout).trim(), '12');
    assert.equal(r.body.source, 'saved-workspace');

    // ---- editor snapshot is authoritative for Run/Submit ---------------------
    // Simulate a stale autosave: the database has code without the Scanner
    // declaration, while the live editor still has the valid declaration.
    const staleCode = [
      'import java.util.Scanner;',
      'public class Main {',
      '  public static void main(String[] args) {',
      '    int a = sc.nextInt();',
      '    int b = sc.nextInt();',
      '    System.out.println(a + b);',
      '    sc.close();',
      '  }',
      '}',
    ].join('\n');
    r = await call(`/api/workspaces/${ws.id}/files/${mainFile.id}`, put({ content: staleCode }));
    assert.equal(r.http, 200, JSON.stringify(r.body));

    // Without a snapshot the server compiles the stale row and reports the
    // genuine compiler error (it must never silently "fix" missing code).
    r = await call(`/api/workspaces/${ws.id}/execute`, json({ fileId: mainFile.id, input: '7 5' }));
    assert.equal(r.http, 200, JSON.stringify(r.body));
    assert.equal(r.body.status, 'compile_error');
    assert.ok(r.body.diagnostics.length >= 1);
    assert.match(r.body.stderr, /cannot find symbol/i);

    const liveSnapshot = [
      { path: 'Main.java', content: mainCode },
      { path: 'Helper.java', content: helper.content },
    ];
    r = await call(`/api/workspaces/${ws.id}/execute`, json({
      fileId: mainFile.id, input: '7 5', files: liveSnapshot,
    }));
    assert.equal(r.http, 200, JSON.stringify(r.body));
    assert.equal(r.body.status, 'success');
    assert.equal(String(r.body.stdout).trim(), '12');
    assert.equal(r.body.source, 'editor-snapshot');

    r = await call(`/api/workspaces/${ws.id}/submit`, json({ fileId: mainFile.id, files: liveSnapshot }));
    assert.equal(r.http, 200, JSON.stringify(r.body));
    assert.equal(r.body.status, 'accepted');

    // A snapshot with genuinely undeclared variables still fails compilation.
    r = await call(`/api/workspaces/${ws.id}/submit`, json({
      fileId: mainFile.id,
      files: [
        { path: 'Main.java', content: staleCode },
        { path: 'Helper.java', content: helper.content },
      ],
    }));
    assert.equal(r.http, 200, JSON.stringify(r.body));
    assert.equal(r.body.status, 'compile_error');
    assert.equal(r.body.passed, 0);

    // Snapshots cannot invent files or omit workspace files.
    r = await call(`/api/workspaces/${ws.id}/execute`, json({
      fileId: mainFile.id,
      files: [
        { path: 'Main.java', content: mainCode },
        { path: 'Helper.java', content: helper.content },
        { path: 'Other.java', content: 'class Other {}' },
      ],
    }));
    assert.equal(r.http, 400, JSON.stringify(r.body));
    assert.match(r.body.error, /unknown file/i);

    r = await call(`/api/workspaces/${ws.id}/execute`, json({
      fileId: mainFile.id,
      files: [{ path: 'Main.java', content: mainCode }],
    }));
    assert.equal(r.http, 400, JSON.stringify(r.body));
    assert.match(r.body.error, /out of date/i);

    // Restore the valid saved row for the remaining checks.
    r = await call(`/api/workspaces/${ws.id}/files/${mainFile.id}`, put({ content: mainCode }));
    assert.equal(r.http, 200, JSON.stringify(r.body));

    // Selecting another file as the entry changes the workspace, while an
    // explicit fileId still runs the file the learner asked for.
    r = await call(`/api/workspaces/${ws.id}/entry`, json({ fileId: helper.id }));
    assert.equal(r.http, 200);
    assert.equal(r.body.workspace.entryFileId, helper.id);
    r = await call(`/api/workspaces/${ws.id}/execute`, json({ fileId: mainFile.id, input: '7 5' }));
    assert.equal(r.http, 200);
    assert.equal(r.body.status, 'success');
    assert.equal(String(r.body.stdout).trim(), '12');
    r = await call(`/api/workspaces/${ws.id}/entry`, json({ fileId: mainFile.id }));
    assert.equal(r.http, 200);

    // ---- submit via workspace ------------------------------------------------
    r = await call(`/api/workspaces/${ws.id}/submit`, json({ fileId: mainFile.id }));
    assert.equal(r.http, 200, JSON.stringify(r.body));
    assert.equal(r.body.status, 'accepted');
    assert.equal(r.body.passed, 4);
    assert.equal(r.body.total, 4);
    assert.ok(r.body.cases.some((c) => c.hidden), 'hidden tests must be represented but masked');
    for (const c of r.body.cases.filter((x) => x.hidden)) {
      assert.equal(c.input, null);
      assert.equal(c.expected, null);
    }

    // ---- rename safety -------------------------------------------------------
    r = await call(`/api/workspaces/${ws.id}/files/${mainFile.id}`, put({
      path: 'Solution.java',
      content: mainCode.replace('public class Main', 'public class Solution'),
    }));
    assert.equal(r.http, 200, JSON.stringify(r.body));
    assert.equal(r.body.file.path, 'Solution.java');

    r = await call(`/api/workspaces/${ws.id}/files/${mainFile.id}`, put({ path: 'Helper.java', content: 'class Helper {}' }));
    assert.equal(r.http, 409, 'rename onto an existing file must be rejected');

    // ---- account isolation ---------------------------------------------------
    r = await call(`/api/workspaces/${ws.id}`, {}, cookieB);
    assert.equal(r.http, 404, 'another account must not read this workspace');
    r = await call(`/api/workspaces/${ws.id}/files/${mainFile.id}`, put({ content: 'hacked' }), cookieB);
    assert.equal(r.http, 404, 'another account must not modify this workspace');
    r = await call(`/api/workspaces/${ws.id}/execute`, json({ fileId: mainFile.id, input: '1 2' }), cookieB);
    assert.equal(r.http, 404);

    // ---- Python workspace ----------------------------------------------------
    r = await call('/api/workspaces', json({ languageId: 'python', name: 'Python helpers', initialPath: 'main.py', content: 'import helper\nprint(helper.triple(6))' }));
    assert.equal(r.http, 201, JSON.stringify(r.body));
    const pyWs = r.body.workspace;
    assert.equal(pyWs.languageId, 'python');
    r = await call(`/api/workspaces/${pyWs.id}/files`, json({ path: 'helper.py', content: 'def triple(n):\n    return n * 3\n' }));
    assert.equal(r.http, 201);
    r = await call(`/api/workspaces/${pyWs.id}/execute`, json({ input: '' }));
    assert.equal(r.http, 200, JSON.stringify(r.body));
    assert.equal(r.body.status, 'success');
    assert.equal(String(r.body.stdout).trim(), '18');

    // ---- quiz: catalog, scoped fetch and answer secrecy ----------------------
    const banks = {};
    for (const language of ['java', 'python', 'c', 'cpp']) {
      banks[language] = JSON.parse(fs.readFileSync(path.join(__dirname, `../data/quiz/${language}.json`), 'utf8'));
    }
    const bankById = new Map(Object.values(banks).flat().map((q) => [q.id, q]));

    r = await call('/api/quiz/catalog');
    assert.equal(r.http, 200, JSON.stringify(r.body));
    assert.equal(r.body.total, 120);
    assert.equal(r.body.languages.length, 4);
    for (const language of r.body.languages) {
      assert.equal(language.total, 30);
      for (const level of [1, 2, 3]) assert.equal(language.levels[level].total, 10);
      assert.ok(language.topics.length >= 5);
    }

    r = await call('/api/quiz/questions?mode=practice&language=java&level=1&count=10');
    assert.equal(r.http, 200, JSON.stringify(r.body));
    assert.equal(r.body.questions.length, 10);
    assert.equal(r.body.label, 'Java · Fundamentals');
    assert.equal(r.body.mode, 'practice');
    const previewQuestion = r.body.questions[0];
    for (const q of r.body.questions) {
      assert.equal(q.language, 'java');
      assert.equal(q.level, 1);
      assert.equal(typeof q.hint, 'string');
      assert.ok(bankById.has(q.id));
      for (const hidden of ['answer', 'explanation', 'misconception', 'optionFeedback', 'expectedOutput']) {
        assert.equal(Object.prototype.hasOwnProperty.call(q, hidden), false, `${hidden} leaked before submission`);
      }
    }

    r = await call('/api/quiz/questions?mode=test&language=java&level=1&count=10');
    assert.equal(r.http, 200);
    for (const q of r.body.questions) {
      assert.equal(q.hint, null, 'test mode must not include hints');
      assert.equal(Object.prototype.hasOwnProperty.call(q, 'answer'), false);
      assert.equal(Object.prototype.hasOwnProperty.call(q, 'explanation'), false);
    }

    // ---- practice feedback and hints ----------------------------------------
    const first = previewQuestion;
    const firstBank = bankById.get(first.id);
    r = await call(`/api/quiz/hint?questionId=${encodeURIComponent(first.id)}&mode=practice`);
    assert.equal(r.http, 200);
    assert.equal(r.body.hint, firstBank.hint);
    r = await call(`/api/quiz/hint?questionId=${encodeURIComponent(first.id)}&mode=test`);
    assert.equal(r.http, 400, 'test mode must refuse hints');

    r = await call('/api/quiz/check', json({ questionId: first.id, answer: firstBank.answer, mode: 'practice' }));
    assert.equal(r.http, 200);
    assert.equal(r.body.correct, true);
    assert.equal(r.body.correctIndex, firstBank.answer);
    assert.ok(r.body.explanation && r.body.misconception);

    const wrongIndex = (firstBank.answer + 1) % firstBank.options.length;
    r = await call('/api/quiz/check', json({ questionId: first.id, answer: wrongIndex, mode: 'practice' }));
    assert.equal(r.http, 200);
    assert.equal(r.body.correct, false);
    assert.equal(r.body.correctIndex, firstBank.answer);
    assert.ok(r.body.selectedFeedback);

    r = await call('/api/quiz/check', json({ questionId: first.id, answer: firstBank.answer, mode: 'test' }));
    assert.equal(r.http, 400, 'test mode must not reveal answers');

    // ---- server-side scoring and persistence --------------------------------
    r = await call('/api/quiz/questions?mode=practice&language=java&level=1&count=10');
    const practiceQuestions = r.body.questions;
    r = await call('/api/quiz/submit', json({
      mode: 'practice', language: 'java', level: 1, durationMs: 60_000,
      answers: practiceQuestions.map((q) => ({ id: q.id, answer: bankById.get(q.id).answer })),
    }));
    assert.equal(r.http, 200, JSON.stringify(r.body));
    assert.equal(r.body.score, 10);
    assert.equal(r.body.total, 10);
    assert.equal(r.body.percent, 100);
    assert.equal(r.body.details.length, 10);
    assert.ok(r.body.details.every((d) => d.correct));
    const practiceAttemptId = r.body.attemptId;

    r = await call(`/api/quiz/attempts/${practiceAttemptId}`);
    assert.equal(r.http, 200);
    assert.equal(r.body.score, 10);
    assert.equal(r.body.details.length, 10);
    assert.equal(r.body.language, 'java');
    assert.equal(r.body.level, 1);
    r = await call(`/api/quiz/attempts/${practiceAttemptId}`, {}, cookieB);
    assert.equal(r.http, 404, 'another account must not read this attempt');

    // Test mode: unanswered questions are stored as unanswered, not option A.
    r = await call('/api/quiz/questions?mode=test&language=python&level=1&count=10');
    const testQuestions = r.body.questions;
    r = await call('/api/quiz/submit', json({
      mode: 'test', language: 'python', level: 1,
      answers: testQuestions.map((q) => ({ id: q.id, answer: -1 })),
    }));
    assert.equal(r.http, 200, JSON.stringify(r.body));
    assert.equal(r.body.score, 0);
    assert.equal(r.body.total, 10);
    assert.ok(r.body.details.every((d) => d.selected === null && d.correct === false));

    // Scope enforcement: a Python question cannot be submitted as Java.
    r = await call('/api/quiz/submit', json({
      mode: 'practice', language: 'java', level: 1,
      answers: [{ id: testQuestions[0].id, answer: 0 }],
    }));
    assert.equal(r.http, 400);

    // ---- legacy modes remain compatible -------------------------------------
    const legacyTypes = {
      quick: ['mcq'], predict: ['predict_output'], bug: ['find_bug', 'spot_mistake'],
    };
    for (const [mode, types] of Object.entries(legacyTypes)) {
      r = await call(`/api/quiz/questions?mode=${mode}&count=5`);
      assert.equal(r.http, 200, `${mode}: ${JSON.stringify(r.body)}`);
      assert.equal(r.body.questions.length, 5);
      assert.equal(r.body.legacyMode, mode);
      for (const q of r.body.questions) {
        assert.ok(types.includes(q.type));
        assert.equal(Object.prototype.hasOwnProperty.call(q, 'answer'), false);
      }
    }
    r = await call('/api/quiz/questions?mode=timed&count=5');
    assert.equal(r.http, 200);
    assert.equal(r.body.seconds, 300);

    r = await call('/api/quiz/submit', json({ mode: 'quick', answers: [] }));
    assert.equal(r.http, 400);

    // ---- weak topics and recommendations ------------------------------------
    // Java conditionals has two Level 1 questions, so answering both wrong
    // deterministically creates a weak topic and a practice link.
    r = await call('/api/quiz/questions?mode=practice&language=java&level=1&topic=conditionals&count=20');
    assert.equal(r.http, 200, JSON.stringify(r.body));
    assert.equal(r.body.questions.length, 2);
    r = await call('/api/quiz/submit', json({
      mode: 'practice', language: 'java', level: 1, topic: 'conditionals',
      answers: r.body.questions.map((q) => ({ id: q.id, answer: (bankById.get(q.id).answer + 1) % 4 })),
    }));
    assert.equal(r.http, 200, JSON.stringify(r.body));
    assert.equal(r.body.score, 0);
    assert.ok(r.body.weakTopics.some((topic) => topic.topic === 'conditionals' && topic.accuracy === 0));

    r = await call('/api/quiz/stats');
    assert.equal(r.http, 200, JSON.stringify(r.body));
    assert.equal(r.body.attempts, 3);
    assert.equal(r.body.questions, 22);
    assert.equal(r.body.score, 10);
    assert.equal(r.body.accuracy, 45);
    assert.equal(r.body.best.score, 10, 'best must prefer 10/10 over 5/5');
    assert.equal(r.body.best.total, 10);
    assert.equal(r.body.byLanguage.length, 4);
    const javaStats = r.body.byLanguage.find((row) => row.language === 'java');
    assert.equal(javaStats.correctCount, 10);
    assert.equal(javaStats.available, 30);
    assert.equal(javaStats.coverage, 33);
    const javaLevel1 = r.body.byLevel.find((row) => row.language === 'java' && row.level === 1);
    assert.equal(javaLevel1.available, 10);
    assert.equal(javaLevel1.correctCount, 10);
    assert.equal(javaLevel1.completion, 100);
    const weak = r.body.weakTopics.find((topic) => topic.language === 'java' && topic.topic === 'conditionals');
    assert.ok(weak, 'weak topics must include Java conditionals');
    assert.equal(weak.accuracy, 50, 'two correct in the first round and two wrong in the focused round');
    assert.equal(weak.total, 4);
    assert.equal(weak.practiceTopicId, 'java-conditionals');
    assert.ok(r.body.recommended && r.body.recommended.language && r.body.recommended.languageName);
    assert.ok(r.body.recommended.reason.length > 10);
    assert.equal(r.body.improvement.length, 3);
    assert.equal(r.body.recent.length, 3);
    assert.equal(r.body.recent[0].language, 'java');
    assert.ok(r.body.recent[0].label.includes('Java'));

    // Legacy submit still works after the stats snapshot above.
    r = await call('/api/quiz/questions?mode=quick&count=5');
    const quickQuestions = r.body.questions;
    r = await call('/api/quiz/submit', json({
      mode: 'quick',
      answers: quickQuestions.map((q) => ({ id: q.id, answer: bankById.get(q.id).answer })),
    }));
    assert.equal(r.http, 200, JSON.stringify(r.body));
    assert.equal(r.body.score, 5);
    assert.equal(r.body.quizMode, 'test');
    assert.equal(r.body.mode, 'quick');

    r = await call('/api/quiz/stats', {}, cookieB);
    assert.equal(r.http, 200);
    assert.equal(r.body.attempts, 0, 'quiz stats must be isolated per account');
    assert.equal(r.body.byLanguage.length, 4);

    console.log('PASS: workspace CRUD/ownership, multi-file Java/Python execution, submit, rename safety, 120-question quiz catalog, practice/test secrecy, scoring, persistence, weak topics and recommendations all verified.');
  } finally {
    try {
      const db = new DatabaseSync(path.join(__dirname, '../data/app.db'));
      db.exec('PRAGMA foreign_keys = ON;');
      const rows = db.prepare('SELECT id FROM users WHERE username IN (?, ?)').all(userA, userB);
      for (const row of rows) db.prepare('DELETE FROM users WHERE id = ?').run(row.id);
      db.close();
    } catch (err) {
      console.warn('cleanup warning:', err.message);
    }
  }
})().catch((err) => {
  console.error('FAIL:', err.stack || err.message);
  process.exit(1);
});
