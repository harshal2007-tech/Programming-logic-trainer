'use strict';
/**
 * api.js — full REST API for Programming Logic Trainer v2.
 * All state-changing routes validate input; authorisation enforced HERE (backend),
 * not in the UI. Hidden test cases never leave the server.
 */
const express = require('express');
const crypto = require('crypto');
const path = require('path');

const { db, transaction } = require('./db');
const auth = require('./auth');
const { rateLimit, LIMITS } = require('./rateLimit');
const executor = require('./executor');
const executionSessions = require('./execution_sessions');
const ai = require('./ai');
const workspaceStore = require('./workspace');
const quiz = require('./quiz');
const curriculum = require('./curriculum');
const completion = require('./completion');
const { deriveRequirements, describeRequirements } = require('./requirements');
const { importAll, importTopicFile, BANK_DIR } = require('./import');
const import_dir = { BANK_DIR };
const pkg = require('../../package.json');

// Seed curated, curriculum-aware alternatives once the schema exists. This is
// idempotent and deliberately cheap: one small JSON file and upserts.
curriculum.seedVariants();

const router = express.Router();

// ---------- helpers ----------
const LANGS = {
  all: db.prepare('SELECT * FROM languages ORDER BY sort_order'),
  get: db.prepare('SELECT * FROM languages WHERE id = ?'),
  topicsFor: db.prepare('SELECT * FROM topics WHERE language_id = ? ORDER BY sort_order'),
};
const TOPICS = {
  get: db.prepare('SELECT * FROM topics WHERE id = ?'),
};
const Q = {
  full: db.prepare('SELECT * FROM questions WHERE id = ?'),
  examples: db.prepare('SELECT input, output, explanation FROM question_examples WHERE question_id = ? ORDER BY sort_order'),
  hints: db.prepare('SELECT level, text FROM hints WHERE question_id = ? ORDER BY level'),
  solution: db.prepare('SELECT code, explanation_en, explanation_hi FROM solutions WHERE question_id = ?'),
  publicTests: db.prepare('SELECT input, expected_output FROM test_cases WHERE question_id = ? AND hidden = 0 ORDER BY sort_order'),
  allTests: db.prepare('SELECT input, expected_output, hidden FROM test_cases WHERE question_id = ? ORDER BY sort_order'),
};

// Canonical evaluator verdicts -> values allowed by the submissions table CHECK.
const DB_SUBMISSION_STATUS = {
  accepted: 'accepted',
  wrong_answer: 'failed',
  compile_error: 'compile_error',
  runtime_error: 'runtime_error',
  memory_limit_exceeded: 'runtime_error', // schema stores MLE as a runtime failure
  time_limit_exceeded: 'timeout',
  error: 'error',
};

function getProgressStmt() {
  return db.prepare('SELECT status, best_passes, total_tests FROM progress WHERE user_id = ? AND question_id = ?');
}
const upsertProgress = db.prepare(`INSERT INTO progress (user_id, question_id, status, attempts, best_passes, total_tests, completed_at, updated_at)
  VALUES (?, ?, ?, 1, ?, ?, ?, ?)
  ON CONFLICT(user_id, question_id) DO UPDATE SET
    status = CASE
      WHEN excluded.status = 'completed' THEN 'completed'
      WHEN progress.status = 'completed' OR progress.status = 'revealed_solution' THEN progress.status
      ELSE excluded.status END,
    attempts = progress.attempts + 1,
    best_passes = MAX(COALESCE(progress.best_passes, 0), COALESCE(excluded.best_passes, 0)),
    total_tests = COALESCE(excluded.total_tests, progress.total_tests),
    completed_at = COALESCE(progress.completed_at, excluded.completed_at),
    updated_at = excluded.updated_at`);
const insertSubmission = db.prepare(`INSERT INTO submissions
  (user_id, question_id, language_id, code, status, passed, total, output, error, duration_ms, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
const getDraft = db.prepare('SELECT code, updated_at FROM drafts WHERE user_id = ? AND question_id = ?');
const upsertDraft = db.prepare(`INSERT INTO drafts (user_id, question_id, code, updated_at)
  VALUES (?, ?, ?, ?)
  ON CONFLICT(user_id, question_id) DO UPDATE SET
    code = CASE WHEN excluded.updated_at >= drafts.updated_at THEN excluded.code ELSE drafts.code END,
    updated_at = CASE WHEN excluded.updated_at >= drafts.updated_at THEN excluded.updated_at ELSE drafts.updated_at END`);
const bookmarksToggle = db.prepare(`INSERT INTO bookmarks (user_id, question_id, created_at) VALUES (?, ?, ?)
  ON CONFLICT(user_id, question_id) DO NOTHING`);
const bookmarksDelete = db.prepare('DELETE FROM bookmarks WHERE user_id = ? AND question_id = ?');

function validEmail(e) { return /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/.test(String(e || '')); }
function validUsername(u) { return /^[a-zA-Z0-9_.-]{3,24}$/.test(String(u || '')); }
function validPassword(p) { return typeof p === 'string' && p.length >= 8 && p.length <= 100; }

function isExecutionBusy(err) {
  return Boolean(err && (err.code === 'EXEC_QUEUE_FULL' || err.status === 503));
}

function respondExecutionBusy(res) {
  res.setHeader('Retry-After', '5');
  return res.status(503).json({ error: 'The execution service is busy. Try again in a moment.' });
}

/** Persist a submission and build the learner-safe response. */
async function evaluateAndRespond(req, res, { q, languageId, code, files = null, entryPath = null }) {
  const tests = Q.allTests.all(q.id);
  if (!tests.length) return res.status(400).json({ error: 'This question has no evaluation tests configured.' });
  const questionRequirements = deriveRequirements(q);
  const result = files
    ? await executor.runSubmissionFiles(languageId, files, entryPath, tests, questionRequirements)
    : await executor.runSubmission(languageId, code, tests, questionRequirements);

  const dbStatus = DB_SUBMISSION_STATUS[result.status] || 'error';
  const errText = result.stderr || '';
  const submissionId = db.prepare('INSERT INTO submissions (user_id, question_id, language_id, code, status, passed, total, output, error, duration_ms, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)')
    .run(req.user.id, q.id, languageId, String(code || '').slice(0, 60_000), dbStatus, result.passed, result.total, JSON.stringify(result.results).slice(0, 60_000), errText.slice(0, 8000), result.durationMs, Date.now()).lastInsertRowid;

  let status = 'attempted';
  if (result.status === 'accepted') status = 'completed';
  const now = Date.now();
  upsertProgress.run(req.user.id, q.id, status, result.passed, result.total,
    result.status === 'accepted' ? now : null, now);

  const cases = result.results.map((r) => ({
    pass: r.pass,
    status: r.status,
    input: r.hidden ? null : r.input,
    expected: r.hidden ? null : r.expected,
    actual: r.hidden ? null : (r.actual || '').slice(0, 8000),
    hidden: Boolean(r.hidden),
    runtimeError: Boolean(r.runtimeError),
    memoryExceeded: Boolean(r.memoryExceeded),
    outputLimit: Boolean(r.outputLimit),
    timedOut: Boolean(r.timedOut),
  }));
  const failureDetail = executor.publicFailureDetail(result);
  return res.json({
    submissionId,
    status: result.status,
    passed: result.passed,
    total: result.total,
    compileError: result.status === 'compile_error',
    runtimeError: result.status === 'runtime_error',
    memoryExceeded: result.status === 'memory_limit_exceeded',
    outputLimit: Boolean(result.outputLimit),
    timedOut: result.status === 'time_limit_exceeded',
    stderr: failureDetail,
    diagnostics: result.diagnostics || [],
    requirementErrors: result.requirementErrors || [],
    durationMs: result.durationMs,
    executionMode: result.executionMode || 'local',
    coverage: result.coverage || null,
    summary: result.summary || '',
    cases,
  });
}

// =====================================================================
// AUTH
// =====================================================================
const DUMMY_PASSWORD_HASH = `scrypt:${'0'.repeat(32)}:${'0'.repeat(128)}`;

router.post('/auth/register', async (req, res) => {
  const rl = rateLimit(`register:${req.ip}`, 10, 15 * 60 * 1000, { failClosed: true });
  if (!rl.allowed) return res.status(429).json({ error: 'Too many registrations. Try again later.' });

  const body = req.body || {};
  const username = String(body.username ?? '').trim();
  const email = String(body.email ?? '').trim().toLowerCase();
  const password = body.password;
  if (!validUsername(username)) return res.status(400).json({ error: 'Username must be 3-24 chars: letters, digits, dot, dash, underscore.' });
  if (!validEmail(email)) return res.status(400).json({ error: 'Enter a valid email address.' });
  if (!validPassword(password)) return res.status(400).json({ error: 'Password must be at least 8 characters.' });

  try {
    // Usernames are case-insensitive for sign-in, so they must also be unique
    // without regard to case. Without this check "Alice" and "alice" could both
    // register and sign-in would be ambiguous.
    const existing = db.prepare(
      'SELECT 1 FROM users WHERE username = ? COLLATE NOCASE OR email = ? COLLATE NOCASE'
    ).get(username, email);
    if (existing) return res.status(409).json({ error: 'Username or email already registered.' });

    const id = crypto.randomUUID();
    const now = Date.now();
    const passwordHash = await auth.hashPasswordAsync(password);
    db.prepare('INSERT INTO users (id, email, username, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .run(id, email, username, passwordHash, 'student', now);
    const token = auth.createSession(id);
    auth.setSessionCookie(res, token, req);
    res.json({ user: { id, username, email, role: 'student' } });
  } catch (err) {
    if (String(err.message).includes('UNIQUE')) {
      return res.status(409).json({ error: 'Username or email already registered.' });
    }
    console.error('register failed:', err.message);
    res.status(500).json({ error: 'Could not create account. Please try again.' });
  }
});

router.post('/auth/login', async (req, res) => {
  const rl = rateLimit(`login:${req.ip}`, LIMITS.loginPerIp().limit, LIMITS.loginPerIp().windowMs, { failClosed: true });
  if (!rl.allowed) return res.status(429).json({ error: 'Too many login attempts. wait a few minutes.' });

  const { usernameOrEmail, password } = req.body || {};
  if (!usernameOrEmail || !password) return res.status(400).json({ error: 'Enter username/email and password.' });

  const identifier = String(usernameOrEmail).trim();
  // Per-account limiting stops distributed password guessing that rotates IPs.
  // The key is hashed so email addresses/usernames are not stored in the limiter
  // table. The threshold is deliberately higher than the per-IP limit to avoid
  // an easy account-lockout denial of service.
  const accountKey = `login-account:${crypto.createHash('sha256').update(identifier.toLowerCase()).digest('hex')}`;
  const accountRl = rateLimit(accountKey, 30, 15 * 60 * 1000, { failClosed: true });
  if (!accountRl.allowed) return res.status(429).json({ error: 'Too many login attempts. wait a few minutes.' });

  // Usernames and emails are matched case-insensitively so a phone keyboard
  // capitalising the first letter cannot lock a user out of their account.
  // The password comparison remains exact and timing-safe.
  const user = db.prepare(
    'SELECT * FROM users WHERE username = ? COLLATE NOCASE OR email = ? COLLATE NOCASE LIMIT 1'
  ).get(identifier, identifier);
  // Always perform one scrypt verification, even for an unknown account, so
  // response timing cannot be used to enumerate usernames or emails.
  const passwordOk = await auth.verifyPasswordAsync(password, user ? user.password_hash : DUMMY_PASSWORD_HASH);
  if (!user || !passwordOk) {
    return res.status(401).json({ error: 'Invalid username or password.' });
  }
  const token = auth.createSession(user.id);
  auth.setSessionCookie(res, token, req);
  res.json({ user: { id: user.id, username: user.username, email: user.email, role: user.role } });
});

router.post('/auth/logout', (req, res) => {
  if (req.sessionToken) auth.destroySession(req.sessionToken);
  // A native client may call the shared logout endpoint with a bearer token.
  const bearer = auth.bearerToken(req);
  if (bearer) auth.destroyMobileToken(bearer);
  auth.clearSessionCookie(res, req);
  res.json({ ok: true });
});

/**
 * Native clients authenticate with a hashed bearer token instead of an
 * HttpOnly cookie. The raw token is returned once and stored by the app in the
 * platform secure store; no session cookie is set here.
 */
router.post('/auth/mobile-login', async (req, res) => {
  const rl = rateLimit(`mobile-login:${req.ip}`, LIMITS.loginPerIp().limit, LIMITS.loginPerIp().windowMs, { failClosed: true });
  if (!rl.allowed) return res.status(429).json({ error: 'Too many login attempts. wait a few minutes.' });

  const { usernameOrEmail, password, label } = req.body || {};
  if (!usernameOrEmail || !password) return res.status(400).json({ error: 'Enter username/email and password.' });

  const identifier = String(usernameOrEmail).trim();
  const accountKey = `mobile-login-account:${crypto.createHash('sha256').update(identifier.toLowerCase()).digest('hex')}`;
  const accountRl = rateLimit(accountKey, 30, 15 * 60 * 1000, { failClosed: true });
  if (!accountRl.allowed) return res.status(429).json({ error: 'Too many login attempts. wait a few minutes.' });

  const user = db.prepare(
    'SELECT * FROM users WHERE username = ? COLLATE NOCASE OR email = ? COLLATE NOCASE LIMIT 1'
  ).get(identifier, identifier);
  const passwordOk = await auth.verifyPasswordAsync(password, user ? user.password_hash : DUMMY_PASSWORD_HASH);
  if (!user || !passwordOk) {
    return res.status(401).json({ error: 'Invalid username or password.' });
  }
  const issued = auth.createMobileToken(user.id, label);
  res.json({
    token: issued.token,
    tokenType: 'Bearer',
    expiresAt: issued.expiresAt,
    user: { id: user.id, username: user.username, email: user.email, role: user.role },
  });
});

router.post('/auth/mobile-logout', (req, res) => {
  const bearer = auth.bearerToken(req);
  if (bearer) auth.destroyMobileToken(bearer);
  res.json({ ok: true });
});

router.get('/auth/me', (req, res) => {
  res.json({ user: req.user || null });
});

// =====================================================================
// CONTENT (languages, topics, questions)
// =====================================================================
router.get('/languages', (req, res) => {
  res.json(LANGS.all.all());
});

// Public aggregate counts for landing/dashboard (no user data).
router.get('/stats', (req, res) => {
  const languages = db.prepare(`
    SELECT l.id, l.name, l.description,
           COUNT(DISTINCT t.id) AS topics,
           COUNT(q.id) AS questions,
           COALESCE(SUM(q.verified), 0) AS verified
    FROM languages l
    LEFT JOIN topics t ON t.language_id = l.id
    LEFT JOIN questions q ON q.topic_id = t.id
    GROUP BY l.id ORDER BY l.sort_order`).all();
  const totals = db.prepare('SELECT COUNT(*) AS questions, COALESCE(SUM(verified), 0) AS verified FROM questions').get();
  const topics = db.prepare('SELECT COUNT(*) AS n FROM topics').get();
  // Version comes from package.json, so the About page can never drift from
  // the build that is actually serving it. The Game Arena catalogue is public
  // aggregate metadata, not user history.
  let game = null;
  try {
    const gameBank = require('./game_bank');
    game = {
      catalogue: gameBank.catalogueSize(),
      categories: Object.values(gameBank.CATEGORIES).map((category) => ({
        id: category.id, name: category.name, description: category.description,
      })),
      pointsPerQuestion: gameBank.POINTS_PER_QUESTION,
    };
  } catch (_) { /* the trainer still works if the game catalogue cannot load */ }
  res.json({ version: pkg.version, languages, totals: { ...totals, topics: topics.n }, game });
});

router.get('/languages/:lang', (req, res) => {
  const lang = LANGS.get.get(String(req.params.lang));
  if (!lang) return res.status(404).json({ error: 'Language not found' });
  const topics = LANGS.topicsFor.all(lang.id);
  const counts = db.prepare(`
    SELECT topic_id, COUNT(*) AS questions, COALESCE(SUM(verified), 0) AS verified
    FROM questions GROUP BY topic_id`).all();
  const byTopic = new Map(counts.map((row) => [row.topic_id, row]));
  res.json({
    language: lang,
    topics: topics.map((topic) => ({
      ...topic,
      questionCount: byTopic.get(topic.id)?.questions || 0,
      verifiedCount: byTopic.get(topic.id)?.verified || 0,
    })),
  });
});

router.get('/topics/:topicId', (req, res) => {
  const topic = TOPICS.get.get(String(req.params.topicId));
  if (!topic) return res.status(404).json({ error: 'Topic not found' });
  const counts = db.prepare('SELECT level, COUNT(*) AS n, SUM(verified) AS verified FROM questions WHERE topic_id = ? GROUP BY level').all(topic.id);
  const list = db.prepare('SELECT id, title, level, seq, type FROM questions WHERE topic_id = ? ORDER BY level, seq').all(topic.id);
  const language = LANGS.get.get(topic.language_id);
  res.json({ topic, language, levels: counts, questions: list });
});

router.get('/questions/:questionId', (req, res) => {
  const q = Q.full.get(String(req.params.questionId));
  if (!q) return res.status(404).json({ error: 'Question not found' });

  const examples = Q.examples.all(q.id);
  const hints = Q.hints.all(q.id);
  const publicTests = Q.publicTests.all(q.id);
  let progressRow = null;
  if (req.user) progressRow = getProgressStmt().get(req.user.id, q.id) || null;
  let draft = null;
  if (req.user) draft = getDraft.get(req.user.id, q.id) || null;

  const topic = TOPICS.get.get(q.topic_id);
  const language = topic ? LANGS.get.get(topic.language_id) : null;

  res.json({
    id: q.id, topicId: q.topic_id, topicName: topic?.name, language: language ? { id: language.id, name: language.name } : null,
    level: q.level, seq: q.seq, title: q.title, type: q.type,
    statement: q.statement, objective: q.objective, concept: q.concept,
    inputFormat: q.input_format, outputFormat: q.output_format, constraints: q.constraints,
    complexity: q.complexity, starterCode: q.starter_code,
    edgeCases: JSON.parse(q.edge_cases || '[]'), tags: JSON.parse(q.tags || '[]'),
    examples, hints, publicTests,
    totalHints: hints.length,
    requirements: describeRequirements(deriveRequirements(q)),
    verified: Boolean(q.verified),
    progress: progressRow,
    draft: draft ? draft.code : null,
  });
});

// =====================================================================
// HINTS & SOLUTION
// =====================================================================
router.post('/hints/:questionId', auth.requireAuth, (req, res) => {
  const { index } = req.body || {};
  const qId = String(req.params.questionId);
  const hints = Q.hints.all(qId);
  if (!hints.length) return res.status(404).json({ error: 'No hints for this question' });
  const i = Math.max(0, Math.min(parseInt(index ?? 0, 10), hints.length - 1));
  const record = getProgressStmt().get(req.user.id, qId);
  if (!record) {
    db.prepare('INSERT INTO progress (user_id, question_id, status, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING')
      .run(req.user.id, qId, 'attempted', Date.now());
  }
  res.json({ index: i, text: hints[i].text, total: hints.length });
});

router.get('/solution/:questionId', auth.requireAuth, (req, res) => {
  const qId = String(req.params.questionId);
  const solution = curriculum.selectSolution(qId, req.user.id);
  if (!solution) return res.status(404).json({ error: 'No solution stored for this question' });
  // Record that the student revealed the solution. The response is still
  // curriculum-aware: the recommended answer is the simplest one whose
  // concepts the learner has already reached.
  db.prepare(`INSERT INTO progress (user_id, question_id, status, updated_at) VALUES (?, ?, 'revealed_solution', ?)
    ON CONFLICT(user_id, question_id) DO NOTHING`).run(req.user.id, qId, Date.now());
  res.json(solution);
});

// =====================================================================
// LANGUAGE SERVICES (real completion / navigation)
// =====================================================================
function completionLimit(req, res, kind) {
  const limit = LIMITS.completionPerUser();
  const rl = rateLimit(`completion:${kind}:${req.user.id}`, limit.limit, limit.windowMs);
  if (rl.allowed) return true;
  res.status(429).json({ error: 'Completion limit reached. Pause for a moment and try again.' });
  return false;
}

router.post('/ide/complete', auth.requireAuth, async (req, res) => {
  if (!completionLimit(req, res, 'complete')) return;
  try {
    const result = await completion.complete(req.body || {});
    res.json(result);
  } catch (err) {
    console.error('completion route error:', err);
    res.status(500).json({ ok: false, engine: 'unknown', error: 'Completion service error.' });
  }
});

router.post('/ide/definition', auth.requireAuth, async (req, res) => {
  if (!completionLimit(req, res, 'definition')) return;
  try {
    const result = await completion.definition(req.body || {});
    res.json(result);
  } catch (err) {
    console.error('definition route error:', err);
    res.status(500).json({ ok: false, engine: 'unknown', error: 'Navigation service error.' });
  }
});

router.get('/ide/status', auth.requireAuth, async (req, res) => {
  try {
    const result = await completion.status({ fresh: req.query.fresh === '1' });
    res.json(result);
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Language service status unavailable.' });
  }
});

// =====================================================================
// EXECUTION & TEST EVALUATION
// =====================================================================
router.post('/execute', auth.requireAuth, async (req, res) => {
  const rl = rateLimit(`exec:${req.user.id}`, LIMITS.executePerUser().limit, LIMITS.executePerUser().windowMs);
  if (!rl.allowed) return res.status(429).json({ error: 'Execution limit reached (60 per 5 min). Rest a moment.' });

  const { questionId, code, input = '' } = req.body || {};
  if (!code || typeof code !== 'string') return res.status(400).json({ error: 'No code to execute.' });

  let languageId = 'java';
  if (questionId) {
    const q = Q.full.get(String(questionId));
    if (!q) return res.status(404).json({ error: 'Question not found' });
    const topic = TOPICS.get.get(q.topic_id);
    languageId = topic.language_id;
    // Save draft on run (autosave assist) — never overwrites newer server draft
    try { upsertDraft.run(req.user.id, q.id, code, Date.now()); } catch (_) {}
  }

  try {
    const result = await executor.executeOnce(languageId, code, String(input || ''));
    res.json({
      ok: result.ok,
      status: result.status,
      compileError: result.compileError,
      stdout: result.stdout,
      stderr: result.stderr,
      diagnostics: result.diagnostics || [],
      timedOut: Boolean(result.timedOut),
      durationMs: result.durationMs,
      executionMode: result.executionMode || 'local',
    });
  } catch (err) {
    if (isExecutionBusy(err)) return respondExecutionBusy(res);
    console.error('execute route error:', err);
    res.status(500).json({ error: 'Execution service error', detail: String(err.message).slice(0, 300) });
  }
});

/**
 * Create an interactive execution session. The actual program is started
 * asynchronously; the client observes it over the SSE stream and writes stdin
 * with the /input endpoint. The legacy POST /execute endpoint below remains
 * available for mobile clients and for callers that already know all input.
 */
router.post('/execute/sessions', auth.requireAuth, async (req, res) => {
  const rl = rateLimit(`exec:${req.user.id}`, LIMITS.executePerUser().limit, LIMITS.executePerUser().windowMs);
  if (!rl.allowed) return res.status(429).json({ error: 'Execution limit reached (60 per 5 min). Rest a moment.' });

  const body = req.body || {};
  let languageId;
  let files;
  let entryPath;
  let source;
  const meta = {};

  try {
    if (body.workspaceId) {
      const snapshot = Object.prototype.hasOwnProperty.call(body, 'files') ? body.files : null;
      const payload = workspaceStore.executionPayload(
        req.user.id, String(body.workspaceId), body.fileId || null, snapshot,
      );
      if (payload.error) return res.status(payload.status || 400).json({ error: payload.error });
      languageId = payload.workspace.languageId;
      files = payload.files;
      entryPath = payload.entry.path;
      source = payload.snapshot ? 'editor-snapshot' : 'saved-workspace';
      meta.workspaceId = payload.workspace.id;
      meta.questionId = payload.workspace.questionId || null;
    } else if (body.questionId) {
      const q = Q.full.get(String(body.questionId));
      if (!q) return res.status(404).json({ error: 'Question not found' });
      const topic = TOPICS.get.get(q.topic_id);
      if (!topic) return res.status(404).json({ error: 'Question topic not found' });
      if (typeof body.code !== 'string' || !body.code.trim()) {
        return res.status(400).json({ error: 'No code to execute.' });
      }
      if (Buffer.byteLength(body.code, 'utf8') > 64 * 1024) {
        return res.status(413).json({ error: 'Code is too large to execute (64 KB limit).' });
      }
      languageId = topic.language_id;
      entryPath = workspaceStore.initialPathFor(languageId, body.code);
      files = [{ path: entryPath, content: body.code }];
      source = 'question-editor';
      meta.questionId = q.id;
    } else {
      languageId = String(body.languageId || '');
      if (!executor.LANG_CONFIG[languageId]) return res.status(400).json({ error: 'Unsupported language.' });
      if (typeof body.code !== 'string' || !body.code.trim()) {
        return res.status(400).json({ error: 'No code to execute.' });
      }
      if (Buffer.byteLength(body.code, 'utf8') > 64 * 1024) {
        return res.status(413).json({ error: 'Code is too large to execute (64 KB limit).' });
      }
      entryPath = workspaceStore.initialPathFor(languageId, body.code);
      files = [{ path: entryPath, content: body.code }];
      source = 'code';
    }

    if (Object.prototype.hasOwnProperty.call(body, 'files') && !body.workspaceId) {
      return res.status(400).json({ error: 'Multi-file execution requires a workspaceId so every path can be validated.' });
    }
    if (body.input != null && typeof body.input !== 'string') {
      return res.status(400).json({ error: 'Preloaded stdin must be a string.' });
    }
    if (typeof body.input === 'string' && Buffer.byteLength(body.input, 'utf8') > 64 * 1024) {
      return res.status(413).json({ error: 'Preloaded stdin is too large (64 KB limit).' });
    }

    const created = executionSessions.createSession({
      userId: req.user.id,
      languageId,
      files,
      entryPath,
      input: typeof body.input === 'string' ? body.input : '',
      source,
      meta,
    });
    if (created.error) return res.status(created.status || 400).json({ error: created.error });
    return res.status(201).json({
      sessionId: created.sessionId,
      streamUrl: `/api/execute/sessions/${created.sessionId}/stream`,
      timeoutMs: created.timeoutMs,
      source,
    });
  } catch (err) {
    console.error('create execution session error:', err);
    return res.status(500).json({ error: 'Could not start the execution session.', detail: String(err.message).slice(0, 300) });
  }
});

router.get('/execute/sessions/:sessionId/stream', auth.requireAuth, (req, res) => {
  const session = executionSessions.getSessionForUser(req.params.sessionId, req.user.id);
  if (!session) return res.status(404).json({ error: 'Execution session not found.' });
  executionSessions.attachStream(session, req, res);
});

router.post('/execute/sessions/:sessionId/input', auth.requireAuth, (req, res) => {
  const session = executionSessions.getSessionForUser(req.params.sessionId, req.user.id);
  if (!session) return res.status(404).json({ error: 'Execution session not found.' });
  const body = req.body || {};
  if (typeof body.data !== 'string') return res.status(400).json({ error: 'Input must be a string.' });
  const result = executionSessions.sendInput(session, body.data);
  if (result.error) return res.status(result.status || 400).json({ error: result.error });
  return res.json({ ok: true });
});

router.post('/execute/sessions/:sessionId/eof', auth.requireAuth, (req, res) => {
  const session = executionSessions.getSessionForUser(req.params.sessionId, req.user.id);
  if (!session) return res.status(404).json({ error: 'Execution session not found.' });
  const result = executionSessions.sendEof(session);
  if (result.error) return res.status(result.status || 400).json({ error: result.error });
  return res.json({ ok: true });
});

router.post('/execute/sessions/:sessionId/cancel', auth.requireAuth, (req, res) => {
  const session = executionSessions.getSessionForUser(req.params.sessionId, req.user.id);
  if (!session) return res.status(404).json({ error: 'Execution session not found.' });
  const result = executionSessions.cancelSession(session);
  if (result.error) return res.status(result.status || 400).json({ error: result.error });
  return res.json({ ok: true });
});

router.post('/submit', auth.requireAuth, async (req, res) => {
  const rl = rateLimit(`exec:${req.user.id}`, LIMITS.executePerUser().limit, LIMITS.executePerUser().windowMs);
  if (!rl.allowed) return res.status(429).json({ error: 'Execution limit reached (60 per 5 min). Rest a moment.' });

  const { questionId, code } = req.body || {};
  if (!questionId || !code) return res.status(400).json({ error: 'questionId and code are required.' });

  const q = Q.full.get(String(questionId));
  if (!q) return res.status(404).json({ error: 'Question not found' });
  const tests = Q.allTests.all(q.id);
  if (!tests.length) return res.status(400).json({ error: 'This question has no evaluation tests configured.' });
  const topic = TOPICS.get.get(q.topic_id);
  const languageId = topic.language_id;
  const questionRequirements = deriveRequirements(q);

  try {
    const result = await executor.runSubmission(languageId, code, tests, questionRequirements);

    // Persist submission (full detail server-side). The DB has a legacy,
    // narrower status CHECK, so map canonical evaluator verdicts onto it.
    const dbStatus = DB_SUBMISSION_STATUS[result.status] || 'error';
    const errText = result.stderr || '';
    const submissionId = db.prepare('INSERT INTO submissions (user_id, question_id, language_id, code, status, passed, total, output, error, duration_ms, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)')
      .run(req.user.id, q.id, languageId, code, dbStatus, result.passed, result.total, JSON.stringify(result.results).slice(0, 60_000), errText.slice(0, 8000), result.durationMs, Date.now()).lastInsertRowid;

    // Update progress: keep 'completed' if it was already; else set by result
    let status = 'attempted';
    if (result.status === 'accepted') status = 'completed';
    const now = Date.now();
    upsertProgress.run(req.user.id, q.id, status, result.passed, result.total,
      result.status === 'accepted' ? now : null, now);

    // Response: public (non-hidden) test details only — input, expected, actual masked for hidden.
    const cases = result.results.map((r) => ({
      pass: r.pass,
      status: r.status,
      input: r.hidden ? null : r.input,
      expected: r.hidden ? null : r.expected,
      actual: r.hidden ? null : (r.actual || '').slice(0, 8000),
      hidden: Boolean(r.hidden),
      runtimeError: Boolean(r.runtimeError),
      memoryExceeded: Boolean(r.memoryExceeded),
      outputLimit: Boolean(r.outputLimit),
      timedOut: Boolean(r.timedOut),
    }));
    const failureDetail = executor.publicFailureDetail(result);
    res.json({
      submissionId,
      status: result.status,
      passed: result.passed,
      total: result.total,
      compileError: result.status === 'compile_error',
      runtimeError: result.status === 'runtime_error',
      memoryExceeded: result.status === 'memory_limit_exceeded',
      outputLimit: Boolean(result.outputLimit),
      timedOut: result.status === 'time_limit_exceeded',
      stderr: failureDetail,
      diagnostics: result.diagnostics || [],
      requirementErrors: result.requirementErrors || [],
      durationMs: result.durationMs,
      executionMode: result.executionMode || 'local',
      coverage: result.coverage || null,
      summary: result.summary || '',
      cases,
    });
  } catch (err) {
    if (isExecutionBusy(err)) return respondExecutionBusy(res);
    console.error('submit route error:', err);
    // Do NOT fake success: explicit error state.
    insertSubmission.run(req.user.id, q.id, languageId, code, 'error', null, tests.length, null, String(err.message).slice(0, 2000), null, Date.now());
    res.status(500).json({ error: 'Evaluation service error', detail: String(err.message || err).slice(0, 300) });
  }
});

// =====================================================================
// DRAFTS (autosave — save every dirty minute)
// =====================================================================
router.put('/drafts/:questionId', auth.requireAuth, (req, res) => {
  const { code } = req.body || {};
  if (typeof code !== 'string') return res.status(400).json({ error: 'code required' });
  try {
    upsertDraft.run(req.user.id, String(req.params.questionId), code, Date.now());
    res.json({ saved: true, at: Date.now() });
  } catch (err) {
    console.error('draft save failed:', err.message);
    res.status(500).json({ saved: false, error: 'Save failed — your draft was NOT saved.' });
  }
});

router.get('/drafts/:questionId', auth.requireAuth, (req, res) => {
  const row = getDraft.get(req.user.id, String(req.params.questionId));
  res.json({ code: row ? row.code : null, updatedAt: row ? row.updated_at : null });
});

// =====================================================================
// MULTI-FILE WORKSPACES
// Every route is scoped to req.user.id. Paths and Java class/file names are
// validated by backend/src/workspace.js before anything is stored.
// =====================================================================
router.get('/workspaces', auth.requireAuth, (req, res) => {
  res.json({ workspaces: workspaceStore.listWorkspaces(req.user.id) });
});

router.get('/workspaces/question/:questionId', auth.requireAuth, (req, res) => {
  const qId = String(req.params.questionId);
  if (!Q.full.get(qId)) return res.status(404).json({ error: 'Question not found' });
  try {
    const workspace = workspaceStore.getOrCreateForQuestion(req.user.id, qId);
    if (!workspace) return res.status(404).json({ error: 'Question not found' });
    res.json({ workspace });
  } catch (err) {
    console.error('workspace create failed:', err.message);
    res.status(500).json({ error: 'Could not open the project workspace.' });
  }
});

router.get('/workspaces/:workspaceId', auth.requireAuth, (req, res) => {
  const workspace = workspaceStore.getWorkspace(req.user.id, req.params.workspaceId);
  if (!workspace) return res.status(404).json({ error: 'Workspace not found.' });
  res.json({ workspace });
});

router.post('/workspaces', auth.requireAuth, (req, res) => {
  const body = req.body || {};
  const languageId = String(body.languageId || '');
  if (!workspaceStore.LANGUAGE_RULES[languageId]) return res.status(400).json({ error: 'Unsupported language.' });
  const name = String(body.name || '').trim();
  if (!name || name.length > 120) return res.status(400).json({ error: 'Give the project a name (1-120 characters).' });
  let questionId = body.questionId ? String(body.questionId) : null;
  if (questionId) {
    const q = Q.full.get(questionId);
    if (!q) return res.status(404).json({ error: 'Question not found' });
    const topic = TOPICS.get.get(q.topic_id);
    if (topic?.language_id !== languageId) return res.status(400).json({ error: 'Project language must match the question language.' });
  }
  try {
    const workspace = workspaceStore.createWorkspace({
      userId: req.user.id,
      questionId,
      name,
      languageId,
      initialPath: body.initialPath || workspaceStore.LANGUAGE_RULES[languageId].defaultName,
      initialContent: typeof body.content === 'string' ? body.content : '',
    });
    res.status(201).json({ workspace });
  } catch (err) {
    res.status(400).json({ error: err.message || 'Could not create the project.' });
  }
});

router.post('/workspaces/:workspaceId/files', auth.requireAuth, (req, res) => {
  const body = req.body || {};
  const result = workspaceStore.addFile(req.user.id, req.params.workspaceId, {
    path: body.path, content: typeof body.content === 'string' ? body.content : '',
  });
  if (result.error) return res.status(result.status || 400).json({ error: result.error, publicType: result.publicType, expectedName: result.expectedName });
  res.status(201).json(result);
});

router.put('/workspaces/:workspaceId/files/:fileId', auth.requireAuth, (req, res) => {
  const body = req.body || {};
  const result = workspaceStore.updateFile(req.user.id, req.params.workspaceId, req.params.fileId, {
    path: body.path, content: body.content,
  });
  if (result.error) return res.status(result.status || 400).json({ error: result.error, publicType: result.publicType, expectedName: result.expectedName });
  // Keep the legacy draft row in sync for mobile/older clients. Only the entry
  // file is mirrored; multi-file projects still live in workspace_files.
  const ws = result.workspace;
  if (ws?.questionId && ws.entryFileId === result.file.id) {
    try { upsertDraft.run(req.user.id, ws.questionId, result.file.content, Date.now()); } catch (_) {}
  }
  res.json(result);
});

router.delete('/workspaces/:workspaceId/files/:fileId', auth.requireAuth, (req, res) => {
  const result = workspaceStore.deleteFile(req.user.id, req.params.workspaceId, req.params.fileId);
  if (result.error) return res.status(result.status || 400).json({ error: result.error });
  res.json(result);
});

router.post('/workspaces/:workspaceId/entry', auth.requireAuth, (req, res) => {
  const result = workspaceStore.setEntry(req.user.id, req.params.workspaceId, (req.body || {}).fileId);
  if (result.error) return res.status(result.status || 400).json({ error: result.error });
  res.json(result);
});

router.post('/workspaces/:workspaceId/execute', auth.requireAuth, async (req, res) => {
  const rl = rateLimit(`exec:${req.user.id}`, LIMITS.executePerUser().limit, LIMITS.executePerUser().windowMs);
  if (!rl.allowed) return res.status(429).json({ error: 'Execution limit reached (60 per 5 min). Rest a moment.' });
  const body = req.body || {};
  const snapshot = Object.prototype.hasOwnProperty.call(body, 'files') ? body.files : null;
  const payload = workspaceStore.executionPayload(req.user.id, req.params.workspaceId, body.fileId || null, snapshot);
  if (payload.error) return res.status(payload.status || 400).json({ error: payload.error });
  try {
    const result = await executor.executeOnceFiles(
      payload.workspace.languageId,
      payload.files,
      payload.entry.path,
      String(body.input || ''),
    );
    res.json({
      ok: result.ok,
      status: result.status,
      compileError: result.compileError,
      stdout: result.stdout,
      stderr: result.stderr,
      diagnostics: result.diagnostics || [],
      timedOut: Boolean(result.timedOut),
      durationMs: result.durationMs,
      executionMode: result.executionMode || 'local',
      entryPath: payload.entry.path,
      source: payload.snapshot ? 'editor-snapshot' : 'saved-workspace',
    });
  } catch (err) {
    if (isExecutionBusy(err)) return respondExecutionBusy(res);
    console.error('workspace execute route error:', err);
    res.status(500).json({ error: 'Execution service error', detail: String(err.message).slice(0, 300) });
  }
});

router.post('/workspaces/:workspaceId/submit', auth.requireAuth, async (req, res) => {
  const rl = rateLimit(`exec:${req.user.id}`, LIMITS.executePerUser().limit, LIMITS.executePerUser().windowMs);
  if (!rl.allowed) return res.status(429).json({ error: 'Execution limit reached (60 per 5 min). Rest a moment.' });
  const body = req.body || {};
  const snapshot = Object.prototype.hasOwnProperty.call(body, 'files') ? body.files : null;
  const payload = workspaceStore.executionPayload(req.user.id, req.params.workspaceId, body.fileId || null, snapshot);
  if (payload.error) return res.status(payload.status || 400).json({ error: payload.error });
  if (!payload.workspace.questionId) return res.status(400).json({ error: 'This project is not linked to a question.' });
  const q = Q.full.get(payload.workspace.questionId);
  if (!q) return res.status(404).json({ error: 'Question not found' });
  const topic = TOPICS.get.get(q.topic_id);
  try {
    return await evaluateAndRespond(req, res, {
      q,
      languageId: topic.language_id,
      code: payload.entry.content,
      files: payload.files,
      entryPath: payload.entry.path,
    });
  } catch (err) {
    if (isExecutionBusy(err)) return respondExecutionBusy(res);
    console.error('workspace submit route error:', err);
    res.status(500).json({ error: 'Evaluation service error', detail: String(err.message || err).slice(0, 300) });
  }
});

// =====================================================================
// QUIZ GAME
// =====================================================================
router.get('/quiz/catalog', auth.requireAuth, (req, res) => {
  res.json(quiz.catalog());
});

router.get('/quiz/questions', auth.requireAuth, (req, res) => {
  const mode = String(req.query.mode || 'test');
  const language = String(req.query.language || '');
  const level = req.query.level == null || req.query.level === '' ? null : Number(req.query.level);
  const topic = String(req.query.topic || '');
  const type = String(req.query.type || '');
  const count = req.query.count ? Number(req.query.count) : 10;
  const payload = quiz.getQuestions({
    mode, language, level, topic, count,
    types: type ? [type] : null,
  });
  if (payload.error) return res.status(404).json({ error: payload.error });
  if (!payload.questions.length) return res.status(404).json({ error: 'No quiz questions match that choice yet.' });
  res.json(payload);
});

router.post('/quiz/check', auth.requireAuth, (req, res) => {
  const body = req.body || {};
  const result = quiz.checkAnswer({
    questionId: body.questionId,
    answer: body.answer,
    mode: String(body.mode || 'practice'),
  });
  if (result.error) return res.status(400).json({ error: result.error });
  res.json(result);
});

router.get('/quiz/hint', auth.requireAuth, (req, res) => {
  const result = quiz.hintFor({
    questionId: String(req.query.questionId || ''),
    mode: String(req.query.mode || 'practice'),
  });
  if (result.error) return res.status(400).json({ error: result.error });
  res.json(result);
});

router.post('/quiz/submit', auth.requireAuth, (req, res) => {
  const rl = rateLimit(`quiz:${req.user.id}`, 40, 10 * 60 * 1000);
  if (!rl.allowed) return res.status(429).json({ error: 'Quiz limit reached. Try again later.' });
  const body = req.body || {};
  const result = quiz.gradeAttempt(req.user.id, {
    mode: String(body.mode || 'test'),
    language: String(body.language || ''),
    level: body.level == null || body.level === '' ? null : Number(body.level),
    topic: String(body.topic || ''),
    answers: body.answers,
    durationMs: body.durationMs,
  });
  if (result.error) return res.status(400).json({ error: result.error });
  res.json(result);
});

router.get('/quiz/attempts/:attemptId', auth.requireAuth, (req, res) => {
  const attempt = quiz.getAttempt(req.user.id, req.params.attemptId);
  if (!attempt) return res.status(404).json({ error: 'Quiz attempt not found.' });
  res.json(attempt);
});

router.get('/quiz/stats', auth.requireAuth, (req, res) => {
  res.json(quiz.stats(req.user.id));
});

// =====================================================================
// PROGRESS / BOOKMARKS / PROFILE
// =====================================================================
router.get('/progress/mine', auth.requireAuth, (req, res) => {
  const rows = db.prepare(`
    SELECT p.question_id AS questionId, p.status, p.attempts, p.best_passes AS bestPasses,
           p.total_tests AS totalTests, p.completed_at AS completedAt,
           q.title, q.level AS qLevel
    FROM progress p JOIN questions q ON q.id = p.question_id
    WHERE p.user_id = ? ORDER BY p.updated_at DESC LIMIT 500`).all(req.user.id);
  res.json(rows);
});

router.post('/bookmarks/:questionId', auth.requireAuth, (req, res) => {
  const qId = String(req.params.questionId);
  if (!Q.full.get(qId)) return res.status(404).json({ error: 'Question not found' });
  bookmarksToggle.run(req.user.id, qId, Date.now());
  res.json({ bookmarked: true });
});

router.delete('/bookmarks/:questionId', auth.requireAuth, (req, res) => {
  bookmarksDelete.run(req.user.id, String(req.params.questionId));
  res.json({ bookmarked: false });
});

router.get('/bookmarks', auth.requireAuth, (req, res) => {
  const rows = db.prepare(`
    SELECT q.id, q.title, q.level, t.name AS topicName, t.id AS topicId, l.id AS languageId
    FROM bookmarks b
    JOIN questions q ON q.id = b.question_id
    JOIN topics t ON t.id = q.topic_id
    JOIN languages l ON l.id = t.language_id
    WHERE b.user_id = ? ORDER BY b.created_at DESC`).all(req.user.id);
  res.json(rows);
});

router.get('/profile', auth.requireAuth, (req, res) => {
  const completed = db.prepare(`SELECT COUNT(*) AS n FROM progress WHERE user_id = ? AND status = 'completed'`).get(req.user.id);
  const attempted = db.prepare(`SELECT COUNT(*) AS n FROM progress WHERE user_id = ? AND user_id NOT LIKE '' `).get(req.user.id);
  const byLanguage = db.prepare(`
    SELECT l.id AS language, l.name AS languageName,
           SUM(CASE WHEN p.status = 'completed' THEN 1 ELSE 0 END) AS completed,
           COUNT(*) AS attempted
    FROM progress p JOIN questions q ON q.id = p.question_id
    JOIN topics t ON t.id = q.topic_id JOIN languages l ON l.id = t.language_id
    WHERE p.user_id = ? GROUP BY l.id`).all(req.user.id);
  const recent = db.prepare(`
    SELECT s.id, s.question_id AS questionId, s.status, s.passed, s.total, s.created_at AS createdAt,
           q.title, t.id AS topicId
    FROM submissions s JOIN questions q ON q.id = s.question_id JOIN topics t ON t.id = q.topic_id
    WHERE s.user_id = ? ORDER BY s.created_at DESC LIMIT 20`).all(req.user.id);
  const totals = db.prepare(`
    SELECT COUNT(*) AS totalQuestions FROM questions q
    JOIN topics t ON t.id = q.topic_id`).get();
  res.json({
    user: req.user,
    completed: completed.n,
    attempted: attempted.n,
    totalQuestions: totals.totalQuestions,
    byLanguage,
    recent,
  });
});

// =====================================================================
// AI ASSISTANT
// =====================================================================
router.post('/ai/help', auth.requireAuth, async (req, res) => {
  const rl = rateLimit(`ai:${req.user.id}`, LIMITS.aiPerUser().limit, LIMITS.aiPerUser().windowMs);
  if (!rl.allowed) return res.status(429).json({ error: 'AI assistant limit reached (messages per 10 minutes).' });

  const { questionId, messages = [], compilerError, runtimeError, failedTests, uiLang = 'en' } = req.body || {};
  if (!Array.isArray(messages)) return res.status(400).json({ error: 'messages must be an array' });

  let q = null, topic = null, lang = null;
  if (questionId) {
    q = Q.full.get(String(questionId));
    if (!q) return res.status(404).json({ error: 'Question not found' });
    topic = TOPICS.get.get(q.topic_id);
    lang = LANGS.get.get(topic.language_id);
  }
  const hints = q ? Q.hints.all(q.id).map((h) => h.text) : [];

  const result = await ai.help({
    messages,
    compilerError: compilerError ? String(compilerError).slice(0, 4000) : null,
    runtimeError: runtimeError ? String(runtimeError).slice(0, 4000) : null,
    failedTests: Array.isArray(failedTests) ? failedTests.slice(0, 5).map((t) => ({ input: t.input, expected: t.expected, actual: t.actual, hidden: !!t.hidden })) : null,
    hints, uiLang,
    language: lang ? lang.name : 'unknown',
    questionTitle: q ? q.title : '',
    statement: q ? q.statement : '',
    objective: q ? q.objective : '',
    userCode: (req.body && req.body.userCode) ? String(req.body.userCode).slice(0, 4000) : null,
  });
  res.status(result.statusCode).json(result.body);
});

// =====================================================================
// ADMIN  (role checked on backend)
// =====================================================================
const { requireAdmin } = auth;

router.get('/admin/stats', requireAdmin, (req, res) => {
  const perLanguage = db.prepare(`
    SELECT l.name, COUNT(*) AS questions, SUM(q.verified) AS verified
    FROM questions q JOIN topics t ON t.id = q.topic_id JOIN languages l ON l.id = t.language_id
    GROUP BY l.id`).all();
  const perTopic = db.prepare(`
    SELECT t.id AS topicId, t.name, l.id AS language, COUNT(*) AS questions, SUM(q.verified) AS verified
    FROM questions q JOIN topics t ON t.id = q.topic_id JOIN languages l ON l.id = t.language_id
    GROUP BY t.id ORDER BY l.sort_order, t.sort_order`).all();
  const users = db.prepare('SELECT COUNT(*) AS n FROM users').get();
  const submissions = db.prepare('SELECT COUNT(*) AS n FROM submissions').get();
  res.json({ perLanguage, perTopic, users: users.n, submissions: submissions.n });
});

router.post('/admin/import', requireAdmin, (req, res) => {
  try {
    const result = importAll();
    res.json({ ok: true, imported: result });
  } catch (err) {
    res.status(500).json({ ok: false, error: String(err.message) });
  }
});

router.post('/admin/import-topic', requireAdmin, (req, res) => {
  try {
    const file = String(req.body?.file || '');
    // Path-confined import: resolve inside BANK_DIR only (blocks traversal).
    const resolved = path.resolve(import_dir.BANK_DIR, file);
    if (!resolved.startsWith(import_dir.BANK_DIR) || !resolved.endsWith('.json')) {
      return res.status(400).json({ error: 'bad file param' });
    }
    const result = importTopicFile(resolved);
    res.json({ ok: true, result });
  } catch (err) {
    res.status(400).json({ ok: false, error: String(err.message) });
  }
});

router.get('/admin/questions', requireAdmin, (req, res) => {
  const q = String(req.query.search || '').trim();
  const parsedLimit = parseInt(req.query.limit || '50', 10);
  const limit = Number.isFinite(parsedLimit) ? Math.max(1, Math.min(parsedLimit, 200)) : 50;
  const rows = db.prepare(`SELECT id, title, topic_id, level, seq, verified, version, updated_at FROM questions
    WHERE (? = '' OR title LIKE ? OR id LIKE ?) ORDER BY updated_at DESC LIMIT ?`)
    .all(q, `%${q}%`, `%${q}%`, limit);
  res.json(rows);
});

// ---------------------------------------------------------------------
// Admin question CRUD
//
// The JSON bank remains the canonical, verification-backed source. Admin
// edits are persisted to SQLite, mark the row unverified, and are audited.
// Re-importing the canonical topic file intentionally replaces local edits.
// Hidden tests are returned only by this admin-only detail endpoint.
// ---------------------------------------------------------------------
const ADMIN_TYPES = new Set(['coding', 'predict_output', 'debug', 'complete_code', 'mcq', 'concept', 'practical']);

class AdminInputError extends Error {
  constructor(message, status = 400) { super(message); this.status = status; }
}

function adminStr(value, field, { required = false, max = 20000, trim = true, fallback = '' } = {}) {
  let v = value === undefined || value === null ? fallback : value;
  if (typeof v !== 'string') throw new AdminInputError(`${field} must be text.`);
  v = trim ? v.trim() : v;
  if (required && !v) throw new AdminInputError(`${field} is required.`);
  if (v.length > max) throw new AdminInputError(`${field} is too long (max ${max} characters).`);
  return v;
}

function adminInt(value, field, { min = -Infinity, max = Infinity, fallback } = {}) {
  const candidate = value === undefined || value === null || value === '' ? fallback : Number(value);
  if (!Number.isInteger(candidate)) throw new AdminInputError(`${field} must be a whole number.`);
  if (candidate < min || candidate > max) throw new AdminInputError(`${field} must be between ${min} and ${max}.`);
  return candidate;
}

function adminArray(value, field) {
  if (typeof value === 'string') {
    if (!value.trim()) return [];
    try { value = JSON.parse(value); }
    catch (_) { throw new AdminInputError(`${field} must be valid JSON.`); }
  }
  if (!Array.isArray(value)) throw new AdminInputError(`${field} must be an array.`);
  return value;
}

function adminStringList(value, field, maxItems = 50, maxLen = 500) {
  const rows = adminArray(value, field);
  if (rows.length > maxItems) throw new AdminInputError(`${field} has too many entries (max ${maxItems}).`);
  return rows.map((row, i) => adminStr(row, `${field}[${i}]`, { max: maxLen }));
}

function adminExamples(value) {
  const rows = adminArray(value, 'examples');
  if (rows.length > 20) throw new AdminInputError('examples has too many entries (max 20).');
  return rows.map((row, i) => {
    if (!row || typeof row !== 'object' || Array.isArray(row)) throw new AdminInputError(`examples[${i}] must be an object.`);
    return {
      input: adminStr(row.input, `examples[${i}].input`, { max: 5000 }),
      output: adminStr(row.output, `examples[${i}].output`, { max: 5000 }),
      explanation: adminStr(row.explanation, `examples[${i}].explanation`, { max: 5000 }),
    };
  });
}

function adminTests(value) {
  const rows = adminArray(value, 'tests');
  if (rows.length > 30) throw new AdminInputError('tests has too many entries (max 30).');
  return rows.map((row, i) => {
    if (!row || typeof row !== 'object' || Array.isArray(row)) throw new AdminInputError(`tests[${i}] must be an object.`);
    const output = row.output ?? row.expectedOutput ?? row.expected_output;
    return {
      input: adminStr(row.input, `tests[${i}].input`, { max: 5000 }),
      output: adminStr(output, `tests[${i}].output`, { max: 5000 }),
      hidden: row.hidden === true || row.hidden === 1 || row.hidden === '1' || row.hidden === 'true',
    };
  });
}

function adminSolution(value) {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value === 'string') {
    try { value = JSON.parse(value); }
    catch (_) { throw new AdminInputError('solution must be valid JSON.'); }
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new AdminInputError('solution must be an object.');
  const code = adminStr(value.code, 'solution.code', { max: 100000, trim: false });
  if (!code.trim()) return null;
  return {
    code,
    explanationEn: adminStr(value.explanationEn ?? value.explanation_en, 'solution.explanationEn', { max: 30000 }),
    explanationHi: adminStr(value.explanationHi ?? value.explanation_hi, 'solution.explanationHi', { max: 30000 }),
  };
}

function adminSource(value) {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value === 'string') {
    try { value = JSON.parse(value); }
    catch (_) { throw new AdminInputError('source must be valid JSON.'); }
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new AdminInputError('source must be an object.');
  const out = {};
  for (const key of ['title', 'url', 'licence', 'note']) {
    if (value[key] !== undefined && value[key] !== null && value[key] !== '') {
      out[key] = adminStr(value[key], `source.${key}`, { max: 1000 });
    }
  }
  return Object.keys(out).length ? out : null;
}

function safeJson(value, fallback) {
  try { return value ? JSON.parse(value) : fallback; } catch (_) { return fallback; }
}

function adminQuestionDetail(questionId) {
  const raw = Q.full.get(questionId);
  if (!raw) return null;
  const solution = Q.solution.get(questionId);
  return {
    question: {
      ...raw,
      edgeCases: safeJson(raw.edge_cases, []),
      tags: safeJson(raw.tags, []),
      source: safeJson(raw.source, null),
    },
    examples: Q.examples.all(questionId),
    hints: Q.hints.all(questionId).map((hint) => hint.text),
    tests: Q.allTests.all(questionId).map((test) => ({
      input: test.input, output: test.expected_output, hidden: !!test.hidden,
    })),
    solution: solution ? {
      code: solution.code,
      explanationEn: solution.explanation_en,
      explanationHi: solution.explanation_hi,
    } : null,
  };
}

function pickFirst(body, names, fallback) {
  for (const name of names) {
    if (Object.prototype.hasOwnProperty.call(body, name)) return body[name];
  }
  return fallback;
}

function adminQuestionData(body, existing = null) {
  const base = existing ? existing.question : {};
  const topicId = adminStr(
    pickFirst(body, ['topicId', 'topic_id'], base.topic_id),
    'topicId', { required: true, max: 120 },
  );
  if (!TOPICS.get.get(topicId)) throw new AdminInputError('Topic not found.', 404);

  const title = adminStr(pickFirst(body, ['title'], base.title), 'title', { required: true, max: 200 });
  const type = adminStr(pickFirst(body, ['type'], base.type || 'coding'), 'type', { required: true, max: 30 }).toLowerCase();
  if (!ADMIN_TYPES.has(type)) throw new AdminInputError(`type must be one of: ${[...ADMIN_TYPES].join(', ')}.`);

  const level = adminInt(pickFirst(body, ['level'], base.level ?? 1), 'level', { min: 1, max: 3 });
  const seqFallback = base.seq ?? db.prepare('SELECT COALESCE(MAX(seq), 0) + 1 AS n FROM questions WHERE topic_id = ?').get(topicId).n;
  const seq = adminInt(pickFirst(body, ['seq'], seqFallback), 'seq', { min: 1, max: 100000 });

  const statement = adminStr(
    pickFirst(body, ['statement'], base.statement),
    'statement', { required: true, max: 50000, trim: false },
  );
  const starterCode = adminStr(
    pickFirst(body, ['starterCode', 'starter_code'], base.starter_code || ''),
    'starterCode', { max: 100000, trim: false },
  );

  const examples = Object.prototype.hasOwnProperty.call(body, 'examples')
    ? adminExamples(body.examples)
    : (existing ? existing.examples : []);
  const tests = Object.prototype.hasOwnProperty.call(body, 'tests')
    ? adminTests(body.tests)
    : (existing ? existing.tests : []);
  if (!['concept', 'mcq'].includes(type) && tests.length === 0) {
    throw new AdminInputError('At least one test case is required for executable question types.');
  }
  const hints = Object.prototype.hasOwnProperty.call(body, 'hints')
    ? adminStringList(body.hints, 'hints', 10, 2000)
    : (existing ? existing.hints : []);
  const solution = Object.prototype.hasOwnProperty.call(body, 'solution')
    ? adminSolution(body.solution)
    : (existing ? existing.solution : null);
  const edgeCases = Object.prototype.hasOwnProperty.call(body, 'edgeCases')
    ? adminStringList(body.edgeCases, 'edgeCases', 50, 1000)
    : (existing ? existing.question.edgeCases : []);
  const tags = Object.prototype.hasOwnProperty.call(body, 'tags')
    ? adminStringList(body.tags, 'tags', 50, 100)
    : (existing ? existing.question.tags : []);
  const source = Object.prototype.hasOwnProperty.call(body, 'source')
    ? adminSource(body.source)
    : (existing ? existing.question.source : null);

  return {
    topicId, level, seq, title, type, statement,
    objective: adminStr(pickFirst(body, ['objective'], base.objective || ''), 'objective', { max: 5000 }) || null,
    concept: adminStr(pickFirst(body, ['concept'], base.concept || ''), 'concept', { max: 20000 }) || null,
    inputFormat: adminStr(pickFirst(body, ['inputFormat', 'input_format'], base.input_format || ''), 'inputFormat', { max: 5000 }),
    outputFormat: adminStr(pickFirst(body, ['outputFormat', 'output_format'], base.output_format || ''), 'outputFormat', { max: 5000 }),
    constraints: adminStr(pickFirst(body, ['constraints'], base.constraints || ''), 'constraints', { max: 5000 }),
    complexity: adminStr(pickFirst(body, ['complexity'], base.complexity || ''), 'complexity', { max: 1000 }) || null,
    starterCode, examples, tests, hints, solution, edgeCases, tags, source,
  };
}

const adminInsertQuestion = db.prepare(`INSERT INTO questions
  (id, topic_id, level, seq, title, type, statement, objective, concept, input_format, output_format,
   constraints, complexity, starter_code, edge_cases, tags, source, verified, version, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 1, ?, ?)`);
const adminUpdateQuestion = db.prepare(`UPDATE questions SET
  topic_id = ?, level = ?, seq = ?, title = ?, type = ?, statement = ?, objective = ?, concept = ?,
  input_format = ?, output_format = ?, constraints = ?, complexity = ?, starter_code = ?, edge_cases = ?,
  tags = ?, source = ?, verified = 0, version = version + 1, updated_at = ?
  WHERE id = ?`);
const adminDeleteExamples = db.prepare('DELETE FROM question_examples WHERE question_id = ?');
const adminDeleteTests = db.prepare('DELETE FROM test_cases WHERE question_id = ?');
const adminDeleteHints = db.prepare('DELETE FROM hints WHERE question_id = ?');
const adminDeleteSolution = db.prepare('DELETE FROM solutions WHERE question_id = ?');
const adminInsertExample = db.prepare('INSERT INTO question_examples (question_id, input, output, explanation, sort_order) VALUES (?, ?, ?, ?, ?)');
const adminInsertTest = db.prepare('INSERT INTO test_cases (question_id, input, expected_output, hidden, sort_order) VALUES (?, ?, ?, ?, ?)');
const adminInsertHint = db.prepare('INSERT INTO hints (question_id, level, text) VALUES (?, ?, ?)');
const adminInsertSolution = db.prepare('INSERT INTO solutions (question_id, code, explanation_en, explanation_hi) VALUES (?, ?, ?, ?)');
const adminAuditInsert = db.prepare('INSERT INTO admin_audit (user_id, action, question_id, detail, created_at) VALUES (?, ?, ?, ?, ?)');

function adminWriteChildren(questionId, data) {
  adminDeleteExamples.run(questionId);
  adminDeleteTests.run(questionId);
  adminDeleteHints.run(questionId);
  adminDeleteSolution.run(questionId);
  data.examples.forEach((row, i) => adminInsertExample.run(questionId, row.input, row.output, row.explanation, i));
  data.tests.forEach((row, i) => adminInsertTest.run(questionId, row.input, row.output, row.hidden ? 1 : 0, i));
  data.hints.forEach((text, i) => adminInsertHint.run(questionId, i + 1, text));
  if (data.solution) {
    adminInsertSolution.run(questionId, data.solution.code, data.solution.explanationEn, data.solution.explanationHi);
  }
}

function auditAdminQuestion(req, action, questionId, detail = {}) {
  adminAuditInsert.run(req.user.id, action, questionId, JSON.stringify(detail), Date.now());
}

function adminSlug(value) {
  return String(value || '').toLowerCase().normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 45) || 'question';
}

function adminFailure(res, err) {
  if (err instanceof AdminInputError) {
    return res.status(err.status || 400).json({ error: err.message });
  }
  if (/UNIQUE constraint failed/i.test(String(err.message))) {
    return res.status(409).json({ error: 'A question with this title already exists in that topic.' });
  }
  console.error('admin question operation failed:', err.message);
  return res.status(500).json({ error: 'Could not save the question.' });
}

router.get('/admin/questions/:questionId', requireAdmin, (req, res) => {
  const detail = adminQuestionDetail(String(req.params.questionId));
  if (!detail) return res.status(404).json({ error: 'Question not found' });
  res.json(detail);
});

router.post('/admin/questions', requireAdmin, (req, res) => {
  try {
    const data = adminQuestionData(req.body || {});
    const id = `admin-${adminSlug(data.topicId)}-${adminSlug(data.title)}-${crypto.randomBytes(3).toString('hex')}`;
    const now = Date.now();
    transaction(() => {
      adminInsertQuestion.run(
        id, data.topicId, data.level, data.seq, data.title, data.type, data.statement,
        data.objective, data.concept, data.inputFormat, data.outputFormat, data.constraints,
        data.complexity, data.starterCode, JSON.stringify(data.edgeCases), JSON.stringify(data.tags),
        JSON.stringify(data.source), now, now,
      );
      adminWriteChildren(id, data);
      auditAdminQuestion(req, 'create_question', id, { title: data.title, topicId: data.topicId });
    });
    res.status(201).json(adminQuestionDetail(id));
  } catch (err) { adminFailure(res, err); }
});

router.put('/admin/questions/:questionId', requireAdmin, (req, res) => {
  try {
    const id = String(req.params.questionId);
    const existing = adminQuestionDetail(id);
    if (!existing) return res.status(404).json({ error: 'Question not found' });
    const data = adminQuestionData(req.body || {}, existing);
    transaction(() => {
      adminUpdateQuestion.run(
        data.topicId, data.level, data.seq, data.title, data.type, data.statement,
        data.objective, data.concept, data.inputFormat, data.outputFormat, data.constraints,
        data.complexity, data.starterCode, JSON.stringify(data.edgeCases), JSON.stringify(data.tags),
        JSON.stringify(data.source), Date.now(), id,
      );
      adminWriteChildren(id, data);
      auditAdminQuestion(req, 'update_question', id, { title: data.title, topicId: data.topicId });
    });
    res.json(adminQuestionDetail(id));
  } catch (err) { adminFailure(res, err); }
});

router.delete('/admin/questions/:questionId', requireAdmin, (req, res) => {
  try {
    const id = String(req.params.questionId);
    if (!Q.full.get(id)) return res.status(404).json({ error: 'Question not found' });
    const history = db.prepare(`SELECT
      (SELECT COUNT(*) FROM progress WHERE question_id = ?) AS progress,
      (SELECT COUNT(*) FROM submissions WHERE question_id = ?) AS submissions,
      (SELECT COUNT(*) FROM bookmarks WHERE question_id = ?) AS bookmarks`).get(id, id, id);
    if (history.progress || history.submissions || history.bookmarks) {
      return res.status(409).json({
        error: 'This question has learner history and cannot be deleted. Remove it from the canonical bank instead or keep it for historical records.',
        history,
      });
    }
    transaction(() => {
      db.prepare('DELETE FROM questions WHERE id = ?').run(id);
      auditAdminQuestion(req, 'delete_question', id, { title: req.query.title || null });
    });
    res.json({ deleted: true, id });
  } catch (err) { adminFailure(res, err); }
});

module.exports = router;
