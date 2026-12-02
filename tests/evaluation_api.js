'use strict';
/**
 * evaluation_api.js — proves the real evaluation verdicts over HTTP.
 *
 * Every assertion comes from an actual compile + execution against the real
 * public and hidden tests. It checks that:
 *  - a hardcoded sample-only solution is rejected (not Accepted);
 *  - a different, genuinely correct implementation is accepted;
 *  - Java heap exhaustion is reported as memory_limit_exceeded;
 *  - a compiler error is reported as compile_error with real compiler text;
 *  - hidden test input/expected/actual values never appear in the response.
 *
 * Requires the server to be running. Run: node tests/evaluation_api.js
 */
const assert = require('node:assert/strict');

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const QUESTION = 'java-io-l1-03-sum-four';
const stamp = Date.now().toString().slice(-8);
let passed = 0;

function check(condition, label, extra = '') {
  if (!condition) throw new Error(`FAIL: ${label}${extra ? ` — ${extra}` : ''}`);
  passed += 1;
  console.log(`ok ${passed} - ${label}`);
}

async function register() {
  const username = `eval${stamp}`;
  const res = await fetch(`${BASE}/api/auth/register`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': `198.51.100.${10 + Math.floor(Math.random() * 200)}` },
    body: JSON.stringify({ username, email: `${username}@example.com`, password: 'EvalPass123!' }),
  });
  if (!res.ok) throw new Error(`register failed: ${res.status} ${await res.text()}`);
  const cookie = res.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
  return { username, cookie };
}

async function submit(cookie, code) {
  const res = await fetch(`${BASE}/api/submit`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', cookie },
    body: JSON.stringify({ questionId: QUESTION, code }),
  });
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch (_) {}
  if (!res.ok) throw new Error(`submit failed: ${res.status} ${text.slice(0, 500)}`);
  return data;
}

const HARDCODED = `public class Main {
    public static void main(String[] args) {
        System.out.println(14);
    }
}`;

const CORRECT_ALTERNATE = `import java.io.BufferedReader;
import java.io.InputStreamReader;

public class Main {
    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String[] parts = br.readLine().trim().split("\\\\s+");
        int total = 0;
        for (int i = 0; i < 4; i++) total += Integer.parseInt(parts[i]);
        System.out.println(total);
    }
}`;

const OUT_OF_MEMORY = `public class Main {
    public static void main(String[] args) {
        int[] huge = new int[200_000_000];
        System.out.println(huge.length);
    }
}`;

const COMPILE_ERROR = `public class Main {
    public static void main(String[] args) {
        System.out.println("missing semicolon")
    }
}`;

(async () => {
  const { cookie } = await register();

  const solutionRes = await fetch(`${BASE}/api/solution/${QUESTION}`, { headers: { cookie } });
  check(solutionRes.ok, 'solution endpoint responds');
  const solution = await solutionRes.json();
  check(solution.primary?.slug === 'explicit-reads', 'new learner is recommended the loop-free variant', solution.primary?.slug);
  check(solution.primary.code.includes('sc.nextInt()') && !solution.primary.code.includes('for ('), 'recommended variant is real and loop-free');
  check(solution.curriculum?.aligned === true, 'recommended variant is aligned with the current topic');
  const loopAlt = (solution.alternatives || []).find((a) => a.slug === 'loop-accumulator');
  check(loopAlt && loopAlt.available === false, 'loop variant is locked until For Loops is taught');
  check(loopAlt?.requiredTopics?.[0]?.topic === 'For Loops', 'lock names the real gating topic');

  const hardcoded = await submit(cookie, HARDCODED);
  check(hardcoded.status === 'wrong_answer', 'hardcoded sample output is not Accepted', hardcoded.status);
  check(hardcoded.passed === 1 && hardcoded.total === 4, 'hardcoded solution passes only the visible test', `${hardcoded.passed}/${hardcoded.total}`);
  check(hardcoded.coverage?.publicPassed === 1 && hardcoded.coverage?.publicTotal === 1, 'coverage reports the visible test honestly');
  check(hardcoded.coverage?.hiddenPassed === 0 && hardcoded.coverage?.hiddenTotal === 3, 'coverage reports all hidden failures');
  check(hardcoded.coverage?.sampleOnly === true, 'sample-only tailoring is flagged');
  check(/sample|hidden/i.test(hardcoded.summary || ''), 'summary explains why it failed', hardcoded.summary);

  const alternate = await submit(cookie, CORRECT_ALTERNATE);
  check(alternate.status === 'accepted', 'a different correct implementation is Accepted', alternate.status);
  check(alternate.passed === 4 && alternate.total === 4, 'alternate implementation passes every test');
  check(alternate.coverage?.allHiddenPassed === true, 'alternate implementation passes every hidden test');
  check(alternate.coverage?.sampleOnly === false, 'accepted solution is not labelled sample-only');

  const oom = await submit(cookie, OUT_OF_MEMORY);
  check(oom.status === 'memory_limit_exceeded', 'Java heap exhaustion is reported as MLE', oom.status);
  check(oom.memoryExceeded === true, 'MLE flag is set');
  check(/OutOfMemoryError|heap/i.test(oom.stderr || ''), 'real JVM memory error text is shown', oom.stderr);

  const compile = await submit(cookie, COMPILE_ERROR);
  check(compile.status === 'compile_error', 'syntax error is reported as compile_error', compile.status);
  check(/error|expected|;/.test(compile.stderr || ''), 'real javac error text is shown', compile.stderr);

  // Hidden data must never appear anywhere in a response, including error text
  // and case rows. The three hidden inputs/expected outputs are distinctive.
  const hiddenSecrets = ['0 0 0 0', '-1 -2 -3 -4', '1000 1000 1000 1000', '-10', '4000'];
  const bodies = [hardcoded, alternate, oom, compile].map((r) => JSON.stringify(r));
  const leaked = hiddenSecrets.filter((secret) => bodies.some((body) => body.includes(secret)));
  check(leaked.length === 0, 'hidden inputs and expected outputs are not leaked', leaked.join(', '));
  const hiddenRows = hardcoded.cases.filter((c) => c.hidden);
  check(hiddenRows.length === 3, 'hidden cases are present but masked');
  check(hiddenRows.every((c) => c.input === null && c.expected === null && c.actual === null), 'masked cases expose no values');

  console.log(`\n${passed} checks passed, 0 failed.`);
})().catch((err) => {
  console.error(err.stack || err);
  process.exit(1);
});
