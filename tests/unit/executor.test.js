'use strict';

// Keep the timeout test fast but still allow JVM/Python startup.
process.env.RUN_TIMEOUT_MS = '1500';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  executeOnce, executeOnceFiles, runSubmission, runSubmissionFiles, createRunnerFromFiles,
  normalizeOutput, compare, LANG_CONFIG, publicFailureDetail,
} = require('../../backend/src/executor');

test('output normalization handles CRLF, trailing spaces and blank lines', () => {
  assert.equal(normalizeOutput('a  \r\nb\t\r\n\r\n'), 'a\nb');
  assert.equal(normalizeOutput('  a\n b  '), '  a\n b');
  assert.equal(normalizeOutput(''), '');
});

test('compare accepts equivalent line endings and trailing whitespace', () => {
  assert.equal(compare('42\r\n', '42\n'), true);
  assert.equal(compare('a\r\nb\r\n', 'a\nb'), true);
  assert.equal(compare('a\nb', 'a\nc'), false);
});

test('language configuration includes C as procedural C and C++ as C++14', () => {
  assert.equal(LANG_CONFIG.c.ext, 'c');
  assert.deepEqual(LANG_CONFIG.c.compile('C:\\tmp', 'C:\\tmp\\main.c')[1].slice(0, 2), ['-std=c11', '-O0']);
  assert.equal(LANG_CONFIG.cpp.ext, 'cpp');
  assert.deepEqual(LANG_CONFIG.cpp.compile('C:\\tmp', 'C:\\tmp\\main.cpp')[1].slice(0, 2), ['-std=c++14', '-O0']);
});

test('unsupported language is rejected without spawning a process', async () => {
  const r = await executeOnce('ruby', 'puts 1', '');
  assert.equal(r.ok, false);
  assert.equal(r.compileError, true);
  assert.match(r.stderr, /Unsupported language/);
});

test('oversized code and input are rejected', async () => {
  const code = await executeOnce('java', 'x'.repeat(70 * 1024), '');
  assert.equal(code.compileError, true);
  assert.match(code.stderr, /too large/i);

  const input = await executeOnce('java', 'public class Main {}', 'x'.repeat(70 * 1024));
  assert.equal(input.compileError, true);
  assert.match(input.stderr, /Input too large/);
});

test('Java compiles, reads stdin and returns stdout', { timeout: 30000 }, async () => {
  const code = [
    'import java.util.Scanner;',
    'public class Main {',
    '  public static void main(String[] args) {',
    '    Scanner s = new Scanner(System.in);',
    '    System.out.println("sum=" + (s.nextInt() + s.nextInt()));',
    '  }',
    '}',
  ].join('\n');
  const r = await executeOnce('java', code, '20 22\n');
  assert.equal(r.ok, true);
  assert.equal(r.timedOut, false);
  assert.equal(r.stdout.trim(), 'sum=42');
});

test('Python prints and accepts stdin', { timeout: 30000 }, async () => {
  const r = await executeOnce('python', 'x = int(input())\nprint(x * 2)', '21\n');
  assert.equal(r.ok, true);
  assert.equal(r.stdout.trim(), '42');
});

test('compile errors are reported distinctly', { timeout: 30000 }, async () => {
  const r = await executeOnce('java', 'public class Main { this is not java }', '');
  assert.equal(r.ok, false);
  assert.equal(r.compileError, true);
  assert.ok(r.stderr.length > 0);
});

test('runSubmission evaluates public and hidden cases', { timeout: 30000 }, async () => {
  const code = 'public class Main { public static void main(String[] a) { System.out.println(7); } }';
  const r = await runSubmission('java', code, [
    { input: '', expected_output: '7\n', hidden: 0 },
    { input: '', expected_output: '7', hidden: 1 },
  ]);
  assert.equal(r.status, 'accepted');
  assert.equal(r.passed, 2);
  assert.equal(r.total, 2);
});

test('runSubmission reports compile_error with no fake passes', { timeout: 30000 }, async () => {
  const r = await runSubmission('java', 'public class Main { broken }', [
    { input: '', expected_output: 'x', hidden: 0 },
  ]);
  assert.equal(r.status, 'compile_error');
  assert.equal(r.passed, 0);
  assert.equal(r.results.length, 0);
});

test('renamed variables and equivalent expressions are accepted (behavior, not text)', { timeout: 45000 }, async () => {
  const java = [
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
  ].join('\n');
  const jr = await runSubmission('java', java, [
    { input: '7 5', expected_output: '12', hidden: 0 },
    { input: '-3 9', expected_output: '6', hidden: 1 },
  ]);
  assert.equal(jr.status, 'accepted');
  assert.equal(jr.passed, 2);

  const py = 'vals = input().split()\nleft, right = int(vals[0]), int(vals[1])\nprint(left + right)';
  const pr = await runSubmission('python', py, [
    { input: '7 5', expected_output: '12', hidden: 0 },
    { input: '0 0', expected_output: '0', hidden: 1 },
  ]);
  assert.equal(pr.status, 'accepted');
  assert.equal(pr.passed, 2);
});

test('hardcoded sample output fails hidden tests as wrong_answer', { timeout: 30000 }, async () => {
  const code = 'public class Main { public static void main(String[] a) { System.out.println(12); } }';
  const r = await runSubmission('java', code, [
    { input: '7 5', expected_output: '12', hidden: 0 },
    { input: '2 3', expected_output: '5', hidden: 1 },
  ]);
  assert.equal(r.status, 'wrong_answer');
  assert.equal(r.passed, 1);
  assert.equal(r.total, 2);
  assert.equal(r.results[1].hidden, 1);
  assert.equal(r.results[1].pass, false);
});

test('runtime error is classified separately from a wrong answer', { timeout: 30000 }, async () => {
  const code = 'public class Main { public static void main(String[] a) { int x = 1 / 0; System.out.println(x); } }';
  const r = await runSubmission('java', code, [
    { input: '', expected_output: '1', hidden: 0 },
  ]);
  assert.equal(r.status, 'runtime_error');
  assert.equal(r.passed, 0);
  assert.ok(r.stderr.length > 0, 'runtime stderr must be surfaced');
  assert.match(r.stderr, /ArithmeticException|divide by zero/i);
});

test('runtime errors on hidden tests do not leak hidden input in public detail', { timeout: 30000 }, async () => {
  const code = [
    'import java.util.Scanner;',
    'public class Main {',
    '  public static void main(String[] a) {',
    '    Scanner sc = new Scanner(System.in);',
    '    int x = sc.nextInt();',
    '    if (x == 7) throw new RuntimeException("token=" + x);',
    '    System.out.println(x);',
    '  }',
    '}',
  ].join('\n');
  const tests = [
    { input: '5', expected_output: '5', hidden: 0 },
    { input: '7', expected_output: '7', hidden: 1 },
  ];
  const r = await runSubmission('java', code, tests);
  assert.equal(r.status, 'runtime_error');
  assert.equal(r.errorHidden, true);
  const shown = publicFailureDetail(r);
  assert.match(shown, /hidden test/i);
  assert.ok(!shown.includes('token=7'), 'hidden input echoed by the exception must be removed');

  const publicOnly = await runSubmission('java', code, [{ input: '7', expected_output: '7', hidden: 0 }]);
  assert.equal(publicOnly.status, 'runtime_error');
  assert.equal(publicOnly.errorHidden, false);
  assert.match(publicFailureDetail(publicOnly), /token=7/, 'public failures keep their diagnostic detail');
});

test('time limit exceeded is classified and does not hang the queue', { timeout: 30000 }, async () => {
  const code = 'public class Main { public static void main(String[] a) { while (true) {} } }';
  const r = await runSubmission('java', code, [
    { input: '', expected_output: 'x', hidden: 0 },
    { input: '', expected_output: 'y', hidden: 1 },
  ]);
  assert.equal(r.status, 'time_limit_exceeded');
  assert.equal(r.passed, 0);
  assert.match(r.stderr, /timed out/i);
});

test('numeric output comparison accepts equivalent formatting only', () => {
  assert.equal(compare('Total: 12', 'Total: 12.0'), true);
  assert.equal(compare('12\n1.50', '12.0\n1.5'), true);
  assert.equal(compare('Total: 12', 'Total: 12 apples'), false);
  assert.equal(compare('12', '13'), false);
  assert.equal(compare('a 1 b 2', 'a 1.0 b 2.0'), true);
  assert.equal(compare('a 1 b 2', 'a 1 b'), false);
  assert.equal(compare('***', '***'), true);
  assert.equal(compare('  *\n ***', ' *\n***'), false, 'pattern whitespace must stay significant');
});

test('multi-file Java compiles helper classes and runs the entry class', { timeout: 30000 }, async () => {
  const files = [
    { path: 'Main.java', content: [
      'import java.util.Scanner;',
      'public class Main {',
      '  public static void main(String[] args) {',
      '    Scanner sc = new Scanner(System.in);',
      '    int n = sc.nextInt();',
      '    System.out.println(Helper.twice(n));',
      '  }',
      '}',
    ].join('\n') },
    { path: 'Helper.java', content: 'class Helper { static int twice(int x) { return x * 2; } }' },
  ];
  const r = await executeOnceFiles('java', files, 'Main.java', '21');
  assert.equal(r.status, 'success');
  assert.equal(normalizeOutput(r.stdout), '42');
});

test('multi-file Python imports a sibling module', { timeout: 30000 }, async () => {
  const files = [
    { path: 'main.py', content: 'import helper\nprint(helper.triple(7))' },
    { path: 'helper.py', content: 'def triple(n):\n    return n * 3\n' },
  ];
  const r = await executeOnceFiles('python', files, 'main.py', '');
  assert.equal(r.status, 'success');
  assert.equal(normalizeOutput(r.stdout), '21');
});

test('multi-file Java reports compile errors from helper files', { timeout: 30000 }, async () => {
  const files = [
    { path: 'Main.java', content: 'public class Main { public static void main(String[] a) { Helper.go(); } }' },
    { path: 'Helper.java', content: 'class Helper { static void go() { int x = ; } }' },
  ];
  const r = await executeOnceFiles('java', files, 'Main.java', '');
  assert.equal(r.status, 'compile_error');
  assert.ok(r.stderr.length > 0);
  assert.ok(Array.isArray(r.diagnostics));
});

test('unsafe workspace paths fail closed instead of escaping the temp directory', { timeout: 30000 }, async () => {
  const r = await createRunnerFromFiles('java', [{ path: '../Evil.java', content: 'public class Evil {}' }], '../Evil.java');
  assert.equal(r.compileError, true);
  assert.match(r.stderr, /Project file error|Unsafe workspace path/i);
});

test('Java Scanner sc without close() compiles, reads multiple inputs and is accepted', { timeout: 30000 }, async () => {
  const code = [
    'import java.util.Scanner;',
    '',
    'public class Main {',
    '    public static void main(String[] args) {',
    '        Scanner sc = new Scanner(System.in);',
    '',
    '        int a = sc.nextInt();',
    '        int b = sc.nextInt();',
    '',
    '        System.out.println(a + b);',
    '    }',
    '}',
  ].join('\n');

  // The runner must compile exactly the submitted text. In particular, it must
  // never append sc.close() (or any other cleanup) to student code.
  const runner = await createRunnerFromFiles('java', [{ path: 'Main.java', content: code }], 'Main.java');
  assert.equal(runner.compileError, false, runner.stderr);
  assert.equal(runner.entryContent, code, 'the submitted source must be compiled unchanged');
  const run = await runner.run('7 5');
  assert.equal(run.status, 'success');
  assert.equal(normalizeOutput(run.stdout), '12');
  runner.cleanup();

  const graded = await runSubmission('java', code, [
    { input: '7 5', expected_output: '12', hidden: 0 },
    { input: '-3 9', expected_output: '6', hidden: 1 },
  ]);
  assert.equal(graded.status, 'accepted');
  assert.equal(graded.passed, 2);
});

test('different Scanner variable names and BufferedReader input are accepted', { timeout: 45000 }, async () => {
  const renamed = [
    'import java.util.Scanner;',
    'public class Main {',
    '  public static void main(String[] args) {',
    '    Scanner reader = new Scanner(System.in);',
    '    int first = reader.nextInt();',
    '    int second = reader.nextInt();',
    '    System.out.println(first + second);',
    '  }',
    '}',
  ].join('\n');
  const r1 = await runSubmission('java', renamed, [
    { input: '20 22', expected_output: '42', hidden: 0 },
    { input: '1 2', expected_output: '3', hidden: 1 },
  ]);
  assert.equal(r1.status, 'accepted', r1.stderr);

  const buffered = [
    'import java.io.BufferedReader;',
    'import java.io.InputStreamReader;',
    'public class Main {',
    '  public static void main(String[] args) throws Exception {',
    '    BufferedReader br = new BufferedReader(new InputStreamReader(System.in));',
    '    String[] parts = br.readLine().trim().split("\\\\s+");',
    '    int a = Integer.parseInt(parts[0]);',
    '    int b = Integer.parseInt(parts[1]);',
    '    System.out.println(a + b);',
    '  }',
    '}',
  ].join('\n');
  const r2 = await runSubmission('java', buffered, [
    { input: '20 22', expected_output: '42', hidden: 0 },
    { input: '-4 4', expected_output: '0', hidden: 1 },
  ]);
  assert.equal(r2.status, 'accepted', r2.stderr);
});

test('a genuinely undeclared variable still fails compilation with a line diagnostic', { timeout: 30000 }, async () => {
  const code = [
    'import java.util.Scanner;',
    'public class Main {',
    '  public static void main(String[] args) {',
    '    int a = missing.nextInt();',
    '    System.out.println(a);',
    '  }',
    '}',
  ].join('\n');
  const r = await runSubmission('java', code, [{ input: '1', expected_output: '1', hidden: 0 }]);
  assert.equal(r.status, 'compile_error');
  assert.equal(r.passed, 0);
  assert.ok(r.diagnostics.length >= 1, 'a compile error must produce a structured diagnostic');
  assert.equal(r.diagnostics[0].line, 4);
  assert.match(r.diagnostics[0].message, /cannot find symbol/i);
  assert.match(r.diagnostics[0].message, /missing/i);
});

test('compilation errors are never confused with wrong answers', { timeout: 30000 }, async () => {
  const compile = await runSubmission('java', 'public class Main { this is not java }', [
    { input: '', expected_output: 'anything', hidden: 0 },
  ]);
  assert.equal(compile.status, 'compile_error');
  assert.equal(compile.passed, 0);

  const wrong = await runSubmission('java', 'public class Main { public static void main(String[] a) { System.out.println(1); } }', [
    { input: '', expected_output: '2', hidden: 0 },
  ]);
  assert.equal(wrong.status, 'wrong_answer');
  assert.equal(wrong.passed, 0);
  assert.ok(!wrong.diagnostics?.length, 'a wrong answer must not be reported as a compiler diagnostic');
});

test('programs with stdin and programs without stdin are both graded by behavior', { timeout: 30000 }, async () => {
  const withInput = 'import java.util.Scanner;\npublic class Main { public static void main(String[] a) { Scanner s = new Scanner(System.in); System.out.println(s.nextInt() * 2); } }';
  const inputResult = await runSubmission('java', withInput, [
    { input: '21', expected_output: '42', hidden: 0 },
    { input: '4', expected_output: '8', hidden: 1 },
  ]);
  assert.equal(inputResult.status, 'accepted', inputResult.stderr);

  const withoutInput = 'public class Main { public static void main(String[] a) { System.out.println("ready"); } }';
  const noInputResult = await runSubmission('java', withoutInput, [
    { input: '', expected_output: 'ready', hidden: 0 },
    { input: '', expected_output: 'ready', hidden: 1 },
  ]);
  assert.equal(noInputResult.status, 'accepted', noInputResult.stderr);
});

test('multi-file submission grades against tests and checks the entry file requirements', { timeout: 30000 }, async () => {
  const files = [
    { path: 'Main.java', content: [
      'public class Main {',
      '  static int sum(int n) { return n == 0 ? 0 : n + sum(n - 1); }',
      '  public static void main(String[] args) { System.out.println(sum(4)); }',
      '}',
    ].join('\n') },
  ];
  const tests = [
    { input: '', expected_output: '10', hidden: 0 },
    { input: '', expected_output: '10', hidden: 1 },
  ];
  const ok = await runSubmissionFiles('java', files, 'Main.java', tests, { constructs: ['recursion'], forbidden: [] });
  assert.equal(ok.status, 'accepted');
  const iterative = [
    { path: 'Main.java', content: [
      'public class Main {',
      '  public static void main(String[] args) {',
      '    int sum = 0;',
      '    for (int i = 1; i <= 4; i++) sum += i;',
      '    System.out.println(sum);',
      '  }',
      '}',
    ].join('\n') },
  ];
  const failing = await runSubmissionFiles('java', iterative, 'Main.java', tests, { constructs: ['recursion'], forbidden: [] });
  assert.equal(failing.status, 'wrong_answer');
  assert.equal(failing.passed, failing.total);
  assert.ok(failing.requirementErrors.length > 0);
});
