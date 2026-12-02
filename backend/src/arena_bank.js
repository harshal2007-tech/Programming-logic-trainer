'use strict';
/**
 * PLT Logic Arena question bank.
 *
 * This is deliberately separate from data/bank and data/quiz. Arena questions
 * are short, beginner/intermediate game rounds. Every code question ships with:
 *   - starterCode  : what the player sees (a buggy program in round 3)
 *   - reference    : a known-correct solution, server-side only
 *   - tests        : public examples plus hidden evaluation cases
 *
 * `scripts/verify_arena.js` executes every reference solution against every
 * test and checks every MCQ/output answer. Nothing in this file is sent to a
 * client except through publicQuestion().
 */

const ROUNDS = Object.freeze([
  Object.freeze({ round: 1, key: 'mcq', name: 'MCQ Challenge', short: 'MCQ', type: 'mcq', points: 10, timeLimitSec: 60 }),
  Object.freeze({ round: 2, key: 'output', name: 'Output Prediction', short: 'Output', type: 'choice', points: 15, timeLimitSec: 75 }),
  Object.freeze({ round: 3, key: 'debug', name: 'Debugging Challenge', short: 'Debug', type: 'code', points: 20, timeLimitSec: 180 }),
  Object.freeze({ round: 4, key: 'logic', name: 'Logic Building', short: 'Logic', type: 'code', points: 30, timeLimitSec: 240 }),
  Object.freeze({ round: 5, key: 'coding', name: 'Final Coding Challenge', short: 'Coding', type: 'code', points: 30, timeLimitSec: 300 }),
]);

const LANGUAGES = Object.freeze(['java', 'python', 'c', 'cpp']);
const LANGUAGE_NAMES = Object.freeze({ java: 'Java', python: 'Python', c: 'C', cpp: 'C++' });
const MAX_ROUND_SCORE = ROUNDS.reduce((sum, round) => sum + round.points, 0);

const QUESTIONS = {};

function add(question) {
  if (!question || !question.id) throw new Error('Arena question needs an id.');
  if (QUESTIONS[question.id]) throw new Error(`Duplicate arena question: ${question.id}`);
  QUESTIONS[question.id] = Object.freeze(question);
}

/* -------------------------------------------------------------------------
 * Round 1 - MCQ (programming fundamentals)
 * ---------------------------------------------------------------------- */
add({
  id: 'java-mcq-1', round: 1, key: 'mcq', language: 'java', type: 'mcq',
  title: 'Variables and data types',
  prompt: 'Which Java declaration correctly stores the decimal value 19.99?',
  options: ['double price = 19.99;', 'int price = 19.99;', 'String price = 19.99;', 'boolean price = 19.99;'],
  answer: 0,
  explanation: 'double is Java\'s floating-point type for values with a fractional part. int stores whole numbers only, String needs quotes, and boolean stores only true or false.',
});
add({
  id: 'python-mcq-1', round: 1, key: 'mcq', language: 'python', type: 'mcq',
  title: 'Python data types',
  prompt: 'What is the data type of the value 3.14 in Python?',
  options: ['float', 'int', 'str', 'bool'],
  answer: 0,
  explanation: 'A number written with a decimal point is a float in Python. int is for whole numbers, str is text and bool is True/False.',
});
add({
  id: 'c-mcq-1', round: 1, key: 'mcq', language: 'c', type: 'mcq',
  title: 'printf format specifiers',
  prompt: 'Which printf format specifier prints an int value in C?',
  options: ['%d', '%f', '%s', '%c'],
  answer: 0,
  explanation: '%d prints a signed integer. %f prints a floating-point value, %s a string and %c a single character.',
});
add({
  id: 'cpp-mcq-1', round: 1, key: 'mcq', language: 'cpp', type: 'mcq',
  title: 'The iostream header',
  prompt: 'Which standard header must be included to use std::cout in C++?',
  options: ['<iostream>', '<stdio.h>', '<string>', '<math.h>'],
  answer: 0,
  explanation: 'std::cout and std::cin are declared in <iostream>. <stdio.h> is the C input/output header.',
});

/* -------------------------------------------------------------------------
 * Round 2 - Output prediction (MCQ-style so whitespace cannot cause a
 * false negative). The snippet is executed by the verifier.
 * ---------------------------------------------------------------------- */
add({
  id: 'java-output-1', round: 2, key: 'output', language: 'java', type: 'choice',
  title: 'Increment operators',
  prompt: 'What does this Java program print?',
  code: 'int x = 5;\nint y = x++ + ++x;\nSystem.out.println(x + " " + y);',
  options: ['7 12', '6 11', '7 11', '6 12'],
  answer: 0,
  explanation: 'x++ returns 5 and then makes x 6. ++x makes x 7 and returns 7. So y = 5 + 7 = 12, and the program prints "7 12".',
});
add({
  id: 'python-output-1', round: 2, key: 'output', language: 'python', type: 'choice',
  title: 'Lists are references',
  prompt: 'What does this Python program print?',
  code: 'x = [1, 2, 3]\ny = x\ny.append(4)\nprint(len(x))',
  options: ['3', '4', '5', 'Error'],
  answer: 1,
  explanation: 'y = x copies the reference, not the list. Both names point to the same list, so appending 4 changes x too and len(x) is 4.',
});
add({
  id: 'c-output-1', round: 2, key: 'output', language: 'c', type: 'choice',
  title: 'Loop accumulation',
  prompt: 'What does this C program print?',
  code: 'int sum = 0;\nfor (int i = 1; i <= 4; i++) {\n    sum += i;\n}\nprintf("%d", sum);',
  options: ['6', '10', '15', '4'],
  answer: 1,
  explanation: 'The loop adds 1 + 2 + 3 + 4. The condition i <= 4 includes 4, so the total is 10.',
});
add({
  id: 'cpp-output-1', round: 2, key: 'output', language: 'cpp', type: 'choice',
  title: 'continue in a loop',
  prompt: 'What does this C++ program print?',
  code: 'for (int i = 0; i < 3; i++) {\n    if (i == 1) continue;\n    std::cout << i;\n}',
  options: ['012', '02', '01', '2'],
  answer: 1,
  explanation: 'continue skips the rest of the loop body when i is 1. The program prints 0 and 2, so the output is "02".',
});

/* -------------------------------------------------------------------------
 * Round 3 - Debugging. The starter compiles but has one logic bug.
 * ---------------------------------------------------------------------- */
const DEBUG_TESTS = Object.freeze([
  { input: '0\n', expected_output: '0', hidden: 0 },
  { input: '1\n', expected_output: '1', hidden: 0 },
  { input: '5\n', expected_output: '15', hidden: 0 },
  { input: '10\n', expected_output: '55', hidden: 1 },
  { input: '100\n', expected_output: '5050', hidden: 1 },
]);
const DEBUG_EXPLANATION = 'The loop must include n itself. Changing the condition to i <= n (or range(1, n + 1) in Python) makes the sum correct.';
const DEBUG_PROMPT = 'This program should read a whole number n and print the sum 1 + 2 + ... + n. It compiles but gives the wrong answer for some inputs. Find and fix the bug.';

add({
  id: 'java-debug-1', round: 3, key: 'debug', language: 'java', type: 'code',
  title: 'Fix the sum loop',
  prompt: DEBUG_PROMPT,
  statement: 'Read one integer n (0 <= n <= 1000) and print the sum of all integers from 1 to n inclusive.',
  inputFormat: 'One integer n.',
  outputFormat: 'One integer: the sum 1 + 2 + ... + n.',
  examples: [{ input: '5', output: '15' }, { input: '1', output: '1' }],
  starterCode: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int sum = 0;\n        for (int i = 1; i < n; i++) {\n            sum += i;\n        }\n        System.out.println(sum);\n    }\n}\n',
  reference: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int sum = 0;\n        for (int i = 1; i <= n; i++) {\n            sum += i;\n        }\n        System.out.println(sum);\n    }\n}\n',
  tests: DEBUG_TESTS,
  explanation: DEBUG_EXPLANATION,
});
add({
  id: 'python-debug-1', round: 3, key: 'debug', language: 'python', type: 'code',
  title: 'Fix the sum loop',
  prompt: DEBUG_PROMPT,
  statement: 'Read one integer n (0 <= n <= 1000) and print the sum of all integers from 1 to n inclusive.',
  inputFormat: 'One integer n.',
  outputFormat: 'One integer: the sum 1 + 2 + ... + n.',
  examples: [{ input: '5', output: '15' }, { input: '1', output: '1' }],
  starterCode: 'n = int(input())\ntotal = 0\nfor i in range(1, n):\n    total += i\nprint(total)\n',
  reference: 'n = int(input())\ntotal = 0\nfor i in range(1, n + 1):\n    total += i\nprint(total)\n',
  tests: DEBUG_TESTS,
  explanation: DEBUG_EXPLANATION,
});
add({
  id: 'c-debug-1', round: 3, key: 'debug', language: 'c', type: 'code',
  title: 'Fix the sum loop',
  prompt: DEBUG_PROMPT,
  statement: 'Read one integer n (0 <= n <= 1000) and print the sum of all integers from 1 to n inclusive.',
  inputFormat: 'One integer n.',
  outputFormat: 'One integer: the sum 1 + 2 + ... + n.',
  examples: [{ input: '5', output: '15' }, { input: '1', output: '1' }],
  starterCode: '#include <stdio.h>\n\nint main(void) {\n    int n;\n    scanf("%d", &n);\n    int sum = 0;\n    for (int i = 1; i < n; i++) {\n        sum += i;\n    }\n    printf("%d\\n", sum);\n    return 0;\n}\n',
  reference: '#include <stdio.h>\n\nint main(void) {\n    int n;\n    scanf("%d", &n);\n    int sum = 0;\n    for (int i = 1; i <= n; i++) {\n        sum += i;\n    }\n    printf("%d\\n", sum);\n    return 0;\n}\n',
  tests: DEBUG_TESTS,
  explanation: DEBUG_EXPLANATION,
});
add({
  id: 'cpp-debug-1', round: 3, key: 'debug', language: 'cpp', type: 'code',
  title: 'Fix the sum loop',
  prompt: DEBUG_PROMPT,
  statement: 'Read one integer n (0 <= n <= 1000) and print the sum of all integers from 1 to n inclusive.',
  inputFormat: 'One integer n.',
  outputFormat: 'One integer: the sum 1 + 2 + ... + n.',
  examples: [{ input: '5', output: '15' }, { input: '1', output: '1' }],
  starterCode: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n    int sum = 0;\n    for (int i = 1; i < n; i++) {\n        sum += i;\n    }\n    cout << sum << endl;\n    return 0;\n}\n',
  reference: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n    int sum = 0;\n    for (int i = 1; i <= n; i++) {\n        sum += i;\n    }\n    cout << sum << endl;\n    return 0;\n}\n',
  tests: DEBUG_TESTS,
  explanation: DEBUG_EXPLANATION,
});

/* -------------------------------------------------------------------------
 * Round 4 - Logic building: factorial
 * ---------------------------------------------------------------------- */
const FACT_TESTS = Object.freeze([
  { input: '0\n', expected_output: '1', hidden: 0 },
  { input: '1\n', expected_output: '1', hidden: 0 },
  { input: '5\n', expected_output: '120', hidden: 0 },
  { input: '7\n', expected_output: '5040', hidden: 0 },
  { input: '10\n', expected_output: '3628800', hidden: 1 },
  { input: '12\n', expected_output: '479001600', hidden: 1 },
]);
const FACT_EXPLANATION = 'Start with 1 and multiply by every integer from 2 to n. The loop must include n, and 0! is 1 by definition.';
const FACT_PROMPT = 'Read a whole number n and print n! (n factorial). The factorial of 5 is 5 x 4 x 3 x 2 x 1 = 120.';

add({
  id: 'java-logic-1', round: 4, key: 'logic', language: 'java', type: 'code',
  title: 'Factorial',
  prompt: FACT_PROMPT,
  statement: 'Read one integer n (0 <= n <= 12) and print n! using a loop. Do not use a library factorial method.',
  inputFormat: 'One integer n.',
  outputFormat: 'One integer: n!.',
  examples: [{ input: '5', output: '120' }, { input: '0', output: '1' }],
  starterCode: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        long factorial = 1;\n        // TODO: multiply factorial by every number from 2 to n.\n        System.out.println(factorial);\n    }\n}\n',
  reference: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        long factorial = 1;\n        for (int i = 2; i <= n; i++) {\n            factorial *= i;\n        }\n        System.out.println(factorial);\n    }\n}\n',
  tests: FACT_TESTS,
  explanation: FACT_EXPLANATION,
});
add({
  id: 'python-logic-1', round: 4, key: 'logic', language: 'python', type: 'code',
  title: 'Factorial',
  prompt: FACT_PROMPT,
  statement: 'Read one integer n (0 <= n <= 12) and print n! using a loop. Do not use math.factorial.',
  inputFormat: 'One integer n.',
  outputFormat: 'One integer: n!.',
  examples: [{ input: '5', output: '120' }, { input: '0', output: '1' }],
  starterCode: 'n = int(input())\nfactorial = 1\n# TODO: multiply factorial by every number from 2 to n.\nprint(factorial)\n',
  reference: 'n = int(input())\nfactorial = 1\nfor i in range(2, n + 1):\n    factorial *= i\nprint(factorial)\n',
  tests: FACT_TESTS,
  explanation: FACT_EXPLANATION,
});
add({
  id: 'c-logic-1', round: 4, key: 'logic', language: 'c', type: 'code',
  title: 'Factorial',
  prompt: FACT_PROMPT,
  statement: 'Read one integer n (0 <= n <= 12) and print n! using a loop.',
  inputFormat: 'One integer n.',
  outputFormat: 'One integer: n!.',
  examples: [{ input: '5', output: '120' }, { input: '0', output: '1' }],
  starterCode: '#include <stdio.h>\n\nint main(void) {\n    int n;\n    scanf("%d", &n);\n    long long factorial = 1;\n    /* TODO: multiply factorial by every number from 2 to n. */\n    printf("%lld\\n", factorial);\n    return 0;\n}\n',
  reference: '#include <stdio.h>\n\nint main(void) {\n    int n;\n    scanf("%d", &n);\n    long long factorial = 1;\n    for (int i = 2; i <= n; i++) {\n        factorial *= i;\n    }\n    printf("%lld\\n", factorial);\n    return 0;\n}\n',
  tests: FACT_TESTS,
  explanation: FACT_EXPLANATION,
});
add({
  id: 'cpp-logic-1', round: 4, key: 'logic', language: 'cpp', type: 'code',
  title: 'Factorial',
  prompt: FACT_PROMPT,
  statement: 'Read one integer n (0 <= n <= 12) and print n! using a loop.',
  inputFormat: 'One integer n.',
  outputFormat: 'One integer: n!.',
  examples: [{ input: '5', output: '120' }, { input: '0', output: '1' }],
  starterCode: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n    long long factorial = 1;\n    // TODO: multiply factorial by every number from 2 to n.\n    cout << factorial << endl;\n    return 0;\n}\n',
  reference: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n    long long factorial = 1;\n    for (int i = 2; i <= n; i++) {\n        factorial *= i;\n    }\n    cout << factorial << endl;\n    return 0;\n}\n',
  tests: FACT_TESTS,
  explanation: FACT_EXPLANATION,
});

/* -------------------------------------------------------------------------
 * Round 5 - Final coding: first n Fibonacci numbers
 * ---------------------------------------------------------------------- */
const FIB_TESTS = Object.freeze([
  { input: '1\n', expected_output: '0', hidden: 0 },
  { input: '2\n', expected_output: '0 1', hidden: 0 },
  { input: '5\n', expected_output: '0 1 1 2 3', hidden: 0 },
  { input: '8\n', expected_output: '0 1 1 2 3 5 8 13', hidden: 0 },
  { input: '10\n', expected_output: '0 1 1 2 3 5 8 13 21 34', hidden: 1 },
  { input: '15\n', expected_output: '0 1 1 2 3 5 8 13 21 34 55 89 144 233 377', hidden: 1 },
]);
const FIB_EXPLANATION = 'Keep two values, a and b. Print a, then move forward with a = b and b = a + b. Print a space before every number except the first.';
const FIB_PROMPT = 'Read a whole number n and print the first n Fibonacci numbers on one line, separated by single spaces. Start with 0 and 1.';

add({
  id: 'java-coding-1', round: 5, key: 'coding', language: 'java', type: 'code',
  title: 'Fibonacci series',
  prompt: FIB_PROMPT,
  statement: 'Read one integer n (1 <= n <= 20). Print the first n Fibonacci numbers on one line, separated by single spaces. The sequence starts 0, 1, 1, 2, 3, ...',
  inputFormat: 'One integer n.',
  outputFormat: 'The first n Fibonacci numbers, separated by spaces.',
  examples: [{ input: '5', output: '0 1 1 2 3' }, { input: '1', output: '0' }],
  starterCode: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int a = 0;\n        int b = 1;\n        // TODO: print the first n Fibonacci numbers on one line.\n    }\n}\n',
  reference: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int a = 0;\n        int b = 1;\n        for (int i = 0; i < n; i++) {\n            if (i > 0) System.out.print(" ");\n            System.out.print(a);\n            int next = a + b;\n            a = b;\n            b = next;\n        }\n        System.out.println();\n    }\n}\n',
  tests: FIB_TESTS,
  explanation: FIB_EXPLANATION,
});
add({
  id: 'python-coding-1', round: 5, key: 'coding', language: 'python', type: 'code',
  title: 'Fibonacci series',
  prompt: FIB_PROMPT,
  statement: 'Read one integer n (1 <= n <= 20). Print the first n Fibonacci numbers on one line, separated by single spaces. The sequence starts 0, 1, 1, 2, 3, ...',
  inputFormat: 'One integer n.',
  outputFormat: 'The first n Fibonacci numbers, separated by spaces.',
  examples: [{ input: '5', output: '0 1 1 2 3' }, { input: '1', output: '0' }],
  starterCode: 'n = int(input())\na, b = 0, 1\n# TODO: print the first n Fibonacci numbers on one line.\n',
  reference: 'n = int(input())\na, b = 0, 1\nparts = []\nfor _ in range(n):\n    parts.append(str(a))\n    a, b = b, a + b\nprint(" ".join(parts))\n',
  tests: FIB_TESTS,
  explanation: FIB_EXPLANATION,
});
add({
  id: 'c-coding-1', round: 5, key: 'coding', language: 'c', type: 'code',
  title: 'Fibonacci series',
  prompt: FIB_PROMPT,
  statement: 'Read one integer n (1 <= n <= 20). Print the first n Fibonacci numbers on one line, separated by single spaces. The sequence starts 0, 1, 1, 2, 3, ...',
  inputFormat: 'One integer n.',
  outputFormat: 'The first n Fibonacci numbers, separated by spaces.',
  examples: [{ input: '5', output: '0 1 1 2 3' }, { input: '1', output: '0' }],
  starterCode: '#include <stdio.h>\n\nint main(void) {\n    int n;\n    scanf("%d", &n);\n    int a = 0, b = 1;\n    /* TODO: print the first n Fibonacci numbers on one line. */\n    return 0;\n}\n',
  reference: '#include <stdio.h>\n\nint main(void) {\n    int n;\n    scanf("%d", &n);\n    int a = 0, b = 1;\n    for (int i = 0; i < n; i++) {\n        if (i > 0) printf(" ");\n        printf("%d", a);\n        int next = a + b;\n        a = b;\n        b = next;\n    }\n    printf("\\n");\n    return 0;\n}\n',
  tests: FIB_TESTS,
  explanation: FIB_EXPLANATION,
});
add({
  id: 'cpp-coding-1', round: 5, key: 'coding', language: 'cpp', type: 'code',
  title: 'Fibonacci series',
  prompt: FIB_PROMPT,
  statement: 'Read one integer n (1 <= n <= 20). Print the first n Fibonacci numbers on one line, separated by single spaces. The sequence starts 0, 1, 1, 2, 3, ...',
  inputFormat: 'One integer n.',
  outputFormat: 'The first n Fibonacci numbers, separated by spaces.',
  examples: [{ input: '5', output: '0 1 1 2 3' }, { input: '1', output: '0' }],
  starterCode: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n    int a = 0, b = 1;\n    // TODO: print the first n Fibonacci numbers on one line.\n    return 0;\n}\n',
  reference: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n    int a = 0, b = 1;\n    for (int i = 0; i < n; i++) {\n        if (i > 0) cout << " ";\n        cout << a;\n        int next = a + b;\n        a = b;\n        b = next;\n    }\n    cout << endl;\n    return 0;\n}\n',
  tests: FIB_TESTS,
  explanation: FIB_EXPLANATION,
});

/* -------------------------------------------------------------------------
 * Extra Logic Building and Final Coding variants.
 *
 * A room selects one variant per round from a deterministic, seed-based pool.
 * Every player in that room receives the same question, and the pool covers
 * the beginner topics requested for the Arena: prime, factorial, reverse,
 * palindrome, largest; Fibonacci, Armstrong, arrays and strings.
 * ---------------------------------------------------------------------- */
function addCodeVariants({ round, key, slug, title, prompt, statement, inputFormat, outputFormat, examples, tests, explanation, variants }) {
  for (const language of LANGUAGES) {
    const variant = variants[language];
    add({
      id: `${language}-${key}-${slug}`,
      round,
      key,
      language,
      type: 'code',
      title,
      prompt,
      statement: variant.statement || statement,
      inputFormat,
      outputFormat,
      examples,
      starterCode: variant.starterCode,
      reference: variant.reference,
      tests,
      explanation,
    });
  }
}

const PRIME_TESTS = Object.freeze([
  { input: '2\n', expected_output: 'prime', hidden: 0 },
  { input: '3\n', expected_output: 'prime', hidden: 0 },
  { input: '4\n', expected_output: 'not prime', hidden: 0 },
  { input: '17\n', expected_output: 'prime', hidden: 0 },
  { input: '25\n', expected_output: 'not prime', hidden: 1 },
  { input: '97\n', expected_output: 'prime', hidden: 1 },
  { input: '7919\n', expected_output: 'prime', hidden: 1 },
  { input: '8000\n', expected_output: 'not prime', hidden: 1 },
]);
addCodeVariants({
  round: 4, key: 'logic', slug: 'prime',
  title: 'Prime check',
  prompt: 'Read a whole number n and decide whether it is prime. A prime number is greater than 1 and has exactly two factors: 1 and itself.',
  statement: 'Read one integer n (2 <= n <= 10000). Print "prime" if n is prime, otherwise print "not prime".',
  inputFormat: 'One integer n.',
  outputFormat: 'The word prime or the words not prime.',
  examples: [{ input: '7', output: 'prime' }, { input: '8', output: 'not prime' }],
  tests: PRIME_TESTS,
  explanation: 'Check divisors from 2 up to the square root of n. If any divisor divides n exactly, n is not prime. Testing i * i <= n is enough because a larger factor would have a matching smaller factor.',
  variants: {
    java: {
      starterCode: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        boolean prime = n >= 2;\n        // TODO: test possible divisors and update prime.\n        System.out.println(prime ? "prime" : "not prime");\n    }\n}\n',
      reference: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        boolean prime = n >= 2;\n        for (int i = 2; i * i <= n; i++) {\n            if (n % i == 0) {\n                prime = false;\n                break;\n            }\n        }\n        System.out.println(prime ? "prime" : "not prime");\n    }\n}\n',
    },
    python: {
      starterCode: 'n = int(input())\nprime = n >= 2\n# TODO: test possible divisors and update prime.\nprint("prime" if prime else "not prime")\n',
      reference: 'n = int(input())\nprime = n >= 2\ni = 2\nwhile i * i <= n:\n    if n % i == 0:\n        prime = False\n        break\n    i += 1\nprint("prime" if prime else "not prime")\n',
    },
    c: {
      starterCode: '#include <stdio.h>\n\nint main(void) {\n    int n;\n    scanf("%d", &n);\n    int prime = n >= 2;\n    /* TODO: test possible divisors and update prime. */\n    printf("%s\\n", prime ? "prime" : "not prime");\n    return 0;\n}\n',
      reference: '#include <stdio.h>\n\nint main(void) {\n    int n;\n    scanf("%d", &n);\n    int prime = n >= 2;\n    for (int i = 2; i * i <= n; i++) {\n        if (n % i == 0) {\n            prime = 0;\n            break;\n        }\n    }\n    printf("%s\\n", prime ? "prime" : "not prime");\n    return 0;\n}\n',
    },
    cpp: {
      starterCode: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n    bool prime = n >= 2;\n    // TODO: test possible divisors and update prime.\n    cout << (prime ? "prime" : "not prime") << endl;\n    return 0;\n}\n',
      reference: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n    bool prime = n >= 2;\n    for (int i = 2; i * i <= n; i++) {\n        if (n % i == 0) {\n            prime = false;\n            break;\n        }\n    }\n    cout << (prime ? "prime" : "not prime") << endl;\n    return 0;\n}\n',
    },
  },
});

const REVERSE_TESTS = Object.freeze([
  { input: '0\n', expected_output: '0', hidden: 0 },
  { input: '7\n', expected_output: '7', hidden: 0 },
  { input: '12345\n', expected_output: '54321', hidden: 0 },
  { input: '1200\n', expected_output: '21', hidden: 0 },
  { input: '1000\n', expected_output: '1', hidden: 1 },
  { input: '987654\n', expected_output: '456789', hidden: 1 },
  { input: '10\n', expected_output: '1', hidden: 1 },
]);
addCodeVariants({
  round: 4, key: 'logic', slug: 'reverse',
  title: 'Reverse a number',
  prompt: 'Read a non-negative whole number and print its digits in reverse order. Leading zeros in the result are not printed (for example, 1200 becomes 21).',
  statement: 'Read one integer n (0 <= n <= 1000000). Print the number formed by its digits in reverse order.',
  inputFormat: 'One integer n.',
  outputFormat: 'One integer: n with its digits reversed.',
  examples: [{ input: '12345', output: '54321' }, { input: '1200', output: '21' }],
  tests: REVERSE_TESTS,
  explanation: 'Take the last digit with n % 10, add it to the right of the reversed value, then remove that digit with n / 10. Repeating until n is zero builds the reversed number. A zero input must still print 0.',
  variants: {
    java: {
      starterCode: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int reversed = n;\n        // TODO: build the reversed number from the digits of n.\n        System.out.println(reversed);\n    }\n}\n',
      reference: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int reversed = 0;\n        while (n > 0) {\n            reversed = reversed * 10 + n % 10;\n            n /= 10;\n        }\n        System.out.println(reversed);\n    }\n}\n',
    },
    python: {
      starterCode: 'n = int(input())\nreversed_number = n\n# TODO: build the reversed number from the digits of n.\nprint(reversed_number)\n',
      reference: 'n = int(input())\nreversed_number = 0\nwhile n > 0:\n    reversed_number = reversed_number * 10 + n % 10\n    n //= 10\nprint(reversed_number)\n',
    },
    c: {
      starterCode: '#include <stdio.h>\n\nint main(void) {\n    int n;\n    scanf("%d", &n);\n    int reversed = n;\n    /* TODO: build the reversed number from the digits of n. */\n    printf("%d\\n", reversed);\n    return 0;\n}\n',
      reference: '#include <stdio.h>\n\nint main(void) {\n    int n;\n    scanf("%d", &n);\n    int reversed = 0;\n    while (n > 0) {\n        reversed = reversed * 10 + n % 10;\n        n /= 10;\n    }\n    printf("%d\\n", reversed);\n    return 0;\n}\n',
    },
    cpp: {
      starterCode: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n    int reversed = n;\n    // TODO: build the reversed number from the digits of n.\n    cout << reversed << endl;\n    return 0;\n}\n',
      reference: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n    int reversed = 0;\n    while (n > 0) {\n        reversed = reversed * 10 + n % 10;\n        n /= 10;\n    }\n    cout << reversed << endl;\n    return 0;\n}\n',
    },
  },
});

const PALINDROME_TESTS = Object.freeze([
  { input: '0\n', expected_output: 'palindrome', hidden: 0 },
  { input: '7\n', expected_output: 'palindrome', hidden: 0 },
  { input: '121\n', expected_output: 'palindrome', hidden: 0 },
  { input: '123\n', expected_output: 'not palindrome', hidden: 0 },
  { input: '1221\n', expected_output: 'palindrome', hidden: 1 },
  { input: '10\n', expected_output: 'not palindrome', hidden: 1 },
  { input: '1001\n', expected_output: 'palindrome', hidden: 1 },
  { input: '12321\n', expected_output: 'palindrome', hidden: 1 },
]);
addCodeVariants({
  round: 4, key: 'logic', slug: 'palindrome',
  title: 'Palindrome number',
  prompt: 'Read a non-negative whole number and decide whether it reads the same forwards and backwards. For example, 121 is a palindrome and 123 is not.',
  statement: 'Read one integer n (0 <= n <= 1000000). Print "palindrome" if n is a palindrome, otherwise print "not palindrome".',
  inputFormat: 'One integer n.',
  outputFormat: 'The word palindrome or the words not palindrome.',
  examples: [{ input: '121', output: 'palindrome' }, { input: '123', output: 'not palindrome' }],
  tests: PALINDROME_TESTS,
  explanation: 'Reverse the digits and compare the reversed value with the original. Single digits and 0 are palindromes because they read the same in both directions.',
  variants: {
    java: {
      starterCode: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        boolean palindrome = true;\n        // TODO: compare n with its reversed digits.\n        System.out.println(palindrome ? "palindrome" : "not palindrome");\n    }\n}\n',
      reference: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int original = n;\n        int reversed = 0;\n        while (n > 0) {\n            reversed = reversed * 10 + n % 10;\n            n /= 10;\n        }\n        System.out.println(original == reversed ? "palindrome" : "not palindrome");\n    }\n}\n',
    },
    python: {
      starterCode: 'n = int(input())\npalindrome = True\n# TODO: compare n with its reversed digits.\nprint("palindrome" if palindrome else "not palindrome")\n',
      reference: 'n = int(input())\noriginal = n\nreversed_number = 0\nwhile n > 0:\n    reversed_number = reversed_number * 10 + n % 10\n    n //= 10\nprint("palindrome" if original == reversed_number else "not palindrome")\n',
    },
    c: {
      starterCode: '#include <stdio.h>\n\nint main(void) {\n    int n;\n    scanf("%d", &n);\n    int palindrome = 1;\n    /* TODO: compare n with its reversed digits. */\n    printf("%s\\n", palindrome ? "palindrome" : "not palindrome");\n    return 0;\n}\n',
      reference: '#include <stdio.h>\n\nint main(void) {\n    int n;\n    scanf("%d", &n);\n    int original = n;\n    int reversed = 0;\n    while (n > 0) {\n        reversed = reversed * 10 + n % 10;\n        n /= 10;\n    }\n    printf("%s\\n", original == reversed ? "palindrome" : "not palindrome");\n    return 0;\n}\n',
    },
    cpp: {
      starterCode: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n    bool palindrome = true;\n    // TODO: compare n with its reversed digits.\n    cout << (palindrome ? "palindrome" : "not palindrome") << endl;\n    return 0;\n}\n',
      reference: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n    int original = n;\n    int reversed = 0;\n    while (n > 0) {\n        reversed = reversed * 10 + n % 10;\n        n /= 10;\n    }\n    cout << (original == reversed ? "palindrome" : "not palindrome") << endl;\n    return 0;\n}\n',
    },
  },
});

const LARGEST_TESTS = Object.freeze([
  { input: '3 9 4\n', expected_output: '9', hidden: 0 },
  { input: '-5 -2 -9\n', expected_output: '-2', hidden: 0 },
  { input: '7 7 7\n', expected_output: '7', hidden: 0 },
  { input: '10 2 8\n', expected_output: '10', hidden: 0 },
  { input: '-1 -5 -3\n', expected_output: '-1', hidden: 1 },
  { input: '1000000 -1000000 0\n', expected_output: '1000000', hidden: 1 },
  { input: '0 0 -1\n', expected_output: '0', hidden: 1 },
]);
addCodeVariants({
  round: 4, key: 'logic', slug: 'largest',
  title: 'Largest of three',
  prompt: 'Read three whole numbers on one line and print the largest one. The numbers may be negative.',
  statement: 'Read three integers a, b and c (-1000000 <= a, b, c <= 1000000). Print the largest value.',
  inputFormat: 'Three integers separated by spaces.',
  outputFormat: 'One integer: the largest of the three values.',
  examples: [{ input: '3 9 4', output: '9' }, { input: '-5 -2 -9', output: '-2' }],
  tests: LARGEST_TESTS,
  explanation: 'Start with the first number as the largest. Compare the second and third numbers with it and replace it whenever a larger value appears. This also works when all values are negative.',
  variants: {
    java: {
      starterCode: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt();\n        int b = sc.nextInt();\n        int c = sc.nextInt();\n        int largest = a;\n        // TODO: compare b and c with largest.\n        System.out.println(largest);\n    }\n}\n',
      reference: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt();\n        int b = sc.nextInt();\n        int c = sc.nextInt();\n        int largest = a;\n        if (b > largest) largest = b;\n        if (c > largest) largest = c;\n        System.out.println(largest);\n    }\n}\n',
    },
    python: {
      starterCode: 'a, b, c = map(int, input().split())\nlargest = a\n# TODO: compare b and c with largest.\nprint(largest)\n',
      reference: 'a, b, c = map(int, input().split())\nlargest = a\nif b > largest:\n    largest = b\nif c > largest:\n    largest = c\nprint(largest)\n',
    },
    c: {
      starterCode: '#include <stdio.h>\n\nint main(void) {\n    int a, b, c;\n    scanf("%d %d %d", &a, &b, &c);\n    int largest = a;\n    /* TODO: compare b and c with largest. */\n    printf("%d\\n", largest);\n    return 0;\n}\n',
      reference: '#include <stdio.h>\n\nint main(void) {\n    int a, b, c;\n    scanf("%d %d %d", &a, &b, &c);\n    int largest = a;\n    if (b > largest) largest = b;\n    if (c > largest) largest = c;\n    printf("%d\\n", largest);\n    return 0;\n}\n',
    },
    cpp: {
      starterCode: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int a, b, c;\n    cin >> a >> b >> c;\n    int largest = a;\n    // TODO: compare b and c with largest.\n    cout << largest << endl;\n    return 0;\n}\n',
      reference: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int a, b, c;\n    cin >> a >> b >> c;\n    int largest = a;\n    if (b > largest) largest = b;\n    if (c > largest) largest = c;\n    cout << largest << endl;\n    return 0;\n}\n',
    },
  },
});

const ARMSTRONG_TESTS = Object.freeze([
  { input: '0\n', expected_output: 'armstrong', hidden: 0 },
  { input: '1\n', expected_output: 'armstrong', hidden: 0 },
  { input: '153\n', expected_output: 'armstrong', hidden: 0 },
  { input: '100\n', expected_output: 'not armstrong', hidden: 0 },
  { input: '370\n', expected_output: 'armstrong', hidden: 1 },
  { input: '371\n', expected_output: 'armstrong', hidden: 1 },
  { input: '407\n', expected_output: 'armstrong', hidden: 1 },
  { input: '9474\n', expected_output: 'armstrong', hidden: 1 },
  { input: '123\n', expected_output: 'not armstrong', hidden: 1 },
]);
addCodeVariants({
  round: 5, key: 'coding', slug: 'armstrong',
  title: 'Armstrong number',
  prompt: 'Read a non-negative whole number and decide whether it is an Armstrong number. An Armstrong number equals the sum of its digits raised to the power of the number of digits. For example, 153 = 1^3 + 5^3 + 3^3.',
  statement: 'Read one integer n (0 <= n <= 99999). Print "armstrong" if n is an Armstrong number, otherwise print "not armstrong".',
  inputFormat: 'One integer n.',
  outputFormat: 'The word armstrong or the words not armstrong.',
  examples: [{ input: '153', output: 'armstrong' }, { input: '100', output: 'not armstrong' }],
  tests: ARMSTRONG_TESTS,
  explanation: 'Count the digits, then add each digit raised to that count. 153 has three digits, so 1^3 + 5^3 + 3^3 = 153. Zero is an Armstrong number because 0^1 = 0.',
  variants: {
    java: {
      starterCode: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        boolean armstrong = false;\n        // TODO: count digits and sum each digit raised to that power.\n        System.out.println(armstrong ? "armstrong" : "not armstrong");\n    }\n}\n',
      reference: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int original = n;\n        int digits = String.valueOf(n).length();\n        int sum = 0;\n        while (n > 0) {\n            int digit = n % 10;\n            sum += (int) Math.pow(digit, digits);\n            n /= 10;\n        }\n        System.out.println(original == sum ? "armstrong" : "not armstrong");\n    }\n}\n',
    },
    python: {
      starterCode: 'n = int(input())\narmstrong = False\n# TODO: count digits and sum each digit raised to that power.\nprint("armstrong" if armstrong else "not armstrong")\n',
      reference: 'n = int(input())\ndigits = len(str(n))\ntotal = sum(int(digit) ** digits for digit in str(n))\nprint("armstrong" if total == n else "not armstrong")\n',
    },
    c: {
      starterCode: '#include <stdio.h>\n\nint main(void) {\n    int n;\n    scanf("%d", &n);\n    int armstrong = 0;\n    /* TODO: count digits and sum each digit raised to that power. */\n    printf("%s\\n", armstrong ? "armstrong" : "not armstrong");\n    return 0;\n}\n',
      reference: '#include <stdio.h>\n\nint main(void) {\n    int n;\n    scanf("%d", &n);\n    int original = n;\n    int digits = 0;\n    int temp = n;\n    if (n == 0) digits = 1;\n    while (temp > 0) {\n        digits++;\n        temp /= 10;\n    }\n    int sum = 0;\n    temp = n;\n    while (temp > 0) {\n        int digit = temp % 10;\n        int power = 1;\n        for (int i = 0; i < digits; i++) power *= digit;\n        sum += power;\n        temp /= 10;\n    }\n    printf("%s\\n", original == sum ? "armstrong" : "not armstrong");\n    return 0;\n}\n',
    },
    cpp: {
      starterCode: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n    bool armstrong = false;\n    // TODO: count digits and sum each digit raised to that power.\n    cout << (armstrong ? "armstrong" : "not armstrong") << endl;\n    return 0;\n}\n',
      reference: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n    int original = n;\n    int digits = 0;\n    int temp = n;\n    if (n == 0) digits = 1;\n    while (temp > 0) {\n        digits++;\n        temp /= 10;\n    }\n    int sum = 0;\n    temp = n;\n    while (temp > 0) {\n        int digit = temp % 10;\n        int power = 1;\n        for (int i = 0; i < digits; i++) power *= digit;\n        sum += power;\n        temp /= 10;\n    }\n    cout << (original == sum ? "armstrong" : "not armstrong") << endl;\n    return 0;\n}\n',
    },
  },
});

const ARRAY_TESTS = Object.freeze([
  { input: '5\n3 1 4 1 5\n', expected_output: '14 5', hidden: 0 },
  { input: '3\n-2 -7 -1\n', expected_output: '-10 -1', hidden: 0 },
  { input: '1\n42\n', expected_output: '42 42', hidden: 0 },
  { input: '4\n10 20 30 40\n', expected_output: '100 40', hidden: 0 },
  { input: '6\n-5 0 5 -10 10 2\n', expected_output: '2 10', hidden: 1 },
  { input: '3\n7 7 7\n', expected_output: '21 7', hidden: 1 },
  { input: '100\n1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29 30 31 32 33 34 35 36 37 38 39 40 41 42 43 44 45 46 47 48 49 50 51 52 53 54 55 56 57 58 59 60 61 62 63 64 65 66 67 68 69 70 71 72 73 74 75 76 77 78 79 80 81 82 83 84 85 86 87 88 89 90 91 92 93 94 95 96 97 98 99 100\n', expected_output: '5050 100', hidden: 1 },
]);
addCodeVariants({
  round: 5, key: 'coding', slug: 'array',
  title: 'Array sum and largest',
  prompt: 'Read n followed by n whole numbers. Print their sum and the largest value on one line, separated by a space.',
  statement: 'Read an integer n (1 <= n <= 100), then read n integers (-10000 <= value <= 10000). Print the sum and the largest value separated by one space.',
  inputFormat: 'The first line contains n. The second line contains n integers separated by spaces.',
  outputFormat: 'Two integers: the sum and the largest value.',
  examples: [{ input: '5\n3 1 4 1 5', output: '14 5' }, { input: '3\n-2 -7 -1', output: '-10 -1' }],
  tests: ARRAY_TESTS,
  explanation: 'Read each value once. Add it to a running sum and compare it with the largest value seen so far. Initialise the largest from the first value so negative arrays work correctly.',
  variants: {
    java: {
      starterCode: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        long sum = 0;\n        int largest = 0;\n        for (int i = 0; i < n; i++) {\n            int value = sc.nextInt();\n            // TODO: update sum and largest.\n        }\n        System.out.println(sum + " " + largest);\n    }\n}\n',
      reference: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        long sum = 0;\n        int largest = 0;\n        for (int i = 0; i < n; i++) {\n            int value = sc.nextInt();\n            sum += value;\n            if (i == 0 || value > largest) largest = value;\n        }\n        System.out.println(sum + " " + largest);\n    }\n}\n',
    },
    python: {
      starterCode: 'n = int(input())\nvalues = list(map(int, input().split()))\n# TODO: compute the sum and the largest value.\nprint(0, 0)\n',
      reference: 'n = int(input())\nvalues = list(map(int, input().split()))\nprint(sum(values), max(values))\n',
    },
    c: {
      starterCode: '#include <stdio.h>\n\nint main(void) {\n    int n;\n    scanf("%d", &n);\n    long long sum = 0;\n    int largest = 0;\n    for (int i = 0; i < n; i++) {\n        int value;\n        scanf("%d", &value);\n        /* TODO: update sum and largest. */\n    }\n    printf("%lld %d\\n", sum, largest);\n    return 0;\n}\n',
      reference: '#include <stdio.h>\n\nint main(void) {\n    int n;\n    scanf("%d", &n);\n    long long sum = 0;\n    int largest = 0;\n    for (int i = 0; i < n; i++) {\n        int value;\n        scanf("%d", &value);\n        sum += value;\n        if (i == 0 || value > largest) largest = value;\n    }\n    printf("%lld %d\\n", sum, largest);\n    return 0;\n}\n',
    },
    cpp: {
      starterCode: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n    long long sum = 0;\n    int largest = 0;\n    for (int i = 0; i < n; i++) {\n        int value;\n        cin >> value;\n        // TODO: update sum and largest.\n    }\n    cout << sum << " " << largest << endl;\n    return 0;\n}\n',
      reference: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n    long long sum = 0;\n    int largest = 0;\n    for (int i = 0; i < n; i++) {\n        int value;\n        cin >> value;\n        sum += value;\n        if (i == 0 || value > largest) largest = value;\n    }\n    cout << sum << " " << largest << endl;\n    return 0;\n}\n',
    },
  },
});

const VOWEL_TESTS = Object.freeze([
  { input: 'hello\n', expected_output: '2', hidden: 0 },
  { input: 'AEIOU\n', expected_output: '5', hidden: 0 },
  { input: 'xyz\n', expected_output: '0', hidden: 0 },
  { input: 'Hello World\n', expected_output: '3', hidden: 0 },
  { input: 'Programming Logic\n', expected_output: '5', hidden: 1 },
  { input: 'The quick brown fox\n', expected_output: '5', hidden: 1 },
  { input: 'a e i o u\n', expected_output: '5', hidden: 1 },
  { input: '\n', expected_output: '0', hidden: 1 },
]);
addCodeVariants({
  round: 5, key: 'coding', slug: 'string',
  title: 'Count vowels',
  prompt: 'Read one line of text and print how many vowels it contains. Count a, e, i, o and u in both uppercase and lowercase.',
  statement: 'Read one line of text (up to 200 characters, including spaces). Print the number of vowels in the line.',
  inputFormat: 'One line of text.',
  outputFormat: 'One integer: the number of vowels.',
  examples: [{ input: 'Hello World', output: '3' }, { input: 'Programming Logic', output: '5' }],
  tests: VOWEL_TESTS,
  explanation: 'Visit every character and test whether it is one of a, e, i, o or u. Convert uppercase letters to lowercase first, or check both cases. Spaces and punctuation are ignored.',
  variants: {
    java: {
      starterCode: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String line = sc.hasNextLine() ? sc.nextLine() : "";\n        int count = 0;\n        // TODO: count the vowels in line.\n        System.out.println(count);\n    }\n}\n',
      reference: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String line = sc.hasNextLine() ? sc.nextLine() : "";\n        int count = 0;\n        for (char ch : line.toLowerCase().toCharArray()) {\n            if ("aeiou".indexOf(ch) >= 0) count++;\n        }\n        System.out.println(count);\n    }\n}\n',
    },
    python: {
      starterCode: 'line = input()\ncount = 0\n# TODO: count the vowels in line.\nprint(count)\n',
      reference: 'line = input()\ncount = sum(1 for ch in line.lower() if ch in "aeiou")\nprint(count)\n',
    },
    c: {
      starterCode: '#include <stdio.h>\n\nint main(void) {\n    char line[256];\n    if (fgets(line, sizeof line, stdin) == NULL) line[0] = \'\\0\';\n    int count = 0;\n    /* TODO: count the vowels in line. */\n    printf("%d\\n", count);\n    return 0;\n}\n',
      reference: '#include <stdio.h>\n\nint main(void) {\n    char line[256];\n    if (fgets(line, sizeof line, stdin) == NULL) line[0] = \'\\0\';\n    int count = 0;\n    for (int i = 0; line[i] != \'\\0\'; i++) {\n        char ch = line[i];\n        if (ch >= \'A\' && ch <= \'Z\') ch = (char)(ch + 32);\n        if (ch == \'a\' || ch == \'e\' || ch == \'i\' || ch == \'o\' || ch == \'u\') count++;\n    }\n    printf("%d\\n", count);\n    return 0;\n}\n',
    },
    cpp: {
      starterCode: '#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string line;\n    getline(cin, line);\n    int count = 0;\n    // TODO: count the vowels in line.\n    cout << count << endl;\n    return 0;\n}\n',
      reference: '#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string line;\n    getline(cin, line);\n    int count = 0;\n    for (char ch : line) {\n        char lower = (char)tolower((unsigned char)ch);\n        if (lower == \'a\' || lower == \'e\' || lower == \'i\' || lower == \'o\' || lower == \'u\') count++;\n    }\n    cout << count << endl;\n    return 0;\n}\n',
    },
  },
});

function hashSeed(value) {
  let hash = 0;
  for (const ch of String(value || 'plt')) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return hash;
}

function questionsFor(language, roundNumber) {
  return Object.values(QUESTIONS)
    .filter((question) => question.language === language && question.round === Number(roundNumber))
    .sort((a, b) => a.id.localeCompare(b.id));
}

function pickQuestion(language, round, seed) {
  const pool = questionsFor(language, round.round);
  if (!pool.length) throw new Error(`Missing arena question: ${language} round ${round.round}`);
  return pool[hashSeed(`${seed}:${language}:${round.key}`) % pool.length];
}

function questionId(language, roundKey) {
  return `${language}-${roundKey}-1`;
}

function getQuestion(id) {
  return QUESTIONS[String(id)] || null;
}

function roundFor(number) {
  return ROUNDS.find((round) => round.round === Number(number)) || null;
}

/**
 * Deterministic language rotation for mixed mode. The first four rounds use
 * Java, Python, C and C++ once each in a seed-dependent order; round 5 repeats
 * the first language. Every player in the same room gets this exact sequence.
 */
function mixedLanguages(seed) {
  let hash = 0;
  for (const ch of String(seed || 'plt')) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  const start = hash % LANGUAGES.length;
  const rotated = [];
  for (let i = 0; i < LANGUAGES.length; i += 1) rotated.push(LANGUAGES[(start + i) % LANGUAGES.length]);
  return [rotated[0], rotated[1], rotated[2], rotated[3], rotated[0]];
}

function sequenceFor(language, seed) {
  const lang = String(language || 'java');
  if (lang === 'mixed') {
    const langs = mixedLanguages(seed);
    return ROUNDS.map((round, index) => pickQuestion(langs[index], round, seed));
  }
  if (!LANGUAGES.includes(lang)) throw new Error(`Unsupported arena language: ${lang}`);
  return ROUNDS.map((round) => pickQuestion(lang, round, seed));
}

/** Public data only: never includes answer, reference or hidden tests. */
function publicQuestion(question) {
  if (!question) return null;
  const round = roundFor(question.round);
  const base = {
    id: question.id,
    round: question.round,
    roundName: round.name,
    roundShort: round.short,
    type: question.type,
    language: question.language,
    languageName: LANGUAGE_NAMES[question.language],
    title: question.title,
    prompt: question.prompt,
    points: round.points,
    timeLimitSec: round.timeLimitSec,
  };
  if (question.type === 'mcq' || question.type === 'choice') {
    base.options = question.options.slice();
    if (question.code) base.code = question.code;
  }
  if (question.type === 'code') {
    base.statement = question.statement;
    base.inputFormat = question.inputFormat;
    base.outputFormat = question.outputFormat;
    base.examples = (question.examples || []).map((example) => ({ input: example.input, output: example.output }));
    base.starterCode = question.starterCode;
    base.publicTests = (question.tests || [])
      .filter((test) => !test.hidden)
      .map((test) => ({ input: test.input, expected: test.expected_output }));
  }
  return base;
}

function allTests(question) {
  return (question?.tests || []).map((test) => ({
    input: test.input,
    expected_output: test.expected_output,
    hidden: Boolean(test.hidden),
  }));
}

function publicTests(question) {
  return allTests(question).filter((test) => !test.hidden);
}

/** Answer key for a closed round. Never call this while the round is live. */
function answerKey(question) {
  if (!question) return null;
  if (question.type === 'mcq' || question.type === 'choice') {
    return { answer: question.answer, answerText: question.options[question.answer], explanation: question.explanation };
  }
  return { reference: question.reference, explanation: question.explanation };
}

function validateBank() {
  const errors = [];
  for (const round of ROUNDS) {
    for (const language of LANGUAGES) {
      const pool = questionsFor(language, round.round);
      if (!pool.length) {
        errors.push(`Missing ${language} question for round ${round.round} (${round.key})`);
        continue;
      }
      for (const q of pool) {
        if (q.round !== round.round || q.language !== language) errors.push(`${q.id} has wrong round/language`);
        if (q.key !== round.key) errors.push(`${q.id} has wrong round key`);
        if (q.type === 'mcq' || q.type === 'choice') {
          if (!Array.isArray(q.options) || q.options.length < 2) errors.push(`${q.id} needs at least two options`);
          if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) errors.push(`${q.id} has an invalid answer index`);
        } else if (q.type === 'code') {
          if (!q.starterCode || !q.reference) errors.push(`${q.id} needs starterCode and reference`);
          if (!Array.isArray(q.tests) || q.tests.length < 3) errors.push(`${q.id} needs at least three tests`);
          if (!(q.tests || []).some((test) => test.hidden)) errors.push(`${q.id} needs at least one hidden test`);
        } else {
          errors.push(`${q.id} has an unknown type`);
        }
      }
    }
  }
  return errors;
}

module.exports = {
  ROUNDS, LANGUAGES, LANGUAGE_NAMES, MAX_ROUND_SCORE, QUESTIONS,
  getQuestion, roundFor, sequenceFor, mixedLanguages, publicQuestion,
  allTests, publicTests, answerKey, validateBank, questionId, questionsFor,
};
