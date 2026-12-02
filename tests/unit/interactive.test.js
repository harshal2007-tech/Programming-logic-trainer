'use strict';

// Keep the timeout/cancel tests fast. This must be set before executor loads.
process.env.INTERACTIVE_TIMEOUT_MS = '3000';

const test = require('node:test');
const assert = require('node:assert/strict');
const { startInteractiveProgram, INTERACTIVE_TIMEOUT_MS } = require('../../backend/src/executor');

const FILE = {
  java: 'Main.java',
  python: 'main.py',
  c: 'main.c',
  cpp: 'main.cpp',
};

/**
 * Run a real interactive program. Input is sent when the engine reports a
 * likely prompt (or after a short idle fallback), never preloaded blindly, so
 * the test proves that stdin stays open and prompts are observable.
 */
function interactive(languageId, code, {
  inputs = [], eof = false, cancelAfterMs = null, testTimeoutMs = 30000,
} = {}) {
  return new Promise((resolve, reject) => {
    const events = [];
    let sent = 0;
    let eofSent = false;
    let finished = false;
    let sendTimer = null;
    let fallbackTimer = null;
    let cancelTimer = null;
    let globalTimer = null;
    let controller = null;

    const cleanup = () => {
      finished = true;
      clearTimeout(sendTimer);
      clearTimeout(fallbackTimer);
      clearTimeout(cancelTimer);
      clearTimeout(globalTimer);
    };

    function sendNext() {
      if (finished || !controller) return;
      if (sent < inputs.length) {
        if (sendTimer) return;
        sendTimer = setTimeout(() => {
          sendTimer = null;
          if (finished) return;
          const value = inputs[sent];
          sent += 1;
          const r = controller.sendInput(value);
          if (!r.ok) { cleanup(); reject(new Error(`sendInput failed: ${r.error}`)); }
          scheduleFallback();
        }, 25);
        return;
      }
      if (eof && !eofSent) {
        eofSent = true;
        controller.sendEof();
      }
    }

    function scheduleFallback() {
      clearTimeout(fallbackTimer);
      fallbackTimer = setTimeout(sendNext, 1200);
    }

    const started = startInteractiveProgram(
      languageId,
      [{ path: FILE[languageId], content: code }],
      FILE[languageId],
      {
        onEvent(event) {
          events.push(event);
          if (event.type === 'started') {
            if (cancelAfterMs != null) {
              cancelTimer = setTimeout(() => controller.cancel(), cancelAfterMs);
            }
            scheduleFallback();
          }
          if (event.type === 'awaiting_input' || event.type === 'idle') sendNext();
          if (event.type === 'end') finished = true;
        },
      },
    );
    controller = started.controller;

    globalTimer = setTimeout(() => {
      if (finished) return;
      try { controller.cancel(); } catch (_) {}
      cleanup();
      reject(new Error(`interactive test exceeded ${testTimeoutMs} ms`));
    }, testTimeoutMs);
    globalTimer.unref?.();

    started.promise.then((result) => {
      cleanup();
      resolve({
        result,
        events,
        stdout: events.filter((e) => e.type === 'stdout').map((e) => e.text).join(''),
        stderr: [
          ...events.filter((e) => e.type === 'stderr').map((e) => e.text),
          ...events.filter((e) => e.type === 'compile_error').map((e) => e.stderr || ''),
        ].join(''),
        inputs: events.filter((e) => e.type === 'input').map((e) => e.text),
        prompts: events.filter((e) => e.type === 'awaiting_input').map((e) => e.prompt),
      });
    }).catch((err) => { cleanup(); reject(err); });
  });
}

test('Java Scanner streams two prompts and receives live stdin', { timeout: 30000 }, async () => {
  const code = [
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
  const run = await interactive('java', code, { inputs: ['10\n', '20\n'] });
  assert.equal(run.result.status, 'success');
  assert.equal(run.result.exitCode, 0);
  assert.match(run.stdout, /Enter first number:/);
  assert.match(run.stdout, /Enter second number:/);
  assert.match(run.stdout, /Sum = 30/);
  assert.deepEqual(run.inputs, ['10\n', '20\n']);
  assert.ok(run.prompts.length >= 2, 'both prompts must be reported without a trailing newline');
});

test('Java BufferedReader receives two live lines', { timeout: 30000 }, async () => {
  const code = [
    'import java.io.*;',
    'public class Main {',
    '  public static void main(String[] a) throws Exception {',
    '    BufferedReader br = new BufferedReader(new InputStreamReader(System.in));',
    '    System.out.print("Name: "); String name = br.readLine();',
    '    System.out.print("Age: "); int age = Integer.parseInt(br.readLine());',
    '    System.out.println(name + " is " + age);',
    '  }',
    '}',
  ].join('\n');
  const run = await interactive('java', code, { inputs: ['Ada\n', '36\n'] });
  assert.equal(run.result.status, 'success', run.stderr);
  assert.match(run.stdout, /Name:/);
  assert.match(run.stdout, /Ada is 36/);
});

test('C scanf receives live input after flushed prompts', { timeout: 30000 }, async () => {
  const code = [
    '#include <stdio.h>',
    'int main(void) {',
    '  int a, b;',
    '  printf("A: "); fflush(stdout); scanf("%d", &a);',
    '  printf("B: "); fflush(stdout); scanf("%d", &b);',
    '  printf("C = %d\\n", a + b);',
    '  return 0;',
    '}',
  ].join('\n');
  const run = await interactive('c', code, { inputs: ['4\n', '9\n'] });
  assert.equal(run.result.status, 'success', run.stderr);
  assert.match(run.stdout, /A:/);
  assert.match(run.stdout, /C = 13/);
});

test('C++ cin receives live input', { timeout: 30000 }, async () => {
  const code = [
    '#include <iostream>',
    'int main() {',
    '  int a, b;',
    '  std::cout << "A: "; std::cout.flush(); std::cin >> a;',
    '  std::cout << "B: "; std::cout.flush(); std::cin >> b;',
    '  std::cout << "C = " << (a + b) << std::endl;',
    '  return 0;',
    '}',
  ].join('\n');
  const run = await interactive('cpp', code, { inputs: ['11\n', '31\n'] });
  assert.equal(run.result.status, 'success', run.stderr);
  assert.match(run.stdout, /A:/);
  assert.match(run.stdout, /C = 42/);
});

test('Python input() receives live input', { timeout: 30000 }, async () => {
  const code = 'name = input("Name: ")\nage = int(input("Age: "))\nprint(f"{name} is {age}")';
  const run = await interactive('python', code, { inputs: ['Grace\n', '85\n'] });
  assert.equal(run.result.status, 'success', run.stderr);
  assert.match(run.stdout, /Name:/);
  assert.match(run.stdout, /Grace is 85/);
});

test('a prompt without punctuation still accepts live input', { timeout: 30000 }, async () => {
  const run = await interactive('python', 'value = input("Name ")\nprint("Hi " + value)', { inputs: ['Lin\n'] });
  assert.equal(run.result.status, 'success', run.stderr);
  assert.match(run.stdout, /Name /);
  assert.match(run.stdout, /Hi Lin/);
});

test('EOF closes stdin for a read-to-end program', { timeout: 30000 }, async () => {
  const code = 'import sys\ndata = sys.stdin.read()\nprint("chars=" + str(len(data)))';
  const run = await interactive('python', code, { inputs: ['abc\n'], eof: true });
  assert.equal(run.result.status, 'success', run.stderr);
  assert.match(run.stdout, /chars=4/);
});

test('programs with no output finish successfully with empty stdout', { timeout: 30000 }, async () => {
  const run = await interactive('python', 'x = 5\n');
  assert.equal(run.result.status, 'success');
  assert.equal(run.result.exitCode, 0);
  assert.equal(run.stdout, '');
  assert.equal(run.stderr, '');
});

test('compile errors are distinct and produce diagnostics', { timeout: 30000 }, async () => {
  const run = await interactive('java', 'public class Main { this is not java }');
  assert.equal(run.result.status, 'compile_error');
  assert.equal(run.result.exitCode, null);
  assert.ok(run.stderr.length > 0);
  const compileError = run.events.find((e) => e.type === 'compile_error');
  assert.ok(compileError, 'a compile_error event must be emitted');
  assert.ok(Array.isArray(compileError.diagnostics) && compileError.diagnostics.length > 0);
});

test('runtime exceptions keep their real stderr and non-zero exit code', { timeout: 30000 }, async () => {
  const run = await interactive('java', [
    'public class Main {',
    '  public static void main(String[] a) {',
    '    System.out.println("before");',
    '    throw new RuntimeException("boom");',
    '  }',
    '}',
  ].join('\n'));
  assert.equal(run.result.status, 'runtime_error');
  assert.notEqual(run.result.exitCode, 0);
  assert.match(run.stdout, /before/);
  assert.match(run.stderr, /RuntimeException: boom/);
});

test('an infinite loop is killed at the interactive timeout', { timeout: 30000 }, async () => {
  assert.equal(INTERACTIVE_TIMEOUT_MS, 3000);
  const started = Date.now();
  const run = await interactive('java', 'public class Main { public static void main(String[] a) { while (true) {} } }');
  assert.equal(run.result.status, 'time_limit_exceeded');
  assert.equal(run.result.timedOut, true);
  assert.ok(Date.now() - started >= 2500, 'the timeout must actually elapse');
  assert.ok(run.events.some((e) => e.type === 'phase' && e.phase === 'timing_out'));
});

test('Stop cancels a running process and reports cancelled', { timeout: 30000 }, async () => {
  const run = await interactive('java', 'public class Main { public static void main(String[] a) { System.out.println("started"); while (true) {} } }', { cancelAfterMs: 350 });
  assert.equal(run.result.status, 'cancelled');
  assert.equal(run.result.cancelled, true);
  assert.match(run.stdout, /started/);
  assert.ok(run.events.some((e) => e.type === 'phase' && e.phase === 'cancelling'));
});

test('Unicode survives the stdout decoder', { timeout: 30000 }, async () => {
  const run = await interactive('python', 'print("héllo 世界 🚀")');
  assert.equal(run.result.status, 'success');
  assert.match(run.stdout, /héllo 世界 🚀/);
});

test('runaway output is capped and the process is stopped', { timeout: 30000 }, async () => {
  const run = await interactive('python', 'while True:\n    print("x" * 1024)');
  assert.equal(run.result.status, 'output_limit_exceeded');
  assert.equal(run.result.outputLimit, true);
  assert.ok(run.stdout.length <= 64 * 1024 + 200, 'stdout must be bounded');
  assert.match(run.stdout, /OUTPUT TRUNCATED/);
});

test('consecutive runs are isolated and both receive their own input', { timeout: 45000 }, async () => {
  const code = 'value = input()\nprint("value=" + value)';
  const first = await interactive('python', code, { inputs: ['one\n'] });
  const second = await interactive('python', code, { inputs: ['two\n'] });
  assert.equal(first.result.status, 'success');
  assert.equal(second.result.status, 'success');
  assert.match(first.stdout, /value=one/);
  assert.match(second.stdout, /value=two/);
  assert.ok(!second.stdout.includes('one'), 'the second run must not see the first run output');
});
