'use strict';
/**
 * evaluation_regression.js — API-level proof that grading is behavioral and
 * statuses are accurate across all four languages.
 *
 * Run against a live server:  node tests/evaluation_regression.js
 * BASE_URL defaults to http://localhost:3000.
 */
const assert = require('node:assert/strict');

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const stamp = Date.now();
const username = `eval${stamp}`;
const email = `${username}@example.com`;
const password = 'TestPass123';
let cookie = '';

async function call(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (cookie) headers.cookie = cookie;
  if (/^https?:\/\/(localhost|127\.0\.0\.1)/.test(BASE)) {
    headers['x-forwarded-for'] = '198.51.100.' + (1 + Math.floor(Math.random() * 200));
  }
  const res = await fetch(BASE + path, { ...options, headers });
  const text = await res.text();
  let body;
  try { body = JSON.parse(text); } catch { body = text; }
  return { http: res.status, body, setCookie: res.headers.getSetCookie?.()[0] || res.headers.get('set-cookie') };
}

async function submit(questionId, code, label) {
  const started = Date.now();
  const r = await call('/api/submit', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ questionId, code }),
  });
  assert.equal(r.http, 200, `${label}: HTTP ${r.http} ${JSON.stringify(r.body).slice(0, 500)}`);
  console.log(`  ${label}: ${r.body.status} ${r.body.passed}/${r.body.total} in ${Date.now() - started}ms`);
  return r.body;
}

const variants = {
  java: {
    question: 'java-variables-l1-03-sum-of-two',
    code: [
      'import java.util.Scanner;',
      'public class Main {',
      '  public static void main(String[] args) {',
      '    Scanner input = new Scanner(System.in);',
      '    int n1 = input.nextInt();',
      '    int n2 = input.nextInt();',
      '    int result = n1 + n2;',
      '    System.out.println(result);',
      '  }',
      '}',
    ].join('\n'),
  },
  python: {
    question: 'py-variables-l1-02-sum-product',
    code: 'parts = input().split()\nleft = int(parts[0])\nright = int(parts[1])\nprint("Sum:", left + right)\nprint("Product:", left * right)',
  },
  c: {
    question: 'c-variables-l1-01-read-label-trio',
    code: [
      '#include <stdio.h>',
      'int main(void) {',
      '  int number; double decimal; char letter;',
      '  if (scanf("%d %lf %c", &number, &decimal, &letter) != 3) return 1;',
      '  printf("N: %d\\n", number);',
      '  printf("F: %f\\n", decimal);',
      '  printf("C: %c\\n", letter);',
      '  return 0;',
      '}',
    ].join('\n'),
  },
  cpp: {
    question: 'cpp-variables-l1-02-auto-mixed',
    code: [
      '#include <iostream>',
      '#include <iomanip>',
      'int main() {',
      '  int whole; double fraction;',
      '  std::cin >> whole >> fraction;',
      '  auto answer = whole + fraction;',
      '  std::cout << std::fixed << std::setprecision(1) << "Total: " << answer << "\\n";',
      '  return 0;',
      '}',
    ].join('\n'),
  },
};

async function main() {
  console.log(`Evaluator regression against ${BASE}`);
  const reg = await call('/api/auth/register', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username, email, password }),
  });
  assert.equal(reg.http, 200, `register failed: ${JSON.stringify(reg.body)}`);
  cookie = reg.setCookie || '';
  if (!cookie) {
    const login = await call('/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ usernameOrEmail: username, password }),
    });
    assert.equal(login.http, 200, 'login failed');
    cookie = login.setCookie || '';
  }
  assert.ok(cookie, 'no session cookie');

  console.log('\n[1] Equivalent implementations with renamed variables (4 languages)');
  for (const [lang, v] of Object.entries(variants)) {
    const r = await submit(v.question, v.code, lang);
    assert.equal(r.status, 'accepted', `${lang} should be accepted: ${JSON.stringify(r).slice(0, 600)}`);
    assert.equal(r.passed, r.total, `${lang} should pass every test`);
  }

  console.log('\n[1b] Reported Java case: renamed variables, different brace style');
  const renamed = await submit(
    'java-variables-l1-03-sum-of-two',
    [
      'import java.util.Scanner;',
      'public class Main',
      '{',
      '    public static void main(String[] args)',
      '    {',
      '        Scanner input = new Scanner(System.in);',
      '        int n1 = input.nextInt();',
      '        int n2 = input.nextInt();',
      '        int result = n1 + n2;',
      '        System.out.println(result);',
      '    }',
      '}',
    ].join('\n'),
    'exact renamed example',
  );
  assert.equal(renamed.status, 'accepted', 'renamed variables and brace placement must be accepted');
  assert.equal(renamed.passed, renamed.total);

  console.log('\n[2] Hardcoded public sample is rejected by hidden tests');
  const hard = await submit(
    'java-variables-l1-03-sum-of-two',
    'public class Main { public static void main(String[] a) { System.out.println(12); } }',
    'hardcoded',
  );
  assert.equal(hard.status, 'wrong_answer');
  assert.ok(hard.passed < hard.total, 'hardcoded sample must not pass all tests');
  assert.ok(hard.cases.some((c) => c.hidden && c.input === null && c.expected === null && c.actual === null),
    'hidden test data must be masked');

  console.log('\n[3] Compilation, runtime and time-limit failures are distinct');
  const compile = await submit('java-variables-l1-03-sum-of-two', 'public class Main { broken }', 'compile error');
  assert.equal(compile.status, 'compile_error');
  assert.ok(compile.stderr.length > 0, 'compiler output must be shown');
  assert.ok(Array.isArray(compile.diagnostics) && compile.diagnostics.length > 0,
    'compile errors must include line/column diagnostics');
  assert.ok(compile.diagnostics[0].line > 0, 'diagnostic line must be present');
  assert.ok(compile.diagnostics[0].column > 0, 'diagnostic column must be present');

  const runtime = await submit(
    'java-variables-l1-03-sum-of-two',
    'public class Main { public static void main(String[] a) { int x = 1 / 0; System.out.println(x); } }',
    'runtime error',
  );
  assert.equal(runtime.status, 'runtime_error');
  assert.match(runtime.stderr, /ArithmeticException|divide by zero/i);

  const tle = await submit(
    'java-variables-l1-03-sum-of-two',
    'public class Main { public static void main(String[] a) { while (true) {} } }',
    'timeout',
  );
  assert.equal(tle.status, 'time_limit_exceeded');

  console.log('\n[3b] Four-language failure matrix');
  const pySyntax = await submit('py-variables-l1-02-sum-product', 'print("unclosed"', 'python syntax error');
  assert.equal(pySyntax.status, 'compile_error', 'Python syntax errors must be compilation errors');
  assert.ok(pySyntax.diagnostics?.[0]?.line > 0, 'Python compile error must have a line');

  const cCompile = await submit(
    'c-variables-l1-01-read-label-trio',
    '#include <stdio.h>\nint main(void) { total = 1; return 0; }',
    'C compile error',
  );
  assert.equal(cCompile.status, 'compile_error');
  assert.ok(cCompile.diagnostics?.[0]?.line > 0, 'C compile error must have a line');

  const cppCompile = await submit(
    'cpp-variables-l1-02-auto-mixed',
    '#include <iostream>\nint main() { total = 1; return 0; }',
    'C++ compile error',
  );
  assert.equal(cppCompile.status, 'compile_error');
  assert.ok(cppCompile.diagnostics?.[0]?.line > 0, 'C++ compile error must have a line');

  const pyWrong = await submit(
    'py-variables-l1-02-sum-product',
    'print("Sum: 0")\nprint("Product: 0")',
    'Python wrong answer',
  );
  assert.equal(pyWrong.status, 'wrong_answer');
  assert.ok(pyWrong.passed < pyWrong.total);

  const cWrong = await submit(
    'c-variables-l1-01-read-label-trio',
    '#include <stdio.h>\nint main(void) { printf("N: 0\\nF: 0.0\\nC: X\\n"); return 0; }',
    'C wrong answer',
  );
  assert.equal(cWrong.status, 'wrong_answer');
  assert.ok(cWrong.passed < cWrong.total);

  const cppWrong = await submit(
    'cpp-variables-l1-02-auto-mixed',
    '#include <iostream>\nint main() { std::cout << "Total: 0.0\\n"; return 0; }',
    'C++ wrong answer',
  );
  assert.equal(cppWrong.status, 'wrong_answer');
  assert.ok(cppWrong.passed < cppWrong.total);

  const pyRuntime = await submit(
    'py-variables-l1-02-sum-product',
    'raise RuntimeError("boom")',
    'Python runtime error',
  );
  assert.equal(pyRuntime.status, 'runtime_error');

  const cRuntime = await submit('c-variables-l1-01-read-label-trio', 'int main(void) { return 3; }', 'C runtime error');
  assert.equal(cRuntime.status, 'runtime_error');

  const cppRuntime = await submit('cpp-variables-l1-02-auto-mixed', 'int main() { return 3; }', 'C++ runtime error');
  assert.equal(cppRuntime.status, 'runtime_error');

  const pyTle = await submit(
    'py-variables-l1-02-sum-product',
    'while True:\n    pass',
    'Python timeout',
  );
  assert.equal(pyTle.status, 'time_limit_exceeded');

  console.log('\n[4] Explicit construct requirements are enforced after behavior passes');
  const recursionQuestion = 'java-recursion-l1-01-sum-to-n';
  const detail = await call(`/api/questions/${recursionQuestion}`);
  assert.equal(detail.http, 200);
  assert.ok(detail.body.requirements.includes('recursion'), 'question should advertise recursion requirement');
  assert.equal(detail.body.publicTests.length > 0, true);
  assert.ok(!JSON.stringify(detail.body).includes('"hidden":1'), 'hidden test data must never be exposed');

  const iterative = [
    'import java.util.Scanner;',
    'public class Main {',
    '  public static void main(String[] args) {',
    '    Scanner sc = new Scanner(System.in);',
    '    int n = sc.nextInt();',
    '    int sum = 0;',
    '    for (int i = 1; i <= n; i++) sum += i;',
    '    System.out.println("Sum: " + sum);',
    '    sc.close();',
    '  }',
    '}',
  ].join('\n');
  const shortcut = await submit(recursionQuestion, iterative, 'iterative shortcut');
  assert.equal(shortcut.status, 'wrong_answer');
  assert.equal(shortcut.passed, shortcut.total, 'behavior passed; rejection is due to the required construct');
  assert.ok(shortcut.requirementErrors.some((e) => e.rule === 'recursion'), 'recursion requirement must be reported');

  const recursive = [
    'import java.util.Scanner;',
    'public class Main {',
    '  static int sumRec(int n) { return n == 0 ? 0 : n + sumRec(n - 1); }',
    '  public static void main(String[] args) {',
    '    Scanner sc = new Scanner(System.in);',
    '    int value = sc.nextInt();',
    '    System.out.println("Sum: " + sumRec(value));',
    '    sc.close();',
    '  }',
    '}',
  ].join('\n');
  const accepted = await submit(recursionQuestion, recursive, 'recursive solution');
  assert.equal(accepted.status, 'accepted');

  console.log('\n[4b] Explicit built-in ban is enforced after behavior passes');
  const bannedMax = await submit(
    'py-conditionals-l1-06-bigger-of-two',
    'a, b = map(int, input().split())\nprint("Big:", max(a, b))',
    'max() shortcut',
  );
  assert.equal(bannedMax.status, 'wrong_answer');
  assert.equal(bannedMax.passed, bannedMax.total);
  assert.ok(bannedMax.requirementErrors.some((e) => e.rule === 'min_max'), 'min/max ban must be reported');

  const branchMax = await submit(
    'py-conditionals-l1-06-bigger-of-two',
    'a, b = map(int, input().split())\nbig = a if a >= b else b\nprint("Big:", big)',
    'branch solution',
  );
  assert.equal(branchMax.status, 'accepted');

  console.log('\n[5] Progress survives logout and login');
  const logout = await call('/api/auth/logout', { method: 'POST' });
  assert.equal(logout.http, 200);
  cookie = '';
  const login = await call('/api/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ usernameOrEmail: email, password }),
  });
  assert.equal(login.http, 200, `login failed: ${JSON.stringify(login.body)}`);
  cookie = login.setCookie || '';
  const progress = await call('/api/progress/mine');
  assert.equal(progress.http, 200);
  const sumRow = progress.body.find((row) => row.questionId === 'java-variables-l1-03-sum-of-two');
  assert.ok(sumRow, 'saved progress missing after login');
  assert.equal(sumRow.status, 'completed', 'accepted question should stay completed');

  console.log('\nPASS: behavioral grading, statuses, hidden tests, construct checks and persistence verified.');
}

main().catch((err) => {
  console.error('\nFAIL:', err.stack || err);
  process.exit(1);
});
