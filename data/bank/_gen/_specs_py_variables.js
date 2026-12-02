'use strict';
/* py-variables specs — first Python topic (14-topic Python bank begins).
   Format: module exports { language: 'python', topic, questions }.
   Strings use BACKTICK template literals so statements/solutions can carry real
   newlines in source. The runner _gen_from_specs_ml.js JSON.stringify's at write
   time, so no \n escaping discipline at all. Never put a backtick or ${ in content. */

module.exports = {
  language: 'python',
  topic: {
    id: 'py-variables',
    name: 'Variables',
    description: 'Python variables with input() and print(), int/float/str conversion, f-strings and :.1f/:.2f output formatting, integer arithmetic, // and % semantics, string indexing basics, ord/chr.',
    sort_order: 1,
  },
  questions: [
    {
      id: 'py-variables-l1-01-echo-int',
      title: 'Echo the Number',
      level: 1,
      seq: 1,
      type: 'coding',
      objective: 'Read an integer and print it in a formatted line.',
      concept: 'int(input()) reads one integer; f-strings build the output text.',
      statement: `Read one integer n and print:

Number: <n>`,
      inputFormat: 'One integer.',
      outputFormat: 'The line Number: <n>.',
      constraints: '-1000000000 to 1000000000',
      complexity: 'O(1)',
      starterBody: `n = int(input())
# TODO: print the required line
`,
      examples: [
        { input: '42', output: 'Number: 42', explanation: 'The value read is printed after the label.' },
      ],
      tests: [
        { input: '42', output: 'Number: 42', hidden: false },
        { input: '-8', output: 'Number: -8', hidden: true },
        { input: '0', output: 'Number: 0', hidden: true },
        { input: '1000000', output: 'Number: 1000000', hidden: true },
      ],
      hints: [
        'int(input()) takes the text typed by the user and turns it into an integer.',
        'f"Number: {n}" puts the value of n inside the text.',
        'Only one print() call is needed here.',
      ],
      solution: {
        code: `n = int(input())
print(f"Number: {n}")`,
        explanationEn: 'input() always returns text; int() converts it to a number so it can be stored in n. The f-string then writes the stored value back out with a label.',
        explanationHi: 'input() se text milta hai; int() badal kar number banata hai. f-string ke andar {n} se value chhap jaati hai.',
      },
      edgeCases: [],
      tags: ['variables', 'io'],
    },
    {
      id: 'py-variables-l1-02-sum-product',
      title: 'Sum and Product',
      level: 1,
      seq: 2,
      type: 'coding',
      objective: 'Read two integers from one line and print two computed lines.',
      concept: 'input().split() splits one input line into pieces; map(int, ...) converts all of them.',
      statement: `Read two integers a and b given on one line separated by a space. Print:

Sum: <a + b>
Product: <a * b>`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'Two lines as shown.',
      constraints: '-1000000 to 1000000',
      complexity: 'O(1)',
      starterBody: `a, b = map(int, input().split())
# TODO: compute and print Sum and Product
`,
      examples: [
        { input: '4 6', output: 'Sum: 10\nProduct: 24', explanation: 'Addition gives 10 and multiplication gives 24.' },
      ],
      tests: [
        { input: '4 6', output: 'Sum: 10\nProduct: 24', hidden: false },
        { input: '-3 5', output: 'Sum: 2\nProduct: -15', hidden: true },
        { input: '0 0', output: 'Sum: 0\nProduct: 0', hidden: true },
        { input: '12 -12', output: 'Sum: 0\nProduct: -144', hidden: true },
      ],
      hints: [
        'input().split() turns "4 6" into the list ["4", "6"].',
        'map(int, input().split()) converts both parts to integers at once.',
        'Two print() calls are fine here — one line each.',
      ],
      solution: {
        code: `a, b = map(int, input().split())
print(f"Sum: {a + b}")
print(f"Product: {a * b}")`,
        explanationEn: 'split() breaks the line at the space, map(int, ...) converts each piece, and the two f-string prints do the arithmetic inline.',
        explanationHi: 'split() line ko space se todta hai, map(int,...) dono ko number banata hai, phir print se jod aur guna chhap jaata hai.',
      },
      edgeCases: [],
      tags: ['variables', 'operators'],
    },
    {
      id: 'py-variables-l1-03-float-sum-2dec',
      title: 'Decimal Total',
      level: 1,
      seq: 3,
      type: 'coding',
      objective: 'Read two decimals, add them, and print with exactly 2 decimal places.',
      concept: 'float(input()) reads decimals; :.2f inside an f-string forces two digits after the point.',
      statement: `Read two decimal numbers x and y on one line separated by a space. Print their sum with exactly 2 decimal places:

Total: <x + y>`,
      inputFormat: 'Two decimals separated by a space.',
      outputFormat: 'Total: rounded to 2 decimal places (always two digits after the point).',
      constraints: 'Both values between -1000 and 1000; test values land on exact hundredths.',
      complexity: 'O(1)',
      starterBody: `x, y = map(float, input().split())
# TODO: print the total with 2 decimal places
`,
      examples: [
        { input: '2.5 4.25', output: 'Total: 6.75', explanation: '2.5 + 4.25 = 6.75, printed with two decimals.' },
      ],
      tests: [
        { input: '2.5 4.25', output: 'Total: 6.75', hidden: false },
        { input: '1.5 1.5', output: 'Total: 3.00', hidden: true },
        { input: '10.75 0.25', output: 'Total: 11.00', hidden: true },
        { input: '0.5 0.5', output: 'Total: 1.00', hidden: true },
      ],
      hints: [
        'Use float instead of int here so decimal values are kept.',
        'Inside an f-string, {value:.2f} prints the value with 2 digits after the decimal point.',
        '3 is printed as 3.00 by the .2f format — do not round by hand.',
      ],
      solution: {
        code: `x, y = map(float, input().split())
total = x + y
print(f"Total: {total:.2f}")`,
        explanationEn: 'map(float, ...) converts both values, the sum is stored, and the :.2f spec always shows two decimal digits (3 becomes 3.00).',
        explanationHi: 'float badal deta hai, {total:.2f} hamesha point ke baad do digit dikhata hai — 3.00 jaisa output.',
      },
      edgeCases: [],
      tags: ['variables', 'formatting'],
    },
    {
      id: 'py-variables-l1-04-next-age-greeting',
      title: 'Name and Next Birthday',
      level: 1,
      seq: 4,
      type: 'coding',
      objective: 'Read a string from one line and an integer from the next line.',
      concept: 'Each input() call consumes one input line; mixing str and int reads needs two calls.',
      statement: `Read a name (one word) on the first line and an age (integer) on the second line. Print:

Hi <name>! You will be <age + 1> on your next birthday.`,
      inputFormat: 'Line 1: name (one word). Line 2: age as a plain integer.',
      outputFormat: 'One greeting line.',
      constraints: 'Age between 0 and 120; name has no spaces.',
      complexity: 'O(1)',
      starterBody: `name = input()
age = int(input())
# TODO: print the greeting line
`,
      examples: [
        { input: 'Harshal\n20', output: 'Hi Harshal! You will be 21 on your next birthday.', explanation: 'Age 20 becomes 21 next birthday.' },
      ],
      tests: [
        { input: 'Harshal\n20', output: 'Hi Harshal! You will be 21 on your next birthday.', hidden: false },
        { input: 'Aman\n15', output: 'Hi Aman! You will be 16 on your next birthday.', hidden: true },
        { input: 'Kiran\n80', output: 'Hi Kiran! You will be 81 on your next birthday.', hidden: true },
        { input: 'Ada\n0', output: 'Hi Ada! You will be 1 on your next birthday.', hidden: true },
      ],
      hints: [
        'The name stays as text — no conversion needed.',
        'Only the age needs int(input()).',
        'The calculation age + 1 happens inside the f-string braces.',
      ],
      solution: {
        code: `name = input()
age = int(input())
print(f"Hi {name}! You will be {age + 1} on your next birthday.")`,
        explanationEn: 'Line 1 goes into name as text, line 2 is converted to an integer so age + 1 works. One f-string glues everything into the exact sentence.',
        explanationHi: 'Naam waise ka waisa, umar int() se; f-string poori line bana deta hai.',
      },
      edgeCases: [],
      tags: ['variables', 'strings'],
    },
    {
      id: 'py-variables-l1-05-swap-echo',
      title: 'Swap and Report',
      level: 1,
      seq: 5,
      type: 'coding',
      objective: 'Exchange two variable values and print before/after states.',
      concept: 'Python parallel assignment `a, b = b, a` swaps without a temp variable.',
      statement: `Read two integers a and b on one line. Print:

Before: a=<a> b=<b>
After: a=<b> b=<a>

On the After line the two values have exchanged places.`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'Two lines as shown.',
      constraints: '-1000000 to 1000000',
      complexity: 'O(1)',
      starterBody: `a, b = map(int, input().split())
# TODO: print Before, swap using a, b = b, a, then print After
`,
      examples: [
        { input: '1 2', output: 'Before: a=1 b=2\nAfter: a=2 b=1', explanation: 'The values exchange seats on the second line.' },
      ],
      tests: [
        { input: '1 2', output: 'Before: a=1 b=2\nAfter: a=2 b=1', hidden: false },
        { input: '10 -5', output: 'Before: a=10 b=-5\nAfter: a=-5 b=10', hidden: true },
        { input: '0 0', output: 'Before: a=0 b=0\nAfter: a=0 b=0', hidden: true },
        { input: '99 99', output: 'Before: a=99 b=99\nAfter: a=99 b=99', hidden: true },
      ],
      hints: [
        'Print the Before line first, exactly as read.',
        'a, b = b, a swaps both variables in a single Python line.',
        'If a and b are equal the two output lines look the same — that is correct.',
      ],
      solution: {
        code: `a, b = map(int, input().split())
print(f"Before: a={a} b={b}")
a, b = b, a
print(f"After: a={a} b={b}")`,
        explanationEn: 'The parallel assignment evaluates the right side first (old b, old a), then stores them back in reversed order — an instant swap with no temp variable.',
        explanationHi: 'a, b = b, a — right side pehle, phir value aage-peechhe; Python ka sawaal-swap, temp nahi chahiye.',
      },
      edgeCases: [],
      tags: ['variables'],
    },
    {
      id: 'py-variables-l1-06-area-two-ints',
      title: 'Rectangle Area',
      level: 1,
      seq: 6,
      type: 'coding',
      objective: 'Multiply two read values and print a single labelled result.',
      concept: 'Variables hold values that arithmetic operators combine; output is one formatted line.',
      statement: `A rectangle has width w and height h given on one line as two integers. Print ONE line:

Area: <w * h>`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'The Area line.',
      constraints: '0 to 100000',
      complexity: 'O(1)',
      starterBody: `w, h = map(int, input().split())
# TODO: print the Area line
`,
      examples: [
        { input: '4 5', output: 'Area: 20', explanation: 'Width times height = 4 * 5 = 20.' },
      ],
      tests: [
        { input: '4 5', output: 'Area: 20', hidden: false },
        { input: '7 3', output: 'Area: 21', hidden: true },
        { input: '100 25', output: 'Area: 2500', hidden: true },
        { input: '6 0', output: 'Area: 0', hidden: true },
      ],
      hints: [
        'Multiplication uses the * operator.',
        'Keep the label Area: followed by the number.',
        'Zero height still prints Area: 0 normally.',
      ],
      solution: {
        code: `w, h = map(int, input().split())
print(f"Area: {w * h}")`,
        explanationEn: 'Both values are stored by one parallel assignment; the f-string computes and prints w * h on the spot.',
        explanationHi: 'Dono value ek line me aaye; {w * h} se guna hota hai aur Area wali line chhap jaati hai.',
      },
      edgeCases: [],
      tags: ['variables', 'operators'],
    },
    {
      id: 'py-variables-l1-07-last-digit-mod',
      title: 'Last Digit With Mod',
      level: 1,
      seq: 7,
      type: 'coding',
      objective: 'Extract the last digit using the remainder operator.',
      concept: 'n % 10 is the remainder of dividing by 10, which is exactly the last digit.',
      statement: `Read a non-negative integer n and print its last digit:

Last digit: <n % 10>`,
      inputFormat: 'One non-negative integer.',
      outputFormat: 'The Last digit line.',
      constraints: '0 to 1000000000',
      complexity: 'O(1)',
      starterBody: `n = int(input())
# TODO: print the last digit using n % 10
`,
      examples: [
        { input: '123', output: 'Last digit: 3', explanation: '123 divided by 10 leaves remainder 3.' },
      ],
      tests: [
        { input: '123', output: 'Last digit: 3', hidden: false },
        { input: '50', output: 'Last digit: 0', hidden: true },
        { input: '7', output: 'Last digit: 7', hidden: true },
        { input: '98765', output: 'Last digit: 5', hidden: true },
      ],
      hints: [
        'The % operator keeps the remainder instead of the quotient.',
        'Divide by 10 in your head: whatever is left over is the last digit.',
        'For a single-digit number, n % 10 stays that same digit.',
      ],
      solution: {
        code: `n = int(input())
print(f"Last digit: {n % 10}")`,
        explanationEn: 'Remainder on division by 10 is by definition the units digit — fastest way to grab it.',
        explanationHi: '10 se bhaag ka shesh-phal hi aakhri digit hota hai — % hi kaam karta hai.',
      },
      edgeCases: [],
      tags: ['variables', 'modulo'],
    },
    {
      id: 'py-variables-l1-08-word-repeat',
      title: 'Repeat the Word',
      level: 1,
      seq: 8,
      type: 'coding',
      objective: 'Print lines in a loop driven by a count from input.',
      concept: 'range(n) produces the n repetitions a for loop needs.',
      statement: `Read a word on the first line and a count n on the second line. Print the word exactly n times, once per line. If n is 0, print nothing at all.`,
      inputFormat: 'Line 1: a word. Line 2: count (integer).',
      outputFormat: 'The word repeated n times, one per line.',
      constraints: '0 to 50; word length 1 to 20',
      complexity: 'O(n)',
      starterBody: `word = input()
n = int(input())
# TODO: print word n times with a for loop
`,
      examples: [
        { input: 'hi\n3', output: 'hi\nhi\nhi', explanation: 'The loop body runs 3 times.' },
      ],
      tests: [
        { input: 'hi\n3', output: 'hi\nhi\nhi', hidden: false },
        { input: 'Python\n2', output: 'Python\nPython', hidden: true },
        { input: 'loop\n0', output: '', hidden: true },
        { input: 'go\n5', output: 'go\ngo\ngo\ngo\ngo', hidden: true },
      ],
      hints: [
        'for i in range(n): runs its indented body exactly n times.',
        'One print(word) inside the loop prints one line per pass.',
        'With n = 0 the loop body never runs, so there is no output.',
      ],
      solution: {
        code: `word = input()
n = int(input())
for _ in range(n):
    print(word)`,
        explanationEn: 'range(n) counts 0..n-1 giving n passes; the underscore shows the counter value is not needed. Each pass calls print once, so n = 0 prints nothing.',
        explanationHi: 'range(n) n baar chalta hai; n = 0 ho to loop bikul nahi chalta aur kuch bhi chhapta nahi.',
      },
      edgeCases: [{ name: 'zero count prints nothing', input: 'loop\n0', output: '' }],
      tags: ['variables', 'loops'],
    },
    {
      id: 'py-variables-l2-01-celsius-fahrenheit',
      title: 'Celsius to Fahrenheit',
      level: 2,
      seq: 9,
      type: 'coding',
      objective: 'Apply a real formula to a read value and format to one decimal.',
      concept: 'Float arithmetic plus the :.1f format spec produce fixed-precision output.',
      statement: `Read a temperature in degrees Celsius (it may have decimals). Convert with F = C * 9 / 5 + 32 and print ONE line with exactly 1 decimal place:

F: <temperature in Fahrenheit>`,
      inputFormat: 'One number (may be decimal).',
      outputFormat: 'F: with 1 decimal place.',
      constraints: 'Celsius between -100 and 100; answers are not on a .05 rounding boundary',
      complexity: 'O(1)',
      starterBody: `c = float(input())
# TODO: compute f = c * 9 / 5 + 32 and print with :.1f
`,
      examples: [
        { input: '20', output: 'F: 68.0', explanation: '20 * 9 / 5 + 32 = 36 + 32 = 68.0.' },
      ],
      tests: [
        { input: '20', output: 'F: 68.0', hidden: false },
        { input: '37', output: 'F: 98.6', hidden: true },
        { input: '-40', output: 'F: -40.0', hidden: true },
        { input: '0.5', output: 'F: 32.9', hidden: true },
      ],
      hints: [
        '-40 is the point where both scales agree — a good self-check.',
        'Do the multiplication and division before adding 32.',
        'f"{f:.1f}" always prints one digit after the point (68 becomes 68.0).',
      ],
      solution: {
        code: `c = float(input())
f = c * 9 / 5 + 32
print(f"F: {f:.1f}")`,
        explanationEn: 'The formula is translated almost literally; Python respects normal precedence, so 9/5 happens before + 32. The :.1f spec guarantees exactly one decimal digit.',
        explanationHi: 'Formula seedha lidhkhayi hota; :.1f point ke baad ek hi digit rakhta hai.',
      },
      edgeCases: [],
      tags: ['variables', 'floats', 'formatting'],
    },
    {
      id: 'py-variables-l2-02-bmi-calc',
      title: 'Body Mass Index',
      level: 2,
      seq: 10,
      type: 'coding',
      objective: 'Compute a ratio with parenthesised precedence and 2-decimal output.',
      concept: 'Parentheses control evaluation: dividing by height * height is not the same as dividing by height.',
      statement: `Read weight in kilograms and height in metres (both may have decimals) on one line. Compute BMI = weight / (height * height) and print ONE line with exactly 2 decimal places:

BMI: <answer>`,
      inputFormat: 'Two numbers separated by a space.',
      outputFormat: 'BMI: with 2 decimal places.',
      constraints: 'Weight 1 to 200; height 0.1 to 2.5',
      complexity: 'O(1)',
      starterBody: `w, h = map(float, input().split())
# TODO: compute bmi = w / (h * h) and print with :.2f
`,
      examples: [
        { input: '70 1.75', output: 'BMI: 22.86', explanation: '70 / (1.75 * 1.75) = 70 / 3.0625 = 22.8571... which rounds to 22.86.' },
      ],
      tests: [
        { input: '70 1.75', output: 'BMI: 22.86', hidden: false },
        { input: '50 1.25', output: 'BMI: 32.00', hidden: true },
        { input: '80 2', output: 'BMI: 20.00', hidden: true },
        { input: '60 1.5', output: 'BMI: 26.67', hidden: true },
      ],
      hints: [
        'Square the height first — parentheses matter.',
        'input on one line may look like "80 2" and float() reads 2 as 2.0 without trouble.',
        '26.6666 rounds to 26.67 with :.2f.',
      ],
      solution: {
        code: `w, h = map(float, input().split())
bmi = w / (h * h)
print(f"BMI: {bmi:.2f}")`,
        explanationEn: 'The parentheses make height * height a single value before the division. The example trace 70/3.0625 = 22.857... shows why the printed value rounds rather than truncates.',
        explanationHi: 'Height ka square pehle hota hai (bracket), phir bhaag; :.2f do decimal deta hai.',
      },
      edgeCases: [],
      tags: ['variables', 'floats', 'formatting'],
    },
    {
      id: 'py-variables-l2-03-first-last-len',
      title: 'First, Last, Length',
      level: 2,
      seq: 11,
      type: 'coding',
      objective: 'Use string indexing (including negative index) and len().',
      concept: 'Strings are sequences: word[0] is the first character, word[-1] counts from the end, len() gives size.',
      statement: `Read a word whose length is at least 2. Print three lines:

First: <first character>
Last: <last character>
Length: <number of characters>`,
      inputFormat: 'One word (length 2 to 20, no spaces).',
      outputFormat: 'Three lines as shown.',
      complexity: 'O(1)',
      constraints: 'Word length is at least 2 so first and last are different characters.',
      starterBody: `word = input()
# TODO: print first char, last char (word[-1]), and len(word)
`,
      examples: [
        { input: 'apple', output: 'First: a\nLast: e\nLength: 5', explanation: 'Index 0 holds a, index -1 is the last letter, len is 5.' },
      ],
      tests: [
        { input: 'apple', output: 'First: a\nLast: e\nLength: 5', hidden: false },
        { input: 'hi', output: 'First: h\nLast: i\nLength: 2', hidden: true },
        { input: 'Python', output: 'First: P\nLast: n\nLength: 6', hidden: true },
        { input: 'banana', output: 'First: b\nLast: a\nLength: 6', hidden: true },
      ],
      hints: [
        'Index 0 is the first slot; text like word[0] is a single character.',
        'Negative indices count from the right, so word[-1] is the last one.',
        'len(word) returns an integer directly.',
      ],
      solution: {
        code: `word = input()
print(f"First: {word[0]}")
print(f"Last: {word[-1]}")
print(f"Length: {len(word)}")`,
        explanationEn: 'Three facts about a string in three lines: first slot, last slot (negative indexing), and total size via len().',
        explanationHi: 'word[0] pehla, word[-1] aakhri, len(word) lambai — teen simple sawaal.',
      },
      edgeCases: [],
      tags: ['variables', 'strings'],
    },
    {
      id: 'py-variables-l2-04-div-and-rem',
      title: 'Quotient and Remainder',
      level: 2,
      seq: 12,
      type: 'coding',
      objective: 'Distinguish // floor division from % remainder.',
      concept: '// throws away the fractional part; % keeps what is left. Always a == (a//b)*b + a%b.',
      statement: `Read non-negative a and positive b on one line. Print two lines:

Div: <a // b>
Rem: <a % b>

The relation a = (a//b) * b + (a%b) always holds.`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'Two lines as shown.',
      constraints: 'a from 0 to 1000000; b from 1 to 1000',
      complexity: 'O(1)',
      starterBody: `a, b = map(int, input().split())
# TODO: print quotient with // and remainder with %
`,
      examples: [
        { input: '17 5', output: 'Div: 3\nRem: 2', explanation: '17 = 3 * 5 + 2.' },
      ],
      tests: [
        { input: '17 5', output: 'Div: 3\nRem: 2', hidden: false },
        { input: '24 6', output: 'Div: 4\nRem: 0', hidden: true },
        { input: '0 9', output: 'Div: 0\nRem: 0', hidden: true },
        { input: '7 10', output: 'Div: 0\nRem: 7', hidden: true },
      ],
      hints: [
        '17 // 5 is 3 because 3 * 5 = 15 is the largest multiple of 5 not exceeding 17.',
        'Whatever cannot go into another full group is the % result.',
        'When a is smaller than b the quotient is 0 and the remainder is a itself.',
      ],
      solution: {
        code: `a, b = map(int, input().split())
print(f"Div: {a // b}")
print(f"Rem: {a % b}")`,
        explanationEn: 'Floor division answers "how many full b-fits", remainder answers "what is left over"; together they rebuild a exactly.',
        explanationHi: '// poori baar bataata hai, % bacha hua; dono milke original number banate hain.',
      },
      edgeCases: [],
      tags: ['variables', 'modulo'],
    },
    {
      id: 'py-variables-l2-05-three-ops',
      title: 'Three Numbers, Three Lines',
      level: 2,
      seq: 13,
      type: 'coding',
      objective: 'Chain one variable read into three different arithmetic results.',
      concept: 'One set of variables serves several computations; each print is its own line.',
      statement: `Read three integers a, b and c on one line. Print in this exact order:

Sum: <a + b + c>
Diff: <a - b - c>
Prod: <a * b * c>`,
      inputFormat: 'Three integers separated by spaces.',
      outputFormat: 'Three lines in the order Sum, Diff, Prod.',
      constraints: '-1000 to 1000',
      complexity: 'O(1)',
      starterBody: `a, b, c = map(int, input().split())
# TODO: print Sum, then Diff, then Prod
`,
      examples: [
        { input: '2 3 4', output: 'Sum: 9\nDiff: -5\nProd: 24', explanation: '2+3+4 = 9; 2-3-4 = -5; 2*3*4 = 24.' },
      ],
      tests: [
        { input: '2 3 4', output: 'Sum: 9\nDiff: -5\nProd: 24', hidden: false },
        { input: '5 5 5', output: 'Sum: 15\nDiff: -5\nProd: 125', hidden: true },
        { input: '-2 3 1', output: 'Sum: 2\nDiff: -6\nProd: -6', hidden: true },
        { input: '10 0 7', output: 'Sum: 17\nDiff: 3\nProd: 0', hidden: true },
      ],
      hints: [
        'Diff means a - b - c — two subtractions in order.',
        'Any factor 0 makes the whole product 0.',
        'Keep the three print lines in the exact stated order.',
      ],
      solution: {
        code: `a, b, c = map(int, input().split())
print(f"Sum: {a + b + c}")
print(f"Diff: {a - b - c}")
print(f"Prod: {a * b * c}")`,
        explanationEn: 'All three results come straight from the three variables read once — Python evaluates each f-string expression independently, in output order.',
        explanationHi: 'Teen values ek baar padhe, teen print apni-apni ganit se: jod, ghatav, guna.',
      },
      edgeCases: [],
      tags: ['variables', 'operators'],
    },
    {
      id: 'py-variables-l2-06-discount-split',
      title: 'Discount Split',
      level: 2,
      seq: 14,
      type: 'coding',
      objective: 'Convert mixed types from one line and compute with money-style formatting.',
      concept: 'A line may mix formats: float for the price, int for the percent; the ratio formula needs percent * 100.',
      statement: `Read a marked price P (may have decimals) and a discount percent D (integer, 0-100) on one line. Print two lines with 2 decimal places each:

Save: <P * D / 100>
Pay: <P minus the saved amount>`,
      inputFormat: 'Price and percent separated by a space.',
      outputFormat: 'Save line and Pay line, both with exactly 2 decimals.',
      constraints: 'P from 0.01 to 100000; D from 0 to 100 (integer); chosen values avoid rounding ties',
      complexity: 'O(1)',
      starterBody: `parts = input().split()
p = float(parts[0])
d = int(parts[1])
# TODO: compute save = p * d / 100 and print Save and Pay with :.2f
`,
      examples: [
        { input: '100 20', output: 'Save: 20.00\nPay: 80.00', explanation: '20% of 100 is saved; 80 remains to pay.' },
      ],
      tests: [
        { input: '100 20', output: 'Save: 20.00\nPay: 80.00', hidden: false },
        { input: '250 10', output: 'Save: 25.00\nPay: 225.00', hidden: true },
        { input: '40 25', output: 'Save: 10.00\nPay: 30.00', hidden: true },
        { input: '99.5 50', output: 'Save: 49.75\nPay: 49.75', hidden: true },
      ],
      hints: [
        'Percent means hundredths: 250 * 10 / 100 = 25.',
        'Pay = price - save; check the two lines add back to the original price.',
        'f"{save:.2f}" keeps money-looking output (25 becomes 25.00).',
      ],
      solution: {
        code: `parts = input().split()
p = float(parts[0])
d = int(parts[1])
save = p * d / 100
print(f"Save: {save:.2f}")
print(f"Pay: {p - save:.2f}")`,
        explanationEn: 'One line carries two different kinds of value, so each part is converted separately. The saved amount is a fraction of the price, and Subtracting gives the payable amount.',
        explanationHi: 'Ek line me do tarah ki value; alag-alag convert hoti hai. Bachat pehle niklo, phir price se ghat kar payable.',
      },
      edgeCases: [],
      tags: ['variables', 'money', 'formatting'],
    },
    {
      id: 'py-variables-l2-07-clock-break',
      title: 'Hours, Minutes, Seconds',
      level: 2,
      seq: 15,
      type: 'coding',
      objective: 'Break a total into nested units with // and %.',
      concept: 'Nested breakdown: // 3600 for hours, then continue inside the remaining part.',
      statement: `Read a non-negative total number of seconds S. Break it down and print:

Hours: <S // 3600>
Minutes: <(S % 3600) // 60>
Seconds: <S % 60>`,
      inputFormat: 'One integer, non-negative seconds.',
      outputFormat: 'Three lines as shown.',
      constraints: 'S from 0 to 86399',
      complexity: 'O(1)',
      starterBody: `total = int(input())
# TODO: hours with // 3600, then minutes and seconds from the remainder
`,
      examples: [
        { input: '3671', output: 'Hours: 1\nMinutes: 1\nSeconds: 11', explanation: '3671 s = 1 h + 60 s + 11 s.' },
      ],
      tests: [
        { input: '3671', output: 'Hours: 1\nMinutes: 1\nSeconds: 11', hidden: false },
        { input: '3600', output: 'Hours: 1\nMinutes: 0\nSeconds: 0', hidden: true },
        { input: '59', output: 'Hours: 0\nMinutes: 0\nSeconds: 59', hidden: true },
        { input: '7200', output: 'Hours: 2\nMinutes: 0\nSeconds: 0', hidden: true },
      ],
      hints: [
        'Hours come from total // 3600.',
        'total % 3600 is everything the hours did not absorb; its // 60 gives minutes.',
        'What survives % 60 are the leftover seconds.',
      ],
      solution: {
        code: `total = int(input())
hours = total // 3600
minutes = (total % 3600) // 60
seconds = total % 60
print(f"Hours: {hours}")
print(f"Minutes: {minutes}")
print(f"Seconds: {seconds}")`,
        explanationEn: 'Each stage consumes the biggest unit first and passes the unabsorbed remainder on — the same pattern used for coins and digit problems.',
        explanationHi: 'Sabse badi unit pehle (ghanta), bacha hua minutes, phir seconds — dheere-dheere kholte hain.',
      },
      edgeCases: [],
      tags: ['variables', 'modulo', 'breakdown'],
    },
    {
      id: 'py-variables-l3-01-code-and-next',
      title: 'Character Code and Next',
      level: 3,
      seq: 16,
      type: 'coding',
      objective: 'Move between characters and their integer codes using ord and chr.',
      concept: 'Characters are stored as numbers (Unicode). ord() converts char to number, chr() converts back.',
      statement: `Read a single character (use the first character of the line). Print:

Code: <its Unicode code number>
Next: <the character whose code is one greater>

"Next" simply means the character that follows it in Unicode order — so for z the next character is the symbol after z.`,
      inputFormat: 'One line whose first character is used.',
      outputFormat: 'Code and Next lines.',
      constraints: 'Input is a printable letter; its code is below 1114110',
      complexity: 'O(1)',
      starterBody: `ch = input()[0]   # first character of the line
# TODO: print ord(ch) and chr(ord(ch) + 1)
`,
      examples: [
        { input: 'A', output: 'Code: 65\nNext: B', explanation: 'A has code 65; the next code 66 is B.' },
      ],
      tests: [
        { input: 'A', output: 'Code: 65\nNext: B', hidden: false },
        { input: 'g', output: 'Code: 103\nNext: h', hidden: true },
        { input: 'M', output: 'Code: 77\nNext: N', hidden: true },
        { input: 'z', output: 'Code: 122\nNext: {', hidden: true },
      ],
      hints: [
        'ord("A") is 65 — codes for capital letters start there.',
        'chr() is the reverse: chr(65) gives back "A".',
        'z has code 122, and 123 happens to be the { symbol — that is genuine Unicode order.',
      ],
      solution: {
        code: `ch = input()[0]
code = ord(ch)
print(f"Code: {code}")
print(f"Next: {chr(code + 1)}")`,
        explanationEn: 'The character is stored as its code number, printed directly, and turned back through chr(code + 1) for the next character — including the slightly surprising { after z.',
        explanationHi: 'char = number (ord); number + 1 char me wapas (chr). z ke aage { hi aata hai.',
      },
      edgeCases: [],
      tags: ['variables', 'unicode', 'ord'],
    },
    {
      id: 'py-variables-l3-02-digit-sum',
      title: 'Sum of Digits',
      level: 3,
      seq: 17,
      type: 'coding',
      objective: 'Peel digits off a number with // and % inside a while loop.',
      concept: 'n % 10 gives the last digit, n // 10 removes it; repeating this until 0 walks every digit.',
      statement: `Read a non-negative integer n and print the sum of its digits:

Sum: <sum of digits>

Example: 1234 has digits 1 + 2 + 3 + 4 = 10. n = 0 has no digits to peel, so the sum is 0.`,
      inputFormat: 'One non-negative integer.',
      outputFormat: 'The Sum line.',
      constraints: '0 to 2000000000',
      complexity: 'O(number of digits)',
      starterBody: `n = int(input())
# TODO: while n > 0: add n % 10 to a total, then n //= 10
`,
      examples: [
        { input: '1234', output: 'Sum: 10', explanation: 'Digits 1, 2, 3, 4 add up to 10.' },
      ],
      tests: [
        { input: '1234', output: 'Sum: 10', hidden: false },
        { input: '9', output: 'Sum: 9', hidden: true },
        { input: '9090', output: 'Sum: 18', hidden: true },
        { input: '0', output: 'Sum: 0', hidden: true },
      ],
      hints: [
        'Trace 1234: %10 = 4, then //10 = 123; %10 = 3, //10 = 12; ...',
        'The loop stops when the number itself reaches 0.',
        'Zero must print Sum: 0 — make sure the total starts at 0.',
      ],
      solution: {
        code: `n = int(input())
total = 0
while n > 0:
    total += n % 10
    n //= 10
print(f"Sum: {total}")`,
        explanationEn: 'Each pass removes the last digit after adding it to the total, so the number keeps shrinking towards 0. When n is 0 from the start the loop never runs and the initial 0 total is printed.',
        explanationHi: 'Har baar aakhri digit jodkar number chhota hota jaye; n = 0 par loop nahi chalta aur 0 chhapta hai.',
      },
      edgeCases: [{ name: 'zero input', input: '0', output: 'Sum: 0' }],
      tags: ['variables', 'digits', 'while'],
    },
    {
      id: 'py-variables-l3-03-reverse-digits',
      title: 'Reverse the Digits',
      level: 3,
      seq: 18,
      type: 'coding',
      objective: 'Use string reversal [::-1] and understand how leading zeros disappear.',
      concept: 'Slicing with [::-1] reverses text; int() parsing drops leading zeros, so a reversed 100 prints as 1.',
      statement: `Read a non-negative integer n. Print its digits in reverse order:

Rev: <n written backwards>

Trailing zeros of n become leading zeros after reversing, and a number cannot start with zeros — the parse of the reversed text drops them (120 -> 021 -> printed 21).`,
      inputFormat: 'One non-negative integer.',
      outputFormat: 'The Rev line.',
      constraints: '0 to 2000000000',
      complexity: 'O(number of digits)',
      starterBody: `n = int(input())
# TODO: turn n into text, reverse with [::-1], parse back to int
`,
      examples: [
        { input: '120', output: 'Rev: 21', explanation: 'Reversed text 021 parses back as the number 21.' },
      ],
      tests: [
        { input: '120', output: 'Rev: 21', hidden: false },
        { input: '5004', output: 'Rev: 4005', hidden: true },
        { input: '7', output: 'Rev: 7', hidden: true },
        { input: '1000', output: 'Rev: 1', hidden: true },
      ],
      hints: [
        'str(n) makes the digits workable as text.',
        'Slicing [::-1] means step -1: read from the end backwards.',
        'int() of "021" is simply 21 — leading zeros vanish on parse.',
      ],
      solution: {
        code: `n = int(input())
rev = int(str(n)[::-1])
print(f"Rev: {rev}")`,
        explanationEn: 'The number goes number -> text -> reversed text -> number. The final int() re-parse is where leading zeros fall away, matching how numbers are written.',
        explanationHi: 'Number ko string bana kar palat dena; int() aage ke zero kaat deta hai.',
      },
      edgeCases: [],
      tags: ['variables', 'strings', 'slicing'],
    },
    {
      id: 'py-variables-l3-04-min-coins',
      title: 'Fewest Coins',
      level: 3,
      seq: 19,
      type: 'coding',
      objective: 'Design a greedy coin breakdown and prove the counts add up.',
      concept: 'With denominations 10, 5 and 1 the greedy strategy (largest first) uses the fewest coins, and // and % compute each tier.',
      statement: `A shopkeeper must hand n rupees using 10-rupee, 5-rupee and 1-rupee coins, using as FEW coins as possible. Read n and print:

10-rupee: <how many 10-rupee coins>
5-rupee: <how many 5-rupee coins>
1-rupee: <how many 1-rupee coins>

Strategy: fit as many 10s as possible first, then a 5 only if the remainder needs it, and the rest in 1s.`,
      inputFormat: 'One integer, non-negative rupees.',
      outputFormat: 'Three coin-count lines.',
      constraints: 'n from 0 to 199',
      complexity: 'O(1)',
      starterBody: `n = int(input())
# TODO: tens = n // 10, remainder = n % 10, then fives and ones from the remainder
`,
      examples: [
        { input: '87', output: '10-rupee: 8\n5-rupee: 1\n1-rupee: 2', explanation: '8 * 10 + 1 * 5 + 2 * 1 = 87 with 11 coins total.' },
      ],
      tests: [
        { input: '87', output: '10-rupee: 8\n5-rupee: 1\n1-rupee: 2', hidden: false },
        { input: '90', output: '10-rupee: 9\n5-rupee: 0\n1-rupee: 0', hidden: true },
        { input: '6', output: '10-rupee: 0\n5-rupee: 1\n1-rupee: 1', hidden: true },
        { input: '4', output: '10-rupee: 0\n5-rupee: 0\n1-rupee: 4', hidden: true },
      ],
      hints: [
        'n // 10 gives tens, n % 10 leaves a number below 10.',
        'From the remainder below 10, at most ONE 5-rupee coin is ever needed.',
        'Check the amounts recombine: tens*10 + fives*5 + ones == n.',
      ],
      solution: {
        code: `n = int(input())
tens = n // 10
r = n % 10
fives = r // 5
ones = r % 5
print(f"10-rupee: {tens}")
print(f"5-rupee: {fives}")
print(f"1-rupee: {ones}")`,
        explanationEn: 'Because 5 divides 10 and 1 divides both, taking the largest denomination first can never be beaten here — a greedy breakdown that is provably fewest. The checks 90 = 9*10 and 87 = 8*10 + 5 + 2 confirm the arithmetic.',
        explanationHi: 'Sabse bada coin pehle; 6 = 5 + 1 likho, 90 = 9 das-ke. Yahan greedy sabse kam coins deta hai.',
      },
      edgeCases: [],
      tags: ['variables', 'greedy', 'modulo'],
    },
    {
      id: 'py-variables-l3-05-perimeter-area',
      title: 'Height from Perimeter',
      level: 3,
      seq: 20,
      type: 'coding',
      objective: 'Rearrange P = 2*(w + h) to find the missing side, then compute area.',
      concept: 'Algebra moves into code: solving for h = (P - 2*w) / 2 and letting integer division do the halving safely.',
      statement: `You know a rectangle's perimeter p and its width w. Both are integers, and it is guaranteed that p - 2*w is positive and even, so the height is a whole number. Print:

Height: <(p - 2*w) // 2>
Area: <w * height>`,
      inputFormat: 'Perimeter and width separated by a space.',
      outputFormat: 'Height line and Area line.',
      constraints: 'w from 1 to 1000; p > 2*w and p <= 8010; p - 2*w even',
      complexity: 'O(1)',
      starterBody: `p, w = map(int, input().split())
# TODO: solve height = (p - 2*w) // 2, then area = w * height
`,
      examples: [
        { input: '20 3', output: 'Height: 7\nArea: 21', explanation: 'P = 20 with width 3: height (20-6)/2 = 7, area 3*7 = 21.' },
      ],
      tests: [
        { input: '20 3', output: 'Height: 7\nArea: 21', hidden: false },
        { input: '34 8', output: 'Height: 9\nArea: 72', hidden: true },
        { input: '10 2', output: 'Height: 3\nArea: 6', hidden: true },
        { input: '26 5', output: 'Height: 8\nArea: 40', hidden: true },
      ],
      hints: [
        'By hand first: P = 34, w = 8 -> (34 - 16) = 18 -> h = 9 -> area 72.',
        'The problem promises p - 2*w is even, so // 2 loses nothing.',
        'Area re-uses the variable you just computed.',
      ],
      solution: {
        code: `p, w = map(int, input().split())
height = (p - 2 * w) // 2
print(f"Height: {height}")
print(f"Area: {w * height}")`,
        explanationEn: 'Two widths are subtracted from the perimeter; halving what remains (guaranteed even) gives the height exactly. Cross-check 20 3: 20-6 = 14, h = 7, area 21.',
        explanationHi: 'Do width perimeter me se kaat, bacha hua / 2 = height; p - 2w even hai to // koi loss nahi karta.',
      },
      edgeCases: [],
      tags: ['variables', 'algebra', 'geometry'],
    },
  ],
};
