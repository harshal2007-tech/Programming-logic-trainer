'use strict';
/* Generator for data/bank/java/methods.json — defining and calling static methods. */
const fs = require('fs');
const path = require('path');
const START = "import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n";
const END = "        sc.close();\n    }\n}";
function starter(body) { return START + body + END; }
const questions = [];
function q(spec) { questions.push(spec); }

q({
  id: 'java-methods-l1-01-square-method', title: 'Your First Method', level: 1, seq: 1, type: 'coding',
  objective: 'Write a method with one parameter and a return value.', concept: 'int square(int x) { return x * x; } encapsulates a rule for reuse.',
  statement: 'Define a method square(x) that returns x squared. Read n (0-1000) and use the method to print:\nSquare: <n x n>',
  inputFormat: 'One integer.', outputFormat: 'Square: <v>', constraints: '0-1000', complexity: 'O(1)',
  starterCode: starter('        // define int square(int x) { return x * x; } below main\n\n'),
  examples: [{ input: '6', output: 'Square: 36', explanation: 'The method computes 6*6.' }],
  tests: [
    { input: '6', output: 'Square: 36', hidden: false },
    { input: '0', output: 'Square: 0', hidden: true },
    { input: '12', output: 'Square: 144', hidden: true }
  ],
  hints: [ 'Methods go INSIDE the class but OUTSIDE main.', 'main calls square(n) and prints its result.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static int square(int x) {\n        return x * x;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        System.out.println("Square: " + square(n));\n        sc.close();\n    }\n}',
    explanationEn: 'A method packages a computation under a name: parameters go in, a return value comes out.',
    explanationHi: 'Method = naam dena computation ko; params in, return out.'
  },
  edgeCases: [], tags: ['methods', 'return']
});

q({
  id: 'java-methods-l1-02-greet-method', title: 'Greeting Method', level: 1, seq: 2, type: 'coding',
  objective: 'Return a String built in a method.', concept: 'Methods can return any type — String too.',
  statement: 'Define a method greet(name) that returns the text: Hello, <name>! Read a name (one word) and print: <returned value>',
  inputFormat: 'One word.', outputFormat: 'Hello, <name>!', constraints: 'name 1-20 chars', complexity: 'O(1)',
  starterCode: starter('        // String greet(String name) { return ...; }\n\n'),
  examples: [{ input: 'Asha', output: 'Hello, Asha!', explanation: 'The String comes back from greet.' }],
  tests: [
    { input: 'Asha', output: 'Hello, Asha!', hidden: false },
    { input: 'Ravi', output: 'Hello, Ravi!', hidden: true },
    { input: 'Z', output: 'Hello, Z!', hidden: true }
  ],
  hints: [ 'The return type is String, parameter type String.', 'Concatenation builds the message: "Hello, " + name + "!".' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static String greet(String name) {\n        return "Hello, " + name + "!";\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String name = sc.next();\n        System.out.println(greet(name));\n        sc.close();\n    }\n}',
    explanationEn: 'Return types are declared before the method name; String flows back to the caller like an int would.',
    explanationHi: 'Return type String; main me println(greet(name)).'
  },
  edgeCases: [], tags: ['methods', 'string']
});

q({
  id: 'java-methods-l1-03-absolute', title: 'Absolute Value Method', level: 1, seq: 3, type: 'coding',
  objective: 'Branch inside a method.', concept: 'if logic wrapped as abs(x) returning the unsigned value.',
  statement: 'Define abs(x) that returns x when x >= 0 and -x otherwise (do not use Math.abs — write the if yourself). Read an integer (-100000 to 100000) and print:\nAbs: <unsigned value>',
  inputFormat: 'One integer.', outputFormat: 'Abs: <v>', constraints: '-100000 to 100000', complexity: 'O(1)',
  starterCode: starter('        // if (x < 0) return -x; else return x\n\n'),
  examples: [{ input: '-8', output: 'Abs: 8', explanation: 'Distance from zero.' }],
  tests: [
    { input: '-8', output: 'Abs: 8', hidden: false },
    { input: '5', output: 'Abs: 5', hidden: true },
    { input: '0', output: 'Abs: 0', hidden: true }
  ],
  hints: [ 'Return statements can appear in multiple branches.', '-x of 0 is... well, 0 — which branch catches it?' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static int abs(int x) {\n        if (x < 0) return -x;\n        return x;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        System.out.println("Abs: " + abs(n));\n        sc.close();\n    }\n}',
    explanationEn: 'The negative branch returns early; zero and positives fall through to the final return.',
    explanationHi: 'x < 0 ho to -x return, warna x.'
  },
  edgeCases: [], tags: ['methods', 'branching']
});

q({
  id: 'java-methods-l1-04-cube-method', title: 'Cube Method', level: 1, seq: 4, type: 'coding',
  objective: 'Multiply three factors in a method.', concept: 'Return x * x * x.',
  statement: 'Define cube(x) returning x cubed. Read n (-100 to 100) and print:\nCube: <n x n x n>',
  inputFormat: 'One integer.', outputFormat: 'Cube: <v>', constraints: '-100 to 100', complexity: 'O(1)',
  starterCode: starter('        // return x * x * x\n\n'),
  examples: [{ input: '-2', output: 'Cube: -8', explanation: 'Cubes keep the sign.' }],
  tests: [
    { input: '-2', output: 'Cube: -8', hidden: false },
    { input: '3', output: 'Cube: 27', hidden: true },
    { input: '10', output: 'Cube: 1000', hidden: true }
  ],
  hints: [ 'An odd power preserves the sign.', 'One multiplication chain is enough.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static int cube(int x) {\n        return x * x * x;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        System.out.println("Cube: " + cube(n));\n        sc.close();\n    }\n}',
    explanationEn: 'Same skeleton as square with a three-factor expression.',
    explanationHi: 'x*x*x hi return.'
  },
  edgeCases: [], tags: ['methods', 'return']
});

q({
  id: 'java-methods-l1-05-dash-line', title: 'Dash Line Method', level: 1, seq: 5, type: 'coding',
  objective: 'Write a void method.', concept: 'void methods perform an action (print) and return nothing.',
  statement: 'Define a void method dashes(k) that prints one line of exactly k dash characters (-). Read k (1-50) and call it.',
  inputFormat: 'One integer.', outputFormat: 'One line of k dashes.', constraints: '1-50', complexity: 'O(k)',
  starterCode: starter('        // void dashes(int k) { loop print(\'-\'); println(); }\n\n'),
  examples: [{ input: '6', output: '------', explanation: 'Six dashes in a row.' }],
  tests: [
    { input: '6', output: '------', hidden: false },
    { input: '1', output: '-', hidden: true },
    { input: '12', output: '------------', hidden: true }
  ],
  hints: [ 'void = no return value; the method does its own printing.', 'Inner print (not println), then one println finalises the line.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void dashes(int k) {\n        for (int i = 0; i < k; i++) System.out.print(\'-\');\n        System.out.println();\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int k = sc.nextInt();\n        dashes(k);\n        sc.close();\n    }\n}',
    explanationEn: 'Side-effect methods (printing) declare void and never return a value — they just do the job.',
    explanationHi: 'void method: apna kaam karta hai, value return nahi karta.'
  },
  edgeCases: [], tags: ['methods', 'void']
});

q({
  id: 'java-methods-l1-06-perimeter-method', title: 'Perimeter Method', level: 1, seq: 6, type: 'coding',
  objective: 'Pass three parameters.', concept: 'Parameters are comma-separated in the declaration and call.',
  statement: 'Define a method peri(a, b, c) returning the triangle perimeter a+b+c. Read three integers on one line (-100 to 100) and print:\nPeri: <sum>',
  inputFormat: 'Three integers on one line.', outputFormat: 'Peri: <sum>', constraints: '-100 to 100 each', complexity: 'O(1)',
  starterCode: starter('        // int peri(int a, int b, int c) { return a + b + c; }\n\n'),
  examples: [{ input: '3 4 5', output: 'Peri: 12', explanation: 'All three sides added.' }],
  tests: [
    { input: '3 4 5', output: 'Peri: 12', hidden: false },
    { input: '1 1 1', output: 'Peri: 3', hidden: true },
    { input: '-10 20 5', output: 'Peri: 15', hidden: true }
  ],
  hints: [ 'Three ints in, one int out.', 'The call passes values in the same order.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static int peri(int a, int b, int c) {\n        return a + b + c;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt(), b = sc.nextInt(), c = sc.nextInt();\n        System.out.println("Peri: " + peri(a, b, c));\n        sc.close();\n    }\n}',
    explanationEn: 'A method signature lists every parameter type; arguments feed it positionally.',
    explanationHi: '3 params; call me same order.'
  },
  edgeCases: [], tags: ['methods', 'parameters']
});

q({
  id: 'java-methods-l1-07-repeat-message', title: 'Message Repeater', level: 1, seq: 7, type: 'coding',
  objective: 'Build a longer String inside a method.', concept: 'Accumulate in a local variable and return it.',
  statement: 'Define a method repeat(word, k) that returns the word glued to itself k times (a loop builds the result). Read a word and k (1-10) on separate lines; print the returned String.',
  inputFormat: 'Line 1: word. Line 2: k.', outputFormat: 'The repeated string.', constraints: 'word <= 10 chars', complexity: 'O(k)',
  starterCode: starter('        // loop k times: result += word; return result\n\n'),
  examples: [{ input: 'ab\n3', output: 'ababab', explanation: 'Three copies glued.' }],
  tests: [
    { input: 'ab\n3', output: 'ababab', hidden: false },
    { input: 'x\n1', output: 'x', hidden: true },
    { input: 'hi\n5', output: 'hihihihihi', hidden: true }
  ],
  hints: [ 'result = "" before the loop; += appends copies.', 'The method returns the assembled String.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static String repeat(String word, int k) {\n        String result = "";\n        for (int i = 0; i < k; i++) result += word;\n        return result;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String w = sc.next();\n        int k = sc.nextInt();\n        System.out.println(repeat(w, k));\n        sc.close();\n    }\n}',
    explanationEn: 'Local state lives inside the method: nothing outside can see result, only its final value travels back.',
    explanationHi: 'Local result me jodo; final string return.'
  },
  edgeCases: [], tags: ['methods', 'string', 'loop']
});

q({
  id: 'java-methods-l1-08-double-square', title: 'Twice the Square', level: 1, seq: 8, type: 'coding',
  objective: 'Chain method calls in an expression.', concept: "A method's return value plugs straight into another expression.",
  statement: 'Read n (0-100). Using one method square(x) that returns x squared, compute 2 * square(n) — the DOUBLE of the square — and print:\nResult: <2 x n x n>',
  inputFormat: 'One integer.', outputFormat: 'Result: <v>', constraints: '0-100', complexity: 'O(1)',
  starterCode: starter('        // result = 2 * square(n)\n\n'),
  examples: [{ input: '3', output: 'Result: 18', explanation: 'square(3)=9, doubled is 18.' }],
  tests: [
    { input: '3', output: 'Result: 18', hidden: false },
    { input: '0', output: 'Result: 0', hidden: true },
    { input: '10', output: 'Result: 200', hidden: true }
  ],
  hints: [ 'Define square exactly like the earlier exercise.', 'The caller combines: 2 * square(n).' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static int square(int x) {\n        return x * x;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        System.out.println("Result: " + (2 * square(n)));\n        sc.close();\n    }\n}',
    explanationEn: 'Return values are first-class values: they slot into arithmetic the moment a method returns.',
    explanationHi: 'Return value hi arithmetic me chala jata hai.'
  },
  edgeCases: [], tags: ['methods', 'composition']
});

q({
  id: 'java-methods-l2-01-sum-range', title: 'Sum Between', level: 2, seq: 9, type: 'coding',
  objective: 'Loop inside a method.', concept: 'A method can hold the whole accumulate loop.',
  statement: 'Define sumRange(a, b) that returns a + (a+1) + ... + b (a <= b guaranteed). Read two integers on one line (-100 to 1000) and print:\nSum: <total>',
  inputFormat: 'Two integers on one line.', outputFormat: 'Sum: <total>', constraints: 'a <= b; -100 to 1000', complexity: 'O(b - a)',
  starterCode: starter('        // int total = 0; for (i = a; i <= b; i++) total += i; return total\n\n'),
  examples: [{ input: '3 6', output: 'Sum: 18', explanation: '3+4+5+6.' }],
  tests: [
    { input: '3 6', output: 'Sum: 18', hidden: false },
    { input: '5 5', output: 'Sum: 5', hidden: true },
    { input: '-3 2', output: 'Sum: -3', hidden: true }
  ],
  hints: [ 'The loop bound is the second parameter.', 'Everything stays inside the method; main only prints.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static int sumRange(int a, int b) {\n        int total = 0;\n        for (int i = a; i <= b; i++) total += i;\n        return total;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt(), b = sc.nextInt();\n        System.out.println("Sum: " + sumRange(a, b));\n        sc.close();\n    }\n}',
    explanationEn: 'Full algorithms migrate into methods: main becomes a thin input/output shell.',
    explanationHi: 'Loop method me gaya; main sirf I/O.'
  },
  edgeCases: [], tags: ['methods', 'accumulation']
});

q({
  id: 'java-methods-l2-02-range-multiples', title: 'Multiples In A Window', level: 2, seq: 10, type: 'coding',
  objective: 'Count matches between bounds inside a method.', concept: 'A single pass from a to b with a % k == 0 filter.',
  statement: 'Define multiplesCount(a, b, k) returning how many integers in [a, b] are divisible by k. Read a, b, k (1 <= a <= b <= 1000, 1 <= k <= 100) on one line and print:\nCount: <n>',
  inputFormat: 'Three integers on one line.', outputFormat: 'Count: <n>', constraints: 'as stated', complexity: 'O(b - a)',
  starterCode: starter('        // loop a..b: if (i % k == 0) count++\n\n'),
  examples: [{ input: '5 20 4', output: 'Count: 4', explanation: '8, 12, 16, 20.' }],
  tests: [
    { input: '5 20 4', output: 'Count: 4', hidden: false },
    { input: '1 10 7', output: 'Count: 1', hidden: true },
    { input: '7 7 7', output: 'Count: 1', hidden: true }
  ],
  hints: [ 'The window bounds come from the first two parameters.', 'Divisibility: i % k == 0.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static int multiplesCount(int a, int b, int k) {\n        int count = 0;\n        for (int i = a; i <= b; i++) {\n            if (i % k == 0) count++;\n        }\n        return count;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt(), b = sc.nextInt(), k = sc.nextInt();\n        System.out.println("Count: " + multiplesCount(a, b, k));\n        sc.close();\n    }\n}',
    explanationEn: 'Three parameters shape one loop: where it starts, where it ends, and what it looks for.',
    explanationHi: 'Teen params loop ko control karte hain.'
  },
  edgeCases: [], tags: ['methods', 'counting']
});

q({
  id: 'java-methods-l2-03-overload-add', title: 'Overloaded add()', level: 2, seq: 11, type: 'coding',
  objective: 'Define two methods with the same name.', concept: 'Java picks the overload by parameter count/types.',
  statement: 'Define add(a, b) AND add(a, b, c) as two methods (same name, different parameter counts). Input: line 1 has two integers (print: S: <sum>), line 2 has one more integer (print: T: <sum of all three>).',
  inputFormat: 'Line 1: two integers. Line 2: one integer.', outputFormat: 'S: <v> then T: <v>.', constraints: '-1000 to 1000', complexity: 'O(1)',
  starterCode: starter('        // two add methods; call add(x, y) then add(x, y, z)\n\n'),
  examples: [{ input: '2 3\n4', output: 'S: 5\nT: 9', explanation: 'Two calls, two widths.' }],
  tests: [
    { input: '2 3\n4', output: 'S: 5\nT: 9', hidden: false },
    { input: '10 20\n30', output: 'S: 30\nT: 60', hidden: true },
    { input: '-5 -5\n0', output: 'S: -10\nT: -10', hidden: true }
  ],
  hints: [ 'Same method name, both static; the parameter lists differ.', 'The compiler matches the argument count to the right version.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static int add(int a, int b) {\n        return a + b;\n    }\n    public static int add(int a, int b, int c) {\n        return a + b + c;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int x = sc.nextInt(), y = sc.nextInt(), z = sc.nextInt();\n        System.out.println("S: " + add(x, y));\n        System.out.println("T: " + add(x, y, z));\n        sc.close();\n    }\n}',
    explanationEn: 'Overloading means one name, several signatures — resolution happens at compile time by matching arguments.',
    explanationHi: 'Ek naam, kai signatures; Compiler arg count se chunata hai.'
  },
  edgeCases: [], tags: ['methods', 'overloading']
});

q({
  id: 'java-methods-l2-04-perfect-number', title: 'Perfect Number Method', level: 2, seq: 12, type: 'coding',
  objective: 'Return a boolean from a checking method.', concept: 'sum of divisors (excluding n) equals n.',
  statement: 'Define isPerfect(n) returning true when the sum of all divisors of n (1..n/1; excluding n itself) equals n. Read n (1-10000) and print: Perfect when true, otherwise Not. (6 -> 1+2+3 = 6)',
  inputFormat: 'One integer.', outputFormat: 'Perfect or Not.', constraints: '1-10000', complexity: 'O(n)',
  starterCode: starter('        // try divisors 1..n-1? faster: up to n/2; sum == n\n\n'),
  examples: [{ input: '6', output: 'Perfect', explanation: '1+2+3 = 6.' }],
  tests: [
    { input: '6', output: 'Perfect', hidden: false },
    { input: '8', output: 'Not', hidden: true },
    { input: '28', output: 'Perfect', hidden: true }
  ],
  hints: [ 'Loop d from 1 to n/2: n % d == 0 adds to the sum.', 'The method returns the true/false verdict; main prints the word.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static boolean isPerfect(int n) {\n        int sum = 0;\n        for (int d = 1; d <= n / 2; d++) {\n            if (n % d == 0) sum += d;\n        }\n        return sum == n;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        System.out.println(isPerfect(n) ? "Perfect" : "Not");\n        sc.close();\n    }\n}',
    explanationEn: ' booleans are values: the method can return the result of one comparison directly. Proper divisors stop at n/2.',
    explanationHi: 'Method boolean return karta hai; divisors n/2 tak.'
  },
  edgeCases: [], tags: ['methods', 'boolean', 'divisors']
});

q({
  id: 'java-methods-l2-05-discount-method', title: 'Discount Method', level: 2, seq: 13, type: 'coding',
  objective: 'Do money math inside a reusable method.', concept: 'price - price * percent / 100 with integer rounding.',
  statement: 'Define discounted(price, percent) returning the price after cutting the given whole percent (integer division rounds down). Read price (0-100000) and percent (0-90) on one line; print:\nPay: <amount>',
  inputFormat: 'Two integers on one line.', outputFormat: 'Pay: <amount>', constraints: 'as stated', complexity: 'O(1)',
  starterCode: starter('        // return price - price * percent / 100\n\n'),
  examples: [{ input: '500 20', output: 'Pay: 400', explanation: '500 minus 20% (100) = 400.' }],
  tests: [
    { input: '500 20', output: 'Pay: 400', hidden: false },
    { input: '999 50', output: 'Pay: 500', hidden: true },
    { input: '300 0', output: 'Pay: 300', hidden: true }
  ],
  hints: [ 'Multiply before dividing keeps integer math simple.', 'percent = 0 means no change.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static int discounted(int price, int percent) {\n        return price - price * percent / 100;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int p = sc.nextInt(), pc = sc.nextInt();\n        System.out.println("Pay: " + discounted(p, pc));\n        sc.close();\n    }\n}',
    explanationEn: 'The formula lives in one place; reuse is just another call.',
    explanationHi: 'Formula ek jagah; call karke use.'
  },
  edgeCases: [], tags: ['methods', 'money']
});

q({
  id: 'java-methods-l2-06-strictly-increasing', title: 'Strictly Increasing', level: 2, seq: 14, type: 'coding',
  objective: 'Validate a triple inside one method.', concept: 'a < b && b < c both must hold.',
  statement: 'Define isIncreasing(a, b, c) returning true only when a < b AND b < c (strict). Read three integers (1-1000) on one line; print: Yes when strictly increasing, otherwise No.',
  inputFormat: 'Three integers on one line.', outputFormat: 'Yes or No.', constraints: '1-1000', complexity: 'O(1)',
  starterCode: starter('        // return (a < b && b < c)\n\n'),
  examples: [{ input: '2 5 9', output: 'Yes', explanation: '2 < 5 < 9.' }],
  tests: [
    { input: '2 5 9', output: 'Yes', hidden: false },
    { input: '2 2 3', output: 'No', hidden: true },
    { input: '9 5 2', output: 'No', hidden: true }
  ],
  hints: [ ' "== to" is not enough — strictly means no equality.', 'The && result can be returned directly.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static boolean isIncreasing(int a, int b, int c) {\n        return a < b && b < c;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt(), b = sc.nextInt(), c = sc.nextInt();\n        System.out.println(isIncreasing(a, b, c) ? "Yes" : "No");\n        sc.close();\n    }\n}',
    explanationEn: 'Return the boolean expression itself — it already IS the answer.',
    explanationHi: 'Expression ko hi return kar do.'
  },
  edgeCases: [], tags: ['methods', 'boolean', 'comparison']
});

q({
  id: 'java-methods-l2-07-hours-to-seconds', title: 'Clock Reducer', level: 2, seq: 15, type: 'coding',
  objective: 'Compose units through a method.', concept: 'h*3600 + m*60 as one computed return.',
  statement: 'Define toSeconds(h, m) converting hours and minutes to total seconds. Read h (0-23) and m (0-59) on one line; print:\nSec: <total>',
  inputFormat: 'Two integers on one line.', outputFormat: 'Sec: <total>', constraints: 'h 0-23; m 0-59', complexity: 'O(1)',
  starterCode: starter('        // return h * 3600 + m * 60\n\n'),
  examples: [{ input: '1 30', output: 'Sec: 5400', explanation: '3600 + 1800.' }],
  tests: [
    { input: '1 30', output: 'Sec: 5400', hidden: false },
    { input: '0 59', output: 'Sec: 3540', hidden: true },
    { input: '23 59', output: 'Sec: 86340', hidden: true }
  ],
  hints: [ 'Two unit conversions in one expression.', 'Seconds per hour: 3600; per minute: 60.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static int toSeconds(int h, int m) {\n        return h * 3600 + m * 60;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int h = sc.nextInt(), m = sc.nextInt();\n        System.out.println("Sec: " + toSeconds(h, m));\n        sc.close();\n    }\n}',
    explanationEn: 'Unit composition hides its arithmetic behind one name.',
    explanationHi: 'Formula method me; main sirf print.'
  },
  edgeCases: [], tags: ['methods', 'conversion']
});

q({
  id: 'java-methods-l3-01-gcd-euclid', title: 'Euclid gcd()', level: 3, seq: 16, type: 'coding',
  objective: 'Implement the classic algorithm in a method.', concept: 'gcd(a, b) = gcd(b, a % b) until b hits 0; a is then the answer.',
  statement: 'Define a method gcd(a, b) using Euclid\'s algorithm (while b != 0: t = a % b; a = b; b = t; then a is the GCD). Read two positive integers (1-2000000000) on one line and print:\nGCD: <v>',
  inputFormat: 'Two integers on one line.', outputFormat: 'GCD: <v>', constraints: '1-2000000000', complexity: 'O(log min)',
  starterCode: starter('        // while (b != 0) { t = a % b; a = b; b = t; } return a\n\n'),
  examples: [{ input: '48 18', output: 'GCD: 6', explanation: 'Steps: 48,18 -> 18,12 -> 12,6 -> 6,0.' }],
  tests: [
    { input: '48 18', output: 'GCD: 6', hidden: false },
    { input: '17 13', output: 'GCD: 1', hidden: true },
    { input: '100 100', output: 'GCD: 100', hidden: true }
  ],
  hints: [ 'A temp variable t holds the remainder before the reassignments.', 'b becoming 0 means a is the final GCD.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static long gcd(long a, long b) {\n        while (b != 0) {\n            long t = a % b;\n            a = b;\n            b = t;\n        }\n        return a;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        long a = sc.nextLong(), b = sc.nextLong();\n        System.out.println("GCD: " + gcd(a, b));\n        sc.close();\n    }\n}',
    explanationEn: 'Euclid replaces both values with (b, a mod b) each round; convergence is logarithmic — vastly better than a downward scan.',
    explanationHi: 'a,b = b, a%b; b zero hote hi a = GCD.'
  },
  edgeCases: [], tags: ['methods', 'gcd', 'algorithm']
});

q({
  id: 'java-methods-l3-02-manhattan-distance', title: 'Manhattan Distance', level: 3, seq: 17, type: 'coding',
  objective: 'Compose two abs values.', concept: '|x1 - x2| + |y1 - y2| — grid-block distance.',
  statement: 'Define dist(x1, y1, x2, y2) returning the Manhattan distance (sum of absolute differences on each axis; implement abs yourself or use Math.abs). Read four integers (-1000 to 1000) on one line; print:\nDist: <v>',
  inputFormat: 'Four integers on one line.', outputFormat: 'Dist: <v>', constraints: '-1000 to 1000', complexity: 'O(1)',
  starterCode: starter('        // return Math.abs(x1-x2) + Math.abs(y1-y2)\n\n'),
  examples: [{ input: '1 1 4 5', output: 'Dist: 7', explanation: '3 + 4.' }],
  tests: [
    { input: '1 1 4 5', output: 'Dist: 7', hidden: false },
    { input: '0 0 0 0', output: 'Dist: 0', hidden: true },
    { input: '-3 -4 2 6', output: 'Dist: 15', hidden: true }
  ],
  hints: [ 'Each axis contributes its own absolute gap.', 'Method inside a method: dist can call abs-like logic or Math.abs.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static int dist(int x1, int y1, int x2, int y2) {\n        return Math.abs(x1 - x2) + Math.abs(y1 - y2);\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int x1 = sc.nextInt(), y1 = sc.nextInt(), x2 = sc.nextInt(), y2 = sc.nextInt();\n        System.out.println("Dist: " + dist(x1, y1, x2, y2));\n        sc.close();\n    }\n}',
    explanationEn: 'Iterating calls: dist leans on abs semantics per axis, showing methods reusing other library methods.',
    explanationHi: 'Dono axis ke abs jod do.'
  },
  edgeCases: [], tags: ['methods', 'distance']
});

q({
  id: 'java-methods-l3-03-digit-to-word', title: 'Digit Words', level: 3, seq: 18, type: 'coding',
  objective: 'Map values inside a switch-method.', concept: 'A method can wrap switch selection: word(n).',
  statement: 'Define word(n) returning the English word of digit n: ("Zero","One","Two","Three","Four","Five","Six","Seven","Eight","Nine"). Read an integer (-9 to 99). If it is a single digit 0-9, print that word; anything else prints Invalid. Use the method + switch inside it.',
  inputFormat: 'One integer.', outputFormat: 'The word or Invalid.', constraints: '-9 to 99', complexity: 'O(1)',
  starterCode: starter('        // String word(int n) { switch (n) { case 0: return "Zero"; ... } }\n\n'),
  examples: [{ input: '8', output: 'Eight', explanation: 'Single digit mapping.' }],
  tests: [
    { input: '8', output: 'Eight', hidden: false },
    { input: '0', output: 'Zero', hidden: true },
    { input: '12', output: 'Invalid', hidden: true }
  ],
  hints: [ 'Cases can return directly — break is unnecessary when every branch returns.', 'Guard before the method call, or return "Invalid" from default.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static String word(int n) {\n        switch (n) {\n            case 0: return "Zero";\n            case 1: return "One";\n            case 2: return "Two";\n            case 3: return "Three";\n            case 4: return "Four";\n            case 5: return "Five";\n            case 6: return "Six";\n            case 7: return "Seven";\n            case 8: return "Eight";\n            case 9: return "Nine";\n            default: return "Invalid";\n        }\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        System.out.println(word(n));\n        sc.close();\n    }\n}',
    explanationEn: 'Every case returns, so default covers 10-99 and negatives: a clean method-as-mapping-table.',
    explanationHi: 'Case return karte hain; default = invalid.'
  },
  edgeCases: [], tags: ['methods', 'switch', 'mapping']
});

q({
  id: 'java-methods-l3-04-total-and-peak', title: 'Total & Peak via Methods', level: 3, seq: 19, type: 'coding',
  objective: 'Pass arrays between methods.', concept: 'int[] is a legal parameter type; several methods can scan the same array.',
  statement: 'Read n (1-1000) and n integers into an array. Define total(int[] arr) returning the sum, and peak(int[] arr) returning the largest value. Use both and print:\nTotal: <sum>\nPeak: <largest>',
  inputFormat: 'Line 1: n. Line 2: n integers.', outputFormat: 'Two labelled lines.', constraints: 'values -1000..1000', complexity: 'O(n)',
  starterCode: starter('        // int total(int[] a) {...} int peak(int[] a) {...}; call both\n\n'),
  examples: [{ input: '4\n5 12 3 9', output: 'Total: 29\nPeak: 12', explanation: 'Sum 5+12+3+9; max 12.' }],
  tests: [
    { input: '4\n5 12 3 9', output: 'Total: 29\nPeak: 12', hidden: false },
    { input: '2\n-7 -3', output: 'Total: -10\nPeak: -3', hidden: true },
    { input: '1\n8', output: 'Total: 8\nPeak: 8', hidden: true }
  ],
  hints: [ 'Two methods, same int[] parameter, different jobs.', 'peak seeds with arr[0] like the array-max exercise.', 'Methods receive the array; original data stays shared.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static int total(int[] arr) {\n        int s = 0;\n        for (int v : arr) s += v;\n        return s;\n    }\n    public static int peak(int[] arr) {\n        int best = arr[0];\n        for (int i = 1; i < arr.length; i++) {\n            if (arr[i] > best) best = arr[i];\n        }\n        return best;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] arr = new int[n];\n        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();\n        System.out.println("Total: " + total(arr));\n        System.out.println("Peak: " + peak(arr));\n        sc.close();\n    }\n}',
    explanationEn: 'Arrays pass by reference into methods: total and peak independently walk the same storage.',
    explanationHi: 'Array method ko pass; dono scan karte hain same data.'
  },
  edgeCases: [], tags: ['methods', 'arrays', 'composition']
});

q({
  id: 'java-methods-l3-05-lcm-via-gcd', title: 'LCM From the gcd', level: 3, seq: 20, type: 'coding',
  objective: 'Build one method on top of another.', concept: 'LCM(a,b) = a / gcd(a,b) * b.',
  statement: 'Keep a method gcd(a, b) (Euclid) and define lcm(a, b) that uses it: lcm = a / gcd(a, b) * b. Read two positive integers (1-1000) on one line and print:\nLCM: <v>',
  inputFormat: 'Two integers on one line.', outputFormat: 'LCM: <v>', constraints: '1-1000', complexity: 'O(log min)',
  starterCode: starter('        // int g = gcd(a, b); return a / g * b\n\n'),
  examples: [{ input: '4 6', output: 'LCM: 12', explanation: 'Smallest number both divide.' }],
  tests: [
    { input: '4 6', output: 'LCM: 12', hidden: false },
    { input: '7 13', output: 'LCM: 91', hidden: true },
    { input: '10 10', output: 'LCM: 10', hidden: true }
  ],
  hints: [ 'Divide FIRST (a / g), then multiply, to stay in safe integer range.', 'Equal numbers have LCM = themselves.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static int gcd(int a, int b) {\n        while (b != 0) {\n            int t = a % b;\n            a = b;\n            b = t;\n        }\n        return a;\n    }\n    public static int lcm(int a, int b) {\n        return a / gcd(a, b) * b;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt(), b = sc.nextInt();\n        System.out.println("LCM: " + lcm(a, b));\n        sc.close();\n    }\n}',
    explanationEn: 'Method composition: lcm stands on gcd\'s shoulders — layered abstractions are the point of methods.',
    explanationHi: 'Pehle divide phir multiply — method ke upar method.'
  },
  edgeCases: [], tags: ['methods', 'lcm', 'composition']
});

/* ---------- emit ---------- */
const data = {
  language: 'java',
  topic: { id: 'java-methods', name: 'Methods', description: 'Static methods: parameters, returns, booleans, void actions, overloading, and composition (gcd/lcm, arrays as parameters).', sort_order: 11 },
  questions
};
const out = path.join(__dirname, '..', 'java', 'methods.json');
fs.writeFileSync(out, JSON.stringify(data, null, 1));
const counts = {};
questions.forEach((x) => { counts[x.level] = (counts[x.level] || 0) + 1; });
console.log('WROTE', out, '| questions:', questions.length, '| by level:', JSON.stringify(counts));
