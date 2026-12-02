'use strict';
/**
 * ai.js — AI programming assistant.
 *
 * Design:
 *  - Provider-agnostic: any OpenAI-compatible chat endpoint via env vars
 *      AI_API_BASE   e.g. https://api.openai.com/v1
 *      AI_API_KEY    e.g. sk-...
 *      AI_MODEL      e.g. gpt-4o-mini
 *  - Keys live ONLY in .env — never exposed to the client.
 *  - If no key is configured, /api/ai/help responds with a structured offline
 *    guidance payload built from question data (hints, concepts, type of error)
 *    and a `mode: "offline"` flag so the UI can say the tutor is offline —
 *    the rest of the app must keep working without AI.
 *  - The assistant is told to teach, not just hand out answers, and to
 *    distinguish real compiler/runtime errors from its own analysis.
 */
const LIMITS = { MAX_MESSAGES: 12, MAX_MSG_LEN: 4000, TIMEOUT_MS: 45_000 };

function isConfigured() {
  return Boolean(process.env.AI_API_KEY && process.env.AI_API_BASE && process.env.AI_MODEL);
}

function buildSystemPrompt({ language, questionTitle, statement, objective, hintsCount, lang /* ui lang */ }) {
  const uiLang = lang === 'hi' ? 'Hindi' : (lang === 'hinglish' ? 'Hinglish (Hindi-English mix)' : 'English');
  return [
    'You are "Logic Buddy", a patient programming tutor inside the Programming Logic Trainer app for complete beginners.',
    'Rules:',
    '1. Teach concepts and guide to the answer; do not simply hand out full solutions unless the student explicitly asks for the reference solution after many attempts.',
    '2. When compiler or runtime errors are provided, start by explaining the REAL error (that is ground truth). Otherwise clearly label your analysis as a suggestion.',
    '3. Never invent execution results, never claim to have run the student\'s code.',
    `4. Reply in language: ${uiLang}. Keep sentences short and beginner friendly. Add a tiny code fragment (2-8 lines) only when it clarifies.`,
    `5. Context: language=${language}; question="${questionTitle}"; learning objective=${objective || 'n/a'}; available progressive hints=${hintsCount}.`,
    `Problem statement (summary): ${String(statement || '').slice(0, 1200)}`,
  ].join('\n');
}

function buildContextBlock({ userCode, compilerError, runtimeError, failedTests }) {
  const parts = [];
  if (userCode) parts.push(`STUDENT CURRENT CODE:\n${String(userCode).slice(0, 4000)}`);
  if (compilerError) parts.push(`REAL COMPILER OUTPUT (ground truth):\n${String(compilerError).slice(0, 2000)}`);
  if (runtimeError) parts.push(`REAL RUNTIME OUTPUT/ERROR (ground truth):\n${String(runtimeError).slice(0, 2000)}`);
  if (failedTests && failedTests.length) {
    const visible = failedTests.filter((t) => !t.hidden).slice(0, 3);
    if (visible.length) {
      parts.push('FAILED TEST (students can see this one):\n' +
        visible.map((t) => `input=${JSON.stringify(t.input)} expected=${JSON.stringify(t.expected)} got=${JSON.stringify(String(t.actual).slice(0, 300))}`).join('\n'));
    }
  }
  return parts.join('\n\n');
}

async function fetchWithTimeout(url, options, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function callProvider(messages) {
  const base = process.env.AI_API_BASE.replace(/\/$/, '');
  const res = await fetchWithTimeout(`${base}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.AI_API_KEY}`,
    },
    body: JSON.stringify({
      model: process.env.AI_MODEL,
      messages,
      max_tokens: 900,
      temperature: 0.4,
    }),
  }, LIMITS.TIMEOUT_MS);
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`AI provider error ${res.status}: ${text.slice(0, 300)}`);
  }
  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) throw new Error('AI provider returned empty response');
  return String(content);
}

/** Offline fallback: deterministic, honest guidance using available question data. */
function offlineGuidance({ compilerError, runtimeError, failedTests, hints }) {
  const notes = [];
  if (compilerError) {
    notes.push('Your code did not compile — the messages under "Compiler" are the ground truth. Look at the FIRST error line and its line number; errors after it are often knock-on effects.');
  } else if (runtimeError) {
    notes.push('Your program ran but failed at runtime — the error text under the console output is real. Check what may be undefined/null or an out-of-range index.');
  } else if (failedTests && failedTests.length) {
    notes.push('Your code compiled and ran fine, but some tests failed. Compare your printed format (spaces, capitalisation, exact text) with the expected output shown for public tests.');
  } else {
    notes.push('Re-read the "Expected Output" carefully — beginners often pass tests by printing exactly the format asked.');
  }
  if (hints && hints.length) notes.push(`Try progressive hint 1 first: ${String(hints[0]).slice(0, 300)}`);
  return { mode: 'offline', reply: notes.join('\n\n') + '\n\n(The AI tutor is offline — no API key configured — but hints, the console and the reference solution still work.)' };
}

/**
 * handleHelp(req) -> {mode, reply}
 * messages: [{role:'user'|'assistant', content}]
 */
async function help(ctx) {
  const { messages, compilerError, runtimeError, failedTests, hints, uiLang,
    language, questionTitle, statement, objective, userCode } = ctx;
  if (!isConfigured()) {
    return { statusCode: 200, body: offlineGuidance({ compilerError, runtimeError, failedTests, hints }) };
  }
  const sys = buildSystemPrompt({ language, questionTitle, statement, objective, hintsCount: hints.length, lang: uiLang });
  const contextMsg = {
    role: 'user',
    content: buildContextBlock({ userCode, compilerError, runtimeError, failedTests }) || '(no extra context available)',
  };
  const chat = [
    { role: 'system', content: sys },
    contextMsg,
    ...messages.slice(-LIMITS.MAX_MESSAGES).map((m) => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: String(m.content || '').slice(0, LIMITS.MAX_MSG_LEN),
    })),
  ];
  try {
    const reply = await callProvider(chat);
    return { statusCode: 200, body: { mode: 'ai', reply } };
  } catch (err) {
    console.error('AI provider failed:', err.message);
    return { statusCode: 503, body: { ...offlineGuidance({ compilerError, runtimeError, failedTests, hints }), providerError: true } };
  }
}

module.exports = { help, isConfigured, LIMITS };
