'use strict';
/* Generator for data/bank/java/for.json — for loops (counting, accumulation, search, nesting). */
const fs = require('fs');
const path = require('path');
const START = "import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n";
const END = "        sc.close();\n    }\n}";
function starter(body) { return START + body + END; }
const questions = [];
function q(spec) { questions.push(spec); }

q({
  id: 'java-for-l1-01-count-up', title: 'Count Up', level: 1, seq: 1, type: 'coding',
  objective: 'Print a range of integers.', concept: 'for (int i = 1; i <= n; i++) with one print per pass.',
  statement: 'Read n (integer 1-100) and print the numbers 1 through n, each on its own line.',
  inputFormat: 'One integer.', outputFormat: 'n lines of numbers.', constraints: '1-100', complexity: 'O(n)',
  starterCode: starter('        // for loop 1..n, print i\n\n'),
  examples: [{ input: '3', output: '1\n2\n3', explanation: 'Three passes, i takes 1, 2, 3.' }],
  tests: [
    { input: '3', output: '1\n2\n3', hidden: false },
    { input: '1', output: '1', hidden: true },
    { input: '10', output: '1\n2\n3\n4\n5\n6\n7\n8\n9\n10', hidden: true }
  ],
  hints: [ 'The loop variable i starts at 1 and stops when it passes n.', 'println puts each number on its own line.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        for (int i = 1; i <= n; i++) {\n            System.out.println(i);\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'Canonical counting loop: initialise, condition, update — each pass prints the current i.',
    explanationHi: 'Standard loop: i = 1 se n tak, har baar println.'
  },
  edgeCases: [], tags: ['for', 'counting']
});

q({
  id: 'java-for-l1-02-countdown', title: 'Countdown', level: 1, seq: 2, type: 'coding',
  objective: 'Run a loop backwards.', concept: 'for (i = n; i >= 1; i--) with a decrement.',
  statement: 'Read n (integer 1-100) and print n down to 1, one number per line.',
  inputFormat: 'One integer.', outputFormat: 'n numbers descending.', constraints: '1-100', complexity: 'O(n)',
  starterCode: starter('        // start at n, decrement\n\n'),
  examples: [{ input: '3', output: '3\n2\n1', explanation: 'Descending order.' }],
  tests: [
    { input: '3', output: '3\n2\n1', hidden: false },
    { input: '5', output: '5\n4\n3\n2\n1', hidden: true },
    { input: '1', output: '1', hidden: true }
  ],
  hints: [ 'Initialise i to n this time.', 'The update is i-- and the condition is i >= 1.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        for (int i = n; i >= 1; i--) {\n            System.out.println(i);\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'The same loop skeleton runs in reverse: start high, shrink with i--.',
    explanationHi: 'Loop ulta: i = n se shuru, i-- se ghatana.'
  },
  edgeCases: [], tags: ['for', 'counting']
});

q({
  id: 'java-for-l1-03-table', title: 'Multiplication Table', level: 1, seq: 3, type: 'coding',
  objective: 'Repeat a fixed multiplication 10 times.', concept: 'Loop over the multiplier 1..10 and format each line.',
  statement: 'Read n (integer 1-20) and print its multiplication table 1 through 10 in the format:\nn x k = product',
  inputFormat: 'One integer.', outputFormat: '10 formatted lines.', constraints: '1-20', complexity: 'O(1)',
  starterCode: starter('        // loop 1..10; print n + " x " + k + " = " + n*k\n\n'),
  examples: [{ input: '7', output: '7 x 1 = 7\n7 x 2 = 14\n7 x 3 = 21\n7 x 4 = 28\n7 x 5 = 35\n7 x 6 = 42\n7 x 7 = 49\n7 x 8 = 56\n7 x 9 = 63\n7 x 10 = 70', explanation: 'Schoolbook table.' }],
  tests: [
    { input: '7', output: '7 x 1 = 7\n7 x 2 = 14\n7 x 3 = 21\n7 x 4 = 28\n7 x 5 = 35\n7 x 6 = 42\n7 x 7 = 49\n7 x 8 = 56\n7 x 9 = 63\n7 x 10 = 70', hidden: false },
    { input: '1', output: '1 x 1 = 1\n1 x 2 = 2\n1 x 3 = 3\n1 x 4 = 4\n1 x 5 = 5\n1 x 6 = 6\n1 x 7 = 7\n1 x 8 = 8\n1 x 9 = 9\n1 x 10 = 10', hidden: true },
    { input: '12', output: '12 x 1 = 12\n12 x 2 = 24\n12 x 3 = 36\n12 x 4 = 48\n12 x 5 = 60\n12 x 6 = 72\n12 x 7 = 84\n12 x 8 = 96\n12 x 9 = 108\n12 x 10 = 120', hidden: true }
  ],
  hints: [ 'The label uses the letter x with spaces around it.', 'n * k combines the fixed number with the loop variable.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        for (int k = 1; k <= 10; k++) {\n            System.out.println(n + " x " + k + " = " + (n * k));\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'String concatenation builds each row; parentheses around n * k force the arithmetic before the + joins it to strings.',
    explanationHi: 'String jodne se pehle (n * k) bracket me — warna + string banata hai.'
  },
  edgeCases: [], tags: ['for', 'table', 'formatting']
});

q({
  id: 'java-for-l1-04-sum-range', title: 'Sum 1 to N', level: 1, seq: 4, type: 'coding',
  objective: 'Accumulate a total in a loop.', concept: 'A sum variable starts at 0 and grows each pass.',
  statement: 'Read n (integer 1-1000) and print the sum 1+2+...+n.\nFormat: Sum: <value>',
  inputFormat: 'One integer.', outputFormat: 'Sum: <value>', constraints: '1-1000', complexity: 'O(n)',
  starterCode: starter('        // sum = 0; loop and add i\n\n'),
  examples: [{ input: '5', output: 'Sum: 15', explanation: '1+2+3+4+5.' }],
  tests: [
    { input: '5', output: 'Sum: 15', hidden: false },
    { input: '1', output: 'Sum: 1', hidden: true },
    { input: '100', output: 'Sum: 5050', hidden: true }
  ],
  hints: [ 'sum = 0 before the loop; sum += i inside it.', 'The final print happens after the loop ends.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int sum = 0;\n        for (int i = 1; i <= n; i++) {\n            sum += i;\n        }\n        System.out.println("Sum: " + sum);\n        sc.close();\n    }\n}',
    explanationEn: 'The accumulator pattern: a variable initialized outside the loop collects one term per pass. (Fun fact: n*(n+1)/2 gives it in O(1).)',
    explanationHi: 'sum ko 0 pe declare karo; loop me +i; loop ke bahar print.'
  },
  edgeCases: [], tags: ['for', 'accumulation']
});

q({
  id: 'java-for-l1-05-even-numbers', title: 'Even Numbers Up To N', level: 1, seq: 5, type: 'coding',
  objective: 'Print a filtered subsequence.', concept: 'Start the loop at 2 and step by 2, or test i % 2 == 0.',
  statement: 'Read n (integer 1-100) and print all even numbers from 2 up to n, one per line (skip any that do not exist).',
  inputFormat: 'One integer.', outputFormat: 'Even numbers, one per line.', constraints: '1-100', complexity: 'O(n)',
  starterCode: starter('        // for (i = 2; i <= n; i += 2)\n\n'),
  examples: [{ input: '10', output: '2\n4\n6\n8\n10', explanation: 'Five evens.' }],
  tests: [
    { input: '10', output: '2\n4\n6\n8\n10', hidden: false },
    { input: '3', output: '2', hidden: true },
    { input: '1', output: '', hidden: true }
  ],
  hints: [ 'i = 2; i += 2 lands exactly on evens — no if needed.', 'For n < 2 the loop body never runs, so nothing prints.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        for (int i = 2; i <= n; i += 2) {\n            System.out.println(i);\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'Stepping by 2 from 2 generates only evens — smarter loops can replace per-iteration condition checks.',
    explanationHi: 'i += 2 se sirf even; if ki zarurat nahi.'
  },
  edgeCases: [], tags: ['for', 'evens', 'step']
});

q({
  id: 'java-for-l1-06-repeat-word', title: 'Echo K Times', level: 1, seq: 6, type: 'coding',
  objective: 'Repeat a fixed string a given number of times.', concept: 'The loop count is data, not a literal.',
  statement: 'Read a word and an integer k (1-50, on the next line). Print the word k times, one per line.',
  inputFormat: 'Line 1: word. Line 2: integer k.', outputFormat: 'k lines of the word.', constraints: 'word <= 20 chars', complexity: 'O(k)',
  starterCode: starter('        // loop from 1 to k printing word\n\n'),
  examples: [{ input: 'hi\n3', output: 'hi\nhi\nhi', explanation: 'k = 3 repetitions.' }],
  tests: [
    { input: 'hi\n3', output: 'hi\nhi\nhi', hidden: false },
    { input: 'ok\n1', output: 'ok', hidden: true },
    { input: 'java\n5', output: 'java\njava\njava\njava\njava', hidden: true }
  ],
  hints: [ 'Read the word first with next(), then the count with nextInt().', 'The loop bound is k, coming from input.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String word = sc.next();\n        int k = sc.nextInt();\n        for (int i = 1; i <= k; i++) {\n            System.out.println(word);\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'Nothing changes per pass except the pass number — printing a constant still needs the loop for repetition.',
    explanationHi: 'Har pass me same word; sirf count par loop.'
  },
  edgeCases: [], tags: ['for', 'repetition']
});

q({
  id: 'java-for-l1-07-factorial', title: 'Factorial', level: 1, seq: 7, type: 'coding',
  objective: 'Multiply an accumulator through a loop.', concept: 'A product variable starts at 1 and multiplies each term.',
  statement: 'Read n (integer 1-15) and print n! (product of 1..n).\nFormat: Factorial: <value>',
  inputFormat: 'One integer.', outputFormat: 'Factorial: <value>', constraints: '1-15', complexity: 'O(n)',
  starterCode: starter('        // fact = 1; loop: fact *= i\n\n'),
  examples: [{ input: '5', output: 'Factorial: 120', explanation: '1*2*3*4*5.' }],
  tests: [
    { input: '5', output: 'Factorial: 120', hidden: false },
    { input: '1', output: 'Factorial: 1', hidden: true },
    { input: '10', output: 'Factorial: 3628800', hidden: true }
  ],
  hints: [ 'Start the accumulator at 1, not 0 (0 would swallow every product).', 'fact *= i in order for i = 1..n.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        long fact = 1;\n        for (int i = 1; i <= n; i++) {\n            fact *= i;\n        }\n        System.out.println("Factorial: " + fact);\n        sc.close();\n    }\n}',
    explanationEn: 'Multiplicative accumulation: the identity for * is 1 (the same role 0 plays for +). long avoids overflow by 15!.',
    explanationHi: 'Multiply ke liye start 1 se (0 nahi!); n<=15 to int bhi chal jata par long safe.'
  },
  edgeCases: [], tags: ['for', 'accumulation', 'factorial']
});

q({
  id: 'java-for-l1-08-odd-sequence', title: 'First M Odd Numbers', level: 1, seq: 8, type: 'coding',
  objective: 'Generate an arithmetic sequence.', concept: 'The i-th odd number is 2i - 1.',
  statement: 'Read m (integer 1-100) and print the first m odd numbers (1, 3, 5, ...), one per line.',
  inputFormat: 'One integer.', outputFormat: 'm odd numbers.', constraints: '1-100', complexity: 'O(m)',
  starterCode: starter('        // loop 1..m; print 2*i - 1\n\n'),
  examples: [{ input: '4', output: '1\n3\n5\n7', explanation: 'Four odds.' }],
  tests: [
    { input: '4', output: '1\n3\n5\n7', hidden: false },
    { input: '1', output: '1', hidden: true },
    { input: '6', output: '1\n3\n5\n7\n9\n11', hidden: true }
  ],
  hints: [ 'Pass number i relates to value: odd #1 is 1, #2 is 3, #3 is 5.', '2*i - 1 turns the counter into the value.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int m = sc.nextInt();\n        for (int i = 1; i <= m; i++) {\n            System.out.println(2 * i - 1);\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'Loop over the count and derive the value with a formula — many sequences reduce to index arithmetic.',
    explanationHi: 'Loop count par; value formula 2i-1 se.'
  },
  edgeCases: [], tags: ['for', 'sequence']
});

q({
  id: 'java-for-l2-01-reverse-number', title: 'Reverse the Number', level: 2, seq: 9, type: 'coding',
  objective: 'Build a value digit by digit.', concept: 'rev = rev * 10 + (n % 10); n /= 10 each pass.',
  statement: 'Read a positive integer (up to 2000000000) and print it reversed as a number (leading zeros drop).\ne.g. 1234 -> 4321; 1000 -> 1; 260 -> 62',
  inputFormat: 'One integer.', outputFormat: 'The reversed integer.', constraints: '1-2000000000', complexity: 'O(digits)',
  starterCode: starter('        // while n > 0: rev = rev*10 + n%10; n /= 10\n\n'),
  examples: [{ input: '1234', output: '4321', explanation: 'Digits pulled from the right.' }],
  tests: [
    { input: '1234', output: '4321', hidden: false },
    { input: '1000', output: '1', hidden: true },
    { input: '260', output: '62', hidden: true },
    { input: '7', output: '7', hidden: true }
  ],
  hints: [ 'n % 10 detaches the last digit; n /= 10 deletes it.', 'Slide the detached digit onto rev after multiplying rev by 10.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int rev = 0;\n        while (n > 0) {\n            rev = rev * 10 + (n % 10);\n            n /= 10;\n        }\n        System.out.println(rev);\n        sc.close();\n    }\n}',
    explanationEn: 'Digit peeling + re-splicing: each pass moves one digit from the tail of n onto the head of rev. Trailing zeros of the input simply vanish.', 
    explanationHi: 'n%10 ulti digit, rev me jodo (rev*10 + d); n /= 10. Input ke aakhir ke zero gayab.'
  },
  edgeCases: [], tags: ['for', 'digits', 'reverse']
});

q({
  id: 'java-for-l2-02-linear-search', title: 'Find the Value', level: 2, seq: 10, type: 'coding',
  objective: 'Scan a list for a target and report its position.', concept: 'Loop with an index counter; remember the FIRST match.',
  statement: 'Read n (1-100) and a target, then n integers on the next line. Print: Found at <index> using the first (0-based) match, otherwise Not found.',
  inputFormat: 'Line 1: n and target (space-separated). Line 2: n integers.', outputFormat: 'Found at <i> or Not found.', constraints: 'values -1000..1000', complexity: 'O(n)',
  starterCode: starter('        // loop over reads; keep first match index\n\n'),
  examples: [{ input: '4 7\n5 7 2 7', output: 'Found at 1', explanation: '7 first appears at index 1.' }],
  tests: [
    { input: '4 7\n5 7 2 7', output: 'Found at 1', hidden: false },
    { input: '3 0\n1 2 3', output: 'Not found', hidden: true },
    { input: '1 -5\n-5', output: 'Found at 0', hidden: true }
  ],
  hints: [ 'Store the match position only once: check current position == -1 before overwriting.', 'You never need an array — compare each number as you read it.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int target = sc.nextInt();\n        int pos = -1;\n        for (int i = 0; i < n; i++) {\n            int v = sc.nextInt();\n            if (v == target && pos == -1) pos = i;\n        }\n        System.out.println(pos == -1 ? "Not found" : "Found at " + pos);\n        sc.close();\n    }\n}',
    explanationEn: 'Streams can be searched on arrival: track one index and its fill condition instead of storing everything.',
    explanationHi: 'Read karte waqt hi compare; pehla match index save, baaki chhodo.'
  },
  edgeCases: [], tags: ['for', 'search']
});

q({
  id: 'java-for-l2-03-multiples-count', title: 'Multiples Counter', level: 2, seq: 11, type: 'coding',
  objective: 'Count members of an arithmetic family.', concept: 'Loop 1..n and test i % k == 0.',
  statement: 'Read n and k (space-separated, 1-1000, k >= 1). Count the numbers from 1 to n divisible by k.\nFormat: Count: <value>',
  inputFormat: 'Two integers on one line.', outputFormat: 'Count: <value>', constraints: 'n 1-1000; k 1-1000', complexity: 'O(n)',
  starterCode: starter('        // loop 1..n, if (i % k == 0) count++\n\n'),
  examples: [{ input: '10 3', output: 'Count: 3', explanation: '3, 6, 9.' }],
  tests: [
    { input: '10 3', output: 'Count: 3', hidden: false },
    { input: '20 5', output: 'Count: 4', hidden: true },
    { input: '7 10', output: 'Count: 0', hidden: true }
  ],
  hints: [ 'A divisible number leaves no remainder.', 'Counter pattern: count++ on the matching pass.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), k = sc.nextInt();\n        int count = 0;\n        for (int i = 1; i <= n; i++) {\n            if (i % k == 0) count++;\n        }\n        System.out.println("Count: " + count);\n        sc.close();\n    }\n}',
    explanationEn: 'Filter-counting: a condition inside the loop promotes selected passes into the counter.',
    explanationHi: 'Loop me filter: k se divisible? count++.'
  },
  edgeCases: [], tags: ['for', 'counting', 'multiples']
});

q({
  id: 'java-for-l2-04-armstrong', title: 'Armstrong Number', level: 2, seq: 12, type: 'coding',
  objective: 'Verify a digit-power identity.', concept: 'Sum of each digit cubed equals the number itself.',
  statement: 'Read a 3-digit integer (100-999). Print Armstrong when the sum of its digits each raised to the 3rd power equals the number, otherwise Not.\ne.g. 153: 1³+5³+3³ = 1+125+27 = 153.',
  inputFormat: 'One integer 100-999.', outputFormat: 'Armstrong or Not.', constraints: '100-999', complexity: 'O(digits)',
  starterCode: starter('        // peel digits; sum d*d*d; compare with original\n\n'),
  examples: [{ input: '153', output: 'Armstrong', explanation: '1+125+27 = 153.' }],
  tests: [
    { input: '153', output: 'Armstrong', hidden: false },
    { input: '154', output: 'Not', hidden: true },
    { input: '370', output: 'Armstrong', hidden: true }
  ],
  hints: [ 'Keep the original number safe in another variable — n changes while peeling.', 'No Math.pow needed: d*d*d is cleaner and exact.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int original = n;\n        int sum = 0;\n        while (n > 0) {\n            int d = n % 10;\n            sum += d * d * d;\n            n /= 10;\n        }\n        System.out.println(sum == original ? "Armstrong" : "Not");\n        sc.close();\n    }\n}',
    explanationEn: 'Digit decomposition feeds the cube sum; comparing against a saved copy of the original is essential because n is destroyed by the loop.',
    explanationHi: 'Original copy rakhna zaroori — loop n ko 0 kar deta hai.'
  },
  edgeCases: [], tags: ['for', 'digits', 'armstrong']
});

q({
  id: 'java-for-l2-05-prime-check', title: 'Prime or Not', level: 2, seq: 13, type: 'coding',
  objective: 'Trial division with a squareroot bound.', concept: 'No divisor from 2 to sqrt(n) means prime.',
  statement: 'Read n (2-1000000). Print Prime if n has no divisor other than 1 and itself, otherwise Not prime.',
  inputFormat: 'One integer.', outputFormat: 'Prime or Not prime.', constraints: '2-1000000', complexity: 'O(sqrt(n))',
  starterCode: starter('        // loop divisor 2..sqrt(n); found flag\n\n'),
  examples: [{ input: '17', output: 'Prime', explanation: 'No divisor up to 4.' }],
  tests: [
    { input: '17', output: 'Prime', hidden: false },
    { input: '9', output: 'Not prime', hidden: true },
    { input: '2', output: 'Prime', hidden: true }
  ],
  hints: [ 'If n = a*b, one factor is always <= sqrt(n) — stop the loop there.', 'Use long i * i <= n to avoid square-root rounding, or i <= Math.sqrt(n).' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        boolean prime = true;\n        for (long i = 2; i * i <= n; i++) {\n            if (n % i == 0) { prime = false; break; }\n        }\n        System.out.println(prime ? "Prime" : "Not prime");\n        sc.close();\n    }\n}',
    explanationEn: 'Trial division needs only factors up to sqrt(n): beyond that pairs repeat mirrored. i * i <= n is the overflow-safe formulation.',
    explanationHi: 'sqrt(n) tak divisor dhundo; n mila to Not prime. sqrt ke baad factors repeat hote hain.'
  },
  edgeCases: [], tags: ['for', 'prime', 'math']
});

q({
  id: 'java-for-l2-06-sum-squares', title: 'Sum of Squares', level: 2, seq: 14, type: 'coding',
  objective: 'Accumulate a formula per pass.', concept: 'sum += i * i for i = 1..n.',
  statement: 'Read n (integer 1-1000) and print 1² + 2² + ... + n².\nFormat: Sum: <value>',
  inputFormat: 'One integer.', outputFormat: 'Sum: <value>', constraints: '1-1000', complexity: 'O(n)',
  starterCode: starter('        // sum += i * i\n\n'),
  examples: [{ input: '3', output: 'Sum: 14', explanation: '1 + 4 + 9.' }],
  tests: [
    { input: '3', output: 'Sum: 14', hidden: false },
    { input: '1', output: 'Sum: 1', hidden: true },
    { input: '100', output: 'Sum: 338350', hidden: true }
  ],
  hints: [ 'The pass value is i * i, not i.', 'sum is long to stay safe near the top of the range.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        long sum = 0;\n        for (int i = 1; i <= n; i++) {\n            sum += (long) i * i;\n        }\n        System.out.println("Sum: " + sum);\n        sc.close();\n    }\n}',
    explanationEn: 'Accumulation with a richer term: each pass contributes its own formula result.',
    explanationHi: 'Har pass me i*i jodo; total print.'
  },
  edgeCases: [], tags: ['for', 'accumulation']
});

q({
  id: 'java-for-l2-07-gcd-loop', title: 'GCD by Search', level: 2, seq: 15, type: 'coding',
  objective: 'Scan downwards for the first common divisor.', concept: 'The greatest common divisor is the largest i dividing both a and b.',
  statement: 'Read two positive integers a b (1-100000). Find their GCD by checking candidates from min(a,b) downwards; the first i with a % i == 0 and b % i == 0 is the answer.\nFormat: GCD: <value>',
  inputFormat: 'Two integers on one line.', outputFormat: 'GCD: <value>', constraints: '1-100000', complexity: 'O(min(a,b))',
  starterCode: starter('        // for (i = min; i >= 1; i--) first hit and break\n\n'),
  examples: [{ input: '12 18', output: 'GCD: 6', explanation: '6 divides both; nothing bigger does.' }],
  tests: [
    { input: '12 18', output: 'GCD: 6', hidden: false },
    { input: '7 13', output: 'GCD: 1', hidden: true },
    { input: '10 10', output: 'GCD: 10', hidden: true }
  ],
  hints: [ 'Start i at the smaller of the two numbers.', 'The first hit IS the largest — break immediately.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt(), b = sc.nextInt();\n        int smaller = Math.min(a, b);\n        int gcd = 1;\n        for (int i = smaller; i >= 1; i--) {\n            if (a % i == 0 && b % i == 0) { gcd = i; break; }\n        }\n        System.out.println("GCD: " + gcd);\n        sc.close();\n    }\n}',
    explanationEn: 'Reverse scanning turns "find the maximum" into "find the first" — early exit keeps it fast in practice.',
    explanationHi: 'Min se niche chalo; pehla common divisor hi GCD — break.'
  },
  edgeCases: [], tags: ['for', 'gcd', 'search']
});

q({
  id: 'java-for-l3-01-fibonacci-terms', title: 'Fibonacci Terms', level: 3, seq: 16, type: 'coding',
  objective: 'Walk two rolling variables.', concept: 'a, b = b, a+b each pass; print n terms on one line.',
  statement: 'Read n (1-45). Print the first n Fibonacci terms (0, 1, then each is the sum of the previous two) on ONE line separated by single spaces.\n1 term -> 0; 2 terms -> 0 1; 10 terms -> 0 1 1 2 3 5 8 13 21 34',
  inputFormat: 'One integer.', outputFormat: 'One line of terms.', constraints: '1-45', complexity: 'O(n)',
  starterCode: starter('        // a=0, b=1; print a then shift (a,b) = (b, a+b)\n\n'),
  examples: [{ input: '7', output: '0 1 1 2 3 5 8', explanation: 'Seven terms from the seed 0, 1.' }],
  tests: [
    { input: '7', output: '0 1 1 2 3 5 8', hidden: false },
    { input: '1', output: '0', hidden: true },
    { input: '10', output: '0 1 1 2 3 5 8 13 21 34', hidden: true }
  ],
  hints: [ 'Print a, then compute next = a + b and reassign a = b; b = next.', 'Print a space before every term except the first — track whether anything was printed.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        long a = 0, b = 1;\n        StringBuilder out = new StringBuilder();\n        for (int i = 0; i < n; i++) {\n            if (i > 0) out.append(\' \');\n            out.append(a);\n            long next = a + b;\n            a = b;\n            b = next;\n        }\n        System.out.println(out.toString());\n        sc.close();\n    }\n}',
    explanationEn: 'Two rolling variables move the window forward: (a, b) -> (b, a+b). Printing a first, then shifting, yields the sequence in order.',
    explanationHi: 'Do variable a,b aage slide: print a; phir a=b, b=a+b. Space pehle term ke baad mat lagao.'
  },
  edgeCases: [], tags: ['for', 'fibonacci', 'rolling-variables']
});

q({
  id: 'java-for-l3-02-power-loop', title: 'Power Without pow()', level: 3, seq: 17, type: 'coding',
  objective: 'Compute exponentiation by repeated multiplication.', concept: 'result *= base b times.',
  statement: 'Read base a (integer 0-10) and exponent b (integer 0-9) on one line. Compute a^b using a loop with multiplication (not Math.pow) and print the result.',
  inputFormat: 'Two integers on one line.', outputFormat: 'The value a^b.', constraints: 'a 0-10; b 0-9', complexity: 'O(b)',
  starterCode: starter('        // result = 1; loop b times result *= a\n\n'),
  examples: [{ input: '5 3', output: '125', explanation: '5*5*5.' }],
  tests: [
    { input: '5 3', output: '125', hidden: false },
    { input: '7 0', output: '1', hidden: true },
    { input: '2 10', output: '1024', hidden: true },
    { input: '10 9', output: '1000000000', hidden: true }
  ],
  hints: [ 'The identity element for multiplication is 1 — result starts there even for b = 0.', 'The loop runs exactly b passes, multiplying by a each time.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt(), b = sc.nextInt();\n        long result = 1;\n        for (int i = 0; i < b; i++) {\n            result *= a;\n        }\n        System.out.println(result);\n        sc.close();\n    }\n}',
    explanationEn: 'Exponentiation is repeated multiplication; the zero-exponent rule (a^0 = 1) falls out naturally because the loop runs zero times.',
    explanationHi: 'Loop b baar *= a. b=0 par loop hi nahi chalta — automatic 1.'
  },
  edgeCases: [], tags: ['for', 'power', 'math']
});

q({
  id: 'java-for-l3-03-primes-range', title: 'Primes Between A and B', level: 3, seq: 18, type: 'coding',
  objective: 'Nest loops: candidates and their divisors.', concept: 'Outer loop over the range, inner trial division, and a "None" case.',
  statement: 'Read two integers a b (with 1 <= a <= b <= 10000) and print every prime between a and b inclusive, one per line. If there are none, print None exactly once.',
  inputFormat: 'Two integers on one line.', outputFormat: 'Primes one per line, or None.', constraints: '1 <= a <= b <= 10000', complexity: 'O((b-a) * sqrt(b))',
  starterCode: starter('        // outer for candidates; inner for divisors; track found\n\n'),
  examples: [{ input: '10 20', output: '11\n13\n17\n19', explanation: 'Four primes live in that window.' }],
  tests: [
    { input: '10 20', output: '11\n13\n17\n19', hidden: false },
    { input: '20 22', output: 'None', hidden: true },
    { input: '1 10', output: '2\n3\n5\n7', hidden: true }
  ],
  hints: [ 'Treat 1 as not prime (its trial loop never runs, so make sure the flag logic still marks it composite).', 'A per-candidate boolean resets at the start of every outer pass; a separate printed flag tracks the overall None case.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt(), b = sc.nextInt();\n        boolean any = false;\n        for (int n = Math.max(a, 2); n <= b; n++) {\n            boolean prime = true;\n            for (long d = 2; d * d <= n; d++) {\n                if (n % d == 0) { prime = false; break; }\n            }\n            if (prime) {\n                System.out.println(n);\n                any = true;\n            }\n        }\n        if (!any) System.out.println("None");\n        sc.close();\n    }\n}',
    explanationEn: 'Nested loops with a two-level flag system: the inner loop judges one candidate, the outer flag remembers whether anything survived. Starting candidates at max(a,2) handles 1 cleanly.',
    explanationHi: 'Do flag: inner ka prime per-number; any = kabhi kuch mila. max(a,2) se 1 bach jata hai.'
  },
  edgeCases: [], tags: ['for', 'nested-loops', 'prime']
});

q({
  id: 'java-for-l3-04-strong-number', title: 'Strong Number', level: 3, seq: 19, type: 'coding',
  objective: 'Combine nested loops over digits and factorials.', concept: 'Sum the factorial of each digit; equal to the number means Strong.',
  statement: 'Read an integer (1-50000). Print Strong when the sum of the factorials of its digits equals the number itself, otherwise Not.\ne.g. 145: 1! + 4! + 5! = 1 + 24 + 120 = 145.',
  inputFormat: 'One integer.', outputFormat: 'Strong or Not.', constraints: '1-50000', complexity: 'O(digits * 10)',
  starterCode: starter('        // peel digits; for each digit run a factorial loop, add sum\n\n'),
  examples: [{ input: '145', output: 'Strong', explanation: '1 + 24 + 120.' }],
  tests: [
    { input: '145', output: 'Strong', hidden: false },
    { input: '134', output: 'Not', hidden: true },
    { input: '2', output: 'Strong', hidden: true }
  ],
  hints: [ 'Outer while peels digits; an inner for computes that digit\'s factorial from scratch each time (factorials up to 9! = 362880).', 'Compare against a preserved copy of the input.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int original = n;\n        int sum = 0;\n        while (n > 0) {\n            int d = n % 10;\n            int fact = 1;\n            for (int i = 2; i <= d; i++) fact *= i;\n            sum += fact;\n            n /= 10;\n        }\n        System.out.println(sum == original ? "Strong" : "Not");\n        sc.close();\n    }\n}',
    explanationEn: 'A pipeline of nested iteration: digit peeling feeds a per-digit factorial evaluation, and the aggregate is verified against the saved original.',
    explanationHi: 'Digit peel -> us digit ka factorial (loop) -> sum. Original copy se compare.'
  },
  edgeCases: [], tags: ['for', 'nested-loops', 'digits']
});

q({
  id: 'java-for-l3-05-collatz-steps', title: 'Collatz Step Counter', level: 3, seq: 20, type: 'coding',
  objective: 'Count iterations of a two-rule process.', concept: 'Even halves, odd expands; count until reaching 1.',
  statement: 'The Collatz rule: if n is even, n becomes n/2; otherwise it becomes 3n + 1. Read n (1-1000) and count how many steps it takes to reach 1.\nFormat: Steps: <count>\nn = 1 already IS the target: 0 steps.',
  inputFormat: 'One integer.', outputFormat: 'Steps: <count>', constraints: '1-1000', complexity: 'O(steps)',
  starterCode: starter('        // while n > 1 count each halve or expand\n\n'),
  examples: [{ input: '6', output: 'Steps: 8', explanation: '6 3 10 5 16 8 4 2 1 — eight moves.' }],
  tests: [
    { input: '6', output: 'Steps: 8', hidden: false },
    { input: '1', output: 'Steps: 0', hidden: true },
    { input: '27', output: 'Steps: 111', hidden: true }
  ],
  hints: [ 'The loop runs while n > 1 — at 1 it must stop before counting again.', 'Inside: one if for the halving rule, else the 3n+1 rule; count++ in both paths can live outside the if (right before the loop check).' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int steps = 0;\n        while (n > 1) {\n            if (n % 2 == 0) n /= 2;\n            else n = 3 * n + 1;\n            steps++;\n        }\n        System.out.println("Steps: " + steps);\n        sc.close();\n    }\n}',
    explanationEn: 'A while loop models the unknown iteration count (unlike a fixed for range); each pass advances the state and the counter together.',
    explanationHi: 'while n > 1: even? half; warna 3n+1; har pass me steps++.'
  },
  edgeCases: [], tags: ['for', 'collatz', 'while-thinking']
});

/* ---------- emit ---------- */
const data = {
  language: 'java',
  topic: { id: 'java-for', name: 'For Loops', description: 'Counting loops, accumulators, searched scans, sequences, nested loops and while-style simulation with for.', sort_order: 7 },
  questions
};
const out = path.join(__dirname, '..', 'java', 'for.json');
fs.writeFileSync(out, JSON.stringify(data, null, 1));
const counts = {};
questions.forEach((x) => { counts[x.level] = (counts[x.level] || 0) + 1; });
console.log('WROTE', out, '| questions:', questions.length, '| by level:', JSON.stringify(counts));
