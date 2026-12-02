'use strict';
/**
 * interactive_api.js — proves the real HTTP/SSE interactive execution path.
 *
 * Requires the server to be running (npm start). Uses a fresh account, so it
 * does not depend on any existing test data. Every assertion is based on
 * actual process output and exit status, never on an HTTP 200 alone.
 *
 * Run: node tests/interactive_api.js
 */
const assert = require('node:assert/strict');

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const stamp = Date.now().toString().slice(-8);
let passed = 0;
let failed = 0;

function check(condition, label) {
  if (!condition) throw new Error(`FAIL: ${label}`);
  passed += 1;
  console.log(`ok ${passed} - ${label}`);
}

async function register(suffix) {
  const username = `int${suffix}${stamp}`;
  const res = await fetch(`${BASE}/api/auth/register`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': `203.0.113.${20 + Math.floor(Math.random() * 200)}` },
    body: JSON.stringify({ username, email: `${username}@example.com`, password: 'IntPass123!' }),
  });
  if (!res.ok) throw new Error(`register failed: ${res.status} ${await res.text()}`);
  const cookie = res.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
  return { username, cookie };
}

async function createSession(cookie, body) {
  const res = await fetch(`${BASE}/api/execute/sessions`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', cookie },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch (_) {}
  return { res, data, text };
}

function parseSseBlock(block) {
  let type = 'message';
  let data = '';
  for (const line of block.split('\n')) {
    if (line.startsWith('event:')) type = line.slice(6).trim();
    else if (line.startsWith('data:')) data += line.slice(5).trim();
  }
  if (!data) return null;
  try { return { type, data: JSON.parse(data) }; } catch (_) { return null; }
}

async function streamRun(cookie, created, { inputs = [], eof = false, cancelAfterMs = null, onStarted = null } = {}) {
  const stream = await fetch(`${BASE}${created.streamUrl}`, {
    headers: { cookie, accept: 'text/event-stream' },
  });
  if (!stream.ok) throw new Error(`stream failed: ${stream.status} ${await stream.text()}`);
  const reader = stream.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let stdout = '';
  let stderr = '';
  let status = null;
  let exit = null;
  let sent = 0;
  let eofSent = false;
  let sendTimer = null;
  let fallback = null;
  let finished = false;
  const inputsSeen = [];
  const prompts = [];

  const sendNext = () => {
    if (finished || sent >= inputs.length) {
      if (!finished && eof && !eofSent) {
        eofSent = true;
        fetch(`${BASE}/api/execute/sessions/${created.sessionId}/eof`, { method: 'POST', headers: { cookie } }).catch(() => {});
      }
      return;
    }
    if (sendTimer) return;
    sendTimer = setTimeout(async () => {
      sendTimer = null;
      if (finished) return;
      const data = inputs[sent++];
      const res = await fetch(`${BASE}/api/execute/sessions/${created.sessionId}/input`, {
        method: 'POST', headers: { 'content-type': 'application/json', cookie }, body: JSON.stringify({ data }),
      });
      if (!res.ok) {
        stderr += `\n[input HTTP ${res.status}: ${await res.text()}]\n`;
      }
      scheduleFallback();
    }, 20);
  };
  const scheduleFallback = () => {
    clearTimeout(fallback);
    fallback = setTimeout(sendNext, 900);
  };

  const globalTimeout = setTimeout(() => {
    finished = true;
    fetch(`${BASE}/api/execute/sessions/${created.sessionId}/cancel`, { method: 'POST', headers: { cookie } }).catch(() => {});
  }, 30000);

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let index;
      while ((index = buffer.indexOf('\n\n')) >= 0) {
        const block = buffer.slice(0, index);
        buffer = buffer.slice(index + 2);
        const event = parseSseBlock(block);
        if (!event) continue;
        const { type, data } = event;
        if (type === 'started') {
          if (cancelAfterMs != null) setTimeout(() => {
            fetch(`${BASE}/api/execute/sessions/${created.sessionId}/cancel`, { method: 'POST', headers: { cookie } }).catch(() => {});
          }, cancelAfterMs);
          if (onStarted) onStarted(data);
          scheduleFallback();
        }
        if (type === 'stdout') stdout += data.text || '';
        if (type === 'stderr') stderr += data.text || '';
        if (type === 'compile_error') stderr += data.stderr || '';
        if (type === 'input') inputsSeen.push(data.text);
        if (type === 'awaiting_input') { prompts.push(data.prompt); sendNext(); }
        if (type === 'idle') sendNext();
        if (type === 'exit') exit = data;
        if (type === 'end') { status = data.status; finished = true; }
      }
    }
  } finally {
    clearTimeout(globalTimeout);
    clearTimeout(sendTimer);
    clearTimeout(fallback);
    try { reader.releaseLock(); } catch (_) {}
  }
  return { status, exit, stdout, stderr, inputs: inputsSeen, prompts };
}

(async () => {
  try {
    const { cookie } = await register('a');
    const { cookie: otherCookie } = await register('b');

    // 1. Java Scanner with live input.
    const scannerCode = [
      'import java.util.Scanner;',
      'public class Main {',
      '  public static void main(String[] args) {',
      '    Scanner sc = new Scanner(System.in);',
      '    System.out.print("Enter first number: ");',
      '    int a = sc.nextInt();',
      '    System.out.print("Enter second number: ");',
      '    int b = sc.nextInt();',
      '    System.out.println("Sum = " + (a + b));',
      '  }',
      '}',
    ].join('\n');
    const scanner = await createSession(cookie, { languageId: 'java', code: scannerCode });
    check(scanner.res.status === 201 && scanner.data.sessionId, 'Java session is created');
    const scannerRun = await streamRun(cookie, scanner.data, { inputs: ['10\n', '20\n'] });
    check(scannerRun.status === 'success', 'Java Scanner exits successfully');
    check(scannerRun.exit.exitCode === 0, 'Java Scanner reports exit code 0');
    check(/Enter first number:/.test(scannerRun.stdout), 'first prompt is streamed before input');
    check(/Enter second number:/.test(scannerRun.stdout), 'second prompt is streamed after the first input');
    check(/Sum = 30/.test(scannerRun.stdout), 'Java receives the real values 10 and 20');
    check(scannerRun.inputs.length === 2, 'both live input lines are acknowledged');
    check(scannerRun.prompts.length >= 2, 'both prompts are detected without trailing newlines');

    // 2. Preloaded stdin still works for clients that already know all input.
    const preload = await createSession(cookie, { languageId: 'python', code: 'a=int(input())\nb=int(input())\nprint(a*b)', input: '6\n7\n' });
    const preloadRun = await streamRun(cookie, preload.data);
    check(preloadRun.status === 'success' && /42/.test(preloadRun.stdout), 'preloaded stdin reaches the program');

    // 2b. A missing final newline must not stall token-based readers. This is
    // the regression that made the browser Run button appear stuck.
    const preloadNoNewline = await createSession(cookie, { languageId: 'java', code: scannerCode, input: '7 5' });
    const preloadNoNewlineRun = await streamRun(cookie, preloadNoNewline.data);
    check(preloadNoNewlineRun.status === 'success' && /Sum = 12/.test(preloadNoNewlineRun.stdout), 'preloaded stdin without a trailing newline completes Scanner reads');

    // 3. No output is still a successful execution with a real exit code.
    const quiet = await createSession(cookie, { languageId: 'python', code: 'x = 1\n' });
    const quietRun = await streamRun(cookie, quiet.data);
    check(quietRun.status === 'success' && quietRun.stdout === '', 'no-output program succeeds with empty stdout');

    // 4. Compilation error is truthful.
    const bad = await createSession(cookie, { languageId: 'java', code: 'public class Main { this is not java }' });
    const badRun = await streamRun(cookie, bad.data);
    check(badRun.status === 'compile_error', 'compilation error is reported as compile_error');
    check(badRun.stderr.length > 0, 'compiler stderr is visible');

    // 5. Runtime exception is distinct from a wrong answer and keeps stderr.
    const crash = await createSession(cookie, { languageId: 'java', code: 'public class Main { public static void main(String[] a) { throw new RuntimeException("boom"); } }' });
    const crashRun = await streamRun(cookie, crash.data);
    check(crashRun.status === 'runtime_error', 'runtime exception is reported as runtime_error');
    check(/RuntimeException: boom/.test(crashRun.stderr), 'real runtime stderr is visible');
    check(crashRun.exit.exitCode !== 0, 'runtime exception reports a non-zero exit code');

    // 6. Stop cancels the real process.
    const loop = await createSession(cookie, { languageId: 'java', code: 'public class Main { public static void main(String[] a) { System.out.println("looping"); while (true) {} } }' });
    const loopRun = await streamRun(cookie, loop.data, { cancelAfterMs: 500 });
    check(loopRun.status === 'cancelled', 'Stop reports cancelled');
    check(/looping/.test(loopRun.stdout), 'output produced before Stop is preserved');

    // 7. Unicode.
    const unicode = await createSession(cookie, { languageId: 'python', code: 'print("héllo 世界 🚀")' });
    const unicodeRun = await streamRun(cookie, unicode.data);
    check(unicodeRun.status === 'success' && /héllo 世界 🚀/.test(unicodeRun.stdout), 'Unicode output is not corrupted');

    // 8. A session is owner-scoped.
    const foreignStream = await fetch(`${BASE}${scanner.data.streamUrl}`, { headers: { cookie: otherCookie, accept: 'text/event-stream' } });
    check(foreignStream.status === 404, 'another account cannot read the session stream');
    const foreignInput = await fetch(`${BASE}/api/execute/sessions/${scanner.data.sessionId}/input`, {
      method: 'POST', headers: { 'content-type': 'application/json', cookie: otherCookie }, body: JSON.stringify({ data: 'x\n' }),
    });
    check(foreignInput.status === 404, 'another account cannot write to the session stdin');

    // 9. Input after completion is rejected instead of silently ignored.
    const lateInput = await fetch(`${BASE}/api/execute/sessions/${scanner.data.sessionId}/input`, {
      method: 'POST', headers: { 'content-type': 'application/json', cookie }, body: JSON.stringify({ data: 'late\n' }),
    });
    check(lateInput.status === 409, 'input after completion returns 409');

    // 10. Consecutive sessions are isolated.
    const one = await createSession(cookie, { languageId: 'python', code: 'print("first-run")' });
    const oneRun = await streamRun(cookie, one.data);
    const two = await createSession(cookie, { languageId: 'python', code: 'print("second-run")' });
    const twoRun = await streamRun(cookie, two.data);
    check(oneRun.status === 'success' && /first-run/.test(oneRun.stdout), 'first consecutive run succeeds');
    check(twoRun.status === 'success' && /second-run/.test(twoRun.stdout) && !/first-run/.test(twoRun.stdout), 'second run has isolated output');

    // 11. Oversized preloaded input is rejected at the API boundary.
    const tooLarge = await createSession(cookie, { languageId: 'python', code: 'print(1)', input: 'x'.repeat(70 * 1024) });
    check(tooLarge.res.status === 413, 'oversized preloaded stdin is rejected');

    console.log(`\n${passed} checks passed, ${failed} failed.`);
    process.exit(0);
  } catch (err) {
    failed += 1;
    console.error(err.stack || err);
    console.error(`\n${passed} checks passed, ${failed} failed.`);
    process.exit(1);
  }
})();
