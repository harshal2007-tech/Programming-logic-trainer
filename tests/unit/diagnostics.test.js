'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  parseDiagnostics, parseJava, parsePython, parseGcc,
} = require('../../backend/src/diagnostics');
const { executeOnce } = require('../../backend/src/executor');

test('javac output yields file, line, column and message', () => {
  const stderr = [
    'Main.java:5: error: cannot find symbol',
    '        System.out.println(total);',
    '                           ^',
    '  symbol:   variable total',
    '  location: class Main',
    '1 error',
  ].join('\n');
  const [d] = parseJava(stderr);
  assert.equal(d.file, 'Main.java');
  assert.equal(d.line, 5);
  assert.equal(d.column, 28);
  assert.equal(d.severity, 'error');
  assert.match(d.message, /cannot find symbol/);
  assert.match(d.message, /variable total/);
  assert.equal(d.source, 'javac');
});

test('Python syntax and runtime tracebacks yield line and column', () => {
  const syntax = [
    '  File "C:\\tmp\\plt\\main.py", line 2',
    '    print("hello"',
    '         ^',
    'SyntaxError: \'(\' was never closed',
  ].join('\n');
  const [s] = parsePython(syntax);
  assert.equal(s.file, 'main.py');
  assert.equal(s.line, 2);
  assert.equal(s.column, 10);
  assert.match(s.message, /SyntaxError/);

  const runtime = [
    'Traceback (most recent call last):',
    '  File "C:\\tmp\\plt\\main.py", line 4, in <module>',
    '    print(total)',
    'NameError: name \'total\' is not defined',
  ].join('\n');
  const [r] = parsePython(runtime);
  assert.equal(r.line, 4);
  assert.match(r.message, /NameError/);
});

test('gcc/g++ output yields line, column and severity', () => {
  const stderr = [
    "C:\\tmp\\main.c:3:5: error: 'total' undeclared (first use in this function)",
    '    3 |     total = a + b;',
    '      |     ^~~~~',
    "C:\\tmp\\main.c:7:2: warning: control reaches end of non-void function [-Wreturn-type]",
  ].join('\n');
  const parsed = parseGcc(stderr);
  assert.equal(parsed.length, 2);
  assert.deepEqual(
    parsed.map((d) => ({ line: d.line, column: d.column, severity: d.severity, source: d.source })),
    [
      { line: 3, column: 5, severity: 'error', source: 'gcc' },
      { line: 7, column: 2, severity: 'warning', source: 'gcc' },
    ],
  );
  assert.match(parsed[0].message, /undeclared/);
});

test('unknown compiler output is ignored rather than guessed', () => {
  assert.deepEqual(parseDiagnostics('java', 'something completely different'), []);
  assert.deepEqual(parseDiagnostics('python', ''), []);
  assert.deepEqual(parseDiagnostics('cpp', 'collect2: error: ld returned 1 exit status'), []);
});

test('Java compile error carries structured diagnostics through executeOnce', { timeout: 30000 }, async () => {
  const r = await executeOnce('java', [
    'public class Main {',
    '  public static void main(String[] args) {',
    '    int total = 1;',
    '    System.out.println(missing);',
    '  }',
    '}',
  ].join('\n'), '');
  assert.equal(r.status, 'compile_error');
  assert.ok(Array.isArray(r.diagnostics));
  assert.equal(r.diagnostics.length > 0, true);
  assert.equal(r.diagnostics[0].line, 4);
  assert.match(r.diagnostics[0].message, /cannot find symbol/);
});

test('Python syntax error is a compilation error, not a runtime error', { timeout: 30000 }, async () => {
  const r = await executeOnce('python', 'print("hello"', '');
  assert.equal(r.status, 'compile_error');
  assert.ok(r.diagnostics.length > 0);
  assert.equal(r.diagnostics[0].line, 1);
  assert.match(r.diagnostics[0].message, /SyntaxError/);
});

test('C compile error carries structured diagnostics through executeOnce', { timeout: 30000 }, async () => {
  const r = await executeOnce('c', [
    '#include <stdio.h>',
    'int main(void) {',
    '  total = 1;',
    '  return 0;',
    '}',
  ].join('\n'), '');
  assert.equal(r.status, 'compile_error');
  assert.ok(r.diagnostics.length > 0);
  assert.equal(r.diagnostics[0].line, 3);
  assert.match(r.diagnostics[0].message, /undeclared|undeclared identifier/);
});
