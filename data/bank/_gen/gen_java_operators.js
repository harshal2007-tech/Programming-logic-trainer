'use strict';
/* Generator for data/bank/java/operators.json — Operators & Expressions. */
const fs = require('fs');
const path = require('path');

const START = "import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n";
const END = "        sc.close();\n    }\n}";
function starter(body) { return START + body + END; }
const questions = [];
function q(spec) { questions.push(spec); }

q({
  id: 'java-operators-l1-01-arithmetic-basics', title: 'Four Arithmetic Results', level: 1, seq: 1, type: 'coding',
  objective: 'Print sum, difference, product and quotient of two integers.',
  concept: '+, -, *, / work on ints; integer division truncates.',
  statement: 'Read two positive integers a and b (b != 0). Print four lines:\nSum: <a+b>\nDifference: <a-b>\nProduct: <a*b>\nQuotient: <a/b>',
  inputFormat: 'Two integers: a b', outputFormat: 'Four labelled lines.', constraints: '1 <= b <= a <= 1000', complexity: 'O(1)',
  starterCode: starter('        // compute the four results\n\n'),
  examples: [{ input: '10 3', output: 'Sum: 13\nDifference: 7\nProduct: 30\nQuotient: 3', explanation: '10/3 = 3 in integer division.' }],
  tests: [
    { input: '10 3', output: 'Sum: 13\nDifference: 7\nProduct: 30\nQuotient: 3', hidden: false },
    { input: '8 8', output: 'Sum: 16\nDifference: 0\nProduct: 64\nQuotient: 1', hidden: true },
    { input: '1000 1', output: 'Sum: 1001\nDifference: 999\nProduct: 1000\nQuotient: 1000', hidden: true }
  ],
  hints: [
    'One println per result line, label + value.',
    'a/b with two ints drops the remainder.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt();\n        int b = sc.nextInt();\n        System.out.println("Sum: " + (a + b));\n        System.out.println("Difference: " + (a - b));\n        System.out.println("Product: " + (a * b));\n        System.out.println("Quotient: " + (a / b));\n        sc.close();\n    }\n}',
    explanationEn: 'Each operation prints its own labelled line. Parentheses keep arithmetic ahead of string concatenation; / between ints is integer division.',
    explanationHi: 'Har operation apni line me; parentheses arithmetic pehle karte hain. int / int = integer division.'
  },
  edgeCases: [],
  tags: ['operators', 'arithmetic']
});

q({
  id: 'java-operators-l1-02-counter-pattern', title: 'Counter Steps', level: 1, seq: 2, type: 'coding',
  objective: 'Use pre/post increment and compound assignment predictably.',
  concept: 'x++ returns then increments; ++x increments first; x += 2 adds in place.',
  statement: 'Starting from a given integer n (no input needed), perform exactly this sequence in code:\nx = n; print x++  (then)  print x  (then)  x += 2 and print it  (then)  print ++x\nFor n = 5 the output is 5,6,8,9 — one per line. Put n = 5 in your code as starter shows.',
  inputFormat: 'No input (fixed n = 5).', outputFormat: 'Four lines as described.', constraints: 'n fixed to 5', complexity: 'O(1)',
  starterCode: 'public class Main {\n    public static void main(String[] args) {\n        int n = 5;\n        int x = n;\n        // 1) print x++, 2) print x, 3) x += 2 then print, 4) print ++x\n\n    }\n}',
  examples: [{ input: 'No input', output: '5\n6\n8\n9', explanation: 'Track each increment carefully.' }],
  tests: [{ input: '', output: '5\n6\n8\n9', hidden: false }],
  hints: [
    'x++ prints the OLD value then becomes old+1.',
    'After x += 2 the value is old + 2; ++x prints the ALREADY incremented value.'
  ],
  solution: {
    code: 'public class Main {\n    public static void main(String[] args) {\n        int n = 5;\n        int x = n;\n        System.out.println(x++);\n        System.out.println(x);\n        x += 2;\n        System.out.println(x);\n        System.out.println(++x);\n    }\n}',
    explanationEn: 'Post-increment prints 5 then x is 6. Line 2 shows 6. x += 2 makes 8, printed. ++x makes 9 first, so 9 prints.',
    explanationHi: 'x++ pehle purani value deta hai phir +1. x += 2 = x = x + 2. ++x pehle badhata hai.'
  },
  edgeCases: [],
  tags: ['increment', 'compound-assign']
});

q({
  id: 'java-operators-l1-03-comparison-print', title: 'Are They Equal?', level: 1, seq: 3, type: 'coding',
  objective: 'Use == and != and print boolean results textually.',
  concept: 'Comparisons produce booleans; print them as "true"/"false".',
  statement: 'Read two integers a and b. Print two lines:\nEqual: <a == b as true/false>\nDifferent: <a != b as true/false>',
  inputFormat: 'Two integers.', outputFormat: 'Two labelled boolean lines (lowercase true/false).', constraints: '|v| <= 10^9', complexity: 'O(1)',
  starterCode: starter('        // booleans from == and !=\n\n'),
  examples: [{ input: '7 7', output: 'Equal: true\nDifferent: false', explanation: '7 == 7 true; 7 != 7 false.' }],
  tests: [
    { input: '7 7', output: 'Equal: true\nDifferent: false', hidden: false },
    { input: '3 9', output: 'Equal: false\nDifferent: true', hidden: true },
    { input: '-4 -4', output: 'Equal: true\nDifferent: false', hidden: true }
  ],
  hints: [
    'println prints booleans as true/false automatically.',
    '"Equal: " + (a == b) — parentheses keep the expression first.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt();\n        int b = sc.nextInt();\n        System.out.println("Equal: " + (a == b));\n        System.out.println("Different: " + (a != b));\n        sc.close();\n    }\n}',
    explanationEn: 'The == operator yields a boolean; concatenating a boolean prints its textual form.',
    explanationHi: '== boolean deta hai; string me jodne par true/false print hota hai.'
  },
  edgeCases: [],
  tags: ['comparison', 'boolean']
});

q({
  id: 'java-operators-l1-04-percent-pairs', title: 'Remainder Density', level: 1, seq: 4, type: 'coding',
  objective: 'Apply % to two pairs and display results compactly.',
  concept: 'a % b is the remainder of a divided by b.',
  statement: 'Read four integers a, b, c, d. Print one line:\na%b -> <r1>, c%d -> <r2>\nwith the computed remainders.',
  inputFormat: 'Four integers a b c d (b, d >= 1).', outputFormat: 'One line exactly as described.', constraints: '|a|,|c| <= 1000, 1 <= b, d <= 100', complexity: 'O(1)',
  starterCode: starter('        // print a%b and c%d in one line\n\n'),
  examples: [{ input: '10 3 20 7', output: '10%3 -> 1, 20%7 -> 6', explanation: '10%3=1; 20%7=6.' }],
  tests: [
    { input: '10 3 20 7', output: '10%3 -> 1, 20%7 -> 6', hidden: false },
    { input: '12 4 15 3', output: '12%4 -> 0, 15%3 -> 0', hidden: true },
    { input: '1 10 99 100', output: '1%10 -> 1, 99%100 -> 99', hidden: true }
  ],
  hints: [
    'Print the literal text like "10%3 -> " using the VALUES read: it is a%b with the actual numbers.',
    'Note the exact spacing: "%a%%b -> %r1, %c%%d -> %r2" — only one space after each comma inside the pattern.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt();\n        int b = sc.nextInt();\n        int c = sc.nextInt();\n        int d = sc.nextInt();\n        System.out.println(a + "%" + b + " -> " + (a % b) + ", " + c + "%" + d + " -> " + (c % d));\n        sc.close();\n    }\n}',
    explanationEn: 'Joining literal % signs between numbers recreates the expression text; % operator computes the remainders in parentheses.',
    explanationHi: 'Literal % + values se pattern banta hai; (a%b) parentheses me remainder deta hai.'
  },
  edgeCases: [],
  tags: ['modulo', 'formatting']
});

q({
  id: 'java-operators-l1-05-priority-check', title: 'Priority Ladder', level: 1, seq: 5, type: 'coding',
  objective: 'Predict how precedence shapes one expression.',
  concept: '* and / bind tighter than + and -, left-to-right within the same tier.',
  statement: 'Read three integers a, b, c. Print the value of the expression  a + b * c - a / c  (evaluated by Java rules).',
  inputFormat: 'Three integers a b c (c >= 1).', outputFormat: 'One integer.', constraints: '|v| <= 100, c >= 1', complexity: 'O(1)',
  starterCode: starter('        // print a + b * c - a / c as-is\n\n'),
  examples: [{ input: '5 2 3', output: '10', explanation: '2*3=6; 5/3=1 (integer); 5+6-1=10.' }],
  tests: [
    { input: '5 2 3', output: '10', hidden: false },
    { input: '4 4 4', output: '19', hidden: true },
    { input: '12 2 2', output: '10', hidden: true }
  ],
  hints: [
    'No extra parentheses: Java computes b*c first, then a/c, then the +/- chain left to right.',
    'a/c is integer division (remainder dropped).'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt();\n        int b = sc.nextInt();\n        int c = sc.nextInt();\n        System.out.println(a + b * c - a / c);\n        sc.close();\n    }\n}',
    explanationEn: 'Precedence: multiplication and division act before addition/ subtraction — the printout shows exactly that construction.',
    explanationHi: '* aur / pehle chalte hain fir +-. Integer division remainder chhodta hai.'
  },
  edgeCases: [],
  tags: ['precedence', 'arithmetic']
});

q({
  id: 'java-operators-l1-06-double-mix', title: 'Int & Decimal Mix', level: 1, seq: 6, type: 'coding',
  objective: 'Combine int and double operands and observe promotion.',
  concept: 'One double anywhere promotes the result to double.',
  statement: 'Read int k and double d. Print one line:\nMix: <k*d with %.2f>  and <k/2 with 1 decimal (the INTEGER half of k divided by 2? no — k/2 as integer division, then show as x.0)>\nFormat:  Mix: <A>, <B.0>  where A = k*d (2 decimals) and B = k/2 printed via Java double widening of integer division (e.g. 7/2 -> 3 -> 3.0).',
  inputFormat: 'int k, double d.', outputFormat: 'One Mix line:  Mix: <k*d 2dp>, <integer k/2 shown as .0 double>', constraints: '0 <= k <= 1000, 0 <= d <= 100', complexity: 'O(1)',
  starterCode: starter('        // A = k * d (double), B = (double)(k / 2)\n\n'),
  examples: [{ input: '5 1.2', output: 'Mix: 6.00, 2.0', explanation: '5*1.2 = 6.00 (2dp); 5/2 int-div = 2, widened to 2.0.' }],
  tests: [
    { input: '5 1.2', output: 'Mix: 6.00, 2.0', hidden: false },
    { input: '7 0.5', output: 'Mix: 3.50, 3.0', hidden: true },
    { input: '0 3.3', output: 'Mix: 0.00, 0.0', hidden: true }
  ],
  hints: [
    'k * d is double automatically (promotion).',
    'k / 2 stays INTEGER division; cast the completed result: (double)(k / 2).'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int k = sc.nextInt();\n        double d = sc.nextDouble();\n        System.out.printf("Mix: %.2f, %.1f", k * d, (double) (k / 2));\n        sc.close();\n    }\n}',
    explanationEn: 'Multiplying int by double promotes to double, but k/2 between ints truncates BEFORE you cast the done result to double (3, not 3.5).',
    explanationHi: 'k*d auto double, par k/2 pehle int division (5/2=2) PHIR cast — (double)(k/2).'
  },
  edgeCases: ['7/2 int = 3 -> prints 3.0; the .5 does NOT survive this path.'],
  tags: ['promotion', 'cast', 'printf']
});

q({
  id: 'java-operators-l1-07-temperature-below', title: 'Below Freezing?', level: 1, seq: 7, type: 'coding',
  objective: 'Use a relational operator to drive a text decision.',
  concept: '< returns boolean; if converts it into one of two printed words.',
  statement: 'Read one decimal temperature. Print exactly one word:  Freezing  if it is below 0, otherwise  Okay .',
  inputFormat: 'One decimal.', outputFormat: 'One word.', constraints: '-100 <= v <= 100', complexity: 'O(1)',
  starterCode: starter('        // if (t < 0) print Freezing else Okay\n\n'),
  examples: [{ input: '-3.5', output: 'Freezing', explanation: '-3.5 < 0' }],
  tests: [
    { input: '-3.5', output: 'Freezing', hidden: false },
    { input: '0', output: 'Okay', hidden: true },
    { input: '25', output: 'Okay', hidden: true }
  ],
  hints: [
    '"Below 0" means strictly less — 0 itself is Okay.',
    'One if/else pair is enough.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        double t = sc.nextDouble();\n        if (t < 0) System.out.println("Freezing");\n        else System.out.println("Okay");\n        sc.close();\n    }\n}',
    explanationEn: 'The relational operator produces the decision; if consumes it.',
    explanationHi: 't < 0 comparison se if chalta hai; 0 par Okay.'
  },
  edgeCases: [],
  tags: ['relational', 'if']
});

q({
  id: 'java-operators-l1-08-logical-and-or', title: 'Range Gate', level: 1, seq: 8, type: 'coding',
  objective: 'Combine comparisons with && in one condition.',
  concept: '&& means both sides true; || means at least one. Range check uses &&.',
  statement: 'Read an integer score (0-100). Print  Inside  when 10 <= score <= 90 (both bounds included), else  Outside .',
  inputFormat: 'One integer.', outputFormat: 'One word.', constraints: '0 <= score <= 100', complexity: 'O(1)',
  starterCode: starter('        // if (score >= 10 && score <= 90)\n\n'),
  examples: [{ input: '25', output: 'Inside', explanation: '10 <= 25 <= 90.' }],
  tests: [
    { input: '25', output: 'Inside', hidden: false },
    { input: '10', output: 'Inside', hidden: true },
    { input: '90', output: 'Inside', hidden: true },
    { input: '91', output: 'Outside', hidden: true },
    { input: '9', output: 'Outside', hidden: true }
  ],
  hints: [
    'Both bounds must hold — chain them with &&.',
    'Equality on the boundary (10 and 90) counts as Inside.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int score = sc.nextInt();\n        if (score >= 10 && score <= 90) System.out.println("Inside");\n        else System.out.println("Outside");\n        sc.close();\n    }\n}',
    explanationEn: 'The && gates require both comparisons; boundary values pass the >= and <= checks.',
    explanationHi: '&& me dono shartein poori honi chahiye; boundary values andar ginta hai.'
  },
  edgeCases: [],
  tags: ['logical', 'range', 'if']
});

q({
  id: 'java-operators-l2-01-even-odd-bit', title: 'Even, Odd or Zero', level: 2, seq: 9, type: 'coding',
  objective: 'Classify with % and relational logic.',
  concept: 'v % 2 == 0 detects even; handle 0 as a special zero case.',
  statement: 'Read one integer. Print exactly one word:  Zero  when it is 0;  Even  when even;  Odd  when odd.',
  inputFormat: 'One integer.', outputFormat: 'One word.', constraints: '|v| <= 10^9', complexity: 'O(1)',
  starterCode: starter('        // zero first, then even/odd by v % 2\n\n'),
  examples: [{ input: '8', output: 'Even', explanation: '8 % 2 == 0.' }],
  tests: [
    { input: '8', output: 'Even', hidden: false },
    { input: '0', output: 'Zero', hidden: true },
    { input: '-7', output: 'Odd', hidden: true },
    { input: '-4', output: 'Even', hidden: true }
  ],
  hints: [
    'Check the zero case FIRST so it is not eaten by the even class.',
    'Negative even numbers still pass v % 2 == 0.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int v = sc.nextInt();\n        if (v == 0) System.out.println("Zero");\n        else if (v % 2 == 0) System.out.println("Even");\n        else System.out.println("Odd");\n        sc.close();\n    }\n}',
    explanationEn: 'Order of checks matters: if even were checked first, 0 would print Even instead of Zero. Negatives follow the same % rule.',
    explanationHi: 'Zero pehle check karo, warna Even me chale jata. Negative me bhi % rule same.'
  },
  edgeCases: [],
  tags: ['modulo', 'classification']
});

q({
  id: 'java-operators-l2-02-cast-truncate', title: 'Cast & Truncate Trio', level: 2, seq: 10, type: 'coding',
  objective: 'Compare three truncation paths for a decimal.',
  concept: '(int) truncates; rounding is NOT automatic; adding 0.5 then casting rounds half-up for positives.',
  statement: 'Read one positive decimal x (1 <= x <= 1000). Print three lines:\nTruncated: <(int) x>\nDivided: <(int)(x / 10)>\nRounded: <(int)(x + 0.5)>\nApply each rule literally as written.',
  inputFormat: 'One decimal x.', outputFormat: 'Three labelled lines.', constraints: '1 <= x <= 1000', complexity: 'O(1)',
  starterCode: starter('        // three label+value lines with casts\n\n'),
  examples: [{ input: '7.8', output: 'Truncated: 7\nDivided: 0\nRounded: 8', explanation: 'Truncate 7; 0.78 -> 0; 8.3 -> 8 (round style).' }],
  tests: [
    { input: '7.8', output: 'Truncated: 7\nDivided: 0\nRounded: 8', hidden: false },
    { input: '45.2', output: 'Truncated: 45\nDivided: 4\nRounded: 45', hidden: true },
    { input: '99.5', output: 'Truncated: 99\nDivided: 9\nRounded: 100', hidden: true }
  ],
  hints: [
    '(int) ver 45.9 keeps 45 — never rounds.',
    'Rounded uses the +0.5 trick before truncating.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        double x = sc.nextDouble();\n        System.out.println("Truncated: " + (int) x);\n        System.out.println("Divided: " + (int) (x / 10));\n        System.out.println("Rounded: " + (int) (x + 0.5));\n        sc.close();\n    }\n}',
    explanationEn: 'A cast to int drops the fraction. Adding 0.5 before the cast converts "round to nearest" into the same truncation.',
    explanationHi: '(int) fraction hata deta hai; +0.5 lagane se round nearest ban jata hai.'
  },
  edgeCases: [],
  tags: ['casting', 'truncation', 'rounding']
});

q({
  id: 'java-operators-l2-03-digit-extract', title: 'Digit Peeler', level: 2, seq: 11, type: 'coding',
  objective: 'Extract digits with %10 and /10.',
  concept: 'last = v % 10; rest = v / 10 — the two atomic moves of every digit problem.',
  statement: 'Read a positive integer with at least two digits. Print two lines:\nLast: <last digit>\nDropped: <number without its last digit>',
  inputFormat: 'One integer v (10 <= v <= 10^8).', outputFormat: 'Two labelled lines.', constraints: 'as stated', complexity: 'O(1)',
  starterCode: starter('        // v % 10 and v / 10\n\n'),
  examples: [{ input: '371', output: 'Last: 1\nDropped: 37', explanation: '%10 gives 1; /10 gives 37.' }],
  tests: [
    { input: '371', output: 'Last: 1\nDropped: 37', hidden: false },
    { input: '10', output: 'Last: 0\nDropped: 1', hidden: true },
    { input: '999', output: 'Last: 9\nDropped: 99', hidden: true }
  ],
  hints: [
    'Mod 10 isolates the ones digit.',
    'Integer divide by 10 removes it.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int v = sc.nextInt();\n        System.out.println("Last: " + (v % 10));\n        System.out.println("Dropped: " + (v / 10));\n        sc.close();\n    }\n}',
    explanationEn: 'Modulo grabs the remainder after tens division — that remainder IS the last digit; dividing by 10 discards it.',
    explanationHi: '%10 se aakhri digit; /10 se wo digit hat jaati hai.'
  },
  edgeCases: [],
  tags: ['modulo', 'division', 'digits']
});

q({
  id: 'java-operators-l2-04-short-circuit', title: 'Short-Circuit Count', level: 2, seq: 12, type: 'coding',
  objective: 'See && short-circuiting through a controlled counter.',
  concept: '&& stops evaluating the right side when the left is false — so operands after it never run.',
  statement: 'No input. In code: keep int checks = 0.\nboolean a = (++checks > 5) && (++checks > 0);\nthen reset checks = 0;\nboolean b = (++checks > 0) && (++checks > 5);\nPrint one line:  <a> <b> -> <checks after b>\nEach ++increments performed counts; && short-circuits.',
  inputFormat: 'No input.', outputFormat: 'The single line produced by the described code.', constraints: 'fixed demo', complexity: 'O(1)',
  starterCode: 'public class Main {\n    public static void main(String[] args) {\n        int checks = 0;\n        // a: (++checks > 5) && (++checks > 0)\n        // reset; b: (++checks > 0) && (++checks > 5)\n        // print: a + " " + b + " -> " + checks\n\n    }\n}',
  examples: [{ input: 'No input', output: 'false false -> 2', explanation: 'a: left ++ gives 1 (not >5) so right side never runs (checks=1). After reset, b: 1>0 true, then 2>5 false — both sides ran (checks=2), b=false.' }],
  tests: [{ input: '', output: 'false false -> 2', hidden: false }],
  hints: [
    'a: the first ++ makes checks=1; 1 > 5 is false, so && never evaluates the right side.',
    'b: both sides run (1>0 true, then 2>5 false) — after the demo, checks is 2.'
  ],
  solution: {
    code: 'public class Main {\n    public static void main(String[] args) {\n        int checks = 0;\n        boolean a = (++checks > 5) && (++checks > 0);\n        checks = 0;\n        boolean b = (++checks > 0) && (++checks > 5);\n        System.out.println(a + " " + b + " -> " + checks);\n    }\n}',
    explanationEn: '&& short-circuits: when the left operand is false the right side never executes at all. In a only ONE increment happened (checks ended 1). After the reset, b executes both sides and ends at 2 — the counter makes the hidden behaviour visible.',
    explanationHi: '&& short-circuit — left false hone par right chalta hi nahi. a me sirf ek increment; reset ke baad b me dono chale, checks=2.'
  },
  edgeCases: [],
  tags: ['short-circuit', 'logical', 'side-effects']
});

q({
  id: 'java-operators-l2-05-ternary-greet', title: 'Ternary Verdict', level: 2, seq: 13, type: 'coding',
  objective: 'Replace if/else with the ternary operator.',
  concept: 'condition ? valueWhenTrue : valueWhenFalse — an expression, usable inside println.',
  statement: 'Read an integer marks. Print the word  Pass  when marks >= 40 else  Retry  — using a ternary expression, not if.',
  inputFormat: 'One integer (0-100).', outputFormat: 'One word.', constraints: '0 <= marks <= 100', complexity: 'O(1)',
  starterCode: starter('        // ternary inside println\n\n'),
  examples: [{ input: '55', output: 'Pass', explanation: '55 >= 40 -> Pass.' }],
  tests: [
    { input: '55', output: 'Pass', hidden: false },
    { input: '40', output: 'Pass', hidden: true },
    { input: '39', output: 'Retry', hidden: true },
    { input: '0', output: 'Retry', hidden: true }
  ],
  hints: [
    'The ternary is an expression: ("Pass") when true.',
    'You can put the whole ?: expression inside println(...).'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int marks = sc.nextInt();\n        System.out.println(marks >= 40 ? "Pass" : "Retry");\n        sc.close();\n    }\n}',
    explanationEn: 'The ternary evaluates the condition and yields one of the two results directly to println.',
    explanationHi: 'Ternary expression condition dekh kar value deta hai — if/else ka chhota roop.'
  },
  edgeCases: [],
  tags: ['ternary', 'conditional-operator']
});

q({
  id: 'java-operators-l2-06-xor-parity', title: 'Bit Flags & XOR', level: 2, seq: 14, type: 'coding',
  objective: 'Apply bitwise ops to a tiny permissions demo.',
  concept: '| sets a bit, & tests it, ^ toggles. READ = 1, WRITE = 2.',
  statement: 'No input. Build perms starting 0 (nothing allowed). Then in code:\ngrant READ (perms |= 1), grant WRITE (perms |= 2), then REMOVE WRITE via toggling (perms ^= 2 twice removes it). Print two lines:\nHas READ: <(perms & 1) != 0>\nHas WRITE: <(perms & 2) != 0>\nExpected:  true ... false ... ',
  inputFormat: 'No input.', outputFormat: 'Two labelled boolean lines.', constraints: 'fixed demo', complexity: 'O(1)',
  starterCode: 'public class Main {\n    public static void main(String[] args) {\n        int perms = 0; // READ=1 WRITE=2\n        // |= to grant, ^= to toggle off\n\n    }\n}',
  examples: [{ input: 'No input', output: 'Has READ: true\nHas WRITE: false', explanation: 'READ granted; WRITE toggled twice returns to absent.' }],
  tests: [{ input: '', output: 'Has READ: true\nHas WRITE: false', hidden: false }],
  hints: [
    'perms |= 1 sets the READ bit; & 2 tests the WRITE bit.',
    'Toggling 2 twice brings the bit back to 0.'
  ],
  solution: {
    code: 'public class Main {\n    public static void main(String[] args) {\n        int perms = 0;\n        perms |= 1;   // grant READ\n        perms ^= 2;   // toggle WRITE on\n        perms ^= 2;   // toggle WRITE off\n        System.out.println("Has READ: " + ((perms & 1) != 0));\n        System.out.println("Has WRITE: " + ((perms & 2) != 0));\n    }\n}',
    explanationEn: 'Bitwise OR sets bits; XOR flips them — flipping twice returns the original, a neat toggle pattern.',
    explanationHi: '|= bit ON karta hai; ^ toggle karta hai — do baar toggle = wapas.'
  },
  edgeCases: [],
  tags: ['bitwise', 'permissions-demo']
});

q({
  id: 'java-operators-l2-07-mixed-promo', title: 'Promotion Ladder', level: 2, seq: 15, type: 'coding',
  objective: 'Track byte/int/double promotion across one chain.',
  concept: 'byte + byte promotes to int; int divided by a double truncates only if both sides int — with a double present everything widens.',
  statement: 'No input. Code exactly:\nbyte a = 100; byte b = 45; int sum = a + b; double half = sum / 4.0; double exact = sum / 4 (this is promoted because 4.0? no\u2014write sum/4 as int divided? Per spec: int part = sum / 4 using ints, then cast printed).\nPrint three lines:\nSum: <int sum>\nHalf: <sum/4.0 with 1 decimal>\nIntPart: <(sum / 4) with .0 display like earlier>\nFor a=100,b=45: Sum 145, Half 36.3, IntPart 36.0',
  inputFormat: 'No input.', outputFormat: 'Three labelled lines as specified.', constraints: 'fixed demo', complexity: 'O(1)',
  starterCode: 'public class Main {\n    public static void main(String[] args) {\n        byte a = 100;\n        byte b = 45;\n        // int sum, double half (a/4.0), int division printed as double\n\n    }\n}',
  examples: [{ input: 'No input', output: 'Sum: 145\nHalf: 36.3\nIntPart: 36.0', explanation: 'Promotion at each move.' }],
  tests: [{ input: '', output: 'Sum: 145\nHalf: 36.3\nIntPart: 36.0', hidden: false }],
  hints: [
    'a + b as bytes auto-promotes to int \u2014 assigning to int sum compiles.',
    'sum / 4.0 is decimal; sum / 4 between ints truncates then (double) casts 36 to 36.0.'
  ],
  solution: {
    code: 'public class Main {\n    public static void main(String[] args) {\n        byte a = 100;\n        byte b = 45;\n        int sum = a + b;          // byte+byte promotes to int\n        double half = sum / 4.0;  // double division\n        System.out.println("Sum: " + sum);\n        System.out.printf("Half: %.1f%n", half);\n        System.out.println("IntPart: " + (double) (sum / 4));\n    }\n}',
    explanationEn: 'byte arithmetic becomes int automatically (narrow types promote). Dividing by 4.0 keeps the decimal; dividing ints first truncates, and the cast only widens the already-truncated value.',
    explanationHi: 'byte + byte auto int banta hai; 4.0 se divide par decimal bachta hai; int/int pehle truncate.'
  },
  edgeCases: [],
  tags: ['promotion', 'casting']
});

q({
  id: 'java-operators-l3-01-swap-xor', title: 'Swap Without Temp', level: 3, seq: 16, type: 'coding',
  objective: 'Swap two ints using only XOR.',
  concept: 'a ^= b; b ^= a; a ^= b swaps values without extra space.',
  statement: 'No input. Set a = 3, b = 9 in code, then swap them using ONLY XOR assignments (no temp variable). Print after swap:\na=<value>\nb=<value>\nExpected: a=9, b=3.',
  inputFormat: 'No input.', outputFormat: 'Two lines a= and b= with no spaces around =.', constraints: 'fixed demo', complexity: 'O(1)',
  starterCode: 'public class Main {\n    public static void main(String[] args) {\n        int a = 3;\n        int b = 9;\n        // XOR swap: three ^= statements\n\n    }\n}',
  examples: [{ input: 'No input', output: 'a=9\nb=3', explanation: 'Values exchanged without a temp.' }],
  tests: [{ input: '', output: 'a=9\nb=3', hidden: false }],
  hints: [
    'The dance: a ^= b; b ^= a; a ^= b; \u2014 memorise the triple.',
    'After the trio, a holds the original b and vice versa.'
  ],
  solution: {
    code: 'public class Main {\n    public static void main(String[] args) {\n        int a = 3;\n        int b = 9;\n        a ^= b;\n        b ^= a;\n        a ^= b;\n        System.out.println("a=" + a);\n        System.out.println("b=" + b);\n    }\n}',
    explanationEn: 'XOR is its own inverse, so chaining three self-assignments exchanges the values \u2014 elegant but rare in practice; temp-swap stays more readable.',
    explanationHi: 'XOR apna hi inverse hai; teen baar ^= karne par values exchange.'
  },
  edgeCases: [],
  tags: ['xor', 'swap', 'bitwise']
});

q({
  id: 'java-operators-l3-02-shift-power', title: 'Powers of Two by Shift', level: 3, seq: 17, type: 'coding',
  objective: 'Produce powers of two with left shift.',
  concept: '1 << k equals 2^k (within int range up to 2^30).',
  statement: 'Read a k (0 <= k <= 20). Print 2^k and 2^(k+1) using ONLY bit-shift expressions (no Math.pow, no loops for the power).',
  inputFormat: 'One integer k (0-20).', outputFormat: 'Two lines:\nPower: <2^k>\nNext: <2^(k+1)>', constraints: '0 <= k <= 20', complexity: 'O(1)',
  starterCode: 'public class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int k = sc.nextInt();\n        // 1 << k is 2^k\n\n        sc.close();\n    }\n}',
  examples: [{ input: '3', output: 'Power: 8\nNext: 16', explanation: '1<<3 = 8; 1<<4 = 16.' }],
  tests: [
    { input: '3', output: 'Power: 8\nNext: 16', hidden: false },
    { input: '0', output: 'Power: 1\nNext: 2', hidden: true },
    { input: '20', output: 'Power: 1048576\nNext: 2097152', hidden: true }
  ],
  hints: [
    '1 << k shifts the single 1-bit k places left \u2014 the binary picture of doubling k times.',
    'For 2^(k+1) shift one more: (1 << (k + 1)).'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int k = sc.nextInt();\n        System.out.println("Power: " + (1 << k));\n        System.out.println("Next: " + (1 << k + 1));\n        sc.close();\n    }\n}',
    explanationEn: 'Left shift multiplies by 2 each step (for ints within range) \u2014 1 << k is the classic 2^k.',
    explanationHi: '1 << k = 2^k. Shift = har baar double.'
  },
  edgeCases: [],
  tags: ['bitwise', 'shift', 'powers']
});

q({
  id: 'java-operators-l3-03-digit-swap', title: 'Three-Digit Builder', level: 3, seq: 18, type: 'coding',
  objective: 'Rebuild a number from its digits with %, / and * 10 chains.',
  concept: 'gcd of digit moves: last = v % 10; v /= 10; build = build * 10 + last \u2014 reverse digits.',
  statement: 'Read a three-digit integer v (100-999). Print the number formed by reversing its digits. Example 214 -> 412.',
  inputFormat: 'One integer v (100-999).', outputFormat: 'One integer (reversed).', constraints: '100 <= v <= 999', complexity: 'O(1)',
  starterCode: starter('        // peel three digits, rebuild reversed\n\n'),
  examples: [{ input: '214', output: '412', explanation: '2,1,4 -> 4,1,2.' }],
  tests: [
    { input: '214', output: '412', hidden: false },
    { input: '100', output: '1', hidden: true },
    { input: '907', output: '709', hidden: true }
  ],
  hints: [
    'Peel: d1 = v % 10; v /= 10; d2 = v % 10; v /= 10; d3 = v (last remaining digit).',
    'Rebuild: n = d1 * 100 + d2 * 10 + d3. Test with 214: d1=4, d2=1, d3=2.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int v = sc.nextInt();\n        int d1 = v % 10;\n        v /= 10;\n        int d2 = v % 10;\n        v /= 10;\n        int d3 = v;\n        System.out.println(d1 * 100 + d2 * 10 + d3);\n        sc.close();\n    }\n}',
    explanationEn: 'Three peels give the digits least-significant first \u2014 the same order you need for rebuilding reversed. Weighted sums (100/10/1) reassemble them.',
    explanationHi: 'Teen baar %10 aur /10 se digits milti hain ulta; phir weights se number ban jata hai.'
  },
  edgeCases: ['100 reverses to 001 = 1 \u2014 leading zeros vanish in number form.'],
  tags: ['digits', 'modulo', 'rebuild']
});

q({
  id: 'java-operators-l3-04-max-mid-min', title: 'Order the Trio', level: 3, seq: 19, type: 'coding',
  objective: 'Sort three numbers using comparisons and a swap.',
  concept: 'Small manual sort: arrange a,b,c with if-and-swap pairs.',
  statement: 'Read three distinct integers. Print them in ASCENDING order on one line separated by spaces.',
  inputFormat: 'Three distinct integers.', outputFormat: 'One line: min mid max.', constraints: '|v| <= 10^9', complexity: 'O(1)',
  starterCode: starter('        // compare-and-swap pairs to order a,b,c\n\n'),
  examples: [{ input: '7 2 9', output: '2 7 9', explanation: 'Sorted.' }],
  tests: [
    { input: '7 2 9', output: '2 7 9', hidden: false },
    { input: '1 2 3', output: '1 2 3', hidden: true },
    { input: '9 8 7', output: '7 8 9', hidden: true },
    { input: '-5 0 -10', output: '-10 -5 0', hidden: true }
  ],
  hints: [
    'Step 1: ensure a <= b (swap if needed). Step 2: ensure b <= c (swap if needed). Step 3: ensure a <= b again.',
    'After these three conditional swaps the ascending order is guaranteed \u2014 print a, b, c.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt();\n        int b = sc.nextInt();\n        int c = sc.nextInt();\n        if (a > b) { int t = a; a = b; b = t; }\n        if (b > c) { int t = b; b = c; c = t; }\n        if (a > b) { int t = a; a = b; b = t; }\n        System.out.println(a + " " + b + " " + c);\n        sc.close();\n    }\n}',
    explanationEn: 'Three compare-and-swap passes (the classic insertion idea at scale 3) lock the smallest at a, then the pair \u2014 then a third check settles the middle.',
    explanationHi: 'Teen compare-swap steps me trio ascending ho jata hai.'
  },
  edgeCases: [],
  tags: ['sorting', 'swap', 'conditions']
});

q({
  id: 'java-operators-l3-05-digit-sum-proofrun', title: 'Digit Sum in One Chain', level: 3, seq: 20, type: 'coding',
  objective: 'Accumulate digit sums with a loop over % and /.',
  concept: 'while (v > 0) { sum += v % 10; v /= 10; } \u2014 handles any digit count.',
  statement: 'Read a positive integer v (1 <= v <= 2*10^9? use up to 2000000000 (fits long)). Print the SUM of its digits.',
  inputFormat: 'One integer v (1 <= v <= 2000000000).', outputFormat: 'One integer digit sum.', constraints: 'as stated', complexity: 'O(digits)',
  starterCode: starter('        // v long; while (v > 0) { sum += v % 10; v /= 10; }\n\n'),
  examples: [{ input: '1207', output: '10', explanation: '1+2+0+7 = 10.' }],
  tests: [
    { input: '1207', output: '10', hidden: false },
    { input: '9', output: '9', hidden: true },
    { input: '2000000000', output: '2', hidden: true },
    { input: '999999999', output: '81', hidden: true }
  ],
  hints: [
    'The value can exceed int \u2014 read into a long.',
    'Each pass removes the last digit after adding it \u2014 when v hits 0 the sum is complete.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        long v = sc.nextLong();\n        long sum = 0;\n        while (v > 0) {\n            sum += v % 10;\n            v /= 10;\n        }\n        System.out.println(sum);\n        sc.close();\n    }\n}',
    explanationEn: 'The %  + / 10 pair peels digits one at a time until nothing remains \u2014 the workhorse behind countless digit problems.',
    explanationHi: '% aur /10 se digit aate jate hain; jab tak 0 na ho, jod te raho.'
  },
  edgeCases: [],
  tags: ['digits', 'loop', 'long']
});

/* ---------- emit ---------- */
const data = {
  language: 'java',
  topic: {
    id: 'java-operators',
    name: 'Operators & Expressions',
    description: 'Arithmetic, comparison, logical, bitwise and ternary operators \u2014 plus precedence, promotion and casting traps that beginners must internalise.',
    sort_order: 3
  },
  questions
};
const out = path.join(__dirname, '..', 'java', 'operators.json');
fs.writeFileSync(out, JSON.stringify(data, null, 1));
const counts = {};
questions.forEach((x) => { counts[x.level] = (counts[x.level] || 0) + 1; });
console.log('WROTE', out, '| questions:', questions.length, '| by level:', JSON.stringify(counts));