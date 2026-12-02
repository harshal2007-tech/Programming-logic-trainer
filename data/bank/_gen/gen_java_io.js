'use strict';
/* Generator for data/bank/java/io.json — Input/Output with Scanner. */
const fs = require('fs');
const path = require('path');

const START = "import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n";
const END = "        sc.close();\n    }\n}";
function starter(body) { return START + body + END; }
const questions = [];
function q(spec) { questions.push(spec); }

q({
  id: 'java-io-l1-01-full-name', title: 'Full Name from Two Words', level: 1, seq: 1, type: 'coding',
  objective: 'Read two separate tokens and print them joined with a space.',
  concept: 'sc.next() reads ONE word (up to whitespace). Two next() calls read first and last name.',
  statement: 'Read a first name and a last name (two words, separated by a space) and print:\nName: <first> <last>',
  inputFormat: 'One line: <first> <last>', outputFormat: 'The Name: line.',
  constraints: '1 <= each word length <= 30', complexity: 'O(1)',
  starterCode: starter('        // read two words, print joined\n\n'),
  examples: [{ input: 'Ravi Kumar', output: 'Name: Ravi Kumar', explanation: 'Two tokens joined with one space.' }],
  tests: [
    { input: 'Ravi Kumar', output: 'Name: Ravi Kumar', hidden: false },
    { input: 'Priya Nair', output: 'Name: Priya Nair', hidden: true }
  ],
  hints: [
    'sc.next() reads one word at a time — call it twice into two variables.',
    'Concatenate with the space in between: first + " " + last.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String first = sc.next();\n        String last = sc.next();\n        System.out.println("Name: " + first + " " + last);\n        sc.close();\n    }\n}',
    explanationEn: 'next() grabs a whitespace-separated token, so two calls fill first and last. We print with one space between them.',
    explanationHi: 'next() ek shabd padhta hai; do baar bula kar first aur last lete hain, phir ek space ke saath jodte hain.'
  },
  edgeCases: [],
  tags: ['scanner', 'next', 'strings']
});

q({
  id: 'java-io-l1-02-welcome-line', title: 'Welcome Line with Spaces', level: 1, seq: 2, type: 'coding',
  objective: 'Read an entire line including spaces with nextLine().',
  concept: 'sc.next() stops at the first space; sc.nextLine() consumes to the end of the line.',
  statement: 'Read one full line (it may contain spaces) and print:\nWelcome, <line>!',
  inputFormat: 'One line of text (may contain spaces).', outputFormat: 'The Welcome line with the exact text and an exclamation mark.',
  constraints: '1 <= line length <= 100', complexity: 'O(1)',
  starterCode: starter('        // read a full line with nextLine()\n\n'),
  examples: [{ input: 'Programming Logic Trainer', output: 'Welcome, Programming Logic Trainer!', explanation: 'Spaces preserved because nextLine reads the whole line.' }],
  tests: [
    { input: 'Programming Logic Trainer', output: 'Welcome, Programming Logic Trainer!', hidden: false },
    { input: 'student one', output: 'Welcome, student one!', hidden: true },
    { input: 'Java', output: 'Welcome, Java!', hidden: true }
  ],
  hints: [
    'next() would stop after "Programming" — you need sc.nextLine() here.',
    'Keep the exact format: "Welcome, " + text + "!"'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String line = sc.nextLine();\n        System.out.println("Welcome, " + line + "!");\n        sc.close();\n    }\n}',
    explanationEn: 'nextLine() consumes characters until the newline, preserving spaces — that is why multi-word input stays intact.',
    explanationHi: 'nextLine() poori line padhti hai, spaces bhi. next() sirf ek shabd leta hai — yahan nextLine chahiye.'
  },
  edgeCases: [],
  tags: ['scanner', 'nextline', 'strings']
});

q({
  id: 'java-io-l1-03-sum-four', title: 'Sum of Four Numbers', level: 1, seq: 3, type: 'coding',
  objective: 'Read several integers in sequence and accumulate a total.',
  concept: 'nextInt ignores line boundaries — four calls read all numbers anywhere in the input.',
  statement: 'Read four integers and print their total.',
  inputFormat: 'Four integers (any whitespace between them).', outputFormat: 'One integer total.',
  constraints: '|value| <= 1000 (sum fits int)', complexity: 'O(1)',
  starterCode: starter('        // read 4 ints, print total\n\n'),
  examples: [{ input: '2 3 4 5', output: '14', explanation: '2+3+4+5 = 14' }],
  tests: [
    { input: '2 3 4 5', output: '14', hidden: false },
    { input: '0 0 0 0', output: '0', hidden: true },
    { input: '-1 -2 -3 -4', output: '-10', hidden: true },
    { input: '1000 1000 1000 1000', output: '4000', hidden: true }
  ],
  hints: [
    'A running total: total = 0; then add each read value.',
    'nextInt can be called four times — no need to worry about where the newlines are.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int total = 0;\n        for (int i = 0; i < 4; i++) {\n            total += sc.nextInt();\n        }\n        System.out.println(total);\n        sc.close();\n    }\n}',
    explanationEn: 'A loop reads the four values and keeps a running total — the classic accumulator pattern for reading several inputs.',
    explanationHi: 'Loop se char values padhte hain aur total jodte jaate hain — accumulator pattern.'
  },
  edgeCases: [],
  tags: ['scanner', 'accumulation', 'loop']
});

q({
  id: 'java-io-l1-04-rect-report', title: 'Rectangle Report', level: 1, seq: 4, type: 'coding',
  objective: 'Read decimals and produce a two-line formatted report.',
  concept: 'Read two doubles; compute area and perimeter; print two labelled lines with %.2f.',
  statement: 'Read length and breadth (decimals). Print exactly:\nArea: <area>\nPerimeter: <perimeter>\nBoth with two decimals.',
  inputFormat: 'Two decimals: length breadth', outputFormat: 'Two labelled lines (one space after each colon), two decimals each.',
  constraints: '0.1 <= v <= 1000', complexity: 'O(1)',
  starterCode: starter('        // read 2 doubles; area=l*b, perimeter=2*(l+b); printf %.2f\n\n'),
  examples: [{ input: '3 4', output: 'Area: 12.00\nPerimeter: 14.00', explanation: '.JPG' }],
  tests: [
    { input: '3 4', output: 'Area: 12.00\nPerimeter: 14.00', hidden: false },
    { input: '1.5 2', output: 'Area: 3.00\nPerimeter: 7.00', hidden: true },
    { input: '10 10', output: 'Area: 100.00\nPerimeter: 40.00', hidden: true }
  ],
  hints: [
    'Area = length * breadth; Perimeter = 2 * (length + breadth).',
    'printf("Area: %.2f%n", area) or two printlns each with printf-style formatting.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        double l = sc.nextDouble();\n        double b = sc.nextDouble();\n        System.out.printf("Area: %.2f%n", l * b);\n        System.out.printf("Perimeter: %.2f%n", 2 * (l + b));\n        sc.close();\n    }\n}',
    explanationEn: 'nextDouble reads decimals; %n prints a platform-independent newline. Parentheses group the sums before doubling.',
    explanationHi: 'nextDouble decimals padhta hai; %n newline deta hai. Pehle (l+b) phir 2 se multiply.'
  },
  edgeCases: [],
  tags: ['scanner', 'nextdouble', 'printf']
});

q({
  id: 'java-io-l1-05-first-last-char', title: 'First and Last Character', level: 1, seq: 5, type: 'coding',
  objective: 'Read a word and index into it.',
  concept: 'charAt(0) is the first char; charAt(len-1) is the last.',
  statement: 'Read one word and print two lines:\nFirst: <first char>\nLast: <last char>',
  inputFormat: 'One word (3-20 letters).', outputFormat: 'Two labelled lines.',
  constraints: 'as stated', complexity: 'O(1)',
  starterCode: starter('        // word.charAt(0) and word.charAt(len-1)\n\n'),
  examples: [{ input: 'Java', output: 'First: J\nLast: a', explanation: 'First char index 0, last char index length-1.' }],
  tests: [
    { input: 'Java', output: 'First: J\nLast: a', hidden: false },
    { input: 'wow', output: 'First: w\nLast: w', hidden: true },
    { input: 'xyzab', output: 'First: x\nLast: b', hidden: true }
  ],
  hints: [
    'word.charAt(0) gives the first letter.',
    'The last position is word.length() - 1.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String word = sc.next();\n        System.out.println("First: " + word.charAt(0));\n        System.out.println("Last: " + word.charAt(word.length() - 1));\n        sc.close();\n    }\n}',
    explanationEn: 'Strings are zero-indexed; length() gives the count so the last index is length-1. charAt returns a char which concat turns into text.',
    explanationHi: 'Index 0 se shuru hota hai; last char ka index length-1. charAt char deta hai.'
  },
  edgeCases: [],
  tags: ['scanner', 'strings', 'charat']
});

q({
  id: 'java-io-l1-06-double-difference', title: 'Difference of Two Doubles', level: 1, seq: 6, type: 'coding',
  objective: 'Read decimals and subtract with formatted output.',
  concept: 'Subtraction order matters; %.2f fixes display precision.',
  statement: 'Read two decimal numbers a and b. Print a - b with exactly two decimals.',
  inputFormat: 'Two decimals: a b', outputFormat: 'One number with two decimals.',
  constraints: '|a|,|b| <= 10000', complexity: 'O(1)',
  starterCode: starter('        // read 2 doubles, print a - b with %.2f\n\n'),
  examples: [{ input: '7.5 2.25', output: '5.25', explanation: '7.5 - 2.25 = 5.25' }],
  tests: [
    { input: '7.5 2.25', output: '5.25', hidden: false },
    { input: '2.25 7.5', output: '-5.25', hidden: true },
    { input: '0 0', output: '0.00', hidden: true }
  ],
  hints: [
    'The order is a minus b (not the reverse).',
    'printf("%.2f", result).'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        double a = sc.nextDouble();\n        double b = sc.nextDouble();\n        System.out.printf("%.2f", a - b);\n        sc.close();\n    }\n}',
    explanationEn: 'Straight read-subtract-print; keeping doubles means exactness within reason, and printf rounds for display.',
    explanationHi: 'a - b karo; printf("%.2f") result deta hai.'
  },
  edgeCases: [],
  tags: ['scanner', 'arithmetic', 'printf']
});

q({
  id: 'java-io-l1-07-mark-sheet-line', title: 'Marks Report Line', level: 1, seq: 7, type: 'coding',
  objective: 'Mix one word and three ints in a single printed report.',
  concept: 'Reads interleave: name (word), then three integers, then format one line.',
  statement: 'Read a student name (one word) and three integer marks. Print:\n<name>: Total <sum of marks>',
  inputFormat: 'First a word, then three integers.', outputFormat: 'The report line.',
  constraints: '0 <= marks <= 100', complexity: 'O(1)',
  starterCode: starter('        // next() for name, three nextInt(), print total\n\n'),
  examples: [{ input: 'Meera 80 90 70', output: 'Meera: Total 240', explanation: '80+90+70 = 240' }],
  tests: [
    { input: 'Meera 80 90 70', output: 'Meera: Total 240', hidden: false },
    { input: 'John 0 0 0', output: 'John: Total 0', hidden: true },
    { input: 'Raj 100 100 99', output: 'Raj: Total 299', hidden: true }
  ],
  hints: [
    'Both reads happen in sequence — next() then three nextInt().',
    'Exact format: name, then ": Total ", then the sum.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String name = sc.next();\n        int m1 = sc.nextInt();\n        int m2 = sc.nextInt();\n        int m3 = sc.nextInt();\n        System.out.println(name + ": Total " + (m1 + m2 + m3));\n        sc.close();\n    }\n}',
    explanationEn: 'The reads fill variables in the order the values appear. Parentheses make the marks add before text concatenation.',
    explanationHi: 'Reads sequence me hote hain; parentheses se pehle marks juddte hain.'
  },
  edgeCases: [],
  tags: ['scanner', 'mixed-input']
});

q({
  id: 'java-io-l1-08-int-then-line', title: 'The nextLine Trap', level: 1, seq: 8, type: 'coding',
  objective: 'Learn the most common Scanner pitfall and fix it.',
  concept: 'nextInt leaves the newline in the buffer; a following nextLine() immediately returns the empty remainder unless you consume it first.',
  statement: 'Read an integer age, then read the ENTIRE next line as a favourite quote (may contain spaces). Print:\nAge: <age>\nQuote: <line>\nBeware: naively calling nextLine() right after nextInt() returns an empty string — consume the leftover newline first.',
  inputFormat: 'Line 1: an integer. Line 2: a full line of text.', outputFormat: 'Two labelled lines.',
  constraints: '1 <= age <= 120, 1 <= quote length <= 80', complexity: 'O(1)',
  starterCode: starter('        int age = sc.nextInt();\n        // consume the leftover newline before nextLine()\n\n        sc.close();\n'),
  examples: [{ input: '15\nPractice makes perfect', output: 'Age: 15\nQuote: Practice makes perfect', explanation: 'The extra sc.nextLine() eats the newline left behind.' }],
  tests: [
    { input: '15\nPractice makes perfect', output: 'Age: 15\nQuote: Practice makes perfect', hidden: false },
    { input: '20\nStay curious', output: 'Age: 20\nQuote: Stay curious', hidden: true },
    { input: '9\nNever give up', output: 'Age: 9\nQuote: Never give up', hidden: true }
  ],
  hints: [
    'After sc.nextInt(), add ONE more sc.nextLine() call before the real one — it consumes the dangling newline.',
    'Then the real quote read is sc.nextLine().'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int age = sc.nextInt();\n        sc.nextLine(); // consume the newline left by nextInt()\n        String quote = sc.nextLine();\n        System.out.println("Age: " + age);\n        System.out.println("Quote: " + quote);\n        sc.close();\n    }\n}',
    explanationEn: 'nextInt() reads digits but leaves the line break in the buffer. nextLine() then sees "nothing before end-of-line" and returns "". The extra nextLine() clears it so the real text lands in quote.',
    explanationHi: 'nextInt() newline buffer me chhod deta hai; agla nextLine() khaali string laata hai. Ek extra sc.nextLine() se wo newline khaa jao, FIR asli line padho.'
  },
  edgeCases: [],
  tags: ['scanner', 'nextline-trap', 'buffer']
});

q({
  id: 'java-io-l2-01-reverse-three', title: 'Echo in Reverse', level: 2, seq: 9, type: 'coding',
  objective: 'Read three values and print them in reverse order.',
  concept: 'Input order independence — store then print in a chosen order.',
  statement: 'Read three integers a, b, c. Print them on one line in reverse order separated by single spaces:\n<c> <b> <a>',
  inputFormat: 'Three integers.', outputFormat: 'One line.', constraints: '|v| <= 10^6', complexity: 'O(1)',
  starterCode: starter('        // read 3 ints, print reversed\n\n'),
  examples: [{ input: '1 2 3', output: '3 2 1', explanation: 'Printed last to first.' }],
  tests: [
    { input: '1 2 3', output: '3 2 1', hidden: false },
    { input: '5 5 5', output: '5 5 5', hidden: true },
    { input: '-1 0 7', output: '7 0 -1', hidden: true }
  ],
  hints: [
    'Print c, then a space, then b, then a space, then a.',
    'println adds the final newline automatically.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt();\n        int b = sc.nextInt();\n        int c = sc.nextInt();\n        System.out.println(c + " " + b + " " + a);\n        sc.close();\n    }\n}',
    explanationEn: 'Reading does not fix the printing order. We simply output c first with string concatenation joining spaces.',
    explanationHi: 'Padhne aur likhne ka order alag ho sakta hai; bas ulta print karo.'
  },
  edgeCases: [],
  tags: ['scanner', 'order']
});

q({
  id: 'java-io-l2-02-second-largest', title: 'Second Largest of Three', level: 2, seq: 10, type: 'coding',
  objective: 'Use comparisons during reading to choose a value.',
  concept: 'With three numbers, the second largest is the one that is neither max nor min — expressible with if/else chains.',
  statement: 'Read three distinct integers. Print the second largest.',
  inputFormat: 'Three distinct integers.', outputFormat: 'One integer.', constraints: '|v| <= 10^9, values all different', complexity: 'O(1)',
  starterCode: starter('        // read 3, find middle value\n\n'),
  examples: [{ input: '4 9 2', output: '4', explanation: 'Max 9, min 2, middle 4.' }],
  tests: [
    { input: '4 9 2', output: '4', hidden: false },
    { input: '10 20 30', output: '20', hidden: true },
    { input: '30 20 10', output: '20', hidden: true },
    { input: '-5 -1 -9', output: '-5', hidden: true }
  ],
  hints: [
    'The largest can ignore min and max; the middle value has exactly one larger and one smaller number.',
    'Work with three if conditions or nested if/else — no arrays needed.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt();\n        int b = sc.nextInt();\n        int c = sc.nextInt();\n        if ((a > b && a < c) || (a < b && a > c)) System.out.println(a);\n        else if ((b > a && b < c) || (b < a && b > c)) System.out.println(b);\n        else System.out.println(c);\n        sc.close();\n    }\n}',
    explanationEn: 'Each variable is the answer when it sits between the other two; the final else covers c without checking again.',
    explanationHi: 'Jo value dono ke beech ho wahi second largest. else case c ka ho jata hai.'
  },
  edgeCases: [],
  tags: ['scanner', 'conditions']
});

q({
  id: 'java-io-l2-03-n-sum', title: 'Sum of N Reads', level: 2, seq: 11, type: 'coding',
  objective: 'Read counts and loop reads — the standard pattern for sized input.',
  concept: 'First value is n; then n more values follow. Loop exactly n times.',
  statement: 'The first line contains n. The next line contains n integers. Print their sum.',
  inputFormat: 'n, then n integers.', outputFormat: 'One integer.', constraints: '1 <= n <= 1000, |v| <= 1e6 (sum fits long)',
  complexity: 'O(n)',
  starterCode: starter('        int n = sc.nextInt();\n        // read n ints, sum them\n\n        sc.close();\n'),
  examples: [{ input: '4\n10 20 30 40', output: '100', explanation: '10+20+30+40' }],
  tests: [
    { input: '4\n10 20 30 40', output: '100', hidden: false },
    { input: '1\n5', output: '5', hidden: true },
    { input: '3\n-1 2 -2', output: '-1', hidden: true },
    { input: '2\n1000000 1000000', output: '2000000', hidden: true }
  ],
  hints: [
    'for (int i = 0; i < n; i++) reading one nextInt each pass.',
    'Use long for safety at 1000 * 1e6? Actually n*1e6 max = 1e9 fits long comfortably; but int barely — use long total.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        long total = 0;\n        for (int i = 0; i < n; i++) {\n            total += sc.nextInt();\n        }\n        System.out.println(total);\n        sc.close();\n    }\n}',
    explanationEn: 'The sized-input pattern: read the count, loop that many times summing as you go. long avoids overflow when the additions grow.',
    explanationHi: 'N pehle padhte hain; phir utni baar loop chalake sum karte hain. long se overflow safe.'
  },
  edgeCases: [],
  tags: ['scanner', 'loop', 'sized-input']
});

q({
  id: 'java-io-l2-04-word-report', title: 'Three-Word Tag', level: 2, seq: 12, type: 'coding',
  objective: 'Collect multiple word reads into one composed line.',
  concept: 'Three reads produce data for one formatted hashtag-style output.',
  statement: 'Read three words (lang, level, style) each on its own line. Print one line:\n[<style>] <lang> - Level <level-capitalised>\nLevel words: beginner, core, advanced. Capitalise the first letter.',
  inputFormat: 'Three lines, each one word.', outputFormat: 'The composed line.',
  constraints: '1 <= len <= 15', complexity: 'O(1)',
  starterCode: starter('        // read 3 words; capitalise level\n\n'),
  examples: [{ input: 'java\nbeginner\nexam', output: '[exam] java - Level Beginner', explanation: 'B capitalised in the output.' }],
  tests: [
    { input: 'java\nbeginner\nexam', output: '[exam] java - Level Beginner', hidden: false },
    { input: 'python\ncore\nlogic', output: '[logic] python - Level Core', hidden: true },
    { input: 'c\nadvanced\nlab', output: '[lab] c - Level Advanced', hidden: true }
  ],
  hints: [
    'Capitalise: word.substring(0,1).toUpperCase() + word.substring(1).',
    'Assemble with + following the exact spaces and brackets.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String lang = sc.next();\n        String level = sc.next();\n        String style = sc.next();\n        String lvl = level.substring(0, 1).toUpperCase() + level.substring(1);\n        System.out.println("[" + style + "] " + lang + " - Level " + lvl);\n        sc.close();\n    }\n}',
    explanationEn: 'substring(0,1).toUpperCase() + substring(1) is the standard one-letter capitalisation trick.',
    explanationHi: 'Pehla akshar bada karne ka standard trick: substring(0,1).toUpperCase() + substring(1).'
  },
  edgeCases: [],
  tags: ['scanner', 'strings', 'formatting']
});

q({
  id: 'java-io-l2-05-sentinel-sum', title: 'Sum Until Sentinel', level: 2, seq: 13, type: 'coding',
  objective: 'Read a stream with a while loop and stop at a sentinel value.',
  concept: 'while (true) { int v = sc.nextInt(); if (v == stop) break; ... } — the sentinel pattern.',
  statement: 'Read integers one per line. A value of 0 means STOP (do not include it). Print the sum of all values read before it. At least one non-zero value comes first.',
  inputFormat: 'Integers each on a line; last one is 0.', outputFormat: 'One integer sum.', constraints: '|v| <= 10^6, at most 1000 values', complexity: 'O(n)',
  starterCode: starter('        // while loop with break at 0\n\n'),
  examples: [{ input: '5\n7\n0', output: '12', explanation: '5+7 then 0 stops.' }],
  tests: [
    { input: '5\n7\n0', output: '12', hidden: false },
    { input: '1\n0', output: '1', hidden: true },
    { input: '10\n-10\n300\n0', output: '300', hidden: true }
  ],
  hints: [
    'Read the value FIRST, check for 0, add only if not zero — use a while(true)-and-break or a primed while.',
    'A primed while: int v = sc.nextInt(); while (v != 0) { sum += v; v = sc.nextInt(); }'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int sum = 0;\n        while (sc.hasNextInt()) {\n            int v = sc.nextInt();\n            if (v == 0) break;\n            sum += v;\n        }\n        System.out.println(sum);\n        sc.close();\n    }\n}',
    explanationEn: 'hasNextInt guards the end of input; 0 acts as the sentinel that breaks the loop. Read-check-add ordering avoids adding the sentinel itself.',
    explanationHi: 'hasNextInt seekh ke end handle; 0 sentinel. Read-then-check order me sentinel sum me nahi jata.'
  },
  edgeCases: [],
  tags: ['scanner', 'while', 'sentinel']
});

q({
  id: 'java-io-l2-06-line-tokens', title: 'Count Words in a Line', level: 2, seq: 14, type: 'coding',
  objective: 'Read a full line and analyse it with split().',
  concept: 'split("\\\\s+") splits on any whitespace run; an empty split returns array length 0.',
  statement: 'Read one full line of words and print how many words it contains.',
  inputFormat: 'One line with 1-50 single-space-separated words.', outputFormat: 'One integer count.', constraints: 'as stated', complexity: 'O(n)',
  starterCode: starter('        String line = sc.nextLine();\n        // split and count\n\n        sc.close();\n'),
  examples: [{ input: 'learn java every day', output: '4', explanation: 'Four space-separated words.' }],
  tests: [
    { input: 'learn java every day', output: '4', hidden: false },
    { input: 'single', output: '1', hidden: true },
    { input: 'a b', output: '2', hidden: true }
  ],
  hints: [
    'String[] parts = line.split("\\\\s+"); then parts.length.',
    'In Java source the split regex string needs escaped backslashes: "\\\\s+".'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String line = sc.nextLine();\n        int count = line.split(" ").length;\n        System.out.println(count);\n        sc.close();\n    }\n}',
    explanationEn: 'split(" ") on single-space-separated words gives the exact word array; its length is the count. (\\\\s+ handles multiple spaces too.)',
    explanationHi: 'split(" ") se words ka array banta hai; uska length hi count.'
  },
  edgeCases: [],
  tags: ['scanner', 'nextline', 'split']
});

q({
  id: 'java-io-l2-07-formatted-total', title: 'Bill Total with printf', level: 2, seq: 15, type: 'coding',
  objective: 'Read several typed values and print a formatted receipt line.',
  concept: 'printf format specifiers: %s for strings, %d for ints, %.2f for decimals.',
  statement: 'Read item (word), quantity (int) and price (decimal). Print:\n<quantity> x <item> = <total>\nwhere total = quantity * price with exactly two decimals.',
  inputFormat: 'word, int, decimal (separated by whitespace/newlines).', outputFormat: 'The composed line.', constraints: '1 <= qty <= 100, 0.01 <= price <= 10000', complexity: 'O(1)',
  starterCode: starter('        // printf("%d x %s = %.2f", qty, item, total)\n\n'),
  examples: [{ input: 'pen 3 12.5', output: '3 x pen = 37.50', explanation: '3 * 12.5 = 37.5 shown as 37.50' }],
  tests: [
    { input: 'pen 3 12.5', output: '3 x pen = 37.50', hidden: false },
    { input: 'notebook 2 45.99', output: '2 x notebook = 91.98', hidden: true },
    { input: 'clip 100 0.01', output: '100 x clip = 1.00', hidden: true }
  ],
  hints: [
    'printf("%d x %s = %.2f", qty, item, qty * price).',
    'Add 0.5 rounding? No — %.2f rounds visually; multiplication 3*12.5 = 37.5 prints 37.50.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String item = sc.next();\n        int qty = sc.nextInt();\n        double price = sc.nextDouble();\n        System.out.printf("%d x %s = %.2f", qty, item, qty * price);\n        sc.close();\n    }\n}',
    explanationEn: 'One printf builds the whole line; each specifier consumes its argument in order. The multiplication happens inline.',
    explanationHi: 'printf ek hi line banata hai; %d int, %s string, %.2f decimal. Multiplication inline hota hai.'
  },
  edgeCases: [],
  tags: ['scanner', 'printf', 'receipt']
});

q({
  id: 'java-io-l3-01-name-age-csv', title: 'Parse "name,age"', level: 3, seq: 16, type: 'coding',
  objective: 'Break a line on a custom separator and type-convert the parts.',
  concept: 'split(",") gives parts; Integer.parseInt(trimmed part) turns text into int.',
  statement: 'Read one line in the form: <name>,<age>  (comma, possibly spaces after the comma). Print:\n<name> is <age> years old.\nSpaces after the comma must be ignored.',
  inputFormat: 'One line: name,age', outputFormat: 'The formatted line.', constraints: '1 <= name <= 30, 0 <= age <= 130', complexity: 'O(n)',
  starterCode: starter('        String line = sc.nextLine();\n        // split on comma, trim, parseInt\n\n        sc.close();\n'),
  examples: [{ input: 'Asha,21', output: 'Asha is 21 years old.', explanation: 'Split into "Asha" and "21".' }],
  tests: [
    { input: 'Asha,21', output: 'Asha is 21 years old.', hidden: false },
    { input: 'Vikram, 45', output: 'Vikram is 45 years old.', hidden: true },
    { input: 'Bo,9', output: 'Bo is 9 years old.', hidden: true }
  ],
  hints: [
    'parts = line.split(","); name = parts[0]; ageText = parts[1].trim();',
    'Integer.parseInt converts "21" (even with spaces trimmed) to 21.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String line = sc.nextLine();\n        String[] parts = line.split(",");\n        String name = parts[0].trim();\n        int age = Integer.parseInt(parts[1].trim());\n        System.out.println(name + " is " + age + " years old.");\n        sc.close();\n    }\n}',
    explanationEn: 'split(",") separates on the comma. trim() removes stray spaces so Integer.parseInt never sees them (it would throw NumberFormatException otherwise).',
    explanationHi: 'split(",") comma par todti hai; trim() spaces hataata hai warna parseInt throw karta hai.'
  },
  edgeCases: ['Space after comma handled via trim.'],
  tags: ['scanner', 'split', 'parseint']
});

q({
  id: 'java-io-l3-02-unknown-count', title: 'Sum Until End of Input', level: 3, seq: 17, type: 'coding',
  objective: 'Read without knowing the count using hasNextInt.',
  concept: 'while (sc.hasNextInt()) reads until the stream ends — no sentinel needed.',
  statement: 'Read integers until the input ENDS. Print the count of values and their sum on two lines:\nCount: <n>\nSum: <s>\nAt least one value exists.',
  inputFormat: 'Integers separated by whitespace until EOF.', outputFormat: 'Two labelled lines.', constraints: '1 <= n <= 10000, |v| <= 10^6 (sum fits long)', complexity: 'O(n)',
  starterCode: starter('        // while (sc.hasNextInt()) { read, count, sum }\n\n'),
  examples: [{ input: '1 2 3', output: 'Count: 3\nSum: 6', explanation: 'Three values then EOF.' }],
  tests: [
    { input: '1 2 3', output: 'Count: 3\nSum: 6', hidden: false },
    { input: '42', output: 'Count: 1\nSum: 42', hidden: true },
    { input: '5\n5\n5\n-15', output: 'Count: 4\nSum: 0', hidden: true }
  ],
  hints: [
    'hasNextInt() asks "is there another integer?" and returns false at EOF.',
    'Count and sum must both be collected inside the same loop.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        long sum = 0;\n        int count = 0;\n        while (sc.hasNextInt()) {\n            sum += sc.nextInt();\n            count++;\n        }\n        System.out.println("Count: " + count);\n        System.out.println("Sum: " + sum);\n        sc.close();\n    }\n}',
    explanationEn: 'The loop keeps asking hasNextInt until the input is exhausted, so any number of values works without a count line or sentinel.',
    explanationHi: 'hasNextInt jhoot nahi bola jab tak input hai — count aur sum loop me saath-saath.'
  },
  edgeCases: [],
  tags: ['scanner', 'hasnextint', 'eof-loop']
});

q({
  id: 'java-io-l3-03-two-lines-echo', title: 'Two-Line Echo, One Line Out', level: 3, seq: 18, type: 'coding',
  objective: 'Read two complete lines and marry them with formatting rules.',
  concept: 'nextLine twice (or next-line after nextInt trap) — here lines always come as full lines.',
  statement: 'Line 1 is a word; line 2 is a sentence. Print exactly:\n<word> says: "<sentence>"\n(mind the double quotes inside the output).',
  inputFormat: 'Line 1: one word. Line 2: one sentence with spaces.', outputFormat: 'The composed line with embedded quotes.', constraints: '1 <= word <= 20, 1 <= sentence <= 80', complexity: 'O(n)',
  starterCode: starter('        // two nextLine calls, then compose with \\\\" quotes\n\n'),
  examples: [{ input: 'Java\nmakes me think', output: 'Java says: "makes me think"', explanation: 'Quotes wrap the sentence.' }],
  tests: [
    { input: 'Java\nmakes me think', output: 'Java says: "makes me think"', hidden: false },
    { input: 'C\nhard mode', output: 'C says: "hard mode"', hidden: true },
    { input: 'Python\nindent or die', output: 'Python says: "indent or die"', hidden: true }
  ],
  hints: [
    'To print a literal double quote inside a string, escape it: \\\\\".',
    'Read both lines with nextLine() since both are full lines.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String word = sc.nextLine();\n        String sentence = sc.nextLine();\n        System.out.println(word + " says: \\"" + sentence + "\\"");\n        sc.close();\n    }\n}',
    explanationEn: 'Escaped quotes (\\") print as real quotes. Reading via nextLine keeps the sentence spaces intact.',
    explanationHi: '\\\\" se literal quote print hota hai; dono lines nextLine se padho.'
  },
  edgeCases: [],
  tags: ['scanner', 'nextline', 'escaping']
});

q({
  id: 'java-io-l3-04-grade-line', title: 'Two Numbers, One Line Out', level: 3, seq: 19, type: 'coding',
  objective: 'Interleave numeric reads with careful exact formatting.',
  concept: 'Two doubles and one int read in scattered order; output uses %d and %.1f mixed per line.',
  statement: 'Read r (double), u (int), and h (double) — in THAT order (separated by whitespace). Print exactly:\nu of r at h per unit.\nwith r shown with one decimal and h with two decimals (use printf specifiers).',
  inputFormat: 'double, int, double.', outputFormat: 'One composed line.', constraints: '0 <= values <= 1000', complexity: 'O(1)',
  starterCode: starter('        // read double, int, double; exact printf\n\n'),
  examples: [{ input: '2.5 4 3.75', output: '4 of 2.5 at 3.75 per unit.', explanation: 'One decimal and two decimals respectively.' }],
  tests: [
    { input: '2.5 4 3.75', output: '4 of 2.5 at 3.75 per unit.', hidden: false },
    { input: '7 10 0', output: '10 of 7.0 at 0.00 per unit.', hidden: true },
    { input: '0.05 1 9.999', output: '1 of 0.1 at 10.00 per unit.', hidden: true }
  ],
  hints: [
    '%.1f rounds 9.999 to 10.0 and prints 0.05 as 0.1 — single decimal.',
    'Word order: u, then r, then h, then the fixed text.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        double r = sc.nextDouble();\n        int u = sc.nextInt();\n        double h = sc.nextDouble();\n        System.out.printf("%d of %.1f at %.2f per unit.", u, r, h);\n        sc.close();\n    }\n}',
    explanationEn: 'Each %-specifier maps to its argument: u with %d, r with %.1f, h with %.2f. Rounding happens at print time.',
    explanationHi: 'Har specifier apna argument leta hai; rounding print ke waqt hoti hai.'
  },
  edgeCases: [],
  tags: ['scanner', 'printf', 'mixed']
});

q({
  id: 'java-io-l3-05-csv-sum', title: 'CSV Row Total', level: 3, seq: 20, type: 'coding',
  objective: 'Parse a comma-separated line of many numbers and total it.',
  concept: 'split(",") -> parse each token to int -> accumulate; teaches preprocessing before computing.',
  statement: 'Read one line of 2-10 integers separated by SINGLE commas (no spaces). Print their total and their count on two lines:\nTotal: <t>\nItems: <n>',
  inputFormat: 'One line: n1,n2,...,nk (2 <= k <= 10, no spaces).', outputFormat: 'Two labelled lines.', constraints: '|value| <= 1000', complexity: 'O(k)',
  starterCode: starter('        String line = sc.nextLine();\n        // split(","), parseInt each, total + count\n\n        sc.close();\n'),
  examples: [{ input: '3,4,5', output: 'Total: 12\nItems: 3', explanation: '3+4+5 = 12; three items.' }],
  tests: [
    { input: '3,4,5', output: 'Total: 12\nItems: 3', hidden: false },
    { input: '-1,1', output: 'Total: 0\nItems: 2', hidden: true },
    { input: '100,100,100,100', output: 'Total: 400\nItems: 4', hidden: true }
  ],
  hints: [
    'String[] parts = line.split(","); loop over parts, Integer.parseInt each.',
    'Print Total first, then Items — with the exact labels.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String line = sc.nextLine();\n        String[] parts = line.split(",");\n        long total = 0;\n        int count = 0;\n        for (String p : parts) {\n            total += Integer.parseInt(p.trim());\n            count++;\n        }\n        System.out.println("Total: " + total);\n        System.out.println("Items: " + count);\n        sc.close();\n    }\n}',
    explanationEn: 'Splitting turns one text line into a token array; parsing converts each to int. Count rides along in the same loop.',
    explanationHi: 'split se tokens milti hain; har token parseInt se number. Ek hi loop me count bhi chalta hai.'
  },
  edgeCases: [],
  tags: ['scanner', 'csv', 'parseint']
});

/* ---------- emit (same tail pattern as gen_java_variables) ---------- */
const data = {
  language: 'java',
  topic: {
    id: 'java-io',
    name: 'Input & Output',
    description: 'Read from the standard input with Scanner (tokens, lines, sentinels) and write exact output with println and printf.',
    sort_order: 2
  },
  questions
};
const out = path.join(__dirname, '..', 'java', 'io.json');
fs.writeFileSync(out, JSON.stringify(data, null, 1));
const counts = {};
questions.forEach((x) => { counts[x.level] = (counts[x.level] || 0) + 1; });
console.log('WROTE', out, '| questions:', questions.length, '| by level:', JSON.stringify(counts));