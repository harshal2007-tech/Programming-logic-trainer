'use strict';
/* Generator for data/bank/java/conditionals.json — Conditionals (if/else-if/else, nesting, boolean branches). */
const fs = require('fs');
const path = require('path');
const START = "import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n";
const END = "        sc.close();\n    }\n}";
function starter(body) { return START + body + END; }
const questions = [];
function q(spec) { questions.push(spec); }

q({
  id: 'java-conditionals-l1-01-sign', title: 'Sign Checker', level: 1, seq: 1, type: 'coding',
  objective: 'Route a number through three branches.', concept: 'if / else if / else covers Positive, Negative, Zero exhaustively.',
  statement: 'Read one integer and print: Positive if it is > 0, Negative if < 0, otherwise Zero.',
  inputFormat: 'One integer.', outputFormat: 'One word: Positive, Negative or Zero.', constraints: '-1000000 to 1000000', complexity: 'O(1)',
  starterCode: starter('        // if / else if / else\n\n'),
  examples: [{ input: '-7', output: 'Negative', explanation: 'Below zero.' }],
  tests: [
    { input: '-7', output: 'Negative', hidden: false },
    { input: '0', output: 'Zero', hidden: true },
    { input: '42', output: 'Positive', hidden: true }
  ],
  hints: [ 'Three cases: n > 0, n < 0, and the leftover case is zero.', 'else if keeps the chain exclusive.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        if (n > 0) System.out.println("Positive");\n        else if (n < 0) System.out.println("Negative");\n        else System.out.println("Zero");\n        sc.close();\n    }\n}',
    explanationEn: 'The three branches partition every integer; the final else catches exactly zero.',
    explanationHi: 'Teen branches: >0, <0 aur bache hua zero. else hi zero pakadta hai.'
  },
  edgeCases: [], tags: ['conditionals', 'sign']
});

q({
  id: 'java-conditionals-l1-02-pass-fail', title: 'Result Gate', level: 1, seq: 2, type: 'coding',
  objective: 'Compare against a pass mark.', concept: 'A single if/else on a threshold.',
  statement: 'Read marks (integer, 0-100). Print Pass when marks >= 40, otherwise Fail.',
  inputFormat: 'One integer.', outputFormat: 'Pass or Fail.', constraints: '0-100', complexity: 'O(1)',
  starterCode: starter('        // marks >= 40 ?\n\n'),
  examples: [{ input: '39', output: 'Fail', explanation: 'One short of the gate.' }],
  tests: [
    { input: '39', output: 'Fail', hidden: false },
    { input: '40', output: 'Pass', hidden: true },
    { input: '0', output: 'Fail', hidden: true }
  ],
  hints: [ '40 itself passes — the condition is >=, not >.', 'Otherwise it falls to else.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int marks = sc.nextInt();\n        System.out.println(marks >= 40 ? "Pass" : "Fail");\n        sc.close();\n    }\n}',
    explanationEn: 'One threshold, two outcomes; >= includes the boundary value.',
    explanationHi: 'Ek threshold, do natije; >= me 40 bhi pass.'
  },
  edgeCases: [], tags: ['conditionals', 'threshold']
});

q({
  id: 'java-conditionals-l1-03-adult-check', title: 'Adult or Minor', level: 1, seq: 3, type: 'coding',
  objective: 'Classify age.', concept: 'Branch on 18.',
  statement: 'Read an age (integer). Print Adult when age >= 18, otherwise Minor.',
  inputFormat: 'One integer.', outputFormat: 'Adult or Minor.', constraints: '1-120', complexity: 'O(1)',
  starterCode: starter('        // age >= 18 ?\n\n'),
  examples: [{ input: '17', output: 'Minor', explanation: '17 is not yet 18.' }],
  tests: [
    { input: '17', output: 'Minor', hidden: false },
    { input: '18', output: 'Adult', hidden: true },
    { input: '80', output: 'Adult', hidden: true }
  ],
  hints: [ 'Boundary: exactly 18 is Adult.', 'Two-way branch.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int age = sc.nextInt();\n        System.out.println(age >= 18 ? "Adult" : "Minor");\n        sc.close();\n    }\n}',
    explanationEn: 'Classic threshold branching with an inclusive boundary.',
    explanationHi: 'Boundary samet: 18 = Adult.'
  },
  edgeCases: [], tags: ['conditionals', 'age']
});

q({
  id: 'java-conditionals-l1-04-bigger-two', title: 'The Bigger Number', level: 1, seq: 4, type: 'coding',
  objective: 'Pick the maximum of two values.', concept: 'if/else comparison; distinct values guaranteed.',
  statement: 'Read two integers. Print: Bigger: <the larger one>. (Values are different.)',
  inputFormat: 'Two integers on one line.', outputFormat: 'Bigger: <n>', constraints: '-1000000 to 1000000, distinct', complexity: 'O(1)',
  starterCode: starter('        // if (a > b) ...\n\n'),
  examples: [{ input: '12 30', output: 'Bigger: 30', explanation: '30 wins.' }],
  tests: [
    { input: '12 30', output: 'Bigger: 30', hidden: false },
    { input: '-5 -2', output: 'Bigger: -2', hidden: true },
    { input: '7 3', output: 'Bigger: 7', hidden: true }
  ],
  hints: [ 'Compare a > b; whichever true prints a, else prints b.', 'Negative numbers compare the same way — by value.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt();\n        int b = sc.nextInt();\n        if (a > b) System.out.println("Bigger: " + a);\n        else System.out.println("Bigger: " + b);\n        sc.close();\n    }\n}',
    explanationEn: 'A two-way comparison resolves the maximum; values are distinct so no tie case exists.',
    explanationHi: 'Do values compare karo; bada print. Equal nahi hota.'
  },
  edgeCases: [], tags: ['conditionals', 'max']
});

q({
  id: 'java-conditionals-l1-05-grade-ladder', title: 'Grade Ladder', level: 1, seq: 5, type: 'coding',
  objective: 'Map marks to a letter grade with an else-if ladder.', concept: 'Ordered thresholds: check highest first.',
  statement: 'Read marks (0-100) and print the grade:\nA: >= 90\nB: 75-89\nC: 60-74\nD: 40-59\nF: below 40',
  inputFormat: 'One integer.', outputFormat: 'One letter.', constraints: '0-100', complexity: 'O(1)',
  starterCode: starter('        // else-if ladder, highest band first\n\n'),
  examples: [{ input: '82', output: 'B', explanation: '82 lands in 75-89.' }],
  tests: [
    { input: '82', output: 'B', hidden: false },
    { input: '90', output: 'A', hidden: true },
    { input: '39', output: 'F', hidden: true },
    { input: '60', output: 'C', hidden: true }
  ],
  hints: [ 'Check >= 90 first; then >= 75 works without any lower bound test.', 'Order matters: lowest first would wrongly catch everything.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int m = sc.nextInt();\n        if (m >= 90) System.out.println("A");\n        else if (m >= 75) System.out.println("B");\n        else if (m >= 60) System.out.println("C");\n        else if (m >= 40) System.out.println("D");\n        else System.out.println("F");\n        sc.close();\n    }\n}',
    explanationEn: 'Each else-if only runs when all higher bands failed, so single-sided checks suffice — that ordering is the heart of a ladder.',
    explanationHi: 'Ladder ka rule: sabse upar wali condition pehle; else-if pe chal taki range check na karni pade.'
  },
  edgeCases: [], tags: ['conditionals', 'grade', 'ladder']
});

q({
  id: 'java-conditionals-l1-06-fizzbuzz-one', title: 'One-Shot FizzBuzz', level: 1, seq: 6, type: 'coding',
  objective: 'Test divisibility in priority order.', concept: 'Check the combined case (divisible by both) FIRST.',
  statement: 'Read one integer n (1-100). Print:\nFizzBuzz if divisible by both 3 and 5\nFizz if only by 3\nBuzz if only by 5\notherwise print n itself',
  inputFormat: 'One integer.', outputFormat: 'One word or the number.', constraints: '1-100', complexity: 'O(1)',
  starterCode: starter('        // check % 15 case first\n\n'),
  examples: [{ input: '15', output: 'FizzBuzz', explanation: 'Divisible by both 3 and 5.' }],
  tests: [
    { input: '15', output: 'FizzBuzz', hidden: false },
    { input: '9', output: 'Fizz', hidden: true },
    { input: '10', output: 'Buzz', hidden: true },
    { input: '7', output: '7', hidden: true }
  ],
  hints: [ 'Divisible by 3 and 5 == divisible by 15 (or test n % 3 == 0 && n % 5 == 0).', 'If the combined check comes last, Fizz or Buzz would fire first and you would never see FizzBuzz.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        if (n % 15 == 0) System.out.println("FizzBuzz");\n        else if (n % 3 == 0) System.out.println("Fizz");\n        else if (n % 5 == 0) System.out.println("Buzz");\n        else System.out.println(n);\n        sc.close();\n    }\n}',
    explanationEn: 'Priority branching: the most specific condition (both divisors) must lead the ladder.',
    explanationHi: 'Sabse specific condition (%15) pehle, warna Fizz/Buzz pehle hi nikal jayega.'
  },
  edgeCases: [], tags: ['conditionals', 'fizzbuzz', 'divisibility']
});

q({
  id: 'java-conditionals-l1-07-tallest-three', title: 'Tallest of Three', level: 1, seq: 7, type: 'coding',
  objective: 'Find the maximum of three values with nested comparisons.', concept: 'Compare two, then compare the winner with the third.',
  statement: 'Read three distinct integers (heights in cm). Print: Tallest: <the largest>.',
  inputFormat: 'Three integers on one line.', outputFormat: 'Tallest: <n>', constraints: 'distinct values', complexity: 'O(1)',
  starterCode: starter('        // max = a; then compare b, c\n\n'),
  examples: [{ input: '150 172 168', output: 'Tallest: 172', explanation: '172 is the largest.' }],
  tests: [
    { input: '150 172 168', output: 'Tallest: 172', hidden: false },
    { input: '190 120 135', output: 'Tallest: 190', hidden: true },
    { input: '101 105 199', output: 'Tallest: 199', hidden: true }
  ],
  hints: [ 'Assume a is tallest, then challenge it with b and c.', 'Or one if/else-if chain: a > b && a > c ...' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt(), b = sc.nextInt(), c = sc.nextInt();\n        int max = a;\n        if (b > max) max = b;\n        if (c > max) max = c;\n        System.out.println("Tallest: " + max);\n        sc.close();\n    }\n}',
    explanationEn: 'Running-maximum pattern: start with one candidate, replace whenever something bigger appears.',
    explanationHi: 'Pehle a ko max maano; b ya c bada ho to replace. Running max pattern.'
  },
  edgeCases: [], tags: ['conditionals', 'max', 'three-way']
});

q({
  id: 'java-conditionals-l1-08-temperature-band', title: 'Temperature Band', level: 1, seq: 8, type: 'coding',
  objective: 'Bucket a value into labeled ranges.', concept: 'Two cut-points create three bands.',
  statement: 'Read an integer temperature (°C). Print:\nCold: below 10\nPleasant: 10 to 25\nHot: above 25',
  inputFormat: 'One integer.', outputFormat: 'One word.', constraints: '-50 to 60', complexity: 'O(1)',
  starterCode: starter('        // two cut-points: 10 and 25\n\n'),
  examples: [{ input: '26', output: 'Hot', explanation: 'Above the upper cut-point.' }],
  tests: [
    { input: '26', output: 'Hot', hidden: false },
    { input: '10', output: 'Pleasant', hidden: true },
    { input: '-5', output: 'Cold', hidden: true }
  ],
  hints: [ '10 belongs to Pleasant (10 "to" 25 includes both ends).', 'Three-way ladder: t < 10, then t <= 25, else Hot.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int t = sc.nextInt();\n        if (t < 10) System.out.println("Cold");\n        else if (t <= 25) System.out.println("Pleasant");\n        else System.out.println("Hot");\n        sc.close();\n    }\n}',
    explanationEn: 'With ordered cut-points, each branch needs only one bound because the previous conditions already filtered the rest.',
    explanationHi: 'Cut-points ordered ho to har branch ka ek bound hi kaafi.'
  },
  edgeCases: [], tags: ['conditionals', 'range', 'ladder']
});

q({
  id: 'java-conditionals-l2-01-leap-year', title: 'Leap Year Judge', level: 2, seq: 9, type: 'coding',
  objective: 'Implement a multi-rule calendar rule.', concept: 'Divisible by 4, except centuries, unless divisible by 400.',
  statement: 'Read a year (1800-3000). Print Leap if it is a leap year, otherwise Not.\nLeap rule: divisible by 4 AND (not a century OR divisible by 400).',
  inputFormat: 'One integer.', outputFormat: 'Leap or Not.', constraints: '1800-3000', complexity: 'O(1)',
  starterCode: starter('        // % 4, % 100, % 400 combined\n\n'),
  examples: [{ input: '2024', output: 'Leap', explanation: 'Divisible by 4, not a century.' }],
  tests: [
    { input: '2024', output: 'Leap', hidden: false },
    { input: '1900', output: 'Not', hidden: true },
    { input: '2000', output: 'Leap', hidden: true },
    { input: '1999', output: 'Not', hidden: true }
  ],
  hints: [ 'Start with % 4 != 0 -> Not.', 'Then century years (% 100 == 0) must also pass % 400 == 0.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int y = sc.nextInt();\n        boolean leap = (y % 4 == 0 && y % 100 != 0) || (y % 400 == 0);\n        System.out.println(leap ? "Leap" : "Not");\n        sc.close();\n    }\n}',
    explanationEn: 'The canonical leap-year boolean: ordinary leap (4 but not 100) or grand century (400). 1900 fails, 2000 passes.',
    explanationHi: 'Rule: %4==0 aur %100!=0, YA %400==0. Isliye 1900 Not, 2000 Leap.'
  },
  edgeCases: [], tags: ['conditionals', 'leap-year', 'logic']
});

q({
  id: 'java-conditionals-l2-02-triangle-sides', title: 'Triangle or Not? Which Kind?', level: 2, seq: 10, type: 'coding',
  objective: 'Validate first, then classify.', concept: 'Nested branching: validity check outside, type check inside.',
  statement: 'Read three side lengths. If any side is >= the sum of the other two, print Invalid. Otherwise print the type: Equilateral (all equal), Isosceles (exactly two equal), Scalene (all different).',
  inputFormat: 'Three integers on one line.', outputFormat: 'Invalid, Equilateral, Isosceles or Scalene.', constraints: '1-1000', complexity: 'O(1)',
  starterCode: starter('        // validate, then classify\n\n'),
  examples: [{ input: '5 5 8', output: 'Isosceles', explanation: '5+5>8 holds; exactly two equal.' }],
  tests: [
    { input: '5 5 8', output: 'Isosceles', hidden: false },
    { input: '1 2 9', output: 'Invalid', hidden: true },
    { input: '3 4 5', output: 'Scalene', hidden: true },
    { input: '6 6 6', output: 'Equilateral', hidden: true }
  ],
  hints: [ 'Degenerate check: a >= b + c (and the two rotations) means invalid.', 'Equality: if a==b && b==c all equal; else a==b || b==c || a==c exactly two.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt(), b = sc.nextInt(), c = sc.nextInt();\n        if (a >= b + c || b >= a + c || c >= a + b) {\n            System.out.println("Invalid");\n        } else if (a == b && b == c) {\n            System.out.println("Equilateral");\n        } else if (a == b || b == c || a == c) {\n            System.out.println("Isosceles");\n        } else {\n            System.out.println("Scalene");\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'Two layers: geometry validity gates the input, then equality counts classify it. The >= catches degenerate flat triangles.',
    explanationHi: 'Pehle validity (koi side >= baaki dono ka sum = Invalid), phir barabari ginkar type.'
  },
  edgeCases: [], tags: ['conditionals', 'geometry', 'nested']
});

q({
  id: 'java-conditionals-l2-03-electricity-bill', title: 'Electricity Bill Slabs', level: 2, seq: 11, type: 'coding',
  objective: 'Charge different rates across slabs.', concept: 'Each slab rate applies only to units inside that slab.',
  statement: 'An electricity bill charges per unit:\nFirst 100 units: Rs 3 per unit\nNext 100 units (101-200): Rs 5 per unit\nAbove 200: Rs 8 per unit\nRead total units consumed (integer) and print: Bill: <total rupees>.',
  inputFormat: 'One integer (units).', outputFormat: 'Bill: <n>', constraints: '0-1000', complexity: 'O(1)',
  starterCode: starter('        // slab-wise cost accumulation\n\n'),
  examples: [{ input: '250', output: 'Bill: 1200', explanation: '100*3 + 100*5 + 50*8 = 300+500+400.' }],
  tests: [
    { input: '250', output: 'Bill: 1200', hidden: false },
    { input: '50', output: 'Bill: 150', hidden: true },
    { input: '150', output: 'Bill: 550', hidden: true },
    { input: '200', output: 'Bill: 800', hidden: true }
  ],
  hints: [ 'min(units,100) units at 3; whatever is between 101-200 at 5; the rest at 8.', 'Only one slab boundary can be "crossed" per call — compute piece by piece.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int u = sc.nextInt();\n        int bill = 0;\n        if (u <= 100) {\n            bill = u * 3;\n        } else if (u <= 200) {\n            bill = 100 * 3 + (u - 100) * 5;\n        } else {\n            bill = 100 * 3 + 100 * 5 + (u - 200) * 8;\n        }\n        System.out.println("Bill: " + bill);\n        sc.close();\n    }\n}',
    explanationEn: 'Slab billing is an else-if ladder where each already-accumulated base plus the excess units times that slab\'s rate.',
    explanationHi: 'Har slab ka apna rate; ladder me base amounts + extra units * rate.'
  },
  edgeCases: [], tags: ['conditionals', 'slab', 'money']
});

q({
  id: 'java-conditionals-l2-04-shipping-cost', title: 'Shipping Price Bands', level: 2, seq: 12, type: 'coding',
  objective: 'Tiered pricing with a base plus per-kg rate.', concept: 'Flat base in the first band; base + (excess * rate) after.',
  statement: 'A courier charges: up to 5 kg flat Rs 100; each kg beyond 5 up to 10 costs Rs 20 per kg; each kg beyond 10 costs Rs 35 per kg (the 5-10 kg part still costs Rs 20).\nRead weight in kg (integer) and print: Cost: <rupees>.',
  inputFormat: 'One integer (kg).', outputFormat: 'Cost: <n>', constraints: '1-100', complexity: 'O(1)',
  starterCode: starter('        // base + bandwise excess\n\n'),
  examples: [{ input: '12', output: 'Cost: 270', explanation: '100 + 5*20 + 2*35 = 100+100+70.' }],
  tests: [
    { input: '12', output: 'Cost: 270', hidden: false },
    { input: '3', output: 'Cost: 100', hidden: true },
    { input: '8', output: 'Cost: 160', hidden: true },
    { input: '10', output: 'Cost: 200', hidden: true }
  ],
  hints: [ 'For 8 kg: 100 + (8-5)*20.', 'For > 10: the full 100 rupees of the middle band plus (w - 10) * 35.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int w = sc.nextInt();\n        int cost;\n        if (w <= 5) {\n            cost = 100;\n        } else if (w <= 10) {\n            cost = 100 + (w - 5) * 20;\n        } else {\n            cost = 100 + 100 + (w - 10) * 35;\n        }\n        System.out.println("Cost: " + cost);\n        sc.close();\n    }\n}',
    explanationEn: 'Cumulative bands: past a boundary, the previous band contributes its full amount and only the excess needs the new rate.',
    explanationHi: 'Band cross hone par pichla band pura add karo; sirf extra kg naye rate par.'
  },
  edgeCases: [], tags: ['conditionals', 'pricing', 'bands']
});

q({
  id: 'java-conditionals-l2-05-tax-slab', title: 'Income Tax Estimate', level: 2, seq: 13, type: 'coding',
  objective: 'Apply a marginal tax ladder.', concept: 'Tax applies only to the income above each threshold.',
  statement: 'Tax rules (integer rupees, rounded down):\nIncome <= 250000: tax 0\n250001-500000: 5% of the amount ABOVE 250000\nAbove 500000: flat 25000 for the first slab-part plus 10% of the amount ABOVE 500000\nRead income and print: Tax: <rupees>. (Test incomes are multiples of 100.)',
  inputFormat: 'One integer (annual income).', outputFormat: 'Tax: <n>', constraints: '0-10000000', complexity: 'O(1)',
  starterCode: starter('        // thresholds 250000 and 500000\n\n'),
  examples: [{ input: '400000', output: 'Tax: 7500', explanation: '5% of (400000 - 250000) = 7500.' }],
  tests: [
    { input: '400000', output: 'Tax: 7500', hidden: false },
    { input: '200000', output: 'Tax: 0', hidden: true },
    { input: '600000', output: 'Tax: 22500', hidden: true }
  ],
  hints: [ 'Above 500000: 12500 (max 5% part) + 10% of (income - 500000).', 'Integer division / 100 is fine and rounds down.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        long income = sc.nextLong();\n        long tax;\n        if (income <= 250000) {\n            tax = 0;\n        } else if (income <= 500000) {\n            tax = (income - 250000) * 5 / 100;\n        } else {\n            tax = 12500 + (income - 500000) * 10 / 100;\n        }\n        System.out.println("Tax: " + tax);\n        sc.close();\n    }\n}',
    explanationEn: 'Marginal taxation: only the slice above each threshold is taxed at that slice\'s rate.',
    explanationHi: 'Sirf threshold ke UPAR wala hissa tax hota hai; neeche wala nahi.'
  },
  edgeCases: [], tags: ['conditionals', 'tax', 'money']
});

q({
  id: 'java-conditionals-l2-06-password-strength', title: 'Password Strength Meter', level: 2, seq: 14, type: 'coding',
  objective: 'Combine length and character-class checks.', concept: 'A rule set evaluated with && logic and flags.',
  statement: 'Read a password (single word, no spaces). Print:\nWeak: fewer than 8 characters\nStrong: at least 8 chars AND at least one digit AND at least one uppercase letter\nMedium: everything else (8+ chars but missing digit or uppercase)',
  inputFormat: 'One word.', outputFormat: 'Weak, Medium or Strong.', constraints: '1-30 chars', complexity: 'O(n)',
  starterCode: starter('        // length check; scan for digit and uppercase\n\n'),
  examples: [{ input: 'Hello2026', output: 'Strong', explanation: 'Length 9, has digit 2, has uppercase H.' }],
  tests: [
    { input: 'Hello2026', output: 'Strong', hidden: false },
    { input: 'abc', output: 'Weak', hidden: true },
    { input: 'alllower8', output: 'Medium', hidden: true },
    { input: 'NODIGIT9X'.toLowerCase(), output: 'Medium', hidden: true }
  ],
  hints: [ 'Scan the string once, setting hasDigit and hasUpper flags.', 'Weak is decided purely by length, before any scan result matters.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String pw = sc.next();\n        if (pw.length() < 8) {\n            System.out.println("Weak");\n        } else {\n            boolean hasDigit = false, hasUpper = false;\n            for (int i = 0; i < pw.length(); i++) {\n                char c = pw.charAt(i);\n                if (c >= \'0\' && c <= \'9\') hasDigit = true;\n                if (c >= \'A\' && c <= \'Z\') hasUpper = true;\n            }\n            if (hasDigit && hasUpper) System.out.println("Strong");\n            else System.out.println("Medium");\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'Layered validation: cheap length gate first, then a character scan whose flags feed the final &&.',
    explanationHi: 'Pehle length gate; phir char scan se do flags; dono true = Strong.'
  },
  edgeCases: [], tags: ['conditionals', 'flags', 'validation']
});

q({
  id: 'java-conditionals-l2-07-day-greeting', title: 'Hour Greeting', level: 2, seq: 15, type: 'coding',
  objective: 'Validate range, then bucket hours.', concept: 'Input validation before the ladder.',
  statement: 'Read an hour (integer). If the hour is outside 0-23, print Invalid hour. Otherwise print:\nGood Morning: 5-11\nGood Afternoon: 12-16\nGood Evening: 17-20\nGood Night: rest (21-4)',
  inputFormat: 'One integer.', outputFormat: 'One greeting line or Invalid hour.', constraints: '-100 to 100', complexity: 'O(1)',
  starterCode: starter('        // validate 0-23 first, then ladder\n\n'),
  examples: [{ input: '14', output: 'Good Afternoon', explanation: '12-16 band.' }],
  tests: [
    { input: '14', output: 'Good Afternoon', hidden: false },
    { input: '24', output: 'Invalid hour', hidden: true },
    { input: '2', output: 'Good Night', hidden: true },
    { input: '11', output: 'Good Morning', hidden: true }
  ],
  hints: [ 'The wrap-around Good Night band covers 21-23 and 0-4 — it is the final else.', 'Invalid hour check uses OR: h < 0 || h > 23.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int h = sc.nextInt();\n        if (h < 0 || h > 23) {\n            System.out.println("Invalid hour");\n        } else if (h >= 5 && h <= 11) {\n            System.out.println("Good Morning");\n        } else if (h >= 12 && h <= 16) {\n            System.out.println("Good Afternoon");\n        } else if (h >= 17 && h <= 20) {\n            System.out.println("Good Evening");\n        } else {\n            System.out.println("Good Night");\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'A guard clause rejects bad input first; the ladder then only handles legal hours, making each range test simple.',
    explanationHi: 'Pehle galat input reject (guard); phir ladder seedha legal hours par.'
  },
  edgeCases: [], tags: ['conditionals', 'validation', 'wraparound']
});

q({
  id: 'java-conditionals-l3-01-bmi-category', title: 'BMI Category', level: 3, seq: 16, type: 'coding',
  objective: 'Mix float arithmetic with a ladder.', concept: 'BMI = weight / (height in m)^2, then band classification.',
  statement: 'Read weight (kg, integer) and height (cm, integer) on one line. Compute BMI = w / (h/100)^2 and print:\nUnderweight: below 18.5\nNormal: 18.5 to 24.9\nOverweight: 25.0 to 29.9\nObese: 30 and above',
  inputFormat: 'Two integers: weight height.', outputFormat: 'One category word.', constraints: '20-200 kg; 100-250 cm', complexity: 'O(1)',
  starterCode: starter('        // double bmi = w / ((h/100.0)*(h/100.0));\n\n'),
  examples: [{ input: '70 175', output: 'Normal', explanation: 'BMI ≈ 22.86.' }],
  tests: [
    { input: '70 175', output: 'Normal', hidden: false },
    { input: '45 170', output: 'Underweight', hidden: true },
    { input: '95 180', output: 'Overweight', hidden: true },
    { input: '110 170', output: 'Obese', hidden: true }
  ],
  hints: [ 'Use 100.0 so the division is floating point, not integer.', 'Compare with plain < / >= against 18.5, 25.0 and 30.0.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int w = sc.nextInt(), h = sc.nextInt();\n        double m = h / 100.0;\n        double bmi = w / (m * m);\n        if (bmi < 18.5) System.out.println("Underweight");\n        else if (bmi < 25.0) System.out.println("Normal");\n        else if (bmi < 30.0) System.out.println("Overweight");\n        else System.out.println("Obese");\n        sc.close();\n    }\n}',
    explanationEn: 'The ladder compares the computed double against fixed cut-points; only category names are printed so formatting never drifts.',
    explanationHi: 'BMI double me compute (100.0 yaad rakho), phir cut-points se category print.'
  },
  edgeCases: [], tags: ['conditionals', 'double', 'health']
});

q({
  id: 'java-conditionals-l3-02-quadratic-nature', title: 'Quadratic Root Nature', level: 3, seq: 17, type: 'coding',
  objective: 'Branch on a discriminant and compute roots.', concept: 'd = b*b - 4*a*c decides distinct / equal / imaginary.',
  statement: 'Read a, b, c of ax^2 + bx + c (a != 0; all test cases have integer roots where real). Let d = b*b - 4*a*c. Print:\nd > 0: Real & Distinct\nRoots: <r1> <r2>   (r1 = (-b + sqrt(d)) / 2a, r2 = (-b - sqrt(d)) / 2a — integers here)\nd == 0: Real & Equal\nRoot: <r>\nd < 0: Imaginary',
  inputFormat: 'Three integers a b c on one line.', outputFormat: 'Nature line + root line(s) for real cases.', constraints: 'a in 1-9 or -9 to -1; chosen so roots are integers', complexity: 'O(1)',
  starterCode: starter('        // int d = b*b - 4*a*c; switch on its sign\n\n'),
  examples: [{ input: '1 -3 2', output: 'Real & Distinct\nRoots: 2 1', explanation: 'd = 9-8 = 1; roots (3±1)/2.' }],
  tests: [
    { input: '1 -3 2', output: 'Real & Distinct\nRoots: 2 1', hidden: false },
    { input: '1 -4 4', output: 'Real & Equal\nRoot: 2', hidden: true },
    { input: '2 1 3', output: 'Imaginary', hidden: true },
    { input: '1 2 -8', output: 'Real & Distinct\nRoots: 2 -4', hidden: true }
  ],
  hints: [ 'Compute d first; three-way branch on its sign.', '(int) Math.sqrt(d) is exact for perfect squares; divide (−b + k) by 2a with integer division — all test roots are exact.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt(), b = sc.nextInt(), c = sc.nextInt();\n        int d = b * b - 4 * a * c;\n        if (d > 0) {\n            int k = (int) Math.sqrt(d);\n            int r1 = (-b + k) / (2 * a);\n            int r2 = (-b - k) / (2 * a);\n            System.out.println("Real & Distinct");\n            System.out.println("Roots: " + r1 + " " + r2);\n        } else if (d == 0) {\n            int r = -b / (2 * a);\n            System.out.println("Real & Equal");\n            System.out.println("Root: " + r);\n        } else {\n            System.out.println("Imaginary");\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'The discriminant is a perfect classifier: positive → two real roots, zero → one repeated root, negative → nothing real. Test data keeps every root an exact integer.',
    explanationHi: 'd ka sign hi sab batata hai: +ve do roots, zero ek, -ve imaginary. Test data me roots hamesha integer.'
  },
  edgeCases: [], tags: ['conditionals', 'quadratic', 'math']
});

q({
  id: 'java-conditionals-l3-03-taxi-fare', title: 'Night-Ride Taxi Fare', level: 3, seq: 18, type: 'coding',
  objective: 'Combine band pricing with a conditional surcharge.', concept: 'Base fare + per-km excess, then a %-surcharge when the ride is at night.',
  statement: 'A taxi charges: Rs 50 covers the first 2 km; every km beyond 2 costs Rs 15. Rides starting at hour >= 22 or hour < 5 pay 20% extra (integer, rounded down).\nRead distance (integer km, 1-100) and start hour (integer 0-23) on one line. Print: Fare: <rupees>.',
  inputFormat: 'Two integers: distance hour.', outputFormat: 'Fare: <n>', constraints: 'as stated', complexity: 'O(1)',
  starterCode: starter('        // base + excess km, then night check\n\n'),
  examples: [{ input: '5 23', output: 'Fare: 114', explanation: '50 + 3*15 = 95; night adds 19 (95*20/100).' }],
  tests: [
    { input: '5 23', output: 'Fare: 114', hidden: false },
    { input: '2 10', output: 'Fare: 50', hidden: true },
    { input: '8 4', output: 'Fare: 168', hidden: true },
    { input: '1 12', output: 'Fare: 50', hidden: true }
  ],
  hints: [ 'Distance < 2 also just pays the base 50 (min(distance, 2) logic or an if).', 'Surcharge: fare + fare * 20 / 100, only when hour >= 22 || hour < 5.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int km = sc.nextInt(), hour = sc.nextInt();\n        int fare;\n        if (km <= 2) {\n            fare = 50;\n        } else {\n            fare = 50 + (km - 2) * 15;\n        }\n        if (hour >= 22 || hour < 5) {\n            fare = fare + fare * 20 / 100;\n        }\n        System.out.println("Fare: " + fare);\n        sc.close();\n    }\n}',
    explanationEn: 'Two independent decisions stack: the distance ladder sets the base fare, and the time-of-day condition multiplies it up by a fifth.',
    explanationHi: 'Distance ladder se base fare; phir night condition par 20% extra — do alag decisions milte hain.'
  },
  edgeCases: [], tags: ['conditionals', 'pricing', 'surcharge']
});

q({
  id: 'java-conditionals-l3-04-angle-type', title: 'Triangle by Angles', level: 3, seq: 19, type: 'coding',
  objective: 'Validate a sum invariant, then classify by the largest angle.', concept: 'Sum must be 180; the max angle decides the type.',
  statement: 'Read three angles (integers). If any angle is less than 1, OR they do not add up to exactly 180, print Invalid. Otherwise print: Right (one angle is exactly 90), Obtuse (the largest is > 90), Acute (all < 90).',
  inputFormat: 'Three integers on one line.', outputFormat: 'Invalid, Right, Obtuse or Acute.', constraints: 'each angle 0-180 (an angle of 0 is invalid)', complexity: 'O(1)',
  starterCode: starter('        // positivity + sum check first; then compare against 90\n\n'),
  examples: [{ input: '60 60 60', output: 'Acute', explanation: 'Sums to 180, none reach 90.' }],
  tests: [
    { input: '60 60 60', output: 'Acute', hidden: false },
    { input: '90 45 45', output: 'Right', hidden: true },
    { input: '100 40 40', output: 'Obtuse', hidden: true },
    { input: '90 90 0', output: 'Invalid', hidden: true }
  ],
  hints: [ 'First gate: every angle >= 1 AND a + b + c == 180.', 'With the sum fixed at 180, checking the single max angle is enough: right = max == 90, obtuse = max > 90.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt(), b = sc.nextInt(), c = sc.nextInt();\n        int sum = a + b + c;\n        int max = Math.max(a, Math.max(b, c));\n        if (a < 1 || b < 1 || c < 1 || sum != 180) {\n            System.out.println("Invalid");\n        } else if (max > 90) {\n            System.out.println("Obtuse");\n        } else if (max == 90) {\n            System.out.println("Right");\n        } else {\n            System.out.println("Acute");\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'Validity needs two invariants: every angle positive AND the sum exactly 180. Then one representative value — the maximum — classifies the shape.',
    explanationHi: 'Validity ke do niyam: har angle positive AUR sum 180. Phir sirf max angle se type.'
  },
  edgeCases: [], tags: ['conditionals', 'geometry', 'invariant']
});

q({
  id: 'java-conditionals-l3-05-scholarship-eligibility', title: 'Scholarship Engine', level: 3, seq: 20, type: 'coding',
  objective: 'Nest ladders: category rules inside an outer gate.', concept: 'Compound conditions plus a nested else-if inside each branch.',
  statement: 'A scholarship decides: Read marks (0-100) and attendance (0-100) on one line.\nIf attendance < 75: print Blocked (regardless of marks).\nElse with attendance OK:\na) marks >= 85: Scholarship\nb) marks 70-84: print Waitlist\nc) below 70: print Reject\nAttendance exactly 75 is OK.',
  inputFormat: 'Two integers: marks attendance.', outputFormat: 'Blocked, Scholarship, Waitlist or Reject.', constraints: '0-100 each', complexity: 'O(1)',
  starterCode: starter('        // attendance gate, then marks ladder\n\n'),
  examples: [{ input: '88 80', output: 'Scholarship', explanation: 'Attendance passes, marks >= 85.' }],
  tests: [
    { input: '88 80', output: 'Scholarship', hidden: false },
    { input: '95 74', output: 'Blocked', hidden: true },
    { input: '75 75', output: 'Waitlist', hidden: true },
    { input: '50 90', output: 'Reject', hidden: true }
  ],
  hints: [ 'The attendance check is the OUTER if; everything about marks lives inside its else.', 'Marks bands: >= 85, then >= 70, else reject.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int marks = sc.nextInt(), att = sc.nextInt();\n        if (att < 75) {\n            System.out.println("Blocked");\n        } else if (marks >= 85) {\n            System.out.println("Scholarship");\n        } else if (marks >= 70) {\n            System.out.println("Waitlist");\n        } else {\n            System.out.println("Reject");\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'Flattened nesting: the outer gate (attendance) runs first and its else contains the marks ladder — logically nested, written as a chain.',
    explanationHi: 'Attendance Bahar ka gate; andar marks ka chhota ladder. Behtar: guard-first soch.'
  },
  edgeCases: [], tags: ['conditionals', 'nested', 'policy']
});

/* ---------- emit ---------- */
const data = {
  language: 'java',
  topic: { id: 'java-conditionals', name: 'Conditionals', description: 'if, else-if ladders, nesting, validation guards, compound boolean decisions and band-based logic.', sort_order: 5 },
  questions
};
const out = path.join(__dirname, '..', 'java', 'conditionals.json');
fs.writeFileSync(out, JSON.stringify(data, null, 1));
const counts = {};
questions.forEach((x) => { counts[x.level] = (counts[x.level] || 0) + 1; });
console.log('WROTE', out, '| questions:', questions.length, '| by level:', JSON.stringify(counts));
