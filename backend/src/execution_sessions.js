'use strict';
/**
 * execution_sessions.js — owner-scoped interactive execution sessions.
 *
 * A session is created by POST /api/execute/sessions, then observed over
 * Server-Sent Events (GET .../stream). The browser writes stdin with
 * POST .../input, closes stdin with POST .../eof and stops the process with
 * POST .../cancel. Events are buffered so a slow or reconnecting client still
 * receives everything from the start of its own run.
 *
 * Security boundaries:
 *  - a session is visible only to the account that created it;
 *  - at most three live sessions per account and twelve globally;
 *  - stdin is capped at 64 KiB;
 *  - the underlying executor enforces compile/run timeouts, output caps,
 *    process-tree termination and a per-session temporary directory;
 *  - finished sessions are retained for 60 s, then deleted.
 */
const crypto = require('crypto');
const executor = require('./executor');

const RETAIN_FINISHED_MS = 60 * 1000;
const SESSION_TTL_MS = 6 * 60 * 1000;
const MAX_SESSIONS_PER_USER = 3;
const MAX_SESSIONS = 12;
const MAX_BUFFERED_EVENTS = 4000;
const HEARTBEAT_MS = 15000;

const sessions = new Map();

function liveSessionsFor(userId) {
  let count = 0;
  for (const session of sessions.values()) {
    if (session.userId === userId && !session.terminal) count += 1;
  }
  return count;
}

/**
 * Preloaded stdin is the equivalent of typing input and pressing Enter.
 * Token-based readers (Scanner.nextInt, cin >>, scanf) cannot finish their
 * final token until they see a delimiter, so append the missing newline.
 * An explicit newline is preserved, and the 64 KiB stdin budget still applies.
 */
function normalizePreloadInput(input) {
  const text = String(input || '').slice(0, 64 * 1024);
  if (!text || /[\r\n]$/.test(text)) return text;
  const withNewline = `${text}\n`;
  return Buffer.byteLength(withNewline, 'utf8') > 64 * 1024 ? text : withNewline;
}

function writeEvent(res, event) {
  if (res.writableEnded) return;
  try {
    res.write(`id: ${event.seq}\nevent: ${event.type}\ndata: ${JSON.stringify(event.data)}\n\n`);
  } catch (_) {
    // A dead connection is removed by its close handler.
  }
}

function append(session, type, data) {
  const event = { seq: session.seq += 1, type, data: data || {} };
  const last = session.events[session.events.length - 1];
  // Coalesce consecutive output chunks. A program that writes one character
  // at a time would otherwise create tens of thousands of buffered events.
  if (last && last.type === type && (type === 'stdout' || type === 'stderr') &&
      typeof last.data.text === 'string' && typeof event.data.text === 'string' &&
      last.data.text.length + event.data.text.length < 64 * 1024) {
    last.data.text += event.data.text;
    event.seq = session.seq;
    for (const listener of session.listeners) writeEvent(listener.res, { ...last, seq: event.seq });
    return;
  }
  session.events.push(event);
  if (session.events.length > MAX_BUFFERED_EVENTS) {
    // Keep the beginning (compile output) and the most recent events.
    session.events.splice(1, session.events.length - MAX_BUFFERED_EVENTS);
  }
  for (const listener of session.listeners) writeEvent(listener.res, event);
}

function closeListeners(session) {
  for (const listener of session.listeners) {
    clearInterval(listener.heartbeat);
    try { listener.res.end(); } catch (_) {}
  }
  session.listeners.clear();
}

function markTerminal(session, data) {
  if (session.terminal) return;
  session.terminal = true;
  session.status = data.status || 'error';
  session.finishedAt = Date.now();
  clearTimeout(session.ttl);
  // Let the client consume the final event, then close the stream.
  setTimeout(() => closeListeners(session), 250).unref?.();
  session.retainTimer = setTimeout(() => destroySession(session, 'retained-expired'), RETAIN_FINISHED_MS);
  session.retainTimer.unref?.();
}

function destroySession(session, reason) {
  if (!session) return;
  clearTimeout(session.ttl);
  clearTimeout(session.retainTimer);
  closeListeners(session);
  try { session.controller?.cleanup(); } catch (_) {}
  sessions.delete(session.id);
}

function attachStream(session, req, res) {
  res.status(200);
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();
  res.write(': PLT interactive execution stream\n\n');

  for (const event of session.events) writeEvent(res, event);

  if (session.terminal) {
    try { res.end(); } catch (_) {}
    return;
  }

  const listener = {
    res,
    heartbeat: setInterval(() => {
      if (res.writableEnded) return;
      try { res.write(': ping\n\n'); } catch (_) {}
    }, HEARTBEAT_MS),
  };
  listener.heartbeat.unref?.();
  session.listeners.add(listener);

  const detach = () => {
    clearInterval(listener.heartbeat);
    session.listeners.delete(listener);
  };
  req.on('close', detach);
  res.on('close', detach);
}

function startSession(session) {
  const { controller, promise } = executor.startInteractiveProgram(
    session.languageId,
    session.files,
    session.entryPath,
    {
      onEvent(event) {
        const { type, ...data } = event;
        append(session, type, data);
        if (type === 'started') {
          session.status = 'running';
          if (session.initialInput) {
            const input = session.initialInput;
            session.initialInput = '';
            const result = controller.sendInput(input);
            if (!result.ok) append(session, 'stderr', { text: `\n[preload input failed: ${result.error}]\n` });
          }
        } else if (type === 'end') {
          markTerminal(session, data);
        } else if (type === 'compile_error') {
          session.status = 'compile_error';
        } else if (type === 'phase' && data.phase) {
          session.status = data.phase === 'compiling' ? 'compiling' : data.phase;
        }
      },
    },
  );
  session.controller = controller;
  promise.then((result) => {
    if (!session.terminal) markTerminal(session, result || { status: 'error' });
  }).catch((err) => {
    if (session.terminal) return;
    append(session, 'stderr', { text: `\n[execution session error: ${String(err.message || err).slice(0, 400)}]\n` });
    append(session, 'exit', { status: 'error', exitCode: null, durationMs: 0 });
    append(session, 'end', { status: 'error', exitCode: null, durationMs: 0 });
    markTerminal(session, { status: 'error' });
  });
}

/**
 * Create and start a session. The caller has already validated language,
 * files and ownership. Returns { sessionId, timeoutMs } or { error, status }.
 */
function createSession({ userId, languageId, files, entryPath, input = '', source = 'workspace', meta = {} }) {
  // Finished sessions are retained briefly so a reconnecting client can replay
  // the tail of its run. They must not occupy the live-execution capacity:
  // evict the oldest finished session before refusing a new run.
  if (sessions.size >= MAX_SESSIONS) {
    const finished = [...sessions.values()]
      .filter((s) => s.terminal)
      .sort((a, b) => (a.finishedAt || 0) - (b.finishedAt || 0));
    while (sessions.size >= MAX_SESSIONS && finished.length) {
      destroySession(finished.shift(), 'capacity');
    }
  }
  if (sessions.size >= MAX_SESSIONS) {
    return { error: 'The execution service is busy. Wait for another run to finish and try again.', status: 503 };
  }
  if (liveSessionsFor(userId) >= MAX_SESSIONS_PER_USER) {
    return { error: `You already have ${MAX_SESSIONS_PER_USER} runs in progress. Stop one before starting another.`, status: 429 };
  }
  if (executor.isExecutionQueueFull()) {
    return { error: 'The execution service is busy. Wait for another run to finish and try again.', status: 503 };
  }
  const session = {
    id: crypto.randomUUID(),
    userId,
    languageId,
    files: files.map((f) => ({ path: f.path, content: f.content })),
    entryPath,
    source,
    meta,
    // Preloaded stdin represents input the learner would otherwise have typed
    // and submitted with Enter. A trailing newline is required for token-based
    // readers (Scanner.nextInt, cin >>, scanf) to finish their last token;
    // without it they block waiting for more input even though the value is
    // already complete.
    initialInput: normalizePreloadInput(input),
    seq: 0,
    events: [],
    listeners: new Set(),
    controller: null,
    status: 'queued',
    terminal: false,
    createdAt: Date.now(),
  };
  sessions.set(session.id, session);
  session.ttl = setTimeout(() => {
    append(session, 'stderr', { text: '\n[Execution session expired after 6 minutes.]\n' });
    append(session, 'end', { status: 'cancelled', exitCode: null, durationMs: 0 });
    markTerminal(session, { status: 'cancelled' });
    destroySession(session, 'ttl');
  }, SESSION_TTL_MS);
  session.ttl.unref?.();
  startSession(session);
  return { sessionId: session.id, timeoutMs: executor.INTERACTIVE_TIMEOUT_MS, status: 201 };
}

function getSessionForUser(sessionId, userId) {
  const session = sessions.get(String(sessionId || ''));
  if (!session || session.userId !== userId) return null;
  return session;
}

function sendInput(session, data) {
  if (!session || session.terminal) return { error: 'This run has finished.', status: 409 };
  const text = String(data ?? '');
  if (!text.length) return { ok: true };
  if (Buffer.byteLength(text, 'utf8') > 64 * 1024) return { error: 'Input is too large.', status: 413 };
  const result = session.controller?.sendInput(text);
  if (!result?.ok) return { error: result?.error || 'The program is not ready for input.', status: 409 };
  return { ok: true };
}

function sendEof(session) {
  if (!session || session.terminal) return { error: 'This run has finished.', status: 409 };
  const result = session.controller?.sendEof();
  if (!result?.ok) return { error: result?.error || 'Could not close stdin.', status: 409 };
  return { ok: true };
}

function cancelSession(session) {
  if (!session) return { error: 'Run not found.', status: 404 };
  if (session.terminal) return { error: 'This run has already finished.', status: 409 };
  const result = session.controller?.cancel();
  if (!result?.ok) return { error: result?.error || 'Could not stop the run.', status: 409 };
  return { ok: true };
}

function shutdownAll() {
  for (const session of [...sessions.values()]) {
    try { session.controller?.cancel(); } catch (_) {}
    destroySession(session, 'server-shutdown');
  }
}

function stats() {
  let live = 0;
  for (const session of sessions.values()) if (!session.terminal) live += 1;
  return { sessions: sessions.size, live };
}

module.exports = {
  createSession,
  getSessionForUser,
  attachStream,
  sendInput,
  sendEof,
  cancelSession,
  shutdownAll,
  stats,
  SESSION_TTL_MS,
  RETAIN_FINISHED_MS,
};
