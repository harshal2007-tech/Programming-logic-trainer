'use strict';
/* Generator for data/bank/java/recursion.json — recursion: base cases, self-calls, recursion on arrays/strings. */
const fs = require('fs');
const path = require('path');
const START = "import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n";
const END = "        sc.close();\n    }\n}";
function starter(body) { return START + body + END; }
const questions = [];
function q(spec) { questions.push(spec); }

q({
  id: 'java-recursion-l1-01-sum-to-n', title: 'Recursive Sum', level: 1, seq: 1, type: 'coding',
  objective: 'Write the simplest recursion.', concept: 'sum(n) = n + sum(n-1); base case sum(0) = 0.',
  statement: 'Define a recursive method sumRec(n) that returns 0 when n == 0, otherwise n + sumRec(n - 1). Read n (0-1000) and print:\nSum: <result>',
  inputFormat: 'One integer.', outputFormat: 'Sum: <result>', constraints: '0-1000', complexity: 'O(n)',
  starterCode: starter('        // if (n == 0) return 0; return n + sumRec(n - 1);\n\n'),
  examples: [{ input: '4', output: 'Sum: 10', explanation: '4 + 3 + 2 + 1 + 0.' }],
  tests: [
    { input: '4', output: 'Sum: 10', hidden: false },
    { input: '0', output: 'Sum: 0', hidden: true },
    { input: '100', output: 'Sum: 5050', hidden: true }
  ],
  hints: [ 'Every recursion needs a stopping point — here n == 0.', 'The recursive call shrinks n by 1 each time.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static int sumRec(int n) {\n        if (n == 0) return 0;\n        return n + sumRec(n - 1);\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        System.out.println("Sum: " + sumRec(n));\n        sc.close();\n    }\n}',
    explanationEn: 'The chain of pending additions unwinds from the base case: sumRec(4) waits on sumRec(3), all the way down to 0.',
    explanationHi: 'Base case n==0; wahi se values wapas jurte hain.'
  },
  edgeCases: [], tags: ['recursion', 'basics']
});

q({
  id: 'java-recursion-l1-02-factorial', title: 'Recursive Factorial', level: 1, seq: 2, type: 'coding',
  objective: 'Classic single-line recursion.', concept: 'fact(n) = n * fact(n-1); fact(0) = 1.',
  statement: 'Define fact(n): returns 1 when n <= 1, otherwise n * fact(n - 1). Read n (0-15) and print:\nFactorial: <result>',
  inputFormat: 'One integer.', outputFormat: 'Factorial: <result>', constraints: '0-15', complexity: 'O(n)',
  starterCode: starter('        // if (n <= 1) return 1; return n * fact(n - 1);\n\n'),
  examples: [{ input: '5', output: 'Factorial: 120', explanation: '5*4*3*2*1.' }],
  tests: [
    { input: '5', output: 'Factorial: 120', hidden: false },
    { input: '0', output: 'Factorial: 1', hidden: true },
    { input: '10', output: 'Factorial: 3628800', hidden: true }
  ],
  hints: [ 'The multiplicative identity 1 is the base value.', 'n = 0 must not crash: it lands in the same base branch.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static long fact(int n) {\n        if (n <= 1) return 1;\n        return n * fact(n - 1);\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        System.out.println("Factorial: " + fact(n));\n        sc.close();\n    }\n}',
    explanationEn: 'Multiplication chains through the recursion exactly as addition did earlier, seeded by the base-case 1.',
    explanationHi: 'n * fact(n-1); base 1.'
  },
  edgeCases: [], tags: ['recursion', 'factorial']
});

q({
  id: 'java-recursion-l1-03-print-down', title: 'Countdown by Recursion', level: 1, seq: 3, type: 'coding',
  objective: 'Print during the descending phase.', concept: 'A void recursion prints its own level then delegates downward.',
  statement: 'Define printDown(n): if n <= 0 just return; otherwise print n (its own line) and call printDown(n - 1). Read n (1-100) and produce the countdown lines n .. 1.',
  inputFormat: 'One integer.', outputFormat: 'Descending lines.', constraints: '1-100', complexity: 'O(n)',
  starterCode: starter('        // if (n <= 0) return; println(n); printDown(n - 1);\n\n'),
  examples: [{ input: '3', output: '3\n2\n1', explanation: 'Each level prints its own number.' }],
  tests: [
    { input: '3', output: '3\n2\n1', hidden: false },
    { input: '1', output: '1', hidden: true },
    { input: '6', output: '6\n5\n4\n3\n2\n1', hidden: true }
  ],
  hints: [ 'Void recursion performs an action instead of returning a value.', 'Print BEFORE the call to go downwards.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void printDown(int n) {\n        if (n <= 0) return;\n        System.out.println(n);\n        printDown(n - 1);\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        printDown(n);\n        sc.close();\n    }\n}',
    explanationEn: 'Side effects happen on the way down; the base case just stops the spiral.',
    explanationHi: 'Pehle print, phir recursive call — neeche ki taraf.'
  },
  edgeCases: [], tags: ['recursion', 'void']
});

q({
  id: 'java-recursion-l1-04-power', title: 'Recursive Power', level: 1, seq: 4, type: 'coding',
  objective: 'Fold multiplication through recursion.', concept: 'power(a, b) = a * power(a, b-1); base b == 0 -> 1.',
  statement: 'Define power(a, b) recursively (b >= 0). Read a (0-10) and b (0-9) on one line; print the value of a^b.',
  inputFormat: 'Two integers on one line.', outputFormat: 'a^b as an integer.', constraints: 'a 0-10; b 0-9', complexity: 'O(b)',
  starterCode: starter('        // if (b == 0) return 1; return a * power(a, b - 1);\n\n'),
  examples: [{ input: '2 5', output: '32', explanation: '2*2*2*2*2.' }],
  tests: [
    { input: '2 5', output: '32', hidden: false },
    { input: '7 0', output: '1', hidden: true },
    { input: '10 6', output: '1000000', hidden: true }
  ],
  hints: [ 'The zero exponent is the base case that returns the identity 1.', 'Each level multiplies one more a.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static long power(int a, int b) {\n        if (b == 0) return 1;\n        return a * power(a, b - 1);\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt(), b = sc.nextInt();\n        System.out.println(power(a, b));\n        sc.close();\n    }\n}',
    explanationEn: 'Recursion naturally builds the product from the identity upward as calls unwind.',
    explanationHi: 'b==0 base 1; unwind me har level *= a.'
  },
  edgeCases: [], tags: ['recursion', 'power']
});

q({
  id: 'java-recursion-l1-05-square-sum', title: 'Sum of Squares', level: 1, seq: 5, type: 'coding',
  objective: 'Combine formula and recursion.', concept: 'ssq(n) = n*n + ssq(n-1); base 0.',
  statement: 'Define ssq(n) returning 0 when n == 0, else n * n + ssq(n - 1). Read n (0-500) and print:\nSSum: <result>',
  inputFormat: 'One integer.', outputFormat: 'SSum: <result>', constraints: '0-500', complexity: 'O(n)',
  starterCode: starter('        // int part = n * n; return part + ssq(n - 1);\n\n'),
  examples: [{ input: '3', output: 'SSum: 14', explanation: '9 + 4 + 1.' }],
  tests: [
    { input: '3', output: 'SSum: 14', hidden: false },
    { input: '0', output: 'SSum: 0', hidden: true },
    { input: '10', output: 'SSum: 385', hidden: true }
  ],
  hints: [ 'Each level contributes its own n squared before recursing.', 'for-loops did this job; here the stack does the remembering.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static long ssq(int n) {\n        if (n == 0) return 0;\n        return (long) n * n + ssq(n - 1);\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        System.out.println("SSum: " + ssq(n));\n        sc.close();\n    }\n}',
    explanationEn: 'Each stack frame remembers its own n; the sum reassembles during unwinding.',
    explanationHi: 'Har frame apna n*n yaad rakhta hai.'
  },
  edgeCases: [], tags: ['recursion', 'accumulation']
});

q({
  id: 'java-recursion-l1-06-fib-term', title: 'Nth Fibonacci Term', level: 1, seq: 6, type: 'coding',
  objective: 'Taste double recursion.', concept: 'fib(n) = fib(n-1) + fib(n-2) with twin base cases.',
  statement: 'Define fib(n): 0 when n == 0; 1 when n == 1; otherwise fib(n-1) + fib(n-2). Read n (0-25) and print:\nFib: <term>',
  inputFormat: 'One integer.', outputFormat: 'Fib: <term>', constraints: '0-25', complexity: 'O(2^n)',
  starterCode: starter('        // two base cases then fib(n-1) + fib(n-2)\n\n'),
  examples: [{ input: '7', output: 'Fib: 13', explanation: '0 1 1 2 3 5 8 13.' }],
  tests: [
    { input: '7', output: 'Fib: 13', hidden: false },
    { input: '0', output: 'Fib: 0', hidden: true },
    { input: '10', output: 'Fib: 55', hidden: true }
  ],
  hints: [ 'TWO base cases anchor the sequence: 0 and 1.', 'Each call splits into two calls — exponential but fine for small n.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static int fib(int n) {\n        if (n == 0) return 0;\n        if (n == 1) return 1;\n        return fib(n - 1) + fib(n - 2);\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        System.out.println("Fib: " + fib(n));\n        sc.close();\n    }\n}',
    explanationEn: 'Two calls per level make this the slow, shape-observed recursion — a famous lesson in why memoisation exists.',
    explanationHi: 'Har call do bacche — isliye exponential; chhota n theek.'
  },
  edgeCases: [], tags: ['recursion', 'fibonacci']
});

q({
  id: 'java-recursion-l1-07-digit-product', title: 'Digit Product', level: 1, seq: 7, type: 'coding',
  objective: 'Recurse on digits.', concept: 'dp(n) = (n % 10) * dp(n / 10); base n == 0 -> 1.',
  statement: 'Define dp(n) returning the product of the digits of n: when n == 0 return 1, else (n % 10) * dp(n / 10). Read a positive integer (1-2000000000) and print:\nProduct: <result>\n(Note: digits of 342 multiply to 24.)',
  inputFormat: 'One integer.', outputFormat: 'Product: <result>', constraints: '1-2000000000', complexity: 'O(digits)',
  starterCode: starter('        // if (n == 0) return 1; return (n % 10) * dp(n / 10);\n\n'),
  examples: [{ input: '342', output: 'Product: 24', explanation: '3*4*2.' }],
  tests: [
    { input: '342', output: 'Product: 24', hidden: false },
    { input: '111', output: 'Product: 1', hidden: true },
    { input: '209', output: 'Product: 0', hidden: true }
  ],
  hints: [ 'n % 10 detaches a digit; n / 10 hands the rest to the next call.', 'A zero digit makes the whole product 0.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static long dp(long n) {\n        if (n == 0) return 1;\n        return (n % 10) * dp(n / 10);\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        long n = sc.nextLong();\n        System.out.println("Product: " + dp(n));\n        sc.close();\n    }\n}',
    explanationEn: 'Digit-shrinking recursion: the problem halves in size (digit count) each call.',
    explanationHi: 'n%10 digit, n/10 aage pass.'
  },
  edgeCases: [], tags: ['recursion', 'digits']
});

q({
  id: 'java-recursion-l1-08-print-up', title: 'Count Up by Recursion', level: 1, seq: 8, type: 'coding',
  objective: 'Print during the unwinding phase.', concept: 'printUp(n): recurse FIRST, then print — order flips the output.',
  statement: 'Define printUp(n): if n <= 0 return; FIRST call printUp(n - 1), THEN print n. Read n (1-100) and produce ascending lines 1 .. n.',
  inputFormat: 'One integer.', outputFormat: 'Ascending lines.', constraints: '1-100', complexity: 'O(n)',
  starterCode: starter('        // if (n <= 0) return; printUp(n - 1); println(n);\n\n'),
  examples: [{ input: '3', output: '1\n2\n3', explanation: 'Printing happens as calls return.' }],
  tests: [
    { input: '3', output: '1\n2\n3', hidden: false },
    { input: '1', output: '1', hidden: true },
    { input: '5', output: '1\n2\n3\n4\n5', hidden: true }
  ],
  hints: [ 'Where you place println relative to the recursive call decides the direction.', 'Down = print then recurse; Up = recurse then print.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void printUp(int n) {\n        if (n <= 0) return;\n        printUp(n - 1);\n        System.out.println(n);\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        printUp(n);\n        sc.close();\n    }\n}',
    explanationEn: 'Deferring the print until after the call bubbles the smallest number out first — recursion ping-pongs ordering for free.',
    explanationHi: 'Pehle call phir print = order ulta (1 pehle).'
  },
  edgeCases: [], tags: ['recursion', 'ordering']
});

q({
  id: 'java-recursion-l2-01-gcd-recursive', title: 'Recursive GCD', level: 2, seq: 9, type: 'coding',
  objective: 'Turn Euclid into recursion.', concept: 'gcd(a, b) = gcd(b, a % b); gcd(a, 0) = a.',
  statement: 'Define gcdRec(a, b): when b == 0 return a; otherwise return gcdRec(b, a % b). Read two positive integers (1-2000000000) on one line and print:\nGCD: <v>',
  inputFormat: 'Two integers on one line.', outputFormat: 'GCD: <v>', constraints: '1-2000000000', complexity: 'O(log min)',
  starterCode: starter('        // if (b == 0) return a; return gcdRec(b, a % b);\n\n'),
  examples: [{ input: '48 18', output: 'GCD: 6', explanation: 'Shrinks every call.' }],
  tests: [
    { input: '48 18', output: 'GCD: 6', hidden: false },
    { input: '17 13', output: 'GCD: 1', hidden: true },
    { input: '90 90', output: 'GCD: 90', hidden: true }
  ],
  hints: [ 'The base case watches b, not a.', 'a % b is smaller than b every time — fast convergence.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static long gcdRec(long a, long b) {\n        if (b == 0) return a;\n        return gcdRec(b, a % b);\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        long a = sc.nextLong(), b = sc.nextLong();\n        System.out.println("GCD: " + gcdRec(a, b));\n        sc.close();\n    }\n}',
    explanationEn: 'Tail-shaped recursion: the answer flows up as soon as b empties.',
    explanationHi: 'b==0 base; warna gcdRec(b, a%b).'
  },
  edgeCases: [], tags: ['recursion', 'gcd']
});

q({
  id: 'java-recursion-l2-02-array-sum', title: 'Recursive Array Sum', level: 2, seq: 10, type: 'coding',
  objective: 'Recurse over indices.', concept: 'sum(a, i) = empty when i == a.length; else a[i] + sum(a, i+1).',
  statement: 'Read n (0-1000) and n integers. Define sumArr(int[] a, int i) returning 0 when i reaches the end, otherwise a[i] + sumArr(a, i + 1). Print:\nTotal: <sum>\n(An empty array — n = 0 — totals 0.)',
  inputFormat: 'Line 1: n. Line 2 (if n > 0): n integers.', outputFormat: 'Total: <sum>', constraints: 'values -1000..1000', complexity: 'O(n)',
  starterCode: starter('        // if (i == a.length) return 0; return a[i] + sumArr(a, i + 1);\n\n'),
  examples: [{ input: '4\n2 7 1 8', output: 'Total: 18', explanation: 'Each index adds its element.' }],
  tests: [
    { input: '4\n2 7 1 8', output: 'Total: 18', hidden: false },
    { input: '0', output: 'Total: 0', hidden: true },
    { input: '3\n-5 5 -2', output: 'Total: -2', hidden: true }
  ],
  hints: [ 'The index i is the shrinking part; the array never changes.', 'The end of the array is the base case.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static int sumArr(int[] a, int i) {\n        if (i == a.length) return 0;\n        return a[i] + sumArr(a, i + 1);\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] arr = new int[n];\n        for (int k = 0; k < n; k++) arr[k] = sc.nextInt();\n        System.out.println("Total: " + sumArr(arr, 0));\n        sc.close();\n    }\n}',
    explanationEn: 'Index recursion mirrors loop iteration; the call stack replaces the loop counter.',
    explanationHi: 'Index i hi loop counter ka recursion roop.'
  },
  edgeCases: [], tags: ['recursion', 'arrays']
});

q({
  id: 'java-recursion-l2-03-odd-digit-sum', title: 'Odd Digits Only', level: 2, seq: 11, type: 'coding',
  objective: 'Select during recursion.', concept: 'Add the peeled digit only when it is odd.',
  statement: 'Define oddSum(n): 0 base at n == 0; each level takes d = n % 10 and adds d to the deeper result ONLY when d is odd. Read a positive integer (1-2000000000) and print:\nOddSum: <result>',
  inputFormat: 'One integer.', outputFormat: 'OddSum: <result>', constraints: '1-2000000000', complexity: 'O(digits)',
  starterCode: starter('        // int part = (d % 2 == 1) ? d : 0; return part + oddSum(n / 10);\n\n'),
  examples: [{ input: '472', output: 'OddSum: 7', explanation: 'Digits 4,7,2 — only 7 adds.' }],
  tests: [
    { input: '472', output: 'OddSum: 7', hidden: false },
    { input: '246', output: 'OddSum: 0', hidden: true },
    { input: '135', output: 'OddSum: 9', hidden: true }
  ],
  hints: [ 'Each level decides locally: contribute d or contribute 0.', 'The recursion accumulates the decisions on unwind.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static int oddSum(int n) {\n        if (n == 0) return 0;\n        int d = n % 10;\n        int part = (d % 2 == 1) ? d : 0;\n        return part + oddSum(n / 10);\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        System.out.println("OddSum: " + oddSum(n));\n        sc.close();\n    }\n}',
    explanationEn: 'Conditional contribution inside recursion — each frame votes, the stack totals.',
    explanationHi: 'Odd digit ho to part me d warna 0.'
  },
  edgeCases: [], tags: ['recursion', 'digits', 'filter']
});

q({
  id: 'java-recursion-l2-04-member-check', title: 'Recursive Membership', level: 2, seq: 12, type: 'coding',
  objective: 'Search via recursion.', concept: 'Return true early on a match; hit the end and return false.',
  statement: 'Read n (1-1000), n integers, then a target. Define contains(int[] a, int i, int t): false when i reaches the end; true when a[i] == t; otherwise recurse deeper. Print: Present or Absent.',
  inputFormat: 'Line 1: n. Line 2: n integers. Line 3: target.', outputFormat: 'Present or Absent.', constraints: 'values -1000..1000', complexity: 'O(n)',
  starterCode: starter('        // if (i == a.length) return false; if (a[i] == t) return true; return contains(a, i + 1, t);\n\n'),
  examples: [{ input: '4\n3 9 1 9\n1', output: 'Present', explanation: 'Found at the third slot.' }],
  tests: [
    { input: '4\n3 9 1 9\n1', output: 'Present', hidden: false },
    { input: '3\n3 9 1\n5', output: 'Absent', hidden: true },
    { input: '1\n7\n7', output: 'Present', hidden: true }
  ],
  hints: [ 'Two exit doors: match (true) and end (false).', 'Otherwise the search simply continues at i + 1.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static boolean contains(int[] a, int i, int t) {\n        if (i == a.length) return false;\n        if (a[i] == t) return true;\n        return contains(a, i + 1, t);\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] arr = new int[n];\n        for (int k = 0; k < n; k++) arr[k] = sc.nextInt();\n        int t = sc.nextInt();\n        System.out.println(contains(arr, 0, t) ? "Present" : "Absent");\n        sc.close();\n    }\n}',
    explanationEn: 'Short-circuiting recursion: the first true returns through the whole stack immediately.',
    explanationHi: 'Match par turant true wapas; warna aage.'
  },
  edgeCases: [], tags: ['recursion', 'search']
});

q({
  id: 'java-recursion-l2-05-array-max', title: 'Recursive Maximum', level: 2, seq: 13, type: 'coding',
  objective: 'Compare and choose through the stack.', concept: 'max(a, i) = bigger of a[i] and max(a, i+1); end returns a[last].',
  statement: 'Read n (1-1000) and n integers. Define maxRec(int[] a, int i): when i == a.length - 1 return a[i]; otherwise return Math.max(a[i], maxRec(a, i + 1)). Print:\nMax: <largest>',
  inputFormat: 'Line 1: n. Line 2: n integers.', outputFormat: 'Max: <largest>', constraints: 'values -1000..1000', complexity: 'O(n)',
  starterCode: starter('        // recurse forward, Math.max on the way back\n\n'),
  examples: [{ input: '5\n4 18 7 18 3', output: 'Max: 18', explanation: 'Battles resolve on unwind.' }],
  tests: [
    { input: '5\n4 18 7 18 3', output: 'Max: 18', hidden: false },
    { input: '3\n-9 -2 -7', output: 'Max: -2', hidden: true },
    { input: '1\n6', output: 'Max: 6', hidden: true }
  ],
  hints: [ 'The tail element is the base — it has no next rival.', 'Math.max merges each level\'s winner while returning.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static int maxRec(int[] a, int i) {\n        if (i == a.length - 1) return a[i];\n        return Math.max(a[i], maxRec(a, i + 1));\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] arr = new int[n];\n        for (int k = 0; k < n; k++) arr[k] = sc.nextInt();\n        System.out.println("Max: " + maxRec(arr, 0));\n        sc.close();\n    }\n}',
    explanationEn: 'The comparison happens during unwinding — each frame hands the bigger of itself and the deeper result upward.',
    explanationHi: 'Wapas aate waqt har level Math.max karta hai.'
  },
  edgeCases: [], tags: ['recursion', 'arrays', 'max']
});

q({
  id: 'java-recursion-l2-06-even-digit-sum', title: 'Even Digits Only', level: 2, seq: 14, type: 'coding',
  objective: 'Flip the filter parity.', concept: 'Same peel structure; contributes digits where d % 2 == 0.',
  statement: 'Define evenSum(n): 0 at base; each level contributes its digit d to the total only when d is even. Read a positive integer (1-2000000000) and print:\nEvenSum: <result>',
  inputFormat: 'One integer.', outputFormat: 'EvenSum: <result>', constraints: '1-2000000000', complexity: 'O(digits)',
  starterCode: starter('        // part = (d % 2 == 0) ? d : 0\n\n'),
  examples: [{ input: '345', output: 'EvenSum: 4', explanation: 'Digits 3,4,5 — only 4.' }],
  tests: [
    { input: '345', output: 'EvenSum: 4', hidden: false },
    { input: '135', output: 'EvenSum: 0', hidden: true },
    { input: '204', output: 'EvenSum: 6', hidden: true }
  ],
  hints: [ 'Copy the odd version and switch the mod test to == 0.', 'Zero digits contribute 0 either way.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static int evenSum(int n) {\n        if (n == 0) return 0;\n        int d = n % 10;\n        int part = (d % 2 == 0) ? d : 0;\n        return part + evenSum(n / 10);\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        System.out.println("EvenSum: " + evenSum(n));\n        sc.close();\n    }\n}',
    explanationEn: 'One condition separates the two filter variants — a good refactoring exercise.',
    explanationHi: 'Bas parity test palta hai.'
  },
  edgeCases: [], tags: ['recursion', 'digits', 'filter']
});

q({
  id: 'java-recursion-l2-07-call-depth', title: 'Call Depth Meter', level: 2, seq: 15, type: 'coding',
  objective: 'Measure the recursion you wrote.', concept: 'A method returns 1 + the depth of its recursive call; the base returns 0.',
  statement: 'Define depth(n): returns 0 when n <= 0, otherwise 1 + depth(n / 2). Read n (1-2000000000) and print how many times n can be halved before reaching 0.\nFormat: Depth: <v>\n(For n = 8: 8->4->2->1->0 -> four calls after the first? No: calls happen for 8,4,2,1 => depth 4.)',
  inputFormat: 'One integer.', outputFormat: 'Depth: <v>', constraints: '1-2000000000', complexity: 'O(log n)',
  starterCode: starter('        // if (n <= 0) return 0; return 1 + depth(n / 2);\n\n'),
  examples: [{ input: '8', output: 'Depth: 4', explanation: 'Halves: 8,4,2,1 then 0 stops.' }],
  tests: [
    { input: '8', output: 'Depth: 4', hidden: false },
    { input: '1', output: 'Depth: 1', hidden: true },
    { input: '1000000', output: 'Depth: 20', hidden: true }
  ],
  hints: [ 'Depth counts CALLS, and each non-base level uses one call.', 'Halving shrinkage means the depth is roughly log2(n).' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static int depth(long n) {\n        if (n <= 0) return 0;\n        return 1 + depth(n / 2);\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        long n = sc.nextLong();\n        System.out.println("Depth: " + depth(n));\n        sc.close();\n    }\n}',
    explanationEn: 'Recursion can measure itself: each level adds exactly one to the depth of its child.',
    explanationHi: 'Har level +1: base 0 par.'
  },
  edgeCases: [], tags: ['recursion', 'depth']
});

q({
  id: 'java-recursion-l3-01-reverse-string', title: 'Recursive Reverse', level: 3, seq: 16, type: 'coding',
  objective: 'Rebuild a String recursively.', concept: 'rev(s) = rev(s without first char) + first char; empty base.',
  statement: 'Define rev(s) that returns the reversed string: empty base returns ""; otherwise rev(s.substring(1)) + s.charAt(0). Read a word (1-20 letters) and print:\nRev: <reversed>',
  inputFormat: 'One word.', outputFormat: 'Rev: <string>', constraints: '1-20 letters', complexity: 'O(n^2)',
  starterCode: starter('        // if (s.isEmpty()) return ""; return rev(s.substring(1)) + s.charAt(0);\n\n'),
  examples: [{ input: 'log', output: 'Rev: gol', explanation: 'Head moves to the tail.' }],
  tests: [
    { input: 'log', output: 'Rev: gol', hidden: false },
    { input: 'a', output: 'Rev: a', hidden: true },
    { input: 'abba', output: 'Rev: abba', hidden: true }
  ],
  hints: [ 'substring(1) trims the first character.', 'Appending happens AFTER the deeper call returns.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static String rev(String s) {\n        if (s.isEmpty()) return "";\n        return rev(s.substring(1)) + s.charAt(0);\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String w = sc.next();\n        System.out.println("Rev: " + rev(w));\n        sc.close();\n    }\n}',
    explanationEn: 'The first character becomes the last by joining after the deeper call — string-building recursion in its purest form.',
    explanationHi: 'Pehla char baad me judta hai — isliye reverse.'
  },
  edgeCases: [], tags: ['recursion', 'string']
});

q({
  id: 'java-recursion-l3-02-hanoi-moves', title: 'Tower of Hanoi Moves', level: 3, seq: 17, type: 'coding',
  objective: 'Trust a famous recursive formula.', concept: 'hanoi(n) = 2 * hanoi(n-1) + 1; hanoi(0) = 0.',
  statement: 'The Tower of Hanoi needs moves(n) = 2 * moves(n-1) + 1 single-disk moves for n disks (0 disks need 0). Define it recursively and read n (0-30) to print:\nMoves: <v>',
  inputFormat: 'One integer.', outputFormat: 'Moves: <v>', constraints: '0-30', complexity: 'O(n)',
  starterCode: starter('        // if (n == 0) return 0; return 2 * moves(n - 1) + 1;\n\n'),
  examples: [{ input: '3', output: 'Moves: 7', explanation: 'The classic 7-move solution.' }],
  tests: [
    { input: '3', output: 'Moves: 7', hidden: false },
    { input: '0', output: 'Moves: 0', hidden: true },
    { input: '30', output: 'Moves: 1073741823', hidden: true }
  ],
  hints: [ 'To move n disks: move n-1 aside, shift the base, move n-1 back — hence the 2 * + 1 shape.', 'Use long: 30 disks need over a billion moves.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static long moves(int n) {\n        if (n == 0) return 0;\n        return 2 * moves(n - 1) + 1;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        System.out.println("Moves: " + moves(n));\n        sc.close();\n    }\n}',
    explanationEn: 'Each disk doubles the previous workload plus one — recursion models exponential puzzle growth crisply.',
    explanationHi: 'Har disk pehle wale ko double karta hai +1.'
  },
  edgeCases: [], tags: ['recursion', 'hanoi']
});

q({
  id: 'java-recursion-l3-03-binary-string', title: 'Recursive Binary', level: 3, seq: 18, type: 'coding',
  objective: 'Concatenate results from deep to shallow.', concept: 'bin(n) = bin(n/2) + digit; empty at 0 — but handle 0 input specially.',
  statement: 'Define bin(n) returning the binary form of n as a String: when n == 0 return ""; otherwise bin(n / 2) + (n % 2). Read an integer (1-1000000) and print:\nBinary: <digits>\n(For n = 6: digits 110.)',
  inputFormat: 'One integer.', outputFormat: 'Binary: <digits>', constraints: '1-1000000', complexity: 'O(bits)',
  starterCode: starter('        // if (n == 0) return ""; return bin(n / 2) + (n % 2);\n\n'),
  examples: [{ input: '6', output: 'Binary: 110', explanation: 'Bits gather in the right order on unwind.' }],
  tests: [
    { input: '6', output: 'Binary: 110', hidden: false },
    { input: '1', output: 'Binary: 1', hidden: true },
    { input: '255', output: 'Binary: 11111111', hidden: true }
  ],
  hints: [ 'Deeper calls finish FIRST, so earlier (bigger-place) bits join the string earlier.', 'n % 2 is 0 or 1; string + int concatenates the digit.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static String bin(long n) {\n        if (n == 0) return "";\n        return bin(n / 2) + (n % 2);\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        long n = sc.nextLong();\n        System.out.println("Binary: " + bin(n));\n        sc.close();\n    }\n}',
    explanationEn: 'Unwind order fixes the digit order automatically — the most significant bit belongs to the shallowest frame.',
    explanationHi: 'Unwind ke order se hi bits sahi jagah jurte hain.'
  },
  edgeCases: [], tags: ['recursion', 'binary', 'string-building']
});

q({
  id: 'java-recursion-l3-04-palindrome-check', title: 'Recursive Palindrome', level: 3, seq: 19, type: 'coding',
  objective: 'Shrink both ends.', concept: 'isPal(s, i, j): true at i >= j; false on mismatch; else recurse with i+1, j-1.',
  statement: 'Define isPal(String s, int i, int j): when i >= j return true; when s.charAt(i) != s.charAt(j) return false; otherwise recurse (i+1, j-1). Read a lowercase word (1-40 letters) and print: Palindrome when it reads the same both ways, otherwise Not.',
  inputFormat: 'One word.', outputFormat: 'Palindrome or Not.', constraints: '1-40 letters', complexity: 'O(n)',
  starterCode: starter('        // two index parameters creep inward each call\n\n'),
  examples: [{ input: 'rayar', output: 'Palindrome', explanation: 'Ends match, middles match.' }],
  tests: [
    { input: 'rayar', output: 'Palindrome', hidden: false },
    { input: 'java', output: 'Not', hidden: true },
    { input: 'x', output: 'Palindrome', hidden: true }
  ],
  hints: [ 'Crossed or meeting indices mean every pair matched — success.', 'Each call discards the two ends it just verified.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static boolean isPal(String s, int i, int j) {\n        if (i >= j) return true;\n        if (s.charAt(i) != s.charAt(j)) return false;\n        return isPal(s, i + 1, j - 1);\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String w = sc.next();\n        System.out.println(isPal(w, 0, w.length() - 1) ? "Palindrome" : "Not");\n        sc.close();\n    }\n}',
    explanationEn: 'Two creeping indices turn the two-pointer technique into recursion: the problem shrinks from both sides.',
    explanationHi: 'i aage, j peeche; mismatch par false, cross par true.'
  },
  edgeCases: [], tags: ['recursion', 'string', 'palindrome']
});

q({
  id: 'java-recursion-l3-05-trek-sum', title: 'Climbing Stairs Ways', level: 3, seq: 20, type: 'coding',
  objective: 'Count paths with recursion.', concept: 'ways(n) = ways(n-1) + ways(n-2): step 1 or 2 at a time.',
  statement: 'You climb n stairs taking 1 or 2 steps at a time. ways(n): number of distinct orders. Base: ways(0) = 1, ways(1) = 1; else ways(n-1) + ways(n-2). Read n (0-30) and print:\nWays: <v>',
  inputFormat: 'One integer.', outputFormat: 'Ways: <v>', constraints: '0-30', complexity: 'O(2^n)',
  starterCode: starter('        // two base cases; else ways(n-1) + ways(n-2)\n\n'),
  examples: [{ input: '4', output: 'Ways: 5', explanation: '1111, 112, 121, 211, 22.' }],
  tests: [
    { input: '4', output: 'Ways: 5', hidden: false },
    { input: '2', output: 'Ways: 2', hidden: true },
    { input: '25', output: 'Ways: 121393', hidden: true }
  ],
  hints: [ 'The final move was a 1-step or a 2-step — try both and add.', 'This is Fibonacci wearing hiking boots.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static long ways(int n) {\n        if (n == 0) return 1;\n        if (n == 1) return 1;\n        return ways(n - 1) + ways(n - 2);\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        System.out.println("Ways: " + ways(n));\n        sc.close();\n    }\n}',
    explanationEn: 'Path counting recursion: branch on the last move, and the two worlds merge on unwind.',
    explanationHi: 'Aakhri kadam 1 ya 2 — dono ki ways jod do.'
  },
  edgeCases: [], tags: ['recursion', 'combinatorics']
});

/* ---------- emit ---------- */
const data = {
  language: 'java',
  topic: { id: 'java-recursion', name: 'Recursion', description: 'Base cases, self-calls, stack unwinding, recursion on numbers/arrays/strings, and classic formulas (fib, hanoi, stairs).', sort_order: 12 },
  questions
};
const out = path.join(__dirname, '..', 'java', 'recursion.json');
fs.writeFileSync(out, JSON.stringify(data, null, 1));
const counts = {};
questions.forEach((x) => { counts[x.level] = (counts[x.level] || 0) + 1; });
console.log('WROTE', out, '| questions:', questions.length, '| by level:', JSON.stringify(counts));
