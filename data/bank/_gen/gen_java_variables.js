'use strict';
/* Generator for data/bank/java/variables.json — authored content, guaranteed-valid JSON output. */
const fs = require('fs');
const path = require('path');

const START = "import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n";
const END = "        sc.close();\n    }\n}";

function starter(body) {
  return START + body + END;
}

const questions = [];
function q(spec) { questions.push(spec); }

/* ---------------- LEVEL 1 ---------------- */
q({
  id: 'java-variables-l1-01-greeting', title: 'First Greeting', level: 1, seq: 1, type: 'coding',
  objective: 'Declare a String variable and print it — your very first program.',
  concept: 'String literals live in double quotes; variables store reusable values; System.out.println prints one line.',
  statement: 'Print the exact line:  Hello, Programming Logic Trainer!  (one exclamation mark, one space after the comma). No input is taken.',
  inputFormat: 'No input.', outputFormat: 'The greeting line exactly as shown.', constraints: 'Output must match exactly.',
  complexity: 'O(1)',
  starterCode: starter('        // Print the greeting line\n\n'),
  examples: [{ input: 'No input', output: 'Hello, Programming Logic Trainer!', explanation: 'A single println writes the line.' }],
  tests: [{ input: '', output: 'Hello, Programming Logic Trainer!', hidden: false }],
  hints: [
    'Every Java program needs a class and a main method — they are already there in the starter code.',
    'Use System.out.println("...") — the text goes inside double quotes exactly as it should appear.'
  ],
  solution: {
    code: 'public class Main {\n    public static void main(String[] args) {\n        String greeting = "Hello, Programming Logic Trainer!";\n        System.out.println(greeting);\n    }\n}',
    explanationEn: 'We store the text in a String variable to practise declaring variables, then print it. Keeping the value in a variable is useful whenever the same text is used again.',
    explanationHi: 'Hum pehle text ko String variable me store karte hain, phir print karte hain. Variable me rakho, phir wahi value dobara use kar sakte hain.'
  },
  edgeCases: ['Output must not include quotes.'],
  tags: ['hello-world', 'string', 'print']
});

q({
  id: 'java-variables-l1-02-age-in-months', title: 'Age in Months', level: 1, seq: 2, type: 'coding',
  objective: 'Read an int with Scanner and compute a simple conversion.',
  concept: 'Scanner.nextInt() reads an integer; arithmetic on ints produces ints; one completed year = 12 months.',
  statement: 'Read the age of a person in whole years and print the age in completed months (years multiplied by 12).',
  inputFormat: 'A single integer: years (1 to 130).', outputFormat: 'An integer — the completed months.', constraints: '1 <= years <= 130',
  complexity: 'O(1)',
  starterCode: starter('        // read years and print completed months\n\n'),
  examples: [{ input: '19', output: '228', explanation: '19 * 12 = 228' }],
  tests: [
    { input: '19', output: '228', hidden: false },
    { input: '1', output: '12', hidden: true },
    { input: '45', output: '540', hidden: true },
    { input: '130', output: '1560', hidden: true }
  ],
  hints: [
    'Create a Scanner: Scanner sc = new Scanner(System.in); then read with sc.nextInt().',
    'Months per year is 12 — multiply and store the result in an int variable, then print it.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int years = sc.nextInt();\n        int months = years * 12;\n        System.out.println(months);\n        sc.close();\n    }\n}',
    explanationEn: 'We read years with nextInt, multiply by 12 and print. Keeping the product in a variable named months keeps the code self-explanatory.',
    explanationHi: 'Scanner se years padhte hain, phir months = years * 12 nikalta hai. 1 saal = 12 mahine.'
  },
  edgeCases: [],
  tags: ['scanner', 'int', 'multiplication']
});

q({
  id: 'java-variables-l1-03-sum-of-two', title: 'Sum of Two Numbers', level: 1, seq: 3, type: 'coding',
  objective: 'Store two inputs in named variables and add them.',
  concept: 'Two nextInt calls fill two variables; the sum is stored in a third variable before printing.',
  statement: 'Read two integers and print their sum.',
  inputFormat: 'Two integers on one line separated by a space: a b', outputFormat: 'Their sum as an integer.', constraints: '-100000 <= a, b <= 100000',
  complexity: 'O(1)',
  starterCode: starter('        // read a and b, then print a + b\n\n'),
  examples: [{ input: '7 5', output: '12', explanation: '7 + 5 = 12' }],
  tests: [
    { input: '7 5', output: '12', hidden: false },
    { input: '-3 9', output: '6', hidden: true },
    { input: '100000 100000', output: '200000', hidden: true },
    { input: '0 0', output: '0', hidden: true }
  ],
  hints: [
    'nextInt() skips spaces and newlines automatically, so two nextInt calls read 7 then 5.',
    'int sum = a + b; then println(sum).'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt();\n        int b = sc.nextInt();\n        int sum = a + b;\n        System.out.println(sum);\n        sc.close();\n    }\n}',
    explanationEn: 'We read the two numbers into a and b, store their sum in a variable (clear and reusable), and print it. Within these limits the sum cannot overflow int.',
    explanationHi: 'Do numbers a aur b me padhte hain, inka sum ek variable me store karke print karte hain. Iinta range ke andar rahega.'
  },
  edgeCases: ['Works with negatives and with a zero sum.'],
  tags: ['scanner', 'addition']
});

q({
  id: 'java-variables-l1-04-rectangle-area', title: 'Rectangle Area', level: 1, seq: 4, type: 'coding',
  objective: 'Multiply two integer inputs.',
  concept: 'Area = length * breadth for rectangles.',
  statement: 'Read the length and breadth of a rectangle (integers) and print its area.',
  inputFormat: 'Two integers: length breadth', outputFormat: 'One integer — the area.', constraints: '1 <= length, breadth <= 30000',
  complexity: 'O(1)',
  starterCode: starter('        // compute area = length * breadth\n\n'),
  examples: [{ input: '4 5', output: '20', explanation: '4 * 5 = 20' }],
  tests: [
    { input: '4 5', output: '20', hidden: false },
    { input: '1 1', output: '1', hidden: true },
    { input:'30000 30000', output: '900000000', hidden: true },
    { input: '7 12', output: '84', hidden: true }
  ],
  hints: [
    'Read both values with nextInt().',
    'Area is length multiplied by breadth — use * for multiplication.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int length = sc.nextInt();\n        int breadth = sc.nextInt();\n        int area = length * breadth;\n        System.out.println(area);\n        sc.close();\n    }\n}',
    explanationEn: 'Multiplication uses the * operator. Naming variables length and breadth makes the formula read like the maths: area = length * breadth.',
    explanationHi: '* operator multiplication ke liye hai. Variables ke naam se formula waisa hi padhta hai.'
  },
  edgeCases: ['Largest inputs 30000*30000 = 900000000 still fits int (max 2147483647).'],
  tags: ['multiplication', 'geometry']
});

q({
  id: 'java-variables-l1-05-simple-interest', title: 'Simple Interest', level: 1, seq: 5, type: 'coding',
  objective: 'Combine multiplication and division in one expression carefully.',
  concept: 'SI = (P * R * T) / 100. Integer division discards the fraction; the intermediate product can exceed int range, so long is safer.',
  statement: 'Read principal (int), rate (int, percent) and time (int). Print the simple interest as a whole number: (P * R * T) / 100 using integer division.',
  inputFormat: 'Three integers: p r t', outputFormat: 'One integer — simple interest (integer division).', constraints: '1 <= p <= 100000, 1 <= r <= 15, 1 <= t <= 10',
  complexity: 'O(1)',
  starterCode: starter('        // interest = p * r * t / 100\n\n'),
  examples: [{ input: '10000 10 2', output: '2000', explanation: '10000*10*2 = 200000; 200000/100 = 2000' }],
  tests: [
    { input: '10000 10 2', output: '2000', hidden: false },
    { input: '5000 3 4', output: '600', hidden: true },
    { input: '12345 5 7', output: '4320', hidden: true },
    { input: '1 1 1', output: '0', hidden: true }
  ],
  hints: [
    'Compute the product p * r * t first — it can be as large as 15,000,000,000 which OVERFLOWS int (max ~2.1 billion).',
    'Cast one operand to long before multiplying: (long) p * r * t — then divide by 100.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int p = sc.nextInt();\n        int r = sc.nextInt();\n        int t = sc.nextInt();\n        long product = (long) p * r * t;\n        long interest = product / 100;\n        System.out.println(interest);\n        sc.close();\n    }\n}',
    explanationEn: 'The product of three ints can exceed int range, so we cast one operand to long BEFORE multiplying: (long) p * r * t. Then dividing by 100 uses long arithmetic and keeps precision for our limits.',
    explanationHi: 'Teen int ka product int limit se bahar ja sakta hai, isliye multiply karne se PEHLE (long) cast lagate hain. Phir 100 se divide.'
  },
  edgeCases: ['1 1 1 -> product 1, interest 0 (integer division truncates).'],
  tags: ['long-cast', 'overflow', 'integer-division']
});

q({
  id: 'java-variables-l1-06-average-marks', title: 'Average of Three Marks', level: 1, seq: 6, type: 'coding',
  objective: 'Add three ints and print their decimal average with two places.',
  concept: 'Integer division would destroy the fraction, so dividing by the double literal 3.0 forces decimal arithmetic; printf(\'%.2f\') shows two decimals.',
  statement: 'Read three integer marks (each 0-100). Print their average with exactly 2 decimal places using printf("%02.2... — use format "%.2f".',
  inputFormat: 'Three integers: m1 m2 m3', outputFormat: 'Average with exactly two decimals.', constraints: '0 <= m <= 100',
  complexity: 'O(1)',
  starterCode: starter('        // average = (m1 + m2 + m3) / 3.0 — printf with %.2f\n\n'),
  examples: [{ input: '80 90 85', output: '85.00', explanation: '(80+90+85)=255; 255/3=85.00' }],
  tests: [
    { input: '80 90 85', output: '85.00', hidden: false },
    { input: '75 85 88', output: '82.67', hidden: true },
    { input: '0 0 0', output: '0.00', hidden: true },
    { input: '100 100 99', output: '99.67', hidden: true }
  ],
  hints: [
    'printf("%.2f", value) prints with two decimals and rounds to nearest.',
    'Dividing 252/3 with ints gives 84 — the .0 dies. Write (m1 + m2 + m3) / 3.0 to keep decimals.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int m1 = sc.nextInt();\n        int m2 = sc.nextInt();\n        int m3 = sc.nextInt();\n        double average = (m1 + m2 + m3) / 3.0;\n        System.out.printf("%.2f", average);\n        sc.close();\n    }\n}',
    explanationEn: 'The sum stays int, but dividing by the double literal 3.0 forces the whole expression to be evaluated as double, preserving the fraction. printf("%.2f") fixes the visible decimal places.',
    explanationHi: '3.0 (double) se divide karne ke baad result double banta hai, decimal bachta hai. printf("%.2f") exact 2 decimals dikhata hai.'
  },
  edgeCases: ['82.6666... prints as 82.67 (rounds).'],
  tags: ['double-cast', 'printf', 'rounding']
});

q({
  id: 'java-variables-l1-07-swap-two', title: 'Swap Two Numbers', level: 1, seq: 7, type: 'coding',
  objective: 'Use a third variable to exchange two values.',
  concept: 'Swapping needs a temporary variable: temp = a; a = b; b = temp.',
  statement: 'Read two integers a and b. After swapping their values, print two lines exactly:\nFirst: <new-a>\nSecond: <new-b>\nwhere new-a is the original b and new-b is the original a.',
  inputFormat: 'Two integers: a b', outputFormat: 'Two lines exactly as described (one space after each colon).', constraints: '-1000 <= a, b <= 1000',
  complexity: 'O(1)',
  starterCode: starter('        // swap a and b using a temp variable, then print\n\n'),
  examples: [{ input: '10 20', output: 'First: 20\nSecond: 10', explanation: 'Values are exchanged.' }],
  tests: [
    { input: '10 20', output: 'First: 20\nSecond: 10', hidden: false },
    { input: '5 5', output: 'First: 5\nSecond: 5', hidden: true },
    { input: '-1 100', output: 'First: 100\nSecond: -1', hidden: true }
  ],
  hints: [
    'Direct copy a = b destroys the old a — store it first in temp.',
    'Print exactly "First: " then value, then "Second: " and the other value — mind the single spaces.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt();\n        int b = sc.nextInt();\n        int temp = a;\n        a = b;\n        b = temp;\n        System.out.println("First: " + a);\n        System.out.println("Second: " + b);\n        sc.close();\n    }\n}',
    explanationEn: 'After a = b, the original a is gone — so temp kept it safe first. After three assignments, a holds the old b and b holds the old a.',
    explanationHi: 'a = b karne se purana a chala jata hai, isliye pehle temp me rakhte hain. Baad me a me pehli b value aur b me pehli a value aa jaati hai.'
  },
  edgeCases: ['Equal values are fine.'],
  tags: ['swap', 'temp-variable']
});

q({
  id: 'java-variables-l1-08-circle-area', title: 'Area of a Circle', level: 1, seq: 8, type: 'coding',
  objective: 'Read a double and apply a formula with a constant.',
  concept: 'Area = PI * r * r; Math.PI is precise (~15 digits); printed precision is controlled by %.3f.',
  statement: 'Read the radius of a circle as a decimal number and print the area using Math.PI with exactly three decimals.',
  inputFormat: 'One decimal number r (0 < r <= 100).', outputFormat: 'Area with exactly three decimals.', constraints: '0 < r <= 100',
  complexity: 'O(1)',
  starterCode: starter('        // area = Math.PI * r * r, printf %.3f\n\n'),
  examples: [{ input: '2', output: '12.566', explanation: 'PI*4 = 12.5663706...; rounds to 12.566' }],
  tests: [
    { input: '2', output: '12.566', hidden: false },
    { input: '1', output: '3.142', hidden: true },
    { input: '10', output: '314.159', hidden: true },
    { input: '0.5', output: '0.785', hidden: true }
  ],
  hints: [
    'Read a decimal with sc.nextDouble().',
    'Math.PI is a built-in double constant — write Math.PI * r * r and print with %.3f.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        double r = sc.nextDouble();\n        double area = Math.PI * r * r;\n        System.out.printf("%.3f", area);\n        sc.close();\n    }\n}',
    explanationEn: 'Math.PI has about 15 digits of precision; the printf format controls what the user sees. r * r squares the radius cleanly.',
    explanationHi: 'Math.PI bahut precise hota hai — 3.14 mat likho. printf se sirf 3 decimals dikhte hain.'
  },
  edgeCases: [],
  tags: ['double', 'math-pi', 'printf']
});

q({
  id: 'java-variables-l2-01-celsius-to-fahrenheit', title: 'Celsius to Fahrenheit', level: 2, seq: 9, type: 'coding',
  objective: 'Apply a real formula with casting and decimals.',
  concept: 'F = C * 9/5 + 32. Multiplying by 9.0 forces decimal division; %.2f formats the answer.',
  statement: 'Read a temperature in Celsius (may be negative or decimal) and print the equivalent in Fahrenheit with exactly two decimals.',
  inputFormat: 'One decimal number C (-50 <= C <= 100).', outputFormat: 'Fahrenheit with exactly two decimals.', constraints: '-50 <= C <= 100',
  complexity: 'O(1)',
  starterCode: starter('        // F = C * 9.0/5 + 32\n\n'),
  examples: [{ input: '36.6', output: '97.88', explanation: '36.6*1.8 = 65.88; +32 = 97.88' }],
  tests: [
    { input: '36.6', output: '97.88', hidden: false },
    { input: '0', output: '32.00', hidden: true },
    { input: '100', output: '212.00', hidden: true },
    { input: '-40', output: '-40.00', hidden: true }
  ],
  hints: [
    'If you write C * 9 / 5 all arithmetic is integer — the .6 part dies. Multiply by 9.0 to switch to double.',
    '32 is added AFTER the division: (C * 9.0 / 5) + 32.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        double c = sc.nextDouble();\n        double f = c * 9.0 / 5 + 32;\n        System.out.printf("%.2f", f);\n        sc.close();\n    }\n}',
    explanationEn: '9.0 makes the division floating-point: 9.0/5 = 1.8. printf("%.2f") rounds to two decimals. At -40 both scales agree, a fun sanity check.',
    explanationHi: '9.0 likhne se division double hota hai (9.0/5 = 1.8). printf("%.2f") do decimals deta hai. -40 par dono scale barabar!'
  },
  edgeCases: ['-40 converts to -40.00.'],
  tags: ['formula', 'casting', 'printf']
});

q({
  id: 'java-variables-l2-02-km-to-miles', title: 'Kilometres to Miles', level: 2, seq: 10, type: 'coding',
  objective: 'Convert units with a fixed factor and print controlled precision.',
  concept: '1 mile = 1.609344 km, so miles = km / 1.609344. final constants document the factor and prevent accidental edits.',
  statement: 'Read a distance in kilometres (decimal) and print the same distance in miles. Use the factor 1 mile = 1.609344 km. Output with exactly 2 decimals.',
  inputFormat: 'One decimal number km (0 <= km <= 100000).', outputFormat: 'Miles with exactly two decimals.', constraints: '0 <= km <= 100000',
  complexity: 'O(1)',
  starterCode: starter('        // miles = km / 1.609344\n\n'),
  examples: [{ input: '100', output: '62.14', explanation: '100/1.609344 = 62.137119... -> 62.14' }],
  tests: [
    { input: '100', output: '62.14', hidden: false },
    { input: '0', output: '0.00', hidden: true },
    { input: '42.195', output: '26.22', hidden: true },
    { input: '5', output: '3.11', hidden: true }
  ],
  hints: [
    'Divide kilometres by the factor — multiplying by it would scale the wrong way.',
    'Write the constant with full precision: 1.609344, and use %.2f.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        double km = sc.nextDouble();\n        final double KM_PER_MILE = 1.609344;\n        double miles = km / KM_PER_MILE;\n        System.out.printf("%.2f", miles);\n        sc.close();\n    }\n}',
    explanationEn: 'final marks the factor as a constant — it cannot be reassigned later by accident, and the name KM_PER_MILE explains the meaning.',
    explanationHi: 'final keyword se factor constant banta hai (galti se change nahi hoga). Naam meaning batata hai.'
  },
  edgeCases: [],
  tags: ['final', 'unit-conversion', 'printf']
});

q({
  id: 'java-variables-l2-03-int-to-double', title: 'Type Conversion Chain', level: 2, seq: 11, type: 'coding',
  objective: 'See the difference between implicit widening and casting.',
  concept: 'int -> double is implicit (widening, no loss); double -> int needs a cast and TRUNCATES the fraction.',
  statement: 'Read one integer n. Print two lines:\nLine 1: the value as a double (13 prints 13.0)\nLine 2: n divided by 4 as an integer with the fraction discarded (13/4 -> 3)',
  inputFormat: 'One integer n (0 <= n <= 1000).', outputFormat: 'Line 1: double view (one decimal). Line 2: truncated n/4 as integer.', constraints: '0 <= n <= 1000',
  complexity: 'O(1)',
  starterCode: starter('        // widen to double, then integer division\n\n'),
  examples: [{ input: '13', output: '13.0\n3', explanation: 'Widening shows 13.0; 13/4 with ints = 3' }],
  tests: [
    { input: '13', output: '13.0\n3', hidden: false },
    { input: '4', output: '4.0\n1', hidden: true },
    { input: '9', output: '9.0\n2', hidden: true },
    { input: '0', output: '0.0\n0', hidden: true }
  ],
  hints: [
    'System.out.println((double) n) prints n with .0 — widening needs no cast, we write it explicitly for clarity.',
    'n / 4 with two ints already truncates (13/4 = 3). That is exactly what line 2 wants.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        System.out.println((double) n);\n        System.out.println(n / 4);\n        sc.close();\n    }\n}',
    explanationEn: '(double) n widens 13 to 13.0 — no data loss. n/4 with two ints performs integer division: the remainder is discarded, so 13/4 = 3.',
    explanationHi: '(double) n widening hai — 13 becomes 13.0. n/4 dono int ho to remainder discard hota hai (13/4=3).'
  },
  edgeCases: [],
  tags: ['casting', 'widening', 'truncation']
});

q({
  id: 'java-variables-l2-04-div-remainder', title: 'Division & Remainder', level: 2, seq: 12, type: 'coding',
  objective: 'Use the % operator and understand its result.',
  concept: 'a/b is the quotient; a%b is what is left over (both ints).',
  statement: 'Read two non-negative integers a and b (b >= 1). Print two lines exactly:\nQuotient: <a/b>\nRemainder: <a%b>',
  inputFormat: 'Two integers: a b (0 <= a, 1 <= b <= 100000)', outputFormat: 'Two lines with labels and a single space after each colon.', constraints: '0 <= a <= 100000, 1 <= b <= 100000',
  complexity: 'O(1)',
  starterCode: starter('        // quotient and remainder\n\n'),
  examples: [{ input: '17 5', output: 'Quotient: 3\nRemainder: 2', explanation: '17 = 5*3 + 2' }],
  tests: [
    { input: '17 5', output: 'Quotient: 3\nRemainder: 2', hidden: false },
    { input: '20 5', output: 'Quotient: 4\nRemainder: 0', hidden: true },
    { input: '0 7', output: 'Quotient: 0\nRemainder: 0', hidden: true },
    { input: '99999 2', output: 'Quotient: 49999\nRemainder: 1', hidden: true }
  ],
  hints: [
    'Operators: / gives the quotient, % gives the remainder.',
    'The words "Quotient: " and "Remainder: " are part of the output — one space after each colon.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt();\n        int b = sc.nextInt();\n        System.out.println("Quotient: " + (a / b));\n        System.out.println("Remainder: " + (a % b));\n        sc.close();\n    }\n}',
    explanationEn: '% is the modulus (remainder) operator. Parentheses around (a / b) and (a % b) make the arithmetic happen first; string concatenation otherwise binds tightly.',
    explanationHi: '% modulus operator hai. String + arithmetic me parentheses lagao taaki pehle calculation ho.'
  },
  edgeCases: ['b is never 0 here — division by zero would crash with ArithmeticException.'],
  tags: ['modulo', 'division']
});

q({
  id: 'java-variables-l2-05-marks-percentage', title: 'Marks Percentage', level: 2, seq: 13, type: 'coding',
  objective: 'Compose division with 100.0 and format a percent value.',
  concept: 'percentage = obtained * 100.0 / total — dividing obtained/total as ints destroys the fraction first.',
  statement: 'Read obtained marks (int) and total marks (int). Print the percentage with exactly two decimals (no % sign).',
  inputFormat: 'Two integers: obtained total (0 <= obtained <= total <= 1000)', outputFormat: 'Percentage with two decimals.', constraints: '0 <= obtained <= total <= 1000',
  complexity: 'O(1)',
  starterCode: starter('        // percentage = obtained * 100.0 / total\n\n'),
  examples: [{ input: '425 500', output: '85.00', explanation: '425/500 = 0.85 -> 85.00' }],
  tests: [
    { input: '425 500', output: '85.00', hidden: false },
    { input: '1 3', output: '33.33', hidden: true },
    { input: '0 100', output: '0.00', hidden: true },
    { input: '1000 1000', output: '100.00', hidden: true }
  ],
  hints: [
    'obtained / total with ints is 0 whenever obtained < total — multiply obtained by 100.0 FIRST.',
    '100.0 (with .0) forces double arithmetic for the whole expression.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int obtained = sc.nextInt();\n        int total = sc.nextInt();\n        double percentage = obtained * 100.0 / total;\n        System.out.printf("%.2f", percentage);\n        sc.close();\n    }\n}',
    explanationEn: 'Multiplying by 100.0 before dividing turns the whole expression into double arithmetic — this avoids the classic beginner bug where 425/500 evaluates to 0.',
    explanationHi: 'Pehle 100.0 se multiply to poora expression double me chalta hai — warna 425/500 = 0 (classic bug).'
  },
  edgeCases: [],
  tags: ['double-cast', 'percentage']
});

q({
  id: 'java-variables-l2-06-string-concat', title: 'Greeting Card Line', level: 2, seq: 14, type: 'coding',
  objective: 'Mix strings and numbers in one printed line.',
  concept: 'The + operator concatenates when one side is a String — ints are converted automatically.',
  statement: 'Read a name (a single word) and an age (integer). Print exactly:\nHello <name>, you are <age> years old.\nKeep spaces and punctuation exact.',
  inputFormat: 'Line 1: a word. Line 2: an integer.', outputFormat: 'One greeting line.', constraints: '1 <= name length <= 30, 1 <= age <= 120',
  complexity: 'O(1)',
  starterCode: starter('        // name with next(), age with nextInt(); combine with +\n\n'),
  examples: [{ input: 'Riya\n12', output: 'Hello Riya, you are 12 years old.', explanation: 'Concatenation joins the exact pieces.' }],
  tests: [
    { input: 'Riya\n12', output: 'Hello Riya, you are 12 years old.', hidden: false },
    { input: 'Amit\n25', output: 'Hello Amit, you are 25 years old.', hidden: true },
    { input: 'X\n1', output: 'Hello X, you are 1 years old.', hidden: true }
  ],
  hints: [
    'sc.next() reads one word (till whitespace) — perfect for a single-word name.',
    'Mind the exact punctuation: comma right after the name, full stop at the end.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String name = sc.next();\n        int age = sc.nextInt();\n        System.out.println("Hello " + name + ", you are " + age + " years old.");\n        sc.close();\n    }\n}',
    explanationEn: 'Each + joins string pieces; the int age is turned into text automatically. next() reads one whitespace-delimited token, so single-word names are safe.',
    explanationHi: '+ string jodta hai; int khud text ban jata hai. next() ek shabd padhta hai.'
  },
  edgeCases: [],
  tags: ['string', 'concatenation', 'scanner']
});

q({
  id: 'java-variables-l2-07-circumference', title: 'Circumference with final PI', level: 2, seq: 15, type: 'coding',
  objective: 'Use a final constant inside a formula.',
  concept: 'Circumference = 2 * PI * r; declaring constants with final documents intent.',
  statement: 'Read the radius (decimal). Print the circumference 2 * Math.PI * r with exactly three decimals.',
  inputFormat: 'One decimal r (0 < r <= 1000).', outputFormat: 'Circumference with three decimals.', constraints: '0 < r <= 1000',
  complexity: 'O(1)',
  starterCode: starter('        // c = 2 * Math.PI * r, printf %.3f\n\n'),
  examples: [{ input: '7', output: '43.982', explanation: '2*PI*7 = 43.982297... -> 43.982' }],
  tests: [
    { input: '7', output: '43.982', hidden: false },
    { input: '1', output: '6.283', hidden: true },
    { input: '0.1', output: '0.628', hidden: true },
    { input: '1000', output: '6283.185', hidden: true }
  ],
  hints: [
    'Multiply the three pieces: 2 * Math.PI * r.',
    '%.3f rounds to three decimals — 6.2834... becomes 6.283. Wait, that is %.3f of 2*PI = 6.2831...'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        double r = sc.nextDouble();\n        final double PI = Math.PI;\n        double circumference = 2 * PI * r;\n        System.out.printf("%.3f", circumference);\n        sc.close();\n    }\n}',
    explanationEn: 'Assigning Math.PI to a final local variable named PI is a common readable pattern. All operands become double, so precision holds.',
    explanationHi: 'Math.PI ko final variable me rakho, formula natural padhta hai. Sab double me hota hai.'
  },
  edgeCases: [],
  tags: ['final', 'formula', 'printf']
});

q({
  id: 'java-variables-l3-01-compound-interest', title: 'Compound Interest Amount', level: 3, seq: 16, type: 'coding',
  objective: 'Apply powers with Math.pow in a financial formula.',
  concept: 'A = P * (1 + r/100)^n. Math.pow(base, exponent) computes powers; n = 0 gives 1 (the principal itself).',
  statement: 'Read principal P (decimal), annual rate r (decimal percent) and years n (integer). Print the final AMOUNT (not just the interest) with exactly two decimals.',
  inputFormat: 'Three values: P r n (0 < P <= 1000000000, 0 <= r <= 100, 0 <= n <= 50)', outputFormat: 'Amount with two decimals.', constraints: 'as stated',
  complexity: 'O(log n)',
  starterCode: starter('        // amount = P * Math.pow(1 + r/100.0, n)\n\n'),
  examples: [{ input: '1000 10 2', output: '1210.00', explanation: '1000*1.1=1100; *1.1=1210' }],
  tests: [
    { input: '1000 10 2', output: '1210.00', hidden: false },
    { input: '1000 10 0', output: '1000.00', hidden: true },
    { input: '5000 7.5 3', output: '6211.48', hidden: true },
    { input: '1 100 2', output: '4.00', hidden: true }
  ],
  hints: [
    'r/100 must be r/100.0 — with ints 10/100 is 0 and the amount would equal P.',
    'Math.pow(1 + r/100.0, n) returns the power; multiply by P and printf("%.2f").'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        double p = sc.nextDouble();\n        double r = sc.nextDouble();\n        int n = sc.nextInt();\n        double amount = p * Math.pow(1 + r / 100.0, n);\n        System.out.printf("%.2f", amount);\n        sc.close();\n    }\n}',
    explanationEn: '100.0 keeps the rate fractional (0.075 for 7.5%). Math.pow handles the n-th power; with n = 0 the power is 1, so the amount equals the principal.',
    explanationHi: '100.0 se rate decimal ban jata hai. Math.pow power nikalta hai; n=0 to pow=1, amount = principal.'
  },
  edgeCases: [],
  tags: ['math-pow', 'finance', 'double']
});

q({
  id: 'java-variables-l3-02-bmi', title: 'BMI Calculator', level: 3, seq: 17, type: 'coding',
  objective: 'Combine reading decimals, one small computation and formatted output.',
  concept: 'BMI = weight / height^2. Squaring is h*h. Parentheses decide the order of operations.',
  statement: 'Read weight in kilograms and height in metres (decimals). Print the BMI rounded to two decimals.',
  inputFormat: 'Two decimals: weight height (0 < w <= 500, 0 < h <= 3)', outputFormat: 'BMI with exactly two decimals.', constraints: 'as stated',
  complexity: 'O(1)',
  starterCode: starter('        // bmi = weight / (height * height)\n\n'),
  examples: [{ input: '70 1.75', output: '22.86', explanation: '70 / 3.0625 = 22.8571... -> 22.86' }],
  tests: [
    { input: '70 1.75', output: '22.86', hidden: false },
    { input: '50 1.60', output: '19.53', hidden: true },
    { input: '93 1.75', output: '30.37', hidden: true },
    { input: '1 3', output: '0.11', hidden: true }
  ],
  hints: [
    'Write (height * height) in parentheses before dividing.',
    '%.2f rounds — 22.8571 shows 22.86.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        double weight = sc.nextDouble();\n        double height = sc.nextDouble();\n        double bmi = weight / (height * height);\n        System.out.printf("%.2f", bmi);\n        sc.close();\n    }\n}',
    explanationEn: 'Parentheses matter: weight / height * height would divide first then multiply — a different (wrong) result for BMI.',
    explanationHi: '(height * height) parentheses me rakho — warna division pehle hota hai aur result galat.'
  },
  edgeCases: [],
  tags: ['formula', 'order-of-operations', 'printf']
});

q({
  id: 'java-variables-l3-03-distance-points', title: 'Distance Between Two Points', level: 3, seq: 18, type: 'coding',
  objective: 'Compose nested math calls (sqrt over a sum of squares).',
  concept: 'distance = sqrt((x1-x2)^2 + (y1-y2)^2). Math.sqrt takes one double; v*v squares precisely.',
  statement: 'Read four decimal numbers x1 y1 x2 y2 — coordinates of two points. Print the distance between them with exactly three decimals.',
  inputFormat: 'Four decimals x1 y1 x2 y2 (|coords| <= 10000)', outputFormat: 'Distance with three decimals.', constraints: '|coords| <= 10000',
  complexity: 'O(1)',
  starterCode: starter('        // dx = x1 - x2; dy = y1 - y2; distance = Math.sqrt(dx*dx + dy*dy)\n\n'),
  examples: [{ input: '0 0 3 4', output: '5.000', explanation: 'sqrt(9+16) = sqrt(25) = 5' }],
  tests: [
    { input: '0 0 3 4', output: '5.000', hidden: false },
    { input: '1 1 1 1', output: '0.000', hidden: true },
    { input: '-2 3 4 -5', output: '10.000', hidden: true },
    { input: '0 0 0 0', output: '0.000', hidden: true }
  ],
  hints: [
    'Separate dx and dy first: dx = x1 - x2; dy = y1 - y2; then feed dx*dx + dy*dy into Math.sqrt.',
    'Keep three decimals with %.3f.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        double x1 = sc.nextDouble(), y1 = sc.nextDouble();\n        double x2 = sc.nextDouble(), y2 = sc.nextDouble();\n        double dx = x1 - x2;\n        double dy = y1 - y2;\n        double distance = Math.sqrt(dx * dx + dy * dy);\n        System.out.printf("%.3f", distance);\n        sc.close();\n    }\n}',
    explanationEn: 'dx and dy are the legs of a right triangle; the distance is its hypotenuse — the Pythagoras picture. v*v squares faster and clearer than Math.pow(v,2).',
    explanationHi: 'dx, dy triangle ke legs hain; sqrt se hypotenuse milta hai (Pythagoras). v*v se square hota hai.'
  },
  edgeCases: [],
  tags: ['math-sqrt', 'coordinates', 'printf']
});

q({
  id: 'java-variables-l3-04-seconds-clock', title: 'Seconds to Digital Clock', level: 3, seq: 19, type: 'coding',
  objective: 'Chain %02d formatting with division and remainder.',
  concept: 'hours = total / 3600; minutes = (total % 3600) / 60; seconds = total % 60. %02d pads to two digits (7 -> 07).',
  statement: 'Read a total number of seconds (0 to 86399). Print it as hh:mm:ss where every part uses exactly two digits (zero padding).',
  inputFormat: 'One integer total.', outputFormat: 'hh:mm:ss with leading zeros.', constraints: '0 <= total <= 86399',
  complexity: 'O(1)',
  starterCode: starter('        // printf("%02d:%02d:%02d", h, m, s) pads with zeros\n\n'),
  examples: [{ input: '3725', output: '01:02:05', explanation: '1h 2m 5s -> padded' }],
  tests: [
    { input: '3725', output: '01:02:05', hidden: false },
    { input: '0', output: '00:00:00', hidden: true },
    { input: '86399', output: '23:59:59', hidden: true },
    { input: '3600', output: '01:00:00', hidden: true }
  ],
  hints: [
    'Compute h = total / 3600 first; the leftover (total % 3600) still needs splitting into minutes and seconds.',
    'printf("%02d:%02d:%02d", h, m, s) — %02d pads 5 as 05.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int total = sc.nextInt();\n        int h = total / 3600;\n        int m = (total % 3600) / 60;\n        int s = total % 60;\n        System.out.printf("%02d:%02d:%02d", h, m, s);\n        sc.close();\n    }\n}',
    explanationEn: 'First peel hours with / 3600. The remainder (total % 3600) is minutes-and-seconds, so divide it again by 60. What is left is seconds — exactly like counting coins.',
    explanationHi: 'Pehle /3600 se ghante niklo; phir remainder ko /60 karo; jo bacha wo second. Coins jaisa logic.'
  },
  edgeCases: [],
  tags: ['modulo', 'formatting', 'zero-padding']
});

q({
  id: 'java-variables-l3-05-currency-split', title: 'Break Amount into Notes', level: 3, seq: 20, type: 'coding',
  objective: 'Reinforce division + remainder as real-world change making.',
  concept: 'Greedy denominations: 500, 200, 100. Each rest feeds the next denomination.',
  statement: 'Read an amount (integer rupees, multiple of 100). Print three lines exactly:\n500: <count>\n200: <count>\n100: <count>\nusing the greedy method.',
  inputFormat: 'One integer amount (100 <= amount <= 999900, multiple of 100)', outputFormat: 'Three lines as described.', constraints: 'amount is a multiple of 100',
  complexity: 'O(1)',
  starterCode: starter('        // greedy: 500 first, then 200, then 100\n\n'),
  examples: [{ input: '1700', output: '500: 3\n200: 1\n100: 0', explanation: '3*500=1500; remaining 200 -> one 200 note; 0 left for 100' }],
  tests: [
    { input: '1700', output: '500: 3\n200: 1\n100: 0', hidden: false },
    { input: '100', output: '500: 0\n200: 0\n100: 1', hidden: true },
    { input: '1000', output: '500: 2\n200: 0\n100: 0', hidden: true },
    { input: '900', output: '500: 1\n200: 2\n100: 0', hidden: true }
  ],
  hints: [
    'n500 = amount / 500; then amount = amount % 500 leaves the rest (the %= operator does both: amount %= 500).',
    'Repeat with 200; the leftover amount divided by 100 is the 100-note count.'
  ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int amount = sc.nextInt();\n        int n500 = amount / 500;\n        amount %= 500;\n        int n200 = amount / 200;\n        amount %= 200;\n        int n100 = amount / 100;\n        System.out.println("500: " + n500);\n        System.out.println("200: " + n200);\n        System.out.println("100: " + n100);\n        sc.close();\n    }\n}',
    explanationEn: 'Greedy change: take as many of the largest note as the divisor allows, carry the remainder to the next. %= compresses x = x % d into one readable step.',
    explanationHi: 'Greedy tarika: sabse badi note jitni lagti hai lo, remainder agle denomination ko jata hai. %= compound operator hai.'
  },
  edgeCases: ['Guaranteed multiple of 100, so the final remainder is 0.'],
  tags: ['greedy', 'modulo', 'denominations']
});

/* ---------- emit ---------- */
const data = {
  language: 'java',
  topic: {
    id: 'java-variables',
    name: 'Variables & Data Types',
    description: "Store and transform data using Java's primitive types, declarations, arithmetic, casting and formatting. The firm ground every later topic stands on.",
    sort_order: 1
  },
  questions
};
const out = path.join(__dirname, '..', 'java', 'variables.json');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(data, null, 1));
const counts = {};
questions.forEach((x) => { counts[x.level] = (counts[x.level] || 0) + 1; });
console.log('WROTE', out, '| questions:', questions.length, '| by level:', JSON.stringify(counts));
