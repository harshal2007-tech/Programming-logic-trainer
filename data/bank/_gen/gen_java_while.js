'use strict';
/* Generator for data/bank/java/while.json — while loops (sentinels, digit scans, stream tracking, do-while thinking). */
const fs = require('fs');
const path = require('path');
const START = "import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n";
const END = "        sc.close();\n    }\n}";
function starter(body) { return START + body + END; }
const questions = [];
function q(spec) { questions.push(spec); }

q({
  id: 'java-while-l1-01-count-until-zero', title: 'Count Until Zero', level: 1, seq: 1, type: 'coding',
  objective: 'Loop on a sentinel value.', concept: 'while (n != 0) with the count incremented per valid read.',
  statement: 'Integers arrive one per line and 0 ends the stream (0 itself is not data). Print how many integers were read before the 0.\nFormat: Read: <count>',
  inputFormat: 'Several integers, last one is 0.', outputFormat: 'Read: <count>', constraints: 'up to 100 values before 0', complexity: 'O(n)',
  starterCode: starter('        // read n; while (n != 0) count++ and read again\n\n'),
  examples: [{ input: '4\n7\n2\n0', output: 'Read: 3', explanation: 'Three values, then the terminator.' }],
  tests: [
    { input: '4\n7\n2\n0', output: 'Read: 3', hidden: false },
    { input: '0', output: 'Read: 0', hidden: true },
    { input: '5\n0', output: 'Read: 1', hidden: true }
  ],
  hints: [ 'Read once before the loop (prime read), then re-read at the end of each pass.', 'Count only while the value is not 0.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int count = 0;\n        while (n != 0) {\n            count++;\n            n = sc.nextInt();\n        }\n        System.out.println("Read: " + count);\n        sc.close();\n    }\n}',
    explanationEn: 'The prime-read pattern: one read before the loop tests the condition, one read inside keeps the stream moving — this avoids testing the sentinel twice.',
    explanationHi: 'Pehle ek read (prime read); loop ke andar kaam + dobara read.'
  },
  edgeCases: [], tags: ['while', 'sentinel']
});

q({
  id: 'java-while-l1-02-first-multiple', title: 'First Multiple of 7', level: 1, seq: 2, type: 'coding',
  objective: 'Stop when a property first appears.', concept: 'while keeps scanning until n % 7 == 0; -1 guaranteed end.',
  statement: 'Integers arrive one per line. A -1 marks the end (tests always include a multiple of 7 before it). Print the FIRST value divisible by 7.',
  inputFormat: 'Integers ending with -1.', outputFormat: 'The first multiple of 7.', constraints: 'values -1000..1000', complexity: 'O(n)',
  starterCode: starter('        // while (n % 7 != 0) read again; print n\n\n'),
  examples: [{ input: '3\n14\n5\n-1', output: '14', explanation: '14 is the first divisible value.' }],
  tests: [
    { input: '3\n14\n5\n-1', output: '14', hidden: false },
    { input: '7\n-1', output: '7', hidden: true },
    { input: '21\n-1', output: '21', hidden: true }
  ],
  hints: [ 'The loop condition directly encodes "not a multiple of 7 yet".', 'A multiple can even be 0 — but here inputs stay positive until -1.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        while (n % 7 != 0) {\n            n = sc.nextInt();\n        }\n        System.out.println(n);\n        sc.close();\n    }\n}',
    explanationEn: 'A direct property loop: keep reading while the property fails; the loop exit leaves n holding the answer.',
    explanationHi: 'Property flop to loop chalta rahega; milte hi n print.'
  },
  edgeCases: [], tags: ['while', 'sentinel', 'property']
});

q({
  id: 'java-while-l1-03-word-counter', title: 'Words Before stop', level: 1, seq: 3, type: 'coding',
  objective: 'Sentinel on a String.', concept: 'while (!word.equals("stop")) with next() reads.',
  statement: 'Words arrive one per line and the word stop ends the stream (stop itself is not data). Print how many words came before it.\nFormat: Words: <count>',
  inputFormat: 'Words ending with stop.', outputFormat: 'Words: <count>', constraints: 'up to 50 words', complexity: 'O(n)',
  starterCode: starter('        // read word; while (!word.equals("stop")) count++ and re-read\n\n'),
  examples: [{ input: 'loop\nfast\nstop', output: 'Words: 2', explanation: 'Two data words.' }],
  tests: [
    { input: 'loop\nfast\nstop', output: 'Words: 2', hidden: false },
    { input: 'stop', output: 'Words: 0', hidden: true },
    { input: 'a\nb\nc\nd\nstop', output: 'Words: 4', hidden: true }
  ],
  hints: [ 'String comparison uses .equals(), never ==.', 'Same prime-read structure as the number version.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String w = sc.next();\n        int count = 0;\n        while (!w.equals("stop")) {\n            count++;\n            w = sc.next();\n        }\n        System.out.println("Words: " + count);\n        sc.close();\n    }\n}',
    explanationEn: 'Equality checks on Strings must use equals() — while (!w.equals(x)) is the standard sentinel idiom for tokens.',
    explanationHi: '.equals() hi use karo, == nahi.'
  },
  edgeCases: [], tags: ['while', 'sentinel', 'string']
});

q({
  id: 'java-while-l1-04-digit-count', title: 'How Many Digits', level: 1, seq: 4, type: 'coding',
  objective: 'Count by repeated division.', concept: 'Each n /= 10 discards one digit; count the passes.',
  statement: 'Read a positive integer (1-2000000000) and print its digit count.\nFormat: Digits: <count>',
  inputFormat: 'One integer.', outputFormat: 'Digits: <count>', constraints: '1-2000000000', complexity: 'O(digits)',
  starterCode: starter('        // while (n > 0) { n /= 10; count++; }\n\n'),
  examples: [{ input: '457', output: 'Digits: 3', explanation: 'Three divide-outs.' }],
  tests: [
    { input: '457', output: 'Digits: 3', hidden: false },
    { input: '7', output: 'Digits: 1', hidden: true },
    { input: '1000000', output: 'Digits: 7', hidden: true }
  ],
  hints: [ 'Integer division by 10 removes exactly one digit.', 'The loop naturally stops when n reaches 0.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int count = 0;\n        while (n > 0) {\n            n /= 10;\n            count++;\n        }\n        System.out.println("Digits: " + count);\n        sc.close();\n    }\n}',
    explanationEn: 'Divide-to-zero iteration: the number of divisions equals the digit count.',
    explanationHi: 'Har /10 ek digit kata; count of divisions = digits.'
  },
  edgeCases: [], tags: ['while', 'digits', 'counting']
});

q({
  id: 'java-while-l1-05-first-negative', title: 'Catch the Negative', level: 1, seq: 5, type: 'coding',
  objective: 'React to a condition crossing.', concept: 'while (n >= 0) keeps reading; the negative value is the answer.',
  statement: 'Integers arrive one per line; a negative number is the trigger and duties end there. Print:\nNegative: <the negative value>',
  inputFormat: 'Non-negative integers ending with one negative.', outputFormat: 'Negative: <value>', constraints: 'values >= -1000', complexity: 'O(n)',
  starterCode: starter('        // while (n >= 0) keep reading; print negative value\n\n'),
  examples: [{ input: '3\n9\n-2', output: 'Negative: -2', explanation: 'First negative stops the loop.' }],
  tests: [
    { input: '3\n9\n-2', output: 'Negative: -2', hidden: false },
    { input: '-1', output: 'Negative: -1', hidden: true },
    { input: '100\n-100', output: 'Negative: -100', hidden: true }
  ],
  hints: [ 'Values stay non-negative until the terminator shows up.', 'Print after the loop — n then holds the negative.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        while (n >= 0) {\n            n = sc.nextInt();\n        }\n        System.out.println("Negative: " + n);\n        sc.close();\n    }\n}',
    explanationEn: 'The loop exits exactly when the condition fails, leaving the culprit value in n for printing.',
    explanationHi: 'Negative milte hi loop ruk jata; n me wahi value.'
  },
  edgeCases: [], tags: ['while', 'sentinel']
});

q({
  id: 'java-while-l1-06-pin-tries', title: 'PIN Tries', level: 1, seq: 6, type: 'coding',
  objective: 'Authenticate with a bounded loop.', concept: 'while keeps trying until a match appears.',
  statement: 'The correct PIN is 1234. PINs arrive one per line until the correct one appears. Count the wrong attempts printed in:\nTries: <count>\nThe correct try itself is not counted.',
  inputFormat: 'Several PINs, last one correct.', outputFormat: 'Tries: <count>', constraints: 'up to 10 tries', complexity: 'O(n)',
  starterCode: starter('        // read p (int); while (p != 1234) tries++ and re-read\n\n'),
  examples: [{ input: '1111\n9999\n1234', output: 'Tries: 2', explanation: 'Two wrongs, then success.' }],
  tests: [
    { input: '1111\n9999\n1234', output: 'Tries: 2', hidden: false },
    { input: '1234', output: 'Tries: 0', hidden: true },
    { input: '1\n2\n3\n1234', output: 'Tries: 3', hidden: true }
  ],
  hints: [ 'Same prime-read skeleton as the zero-sentinel counter.', 'The success value must not be counted.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int p = sc.nextInt();\n        int tries = 0;\n        while (p != 1234) {\n            tries++;\n            p = sc.nextInt();\n        }\n        System.out.println("Tries: " + tries);\n        sc.close();\n    }\n}',
    explanationEn: 'Authentication loops repeat until the credential matches; the count tracks only the failures.',
    explanationHi: 'Match tak loop; sirf galat try count.'
  },
  edgeCases: [], tags: ['while', 'sentinel']
});

q({
  id: 'java-while-l1-07-sum-crosses-fifty', title: 'Sum Crosses Fifty', level: 1, seq: 7, type: 'coding',
  objective: 'Loop until a derived condition.', concept: 'while (sum < 50) — the loop guard is on accumulated state.',
  statement: 'Positive integers arrive one per line. Keep reading until the running total reaches or exceeds 50 (the last read is included in the total). Print how many reads were used.\nFormat: Reads: <count>',
  inputFormat: 'Positive integers, enough to reach 50.', outputFormat: 'Reads: <count>', constraints: 'values 1-50', complexity: 'O(n)',
  starterCode: starter('        // sum += n; while (sum < 50) read next\n\n'),
  examples: [{ input: '20\n20\n15', output: 'Reads: 3', explanation: '20, 40, then 55 >= 50.' }],
  tests: [
    { input: '20\n20\n15', output: 'Reads: 3', hidden: false },
    { input: '50', output: 'Reads: 1', hidden: true },
    { input: '10\n10\n10\n10\n10', output: 'Reads: 5', hidden: true }
  ],
  hints: [ 'Add the value first, then check whether more reads are needed.', 'Prime-read pattern again: read once before, keep reading inside while the total is short.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int sum = 0, reads = 0;\n        while (sum < 50) {\n            sum += n;\n            reads++;\n            if (sum < 50) n = sc.nextInt();\n        }\n        System.out.println("Reads: " + reads);\n        sc.close();\n    }\n}',
    explanationEn: 'Condition-on-state loops: the guard watches the accumulator, not the next input value.',
    explanationHi: 'Guard sum par hai, input par nahi. Add karo, phir check.'
  },
  edgeCases: [], tags: ['while', 'accumulation', 'guard']
});

q({
  id: 'java-while-l1-08-double-to-cap', title: 'Doubling Cap', level: 1, seq: 8, type: 'coding',
  objective: 'Simulate repeated growth.', concept: 'value *= 2 each pass until it leaves the allowed range.',
  statement: 'Read an integer n (1-1000). Double it repeatedly. Stop the moment the value is greater than 500 and print that value.\nIf n is already greater than 500, print n as-is.',
  inputFormat: 'One integer.', outputFormat: 'The final value.', constraints: '1-1000', complexity: 'O(log n)',
  starterCode: starter('        // while (v <= 500) v *= 2\n\n'),
  examples: [{ input: '40', output: '640', explanation: '40 80 160 320 640.' }],
  tests: [
    { input: '40', output: '640', hidden: false },
    { input: '700', output: '700', hidden: true },
    { input: '1', output: '512', hidden: true }
  ],
  hints: [ 'The guard checks the CURRENT value: double only while v <= 500.', 'Values already over the cap skip the loop entirely.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int v = sc.nextInt();\n        while (v <= 500) {\n            v *= 2;\n        }\n        System.out.println(v);\n        sc.close();\n    }\n}',
    explanationEn: 'Growth simulation: state mutates and the guard exits at the first over-cap value.',
    explanationHi: 'Jab tak 500 tak double karo; par hone par print.'
  },
  edgeCases: [], tags: ['while', 'simulation']
});

q({
  id: 'java-while-l2-01-max-digit', title: 'Biggest Digit', level: 2, seq: 9, type: 'coding',
  objective: 'Combine digit peeling with running maximum.', concept: 'max = Math.max(max, n % 10) per peel.',
  statement: 'Read a positive integer (1-2000000000) and print its largest digit.\nFormat: Max digit: <d>',
  inputFormat: 'One integer.', outputFormat: 'Max digit: <d>', constraints: '1-2000000000', complexity: 'O(digits)',
  starterCode: starter('        // peel n % 10; max with the larger; n /= 10\n\n'),
  examples: [{ input: '4096', output: 'Max digit: 9', explanation: 'Digits 4,0,9,6 — 9 wins.' }],
  tests: [
    { input: '4096', output: 'Max digit: 9', hidden: false },
    { input: '1111', output: 'Max digit: 1', hidden: true },
    { input: '98', output: 'Max digit: 9', hidden: true }
  ],
  hints: [ 'n % 10 is the current digit; compare and keep the bigger.', 'Numbers always have at least one digit, so max starts at -1 or 0 safely.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int max = -1;\n        while (n > 0) {\n            max = Math.max(max, n % 10);\n            n /= 10;\n        }\n        System.out.println("Max digit: " + max);\n        sc.close();\n    }\n}',
    explanationEn: 'Two classic patterns fuse: digit peeling supplies candidates and the running max keeps the champion.',
    explanationHi: 'Digit peel + running max dono agar — max(frame) aur update.'
  },
  edgeCases: [], tags: ['while', 'digits', 'max']
});

q({
  id: 'java-while-l2-02-count-sevens', title: 'Count the Sevens', level: 2, seq: 10, type: 'coding',
  objective: 'Count digit occurrences.', concept: 'Peel digits; count when digit == 7.',
  statement: 'Read a non-negative integer (0-2000000000) and count how many of its digits are 7.\nFormat: Sevens: <count>\n(0 has zero sevens.)',
  inputFormat: 'One integer.', outputFormat: 'Sevens: <count>', constraints: '0-2000000000', complexity: 'O(digits)',
  starterCode: starter('        // while n>0: if (n%10 == 7) count++; n/=10\n\n'),
  examples: [{ input: '707', output: 'Sevens: 2', explanation: 'Two 7s.' }],
  tests: [
    { input: '707', output: 'Sevens: 2', hidden: false },
    { input: '123', output: 'Sevens: 0', hidden: true },
    { input: '77777', output: 'Sevens: 5', hidden: true }
  ],
  hints: [ 'A straight equality test against the peeled digit.', 'count++ only on match.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int count = 0;\n        while (n > 0) {\n            if (n % 10 == 7) count++;\n            n /= 10;\n        }\n        System.out.println("Sevens: " + count);\n        sc.close();\n    }\n}',
    explanationEn: 'Digit filtering: the peeling loop visits every digit exactly once and the condition selects which pass increments.',
    explanationHi: 'Har digit dekho; 7 ho to count++.'
  },
  edgeCases: [], tags: ['while', 'digits', 'counting']
});

q({
  id: 'java-while-l2-03-consecutive-repeat', title: 'Spot the Repeat', level: 2, seq: 11, type: 'coding',
  objective: 'Track the previous value across reads.', concept: 'A prev variable carries last pass\'s value into this pass.',
  statement: 'Integers arrive one per line; 0 ends the stream (0 is a terminator, never data). Tests always contain two adjacent equal non-zero values. Print the repeated value.\nFormat: Repeat: <value>',
  inputFormat: 'Non-zero integers ending with 0.', outputFormat: 'Repeat: <value>', constraints: 'values 1-1000', complexity: 'O(n)',
  starterCode: starter('        // prime read; while n != 0: if (n == prev) print; prev = n; read\n\n'),
  examples: [{ input: '5\n8\n8\n3\n0', output: 'Repeat: 8', explanation: '8 follows 8.' }],
  tests: [
    { input: '5\n8\n8\n3\n0', output: 'Repeat: 8', hidden: false },
    { input: '4\n4\n0', output: 'Repeat: 4', hidden: true },
    { input: '1\n2\n3\n3\n0', output: 'Repeat: 3', hidden: true }
  ],
  hints: [ 'One prev variable initialised to a value that cannot repeat (like -1).', 'Save n into prev AFTER the comparison, BEFORE reading the next number.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int prev = -1;\n        int found = -1;\n        while (n != 0) {\n            if (n == prev) { found = n; break; }\n            prev = n;\n            n = sc.nextInt();\n        }\n        System.out.println("Repeat: " + found);\n        sc.close();\n    }\n}',
    explanationEn: 'Pair-wise streaming: prev remembers the last datum, and a match between n and prev is the event. break exits at the finding.',
    explanationHi: 'prev rakho; match milte hi break aur print.'
  },
  edgeCases: [], tags: ['while', 'stream', 'prev-tracking']
});

q({
  id: 'java-while-l2-03b-positive-count',
  title: 'Positives Only',
  level: 2,
  seq: 12,
  type: 'coding',
  objective: 'Filter during a sentinel read.',
  concept: 'The sentinel ends everything; only qualifying values increment the counter.',
  statement: 'Integers arrive one per line; a negative number ends everything (the negative itself is a terminator). Print how many non-negative integers arrived before it.\nFormat: Positives: <count>',
  inputFormat: 'Integers ending with one negative.', outputFormat: 'Positives: <count>', constraints: 'values >= -1000', complexity: 'O(n)',
  starterCode: starter('        // while n >= 0: count++ ... re-read\n\n'),
  examples: [{ input: '5\n8\n-3', output: 'Positives: 2', explanation: 'Two values before the -3.' }],
  tests: [
    { input: '5\n8\n-3', output: 'Positives: 2', hidden: false },
    { input: '0\n-1', output: 'Positives: 1', hidden: true },
    { input: '-1', output: 'Positives: 0', hidden: true }
  ],
  hints: [ '0 counts as non-negative here.\nThe negative value does NOT count.', 'Prime-read pattern: count inside, re-read, repeat.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int count = 0;\n        while (n >= 0) {\n            count++;\n            n = sc.nextInt();\n        }\n        System.out.println("Positives: " + count);\n        sc.close();\n    }\n}',
    explanationEn: 'Filter-count inside a sentinel loop: the terminator itself stays out of the tally.',
    explanationHi: 'Sentinel ginta nahi; baaki sab non-negative count hote.'
  },
  edgeCases: [], tags: ['while', 'sentinel', 'counting']
});

q({
  id: 'java-while-l2-04-divide-til', title: 'How Many Divisions', level: 2, seq: 13, type: 'coding',
  objective: 'Count shrink-step operations.', concept: 'while (n >= k) { n /= k; count++ }.',
  statement: 'Read n and k (integers, 1 <= k <= n <= 2000000000) on one line. Print how many times n can be integer-divided by k before it becomes smaller than k.\nFormat: Times: <count>',
  inputFormat: 'Two integers on one line.', outputFormat: 'Times: <count>', complexity: 'O(log n)',
  constraints: 'as stated',
  starterCode: starter('        // while (n >= k) { n /= k; count++ }\n\n'),
  examples: [{ input: '100 3', output: 'Times: 4', explanation: '100→33→11→3→1: four divisions, 1 is still >= … wait 1 < 3, so stopped after 4.' }],
  tests: [
    { input: '100 3', output: 'Times: 4', hidden: false },
    { input: '10 5', output: 'Times: 1', hidden: true },
    { input: '5 5', output: 'Times: 1', hidden: true }
  ],
  hints: [ 'Keep dividing while the value is still at least k.', 'Each division is one counted pass.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), k = sc.nextInt();\n        int count = 0;\n        while (n >= k) {\n            n /= k;\n            count++;\n        }\n        System.out.println("Times: " + count);\n        sc.close();\n    }\n}',
    explanationEn: 'Shrink-until-small counting — the guard compares the survivor against the divisor.',
    explanationHi: 'Jab tak n >= k, divide aur count karo.'
  },
  edgeCases: [], tags: ['while', 'math', 'counting']
});

q({
  id: 'java-while-l2-05-long-word', title: 'First Long Word', level: 2, seq: 14, type: 'coding',
  objective: 'Search a token stream by property.', concept: 'while guards on word length; done word is never data.',
  statement: 'Words arrive one per line. The word done ends the stream (done is not data; tests always include a word of length >= 5 before done). Print the first word that is 5 or more letters long.',
  inputFormat: 'Words ending with done.', outputFormat: 'The first long word.', constraints: 'words 1-20 letters', complexity: 'O(n)',
  starterCode: starter('        // while found == false keep reading; check length\n\n'),
  examples: [{ input: 'go\nlogic\ndone', output: 'logic', explanation: 'First 5-letter word.' }],
  tests: [
    { input: 'go\nlogic\ndone', output: 'logic', hidden: false },
    { input: 'brain\ndone', output: 'brain', hidden: true },
    { input: 'a\nbb\nlogic\ndone', output: 'logic', hidden: true }
  ],
  hints: [ 'Loop guard: keep reading while the current word is still short AND not done.', 'Break out as soon as a qualifying word arrives.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String w = sc.next();\n        while (w.length() < 5 && !w.equals("done")) {\n            w = sc.next();\n        }\n        System.out.println(w);\n        sc.close();\n    }\n}',
    explanationEn: 'A compound guard: the loop continues only while the word is too short and the stream has not ended.',
    explanationHi: 'Guard do cheezein dekhta hai: chhota word aur done nahi.'
  },
  edgeCases: [], tags: ['while', 'search', 'string']
});

q({
  id: 'java-while-l2-06-min-max-stream', title: 'Stream Min & Max', level: 2, seq: 15, type: 'coding',
  objective: 'Track two accumulators in one pass.', concept: 'Update min and max per read; 0 is the end mark.',
  statement: 'Integers 1-10000 arrive one per line; 0 ends the stream (never data; at least one value always comes). Print:\nMin: <smallest>\nMax: <largest>',
  inputFormat: 'Values ending with 0.', outputFormat: 'Min and Max lines.', constraints: '1-10000', complexity: 'O(n)',
  starterCode: starter('        // prime read; while n>0 update min, max; re-read\n\n'),
  examples: [{ input: '5\n9\n2\n0', output: 'Min: 2\nMax: 9', explanation: 'Both extremes reported.' }],
  tests: [
    { input: '5\n9\n2\n0', output: 'Min: 2\nMax: 9', hidden: false },
    { input: '7\n0', output: 'Min: 7\nMax: 7', hidden: true },
    { input: '100\n1\n50\n0', output: 'Min: 1\nMax: 100', hidden: true }
  ],
  hints: [ 'Initialise both to the first real value; update with Math.min / Math.max thereafter.', 'The terminator 0 never updates the trackers — it is filtered by the guard.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int min = n, max = n;\n        while (n != 0) {\n            if (n < min) min = n;\n            if (n > max) max = n;\n            n = sc.nextInt();\n        }\n        System.out.println("Min: " + min);\n        System.out.println("Max: " + max);\n        sc.close();\n    }\n}',
    explanationEn: 'Two independent accumulators updated in the same pass — single traversal, both answers.',
    explanationHi: 'Ek pass, do trackers: min aur max.'
  },
  edgeCases: [], tags: ['while', 'stream', 'min-max']
});

q({
  id: 'java-while-l3-01-odd-even-digit-sums', title: 'Odd vs Even Digit Sums', level: 3, seq: 16, type: 'coding',
  objective: 'Classify digits into two buckets.', concept: 'Peel digits; route each into an odd-sum or even-sum accumulator based on d % 2.',
  statement: 'Read a positive integer (1-2000000000). Sum its odd-valued digits separately from its even-valued digits and print:\nOdd: <sum of odd digits>\nEven: <sum of even digits>',
  inputFormat: 'One integer.', outputFormat: 'Two labelled sums.', constraints: '1-2000000000', complexity: 'O(digits)',
  starterCode: starter('        // peel digit d; if (d%2==1) oddSum += d; else evenSum += d\n\n'),
  examples: [{ input: '345', output: 'Odd: 8\nEven: 4', explanation: 'Odd digits 3,5 sum 8; even digit 4.' }],
  tests: [
    { input: '345', output: 'Odd: 8\nEven: 4', hidden: false },
    { input: '246', output: 'Odd: 0\nEven: 12', hidden: true },
    { input: '7', output: 'Odd: 7\nEven: 0', hidden: true }
  ],
  hints: [ 'Digit value d decides the bucket: d % 2.', 'Both sums start at 0; a number can have only odd or only even digits.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int odd = 0, even = 0;\n        while (n > 0) {\n            int d = n % 10;\n            if (d % 2 == 1) odd += d;\n            else even += d;\n            n /= 10;\n        }\n        System.out.println("Odd: " + odd);\n        System.out.println("Even: " + even);\n        sc.close();\n    }\n}',
    explanationEn: 'A classification accumulator: each peeled digit lands in exactly one of two running totals.',
    explanationHi: 'Digit par d%2 se bucket chunav; do alag sum.'
  },
  edgeCases: [], tags: ['while', 'digits', 'classification']
});

q({
  id: 'java-while-l3-02-upticks', title: 'Uptick Counter', level: 3, seq: 17, type: 'coding',
  objective: 'Count pairwise improvements across a stream.', concept: 'Consecutive pair comparison using a prev variable.',
  statement: 'Integers 1-10000 arrive one per line; 0 ends the stream (never data). Count how many times a value is GREATER than the value just before it (consecutive pairs).\nFormat: Upticks: <count>',
  inputFormat: 'Values ending with 0.', outputFormat: 'Upticks: <count>', constraints: 'as stated', complexity: 'O(n)',
  starterCode: starter('        // keep prev; if (n > prev) count++ per pass\n\n'),
  examples: [{ input: '3\n3\n7\n1\n5\n0', output: 'Upticks: 2', explanation: '3→7 and 1→5 rise.' }],
  tests: [
    { input: '3\n3\n7\n1\n5\n0', output: 'Upticks: 2', hidden: false },
    { input: '9\n8\n7\n0', output: 'Upticks: 0', hidden: true },
    { input: '1\n2\n3\n4\n0', output: 'Upticks: 3', hidden: true }
  ],
  hints: [ 'prev starts at the first value; each later value compares against it, then replaces it.', 'Equal neighbours do not count as upticks.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int prev = n;\n        int count = 0;\n        while (n != 0) {\n            if (n > prev) count++;\n            prev = n;\n            n = sc.nextInt();\n        }\n        System.out.println("Upticks: " + count);\n        sc.close();\n    }\n}',
    explanationEn: 'Sliding comparison: each pass measures growth relative to the previous state, then pivots prev forward.',
    explanationHi: 'prev vs n compare karo; phir prev = n. Rising hi count.'
  },
  edgeCases: [], tags: ['while', 'stream', 'pairs']
});

q({
  id: 'java-while-l3-03-decimal-binary', title: 'To Binary', level: 3, seq: 18, type: 'coding',
  objective: 'Build a representation digit-style.', concept: 'Repeated %2 gives bits right-to-left; prepend each into the answer.',
  statement: 'Read a positive integer (1-100000) and print its binary representation.\nFormat: Binary: <digits>\ne.g. 10 -> Binary: 1010',
  inputFormat: 'One integer.', outputFormat: 'Binary: <string>', constraints: '1-100000', complexity: 'O(bits)',
  starterCode: starter('        // collect n%2 bits; prepend; n /= 2\n\n'),
  examples: [{ input: '10', output: 'Binary: 1010', explanation: 'Remainders 0,1,0,1 read backwards.' }],
  tests: [
    { input: '10', output: 'Binary: 1010', hidden: false },
    { input: '7', output: 'Binary: 111', hidden: true },
    { input: '1', output: 'Binary: 1', hidden: true },
    { input: '16', output: 'Binary: 10000', hidden: true }
  ],
  hints: [ 'Remainders come out least-significant first — inserting each new bit at the FRONT of the string fixes the order.', 'n /= 2 moves to the next bit.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        StringBuilder bits = new StringBuilder();\n        while (n > 0) {\n            bits.insert(0, n % 2);\n            n /= 2;\n        }\n        System.out.println("Binary: " + bits.toString());\n        sc.close();\n    }\n}',
    explanationEn: 'Positional conversion by division: each modulo pass extracts one bit; inserting at index 0 keeps the most significant bit on the left.',
    explanationHi: 'n%2 bit milta hai (ulta order); insert(0,..) se order theek.'
  },
  edgeCases: [], tags: ['while', 'binary', 'conversion']
});

q({
  id: 'java-while-l3-04-fuel-evaporation', title: 'Half-Life Log', level: 3, seq: 19, type: 'coding',
  objective: 'Log every state of a shrink process.', concept: 'Record value, halve, repeat until 0 — with space-separated output.',
  statement: 'Read a level L (integer 0-10000). Each hour the level halves (integer division). Print every level including the starting one and the final 0, space-separated on one line.\nL = 40 -> 40 20 10 5 2 1 0; L = 0 -> 0',
  inputFormat: 'One integer.', outputFormat: 'One line of levels.', constraints: '0-10000', complexity: 'O(log L)',
  starterCode: starter('        // while (true) append l; if l==0 break; l/=2\n\n'),
  examples: [{ input: '40', output: '40 20 10 5 2 1 0', explanation: 'Halving trail to zero.' }],
  tests: [
    { input: '40', output: '40 20 10 5 2 1 0', hidden: false },
    { input: '0', output: '0', hidden: true },
    { input: '1', output: '1 0', hidden: true },
    { input: '100', output: '100 50 25 12 6 3 1 0', hidden: true }
  ],
  hints: [ 'Append the current level, then halve — every value from L down must appear once.', 'Space before each element except the first; a do-while fits perfectly because 0 itself prints.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int l = sc.nextInt();\n        StringBuilder out = new StringBuilder();\n        do {\n            if (out.length() > 0) out.append(\' \');\n            out.append(l);\n            l /= 2;\n        } while (l > 0 || out.charAt(out.length() - 1) != \'0\');\n        System.out.println(out.toString());\n        sc.close();\n    }\n}',
    explanationEn: 'A do-while loop guarantees the 0 prints: the body runs first, and the halving continues until the trail ends at zero.',
    explanationHi: 'do-while: pehle print phir halve; zero bhi aana chahiye.'
  },
  edgeCases: [], tags: ['while', 'do-while', 'simulation']
});

q({
  id: 'java-while-l3-05-digital-root', title: 'Digital Root', level: 3, seq: 20, type: 'coding',
  objective: 'Repeat a reduction until a fixed point.', concept: 'Outer loop: keep digit-summing the number until it is a single digit.',
  statement: 'Read a positive integer (1-2000000000). Repeatedly replace it with the sum of its digits until only ONE digit remains; print that final digit.\n9875 -> 9+8+7+5=29 -> 2+9=11 -> 1+1=2 -> answer 2',
  inputFormat: 'One integer.', outputFormat: 'The final single digit.', constraints: '1-2000000000', complexity: 'O(digits^2)',
  starterCode: starter('        // while n >= 10: recompute digit sum into n\n\n'),
  examples: [{ input: '9875', output: '2', explanation: 'Two reduction rounds.' }],
  tests: [
    { input: '9875', output: '2', hidden: false },
    { input: '9', output: '9', hidden: true },
    { input: '199', output: '1', hidden: true },
    { input: '1000000', output: '1', hidden: true }
  ],
  hints: [ 'Loop while n >= 10: inside, a combine (sum) pass rebuilds n from its digits.', 'The digit-sum loop itself is a while n > 0 peeling pattern.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        while (n >= 10) {\n            int sum = 0;\n            while (n > 0) {\n                sum += n % 10;\n                n /= 10;\n            }\n            n = sum;\n        }\n        System.out.println(n);\n        sc.close();\n    }\n}',
    explanationEn: 'Nested iteration with different scopes: the outer while repeats whole reduction rounds, the inner while performs one digit-sum pass.',
    explanationHi: 'Bahar loop: jab tak single digit; andar loop: digit sum. Reduction.'
  },
  edgeCases: [], tags: ['while', 'digits', 'reduction']
});

/* ---------- emit ---------- */
const data = {
  language: 'java',
  topic: { id: 'java-while', name: 'While Loops', description: 'Sentinel-driven loops, digit scans, stream trackers, simulations and reduction loops.', sort_order: 8 },
  questions
};
const out = path.join(__dirname, '..', 'java', 'while.json');
fs.writeFileSync(out, JSON.stringify(data, null, 1));
const counts = {};
questions.forEach((x) => { counts[x.level] = (counts[x.level] || 0) + 1; });
console.log('WROTE', out, '| questions:', questions.length, '| by level:', JSON.stringify(counts));
