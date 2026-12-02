'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {
  deriveRequirements, checkRequirements, isRecursive,
} = require('../../backend/src/requirements');

test('explicit recursion requirements are derived from the statement only', () => {
  const r = deriveRequirements({
    statement: 'Compute the sum using recursion (no loops).',
    objective: 'Practice methods.',
  });
  assert.ok(r.constructs.includes('recursion'));
  assert.ok(r.constructs.includes('no_loops'));
});

test('descriptive objective alone does not enforce a construct', () => {
  const r = deriveRequirements({
    statement: 'Read two integers and print their sum.',
    objective: 'Learn how a switch could dispatch operations.',
  });
  assert.deepEqual(r.constructs, []);
});

test('recursive reference style passes and an iterative shortcut fails', () => {
  const req = { constructs: ['recursion'], forbidden: [] };
  const javaRec = [
    'public class Main {',
    '  static int sumRec(int n) { return n == 0 ? 0 : n + sumRec(n - 1); }',
    '  public static void main(String[] a) { System.out.println(sumRec(5)); }',
    '}',
  ].join('\n');
  assert.equal(isRecursive(javaRec, 'java'), true);
  assert.deepEqual(checkRequirements('java', javaRec, req), []);

  const javaLoop = [
    'public class Main {',
    '  public static void main(String[] a) { int s = 0; for (int i = 1; i <= 5; i++) s += i; System.out.println(s); }',
    '}',
  ].join('\n');
  assert.equal(isRecursive(javaLoop, 'java'), false);
  assert.equal(checkRequirements('java', javaLoop, req)[0].rule, 'recursion');
});

test('Python recursion detection and loop ban', () => {
  const recursive = 'def total(n):\n    return 0 if n == 0 else n + total(n - 1)\nprint(total(5))\n';
  assert.equal(isRecursive(recursive, 'python'), true);
  assert.deepEqual(checkRequirements('python', recursive, { constructs: ['recursion', 'no_loops'] }), []);

  const iterative = 'n = 5\ns = 0\nfor i in range(n + 1):\n    s += i\nprint(s)\n';
  const failures = checkRequirements('python', iterative, { constructs: ['recursion', 'no_loops'] });
  assert.deepEqual(failures.map((f) => f.rule).sort(), ['no_loops', 'recursion']);
});

test('C and C++ recursion detection', () => {
  const c = '#include <stdio.h>\nint f(int n) { return n <= 1 ? 1 : n * f(n - 1); }\nint main(void) { printf("%d", f(5)); return 0; }\n';
  assert.equal(isRecursive(c, 'c'), true);
  const cpp = '#include <iostream>\nint f(int n) { return n <= 1 ? 1 : n * f(n - 1); }\nint main() { std::cout << f(5); }\n';
  assert.equal(isRecursive(cpp, 'cpp'), true);
});

test('keywords in comments and strings do not satisfy or violate rules', () => {
  const code = [
    'public class Main {',
    '  // a while loop would also work',
    '  static void f() { System.out.println("for while switch"); }',
    '  public static void main(String[] a) { f(); }',
    '}',
  ].join('\n');
  assert.deepEqual(checkRequirements('java', code, { constructs: ['no_loops'] }), []);
  assert.equal(checkRequirements('java', code, { constructs: ['while_loop'] })[0].rule, 'while_loop');
});

test('forbidden built-ins are enforced only when explicitly stated', () => {
  const derived = deriveRequirements({ statement: 'Compute a^b without using pow().' });
  assert.ok(derived.forbidden.includes('pow'));
  const bad = 'public class Main { public static void main(String[] a) { System.out.println(Math.pow(2, 8)); } }';
  assert.equal(checkRequirements('java', bad, derived)[0].rule, 'pow');
  const good = 'public class Main { public static void main(String[] a) { int r = 1; for (int i = 0; i < 8; i++) r *= 2; System.out.println(r); } }';
  assert.deepEqual(checkRequirements('java', good, derived), []);
});

test('min/max bans handle "Do NOT use max()" and allow normal min/max questions', () => {
  const banned = deriveRequirements({ statement: 'Print the larger. Do NOT use max() - write the branch yourself.' });
  assert.ok(banned.forbidden.includes('min_max'));
  const bad = 'a, b = 4, 9\nprint(max(a, b))\n';
  assert.equal(checkRequirements('python', bad, banned)[0].rule, 'min_max');
  const good = 'a, b = 4, 9\nprint(a if a > b else b)\n';
  assert.deepEqual(checkRequirements('python', good, banned), []);

  const allowed = deriveRequirements({ statement: 'Print the smallest and largest using the min() and max() builtins.' });
  assert.ok(!allowed.forbidden.includes('min_max'));
  assert.deepEqual(checkRequirements('python', bad, allowed), []);
});

test('"with recursion" is recognised and a helper-only iterative answer fails', () => {
  const r = deriveRequirements({ statement: 'Write it with recursion (no loops) and evaluate small values.' });
  assert.ok(r.constructs.includes('recursion'));
  assert.ok(r.constructs.includes('no_loops'));
  const iterative = 'def ack(m, n):\n    total = 0\n    for i in range(n + 1):\n        total += i\n    return total\nprint(ack(1, 2))\n';
  assert.deepEqual(checkRequirements('python', iterative, r).map((f) => f.rule).sort(), ['no_loops', 'recursion']);
});

test('.size() ban, library popcount ban and this-assignment requirement', () => {
  const sizeReq = deriveRequirements({ statement: 'Write lengthOf(s) recursively without using s.size().' });
  assert.ok(sizeReq.forbidden.includes('size'));
  const sizeCode = '#include <string>\nint lengthOf(const std::string& s) { return (int)s.size(); }\nint main() { return lengthOf("ab"); }\n';
  assert.equal(checkRequirements('cpp', sizeCode, sizeReq).find((f) => f.rule === 'size').rule, 'size');
  const emptyCode = '#include <string>\nint lengthOf(const std::string& s) { return s.empty() ? 0 : 1 + lengthOf(s.substr(1)); }\nint main() { return lengthOf("ab"); }\n';
  assert.deepEqual(checkRequirements('cpp', emptyCode, sizeReq).filter((f) => f.rule === 'size'), []);

  const popReq = deriveRequirements({ statement: 'Count its set bits without using a library popcount.' });
  assert.ok(popReq.forbidden.includes('popcount'));
  assert.equal(checkRequirements('cpp', 'int main() { return __builtin_popcount(7); }', popReq)[0].rule, 'popcount');

  const thisReq = deriveRequirements({ statement: 'Write class Box with int field size and constructor Box(int size) that MUST use this.size = size.' });
  assert.ok(thisReq.constructs.includes('this_assignment'));
  const noThis = 'class Box { int size; Box(int size) { size = size; } }\npublic class Main { public static void main(String[] a) {} }\n';
  assert.equal(checkRequirements('java', noThis, thisReq)[0].rule, 'this_assignment');
  const withThis = 'class Box { int size; Box(int size) { this.size = size; } }\npublic class Main { public static void main(String[] a) {} }\n';
  assert.deepEqual(checkRequirements('java', withThis, thisReq), []);
});
