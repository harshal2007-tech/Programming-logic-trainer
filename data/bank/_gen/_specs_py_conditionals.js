'use strict';
/* py-conditionals specs — Python topic 5 of 14.
   Backtick template literals carry real newlines; no \n escape discipline.
   Never put a backtick or ${ inside content. */

module.exports = {
  language: 'python',
  topic: {
    id: 'py-conditionals',
    name: 'Conditionals',
    description: 'Python branching with if/elif/else: sign and zero checks, pass marks, ticket categories, string case checks, single-expression selection without builtins, grade bands, leap years, triangle types, product signs, largest of three, day categories, range membership, compound classifications, quadratic root nature, BMI categories, discount codes, AND-gated admission.',
    sort_order: 5,
  },
  questions: [
    {
      id: 'py-conditionals-l1-01-sign-of-n',
      title: 'Sign Of N',
      level: 1,
      seq: 1,
      type: 'coding',
      objective: 'Classify an integer into three groups.',
      concept: 'One if / elif / else chain covers mutually exclusive cases.',
      statement: `Read one integer. Print exactly one word:

Positive   (when n > 0)
Negative   (when n < 0)
Zero       (when n is 0)`,
      inputFormat: 'One integer.',
      outputFormat: 'One of the three words.',
      constraints: '-1000000 to 1000000',
      complexity: 'O(1)',
      starterBody: `n = int(input())
# TODO: if / elif / else printing exactly one word
`,
      examples: [
        { input: '5', output: 'Positive', explanation: '5 > 0 chooses the first branch.' },
      ],
      tests: [
        { input: '5', output: 'Positive', hidden: false },
        { input: '-8', output: 'Negative', hidden: true },
        { input: '0', output: 'Zero', hidden: true },
        { input: '7', output: 'Positive', hidden: true },
      ],
      hints: [
        'if n > 0: Positive, elif n < 0: Negative, else Zero.',
        'Zero is neither of the two strict comparisons.',
        'Only ONE word may print.',
      ],
      solution: {
        code: `n = int(input())
if n > 0:
    print('Positive')
elif n < 0:
    print('Negative')
else:
    print('Zero')`,
        explanationEn: 'Three mutually exclusive branches: the first true condition wins and the rest are skipped.',
        explanationHi: 'Teen sharat me se jo pehli sahi wahi chal jaati hai; baki skip.',
      },
      edgeCases: [],
      tags: ['conditionals', 'sign'],
    },
    {
      id: 'py-conditionals-l1-02-pass-or-fail',
      title: 'Pass Or Fail',
      level: 1,
      seq: 2,
      type: 'coding',
      objective: 'Apply a cut-off rule to a score.',
      concept: 'Boundary comparisons: >= includes the cut-off itself.',
      statement: `Read a score from 0 to 100. Print:

Pass   (score 40 or more)
Fail   (score below 40)`,
      inputFormat: 'One integer score.',
      outputFormat: 'Pass or Fail.',
      constraints: '0 to 100',
      complexity: 'O(1)',
      starterBody: `score = int(input())
# TODO: 40 or more passes
`,
      examples: [
        { input: '72', output: 'Pass', explanation: '72 clears the 40 cut-off.' },
      ],
      tests: [
        { input: '72', output: 'Pass', hidden: false },
        { input: '40', output: 'Pass', hidden: true },
        { input: '39', output: 'Fail', hidden: true },
        { input: '0', output: 'Fail', hidden: true },
      ],
      hints: [
        'score >= 40 is Pass — the 40 itself passes.',
        'A single if/else pair is enough.',
        '39 sits just below the line and fails.',
      ],
      solution: {
        code: `score = int(input())
if score >= 40:
    print('Pass')
else:
    print('Fail')`,
        explanationEn: 'The >= operator includes the boundary value, so 40 passes while 39 fails.',
        explanationHi: '40 bhi Pass hai (>= me), 39 Fail.',
      },
      edgeCases: [],
      tags: ['conditionals', 'cutoff'],
    },
    {
      id: 'py-conditionals-l1-03-ticket-type',
      title: 'Adult Or Child',
      level: 1,
      seq: 3,
      type: 'coding',
      objective: 'Split ages at the adult threshold.',
      concept: 'Same >= pattern, applied to age.',
      statement: `Read an age. Print exactly one word:

Adult   (age 18 or more)
Child   (age below 18)`,
      inputFormat: 'One integer age.',
      outputFormat: 'Adult or Child.',
      constraints: '0 to 120',
      complexity: 'O(1)',
      starterBody: `age = int(input())
# TODO: 18 or more -> Adult
`,
      examples: [
        { input: '21', output: 'Adult', explanation: '21 is past 18.' },
      ],
      tests: [
        { input: '21', output: 'Adult', hidden: false },
        { input: '18', output: 'Adult', hidden: true },
        { input: '17', output: 'Child', hidden: true },
        { input: '9', output: 'Child', hidden: true },
      ],
      hints: [
        '18 counts as Adult; 17 does not.',
        'One comparison against the threshold.',
        'The words have exact capitalisation.',
      ],
      solution: {
        code: `age = int(input())
if age >= 18:
    print('Adult')
else:
    print('Child')`,
        explanationEn: 'The threshold splits the whole age range into two clean halves.',
        explanationHi: 'Age 18 se badi ya barabar => Adult warna Child.',
      },
      edgeCases: [],
      tags: ['conditionals', 'cutoff'],
    },
    {
      id: 'py-conditionals-l1-04-digit-breadth',
      title: 'One Digit Or More',
      level: 1,
      seq: 4,
      type: 'coding',
      objective: 'Compare magnitude to a place-value boundary.',
      concept: 'A non-negative number below 10 has exactly one digit.',
      statement: `Read a non-negative integer n (0-999). Print:

One digit   (n < 10)
More digits (n >= 10)`,
      inputFormat: 'One integer 0-999.',
      outputFormat: 'One of the two phrases.',
      constraints: '0 to 999',
      complexity: 'O(1)',
      starterBody: `n = int(input())
# TODO: below 10 means one digit
`,
      examples: [
        { input: '7', output: 'One digit', explanation: 'Single digits are below 10.' },
      ],
      tests: [
        { input: '7', output: 'One digit', hidden: false },
        { input: '55', output: 'More digits', hidden: true },
        { input: '99', output: 'More digits', hidden: true },
        { input: '0', output: 'One digit', hidden: true },
      ],
      hints: [
        'The phrases keep the capital O only.',
        '9 is one digit; 10 is already two.',
        'Zero is a single digit.',
      ],
      solution: {
        code: `n = int(input())
if n < 10:
    print('One digit')
else:
    print('More digits')`,
        explanationEn: 'Place value keeps it trivial: 0-9 spans one digit position, everything from 10 on spans at least two.',
        explanationHi: '10 se chhota matlab ek hi aank; usse bade me zyada.',
      },
      edgeCases: [],
      tags: ['conditionals', 'numbers'],
    },
    {
      id: 'py-conditionals-l1-05-same-last-letter',
      title: 'Same Last Letter',
      level: 1,
      seq: 5,
      type: 'coding',
      objective: 'Compare the final characters of two words with one boolean line.',
      concept: 'Indexing into [-1] and comparison combine into a direct boolean answer.',
      statement: `Read two lowercase words on one line, separated by a space. Print:

Same last: <True when both words end with the same letter, else False>`,
      inputFormat: 'One line, two words separated by a space.',
      outputFormat: 'The Same last line.',
      constraints: 'Lengths 2-12; lowercase letters only',
      complexity: 'O(1)',
      starterBody: `a, b = input().split()
# TODO: compare the last characters and print the boolean
`,
      examples: [
        { input: 'test sit', output: 'Same last: True', explanation: 'Both end with t.' },
      ],
      tests: [
        { input: 'test sit', output: 'Same last: True', hidden: false },
        { input: 'cat dog', output: 'Same last: False', hidden: true },
        { input: 'ab xb', output: 'Same last: True', hidden: true },
        { input: 'hi go', output: 'Same last: False', hidden: true },
      ],
      hints: [
        'a[-1] is the last character of the first word.',
        '== between the two ending characters returns the bool directly.',
        'No if needed — print the comparison itself.',
      ],
      solution: {
        code: `a, b = input().split()
print(f"Same last: {a[-1] == b[-1]}")`,
        explanationEn: 'Both words surrender their final character to one comparison; True/False follows automatically.',
        explanationHi: 'Dono ke aakhri akshar "== " se; pehle se hi bool.',
      },
      edgeCases: [],
      tags: ['conditionals', 'strings'],
    },
    {
      id: 'py-conditionals-l1-06-bigger-of-two',
      title: 'Bigger Of Two',
      level: 1,
      seq: 6,
      type: 'coding',
      objective: 'Print the larger number without helper functions.',
      concept: 'A plain if/else realises the maximum by hand (built-ins banned here).',
      statement: `Read two integers a and b on one line. Print ONE line:

Big: <the larger of the two numbers>

Do NOT use min() or max() — write the branch yourself. With equal values either may print (they are the same number).`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'The Big line with the larger value.',
      constraints: '-1000 to 1000',
      complexity: 'O(1)',
      starterBody: `a, b = map(int, input().split())
# TODO: if a >= b print a else print b (after Big:)
`,
      examples: [
        { input: '3 9', output: 'Big: 9', explanation: '9 wins the comparison.' },
      ],
      tests: [
        { input: '3 9', output: 'Big: 9', hidden: false },
        { input: '12 4', output: 'Big: 12', hidden: true },
        { input: '-5 -9', output: 'Big: -5', hidden: true },
        { input: '8 8', output: 'Big: 8', hidden: true },
      ],
      hints: [
        'With negatives remember -5 is LARGER than -9.',
        'The branch prints one of the two read variables, nothing computed.',
        'Equal values satisfy either branch with identical output.',
      ],
      solution: {
        code: `a, b = map(int, input().split())
if a >= b:
    print(f"Big: {a}")
else:
    print(f"Big: {b}")`,
        explanationEn: 'The >= chooses a cover for equality; both branches print exactly one variable with the label.',
        explanationHi: 'if-else hi kaam karta hai; max() mana hai.',
      },
      edgeCases: [],
      tags: ['conditionals', 'branching'],
    },
    {
      id: 'py-conditionals-l1-07-free-or-bill',
      title: 'Free Entry Or Bill',
      level: 1,
      seq: 7,
      type: 'coding',
      objective: 'Branch between a free case and a computed bill.',
      concept: 'One condition tests a special case; the else branch computes.',
      statement: `Read an integer count of visitors. Print:

Free                      (count is 0)
Bill: <count * 10>        (for any count 1 or more)

10 rupees per visitor, but zero visitors pay nothing (and the Bill line does NOT print).`,
      inputFormat: 'One integer.',
      outputFormat: 'Free, or the Bill line.',
      constraints: '0 to 100',
      complexity: 'O(1)',
      starterBody: `count = int(input())
# TODO: count == 0 -> Free, otherwise Bill: count * 10
`,
      examples: [
        { input: '3', output: 'Bill: 30', explanation: 'Three visitors pay 30.' },
      ],
      tests: [
        { input: '3', output: 'Bill: 30', hidden: false },
        { input: '0', output: 'Free', hidden: true },
        { input: '1', output: 'Bill: 10', hidden: true },
        { input: '7', output: 'Bill: 70', hidden: true },
      ],
      hints: [
        'The special (free) case tests equality with 0.',
        'Money is count * 10 — always whole rupees.',
        'Exactly one line prints.',
      ],
      solution: {
        code: `count = int(input())
if count == 0:
    print('Free')
else:
    print(f"Bill: {count * 10}")`,
        explanationEn: 'Equality guard first (Free), arithmetic in the else only when at least one visitor came.',
        explanationHi: '0 par Free, warna count * 10 ka bill.',
      },
      edgeCases: [],
      tags: ['conditionals', 'money'],
    },
    {
      id: 'py-conditionals-l1-08-case-finder',
      title: 'Upper Or Lower Letter',
      level: 1,
      seq: 8,
      type: 'coding',
      objective: 'Determine letter case by direct character comparison.',
      concept: 'Characters compare by their code value; all lowercase letters sit above capital Z.',
      statement: `Read one line whose FIRST character is a letter. Print:

Upper   (the first character is a capital A-Z)
Lower   (the first character is a lowercase a-z)`,
      inputFormat: 'One line starting with a letter.',
      outputFormat: 'Upper or Lower.',
      constraints: 'The first character is an English letter',
      complexity: 'O(1)',
      starterBody: `ch = input()[0]
# TODO: compare ch >= 'a' means lowercase
`,
      examples: [
        { input: 'g', output: 'Lower', explanation: 'Lowercase letters compare beyond capital Z.' },
      ],
      tests: [
        { input: 'g', output: 'Lower', hidden: false },
        { input: 'G', output: 'Upper', hidden: true },
        { input: 'm', output: 'Lower', hidden: true },
        { input: 'Z', output: 'Upper', hidden: true },
      ],
      hints: [
        'ch >= "a" separates the lowercase block since uppercase letters all compare below it.',
        'Take just the first character with input()[0].',
        'Z is the largest uppercase letter — still Upper.',
      ],
      solution: {
        code: `ch = input()[0]
if ch >= 'a':
    print('Lower')
else:
    print('Upper')`,
        explanationEn: 'Character ordering by code: the whole lowercase block outranks capital Z, so one >= test suffices.',
        explanationHi: 'Chota/bada comparison code ke hisaab se: a-z sab capital se bade.',
      },
      edgeCases: [],
      tags: ['conditionals', 'strings'],
    },
    {
      id: 'py-conditionals-l2-01-grade-band',
      title: 'Grade Band',
      level: 2,
      seq: 9,
      type: 'coding',
      objective: 'Map a score onto five ordered bands with elif chain.',
      concept: 'Ordered elifs from the top down keep each band condition simple.',
      statement: `Read a score 0-100. Print exactly one letter:

A   (90 or more)
B   (80-89)
C   (60-79)
D   (40-59)
F   (below 40)`,
      inputFormat: 'One integer score.',
      outputFormat: 'One letter.',
      constraints: '0 to 100',
      complexity: 'O(1)',
      starterBody: `score = int(input())
# TODO: if/elif/elif/elif/else chain from A downwards
`,
      examples: [
        { input: '72', output: 'C', explanation: '72 lands in the 60-79 band.' },
      ],
      tests: [
        { input: '72', output: 'C', hidden: false },
        { input: '90', output: 'A', hidden: true },
        { input: '89', output: 'B', hidden: true },
        { input: '39', output: 'F', hidden: true },
      ],
      hints: [
        'Check the highest threshold first; every later elif inherits "below the previous one".',
        'Chained order A, B, C, D, F keeps every condition a single >= (with an else at the bottom).',
        '89 misses A by one and lands in B.',
      ],
      solution: {
        code: `score = int(input())
if score >= 90:
    print('A')
elif score >= 80:
    print('B')
elif score >= 60:
    print('C')
elif score >= 40:
    print('D')
else:
    print('F')`,
        explanationEn: 'Top-down elifs mean "still greater than or equal to the band edge — but already below the previous band", so each branch stays one comparison.',
        explanationHi: 'Upar se neeche adsmart: pehli sharat jo hit kare wahi band.',
      },
      edgeCases: [],
      tags: ['conditionals', 'elif'],
    },
    {
      id: 'py-conditionals-l2-02-leap-check',
      title: 'Leap Year Check',
      level: 2,
      seq: 10,
      type: 'coding',
      objective: 'Apply the full leap-year rule in one boolean expression.',
      concept: 'Leap = divisible by 4 AND (not a century OR divisible by 400).',
      statement: `Read a year. Print:

Leap: <True or False>

Rule: the year must divide by 4, but a whole-century year only leaps when it divides by 400.`,
      inputFormat: 'One year (1583 to 3000).',
      outputFormat: 'The Leap line.',
      constraints: '1583 to 3000',
      complexity: 'O(1)',
      starterBody: `year = int(input())
# TODO: leap = divisible by 4 and (not century or divisible by 400)
`,
      examples: [
        { input: '2024', output: 'Leap: True', explanation: 'Divides by 4, no century issue.' },
      ],
      tests: [
        { input: '2024', output: 'Leap: True', hidden: false },
        { input: '1900', output: 'Leap: False', hidden: true },
        { input: '2000', output: 'Leap: True', hidden: true },
        { input: '2023', output: 'Leap: False', hidden: true },
      ],
      hints: [
        '1900 divides by 100 but not by 400 — NOT a leap year.',
        '2000 is the rare century exception that does divide by 400.',
        'y % 4 == 0 is the base condition; the century part is (y % 100 != 0) or (y % 400 == 0).',
      ],
      solution: {
        code: `year = int(input())
leap = (year % 4 == 0) and ((year % 100 != 0) or (year % 400 == 0))
print(f"Leap: {leap}")`,
        explanationEn: 'The and/or nesting encodes the calendar rule exactly; both 2000 and 1900 test the century clause and differ.',
        explanationHi: '4 se bhaag + (100 na ho YA 400 ho) — isi se 1900 nahi, 2000 leap.',
      },
      edgeCases: [],
      tags: ['conditionals', 'boolean', 'calendar'],
    },
    {
      id: 'py-conditionals-l2-03-triangle-kind',
      title: 'Triangle Kind',
      level: 2,
      seq: 11,
      type: 'coding',
      objective: 'Classify a triangle by side equality.',
      concept: 'Equality tests from most specific to least: all equal, then any pair.',
      statement: `Read three positive side lengths a, b, c on one line. Print exactly one word:

Equilateral   (all three sides equal)
Isosceles     (exactly two sides equal)
Scalene       (no equal sides)`,
      inputFormat: 'Three integers separated by spaces.',
      outputFormat: 'One of the three words.',
      constraints: '1 to 1000 each',
      complexity: 'O(1)',
      starterBody: `a, b, c = map(int, input().split())
# TODO: all equal first, then any pair equal, else scalene
`,
      examples: [
        { input: '5 5 5', output: 'Equilateral', explanation: 'All sides match.' },
      ],
      tests: [
        { input: '5 5 5', output: 'Equilateral', hidden: false },
        { input: '4 4 7', output: 'Isosceles', hidden: true },
        { input: '3 4 5', output: 'Scalene', hidden: true },
        { input: '6 9 6', output: 'Isosceles', hidden: true },
      ],
      hints: [
        'a == b == c chains all three at once.',
        'Isosceles means ANY pair matches: a==b or b==c or a==c.',
        '6 9 6 has two 6s — not Equilateral, still Isosceles.',
      ],
      solution: {
        code: `a, b, c = map(int, input().split())
if a == b == c:
    print('Equilateral')
elif a == b or b == c or a == c:
    print('Isosceles')
else:
    print('Scalene')`,
        explanationEn: 'Most-specific condition first; the or-chain then sweeps every pair, and whatever survives is Scalene.',
        explanationHi: 'Pahle teen barabar, phir koi ek zodd; har taraf matmilan to Scalene.',
      },
      edgeCases: [],
      tags: ['conditionals', 'geometry'],
    },
    {
      id: 'py-conditionals-l2-04-sign-product',
      title: 'Product Sign',
      level: 2,
      seq: 12,
      type: 'coding',
      objective: 'Decide the sign of a multiplication without printing the product.',
      concept: 'Sign rules: same signs multiply to positive, mixed to negative, any zero kills it.',
      statement: `Read two integers a and b on one line. Print:

Sign: Positive    (product a*b > 0)
Sign: Negative    (product a*b < 0)
Sign: Zero        (product is 0)`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'One Sign line.',
      constraints: '-1000 to 1000',
      complexity: 'O(1)',
      starterBody: `a, b = map(int, input().split())
# TODO: compare the product against 0
`,
      examples: [
        { input: '5 3', output: 'Sign: Positive', explanation: 'Two positives multiply positive.' },
      ],
      tests: [
        { input: '5 3', output: 'Sign: Positive', hidden: false },
        { input: '-4 6', output: 'Sign: Negative', hidden: true },
        { input: '0 9', output: 'Sign: Zero', hidden: true },
        { input: '-2 -3', output: 'Sign: Positive', hidden: true },
      ],
      hints: [
        '-2 * -3 is positive: two negations cancel.',
        'A single zero operand forces Zero regardless of the other.',
        'You may compute p = a * b once and branch on p.',
      ],
      solution: {
        code: `a, b = map(int, input().split())
p = a * b
if p > 0:
    print('Sign: Positive')
elif p < 0:
    print('Sign: Negative')
else:
    print('Sign: Zero')`,
        explanationEn: 'The product collapses the two operands into one value whose sign alone is decided.',
        explanationHi: 'Product nikaalo, his aab signs pe sharpen teeno case.',
      },
      edgeCases: [],
      tags: ['conditionals', 'arithmetic'],
    },
    {
      id: 'py-conditionals-l2-05-largest-three',
      title: 'Largest Of Three',
      level: 2,
      seq: 13,
      type: 'coding',
      objective: 'Pick the maximum from three variables with explicit branches.',
      concept: 'Compare down the list; ties resolve to the first match (any of the equal ones is fine).',
      statement: `Read three integers a, b, c on one line. Print:

Max: <the largest value>

Do NOT use max() — write the branch logic yourself.`,
      inputFormat: 'Three integers separated by spaces.',
      outputFormat: 'The Max line.',
      constraints: '-1000 to 1000',
      complexity: 'O(1)',
      starterBody: `a, b, c = map(int, input().split())
# TODO: nested/ordered comparisons to keep the largest
`,
      examples: [
        { input: '7 2 9', output: 'Max: 9', explanation: '9 beats both others.' },
      ],
      tests: [
        { input: '7 2 9', output: 'Max: 9', hidden: false },
        { input: '-1 -5 -3', output: 'Max: -1', hidden: true },
        { input: '4 4 1', output: 'Max: 4', hidden: true },
        { input: '0 0 0', output: 'Max: 0', hidden: true },
      ],
      hints: [
        'Start by assuming a is the best, then dethrone it.',
        'Or compare in a chain: if a >= b and a >= c -> a is an answer.',
        'All-equal inputs print whatever branch fires — same value either way.',
      ],
      solution: {
        code: `a, b, c = map(int, input().split())
best = a
if b > best:
    best = b
if c > best:
    best = c
print(f"Max: {best}")`,
        explanationEn: 'A running best variable beats explicit nesting; strict > keeps earlier discovered equal values.',
        explanationHi: 'best variable aage badhaate jaana — stricT > me barabar par pehla bachta hai.',
      },
      edgeCases: [],
      tags: ['conditionals', 'branching'],
    },
    {
      id: 'py-conditionals-l2-06-fare-tier',
      title: 'Fare Tier',
      level: 2,
      seq: 14,
      type: 'coding',
      objective: 'Place an age into one of three fare classes.',
      concept: 'Two thresholds split the age axis into three elif regions.',
      statement: `Read an age. Print exactly one word:

Half    (age below 12)
Full    (age 12 up to 59)
Senior  (age 60 or more)`,
      inputFormat: 'One integer age.',
      outputFormat: 'One of the three words.',
      constraints: '0 to 120',
      complexity: 'O(1)',
      starterBody: `age = int(input())
# TODO: three regions with two cutoffs (12 and 60)
`,
      examples: [
        { input: '30', output: 'Full', explanation: 'Ages 12-59 travel full fare.' },
      ],
      tests: [
        { input: '30', output: 'Full', hidden: false },
        { input: '8', output: 'Half', hidden: true },
        { input: '12', output: 'Full', hidden: true },
        { input: '70', output: 'Senior', hidden: true },
      ],
      hints: [
        '12 itself is Full — below 12 is Half.',
        '60 strictly starts Senior.',
        'Order your elifs so each covers what remains.',
      ],
      solution: {
        code: `age = int(input())
if age < 12:
    print('Half')
elif age < 60:
    print('Full')
else:
    print('Senior')`,
        explanationEn: 'First split at 12; everything that falls past it then splits at 60.',
        explanationHi: '12 se neeche Half; 60 se kam Full; aage 60+ Senior.',
      },
      edgeCases: [],
      tags: ['conditionals', 'elif'],
    },
    {
      id: 'py-conditionals-l2-07-range-gate',
      title: 'Two Digit Range',
      level: 2,
      seq: 15,
      type: 'coding',
      objective: 'Test membership of a value in a closed interval.',
      concept: 'A chained comparison 10 <= n <= 99 does both tests in one expression.',
      statement: `Read one integer n. Print:

In range    (10 <= n <= 99)
Out of range (otherwise)`,
      inputFormat: 'One integer.',
      outputFormat: 'One of the two phrases.',
      constraints: '-100000 to 100000',
      complexity: 'O(1)',
      starterBody: `n = int(input())
# TODO: chained comparison 10 <= n <= 99
`,
      examples: [
        { input: '55', output: 'In range', explanation: '55 lies between 10 and 99.' },
      ],
      tests: [
        { input: '55', output: 'In range', hidden: false },
        { input: '10', output: 'In range', hidden: true },
        { input: '100', output: 'Out of range', hidden: true },
        { input: '9', output: 'Out of range', hidden: true },
      ],
      hints: [
        'Both bounds are inclusive.',
        'Write n is BETWEEN 10 and 99 as one chained comparison.',
        'Exactly 100 fails by one.',
      ],
      solution: {
        code: `n = int(input())
if 10 <= n <= 99:
    print('In range')
else:
    print('Out of range')`,
        explanationEn: 'The chained form evaluates the middle once and joins both inequalities with and.',
        explanationHi: '10 <= n <= 99 — dono sharat ek saath.',
      },
      edgeCases: [],
      tags: ['conditionals', 'range'],
    },
    {
      id: 'py-conditionals-l3-01-leap-and-parity',
      title: 'Leap And Parity',
      level: 3,
      seq: 16,
      type: 'coding',
      objective: 'Combine the leap rule with even/odd into one compound label.',
      concept: 'Two independent classifications join into FOUR possible outputs.',
      statement: `Read a year. Print one combined label (single space between words):

Leap even | Leap odd | Common even | Common odd

Leap shares the leap-year rule (divide by 4, century needs 400); even means the year divides by 2.`,
      inputFormat: 'One year (1583 to 3000).',
      outputFormat: 'One two-word label.',
      constraints: '1583 to 3000',
      complexity: 'O(1)',
      starterBody: `year = int(input())
# TODO: compute leap and even booleans, print the right pair
`,
      examples: [
        { input: '2024', output: 'Leap even', explanation: '2024 leaps and divides by 2.' },
      ],
      tests: [
        { input: '2024', output: 'Leap even', hidden: false },
        { input: '2000', output: 'Leap even', hidden: true },
        { input: '1901', output: 'Common odd', hidden: true },
        { input: '2023', output: 'Common odd', hidden: true },
      ],
      hints: [
        'Decide leap first (2020-like rule), then evenness — or vice versa.',
        'Every leap year checked here is even, but keep the logic general anyway.',
        '1900-style centuries matter: 1901 is Common odd.',
      ],
      solution: {
        code: `year = int(input())
leap = (year % 4 == 0) and ((year % 100 != 0) or (year % 400 == 0))
even = year % 2 == 0
if leap and even:
    print('Leap even')
elif leap and not even:
    print('Leap odd')
elif even and not leap:
    print('Common even')
else:
    print('Common odd')`,
        explanationEn: 'Two booleans give four jointly exclusive outcomes; the elif chain lists each combination in a guarded order.',
        explanationHi: 'Do bool, chaar case: leap/even combos hi output.',
      },
      edgeCases: [],
      tags: ['conditionals', 'calendar'],
    },
    {
      id: 'py-conditionals-l3-02-root-nature',
      title: 'Root Nature',
      level: 3,
      seq: 17,
      type: 'coding',
      objective: 'Classify quadratic roots by the discriminant sign.',
      concept: 'D = b² - 4ac drives the case split: two/one/none.',
      statement: `Read three integers a, b, c on one line (a is never 0). Print:

Two roots    (D = b*b - 4*a*c > 0)
One root     (D = 0)
No real roots (D < 0)`,
      inputFormat: 'Three integers separated by spaces.',
      outputFormat: 'One of the three phrases.',
      constraints: 'a from -50 to 50 and a != 0; b, c from -50 to 50',
      complexity: 'O(1)',
      starterBody: `a, b, c = map(int, input().split())
d = b * b - 4 * a * c
# TODO: branch on the sign of d
`,
      examples: [
        { input: '1 5 6', output: 'Two roots', explanation: 'D = 25 - 24 = 1, strictly positive.' },
      ],
      tests: [
        { input: '1 5 6', output: 'Two roots', hidden: false },
        { input: '1 2 1', output: 'One root', hidden: true },
        { input: '1 1 1', output: 'No real roots', hidden: true },
        { input: '2 4 2', output: 'One root', hidden: true },
      ],
      hints: [
        'Compute d once, then three-way branch.',
        'Test 2: 4 - 4 = 0 exactly.',
        'Test 3: 1 - 4 = -3 dips below zero.',
      ],
      solution: {
        code: `a, b, c = map(int, input().split())
d = b * b - 4 * a * c
if d > 0:
    print('Two roots')
elif d == 0:
    print('One root')
else:
    print('No real roots')`,
        explanationEn: 'The discriminant formula becomes one multiplication-heavy expression; its sign occupies exactly one of the three branches.',
        explanationHi: 'd = b² - 4ac; d ke sign ke hisaab se teen jawab.',
      },
      edgeCases: [],
      tags: ['conditionals', 'quadratic'],
    },
    {
      id: 'py-conditionals-l3-03-bmi-category',
      title: 'BMI With Category',
      level: 3,
      seq: 18,
      type: 'coding',
      objective: 'Compute BMI and classify immediately.',
      concept: 'One computed value feeds a four-band classification chain.',
      statement: `Read weight (kg) and height (m) on one line, both with decimals. Print two lines:

BMI: <value with exactly 1 decimal place>
Then exactly ONE word for the band:
Under   (bmi < 18.5)
Normal  (18.5 <= bmi < 25)
Over    (25 <= bmi < 30)
Obese   (bmi >= 30)`,
      inputFormat: 'Two decimals separated by a space.',
      outputFormat: 'BMI line, then the band word.',
      constraints: 'Height 0.1 to 2.5; weight 1 to 200 (test values sit away from band edges)',
      complexity: 'O(1)',
      starterBody: `w, h = map(float, input().split())
bmi = w / (h * h)
# TODO: print BMI with 1 decimal, then the band with if/elif/else
`,
      examples: [
        { input: '70 1.75', output: 'BMI: 22.9\nNormal', explanation: '22.86 prints as 22.9 and lands in Normal.' },
      ],
      tests: [
        { input: '70 1.75', output: 'BMI: 22.9\nNormal', hidden: false },
        { input: '45 1.7', output: 'BMI: 15.6\nUnder', hidden: true },
        { input: '90 1.8', output: 'BMI: 27.8\nOver', hidden: true },
        { input: '100 1.7', output: 'BMI: 34.6\nObese', hidden: true },
      ],
      hints: [
        'Round the DISPLAY only; classify with the unrounded bmi.',
        '22.857 prints 22.9 — that is a display rule, not the label rule.',
        'The four words cap it: Under, Normal, Over, Obese.',
      ],
      solution: {
        code: `w, h = map(float, input().split())
bmi = w / (h * h)
print(f"BMI: {bmi:.1f}")
if bmi < 18.5:
    print('Under')
elif bmi < 25:
    print('Normal')
elif bmi < 30:
    print('Over')
else:
    print('Obese')`,
        explanationEn: 'The value is computed once; formatting and classification are two separate consumers of the same variable.',
        explanationHi: 'Ek baar BMI nilkla; chhapepo 1 decimal, warna choot band.',
      },
      edgeCases: [],
      tags: ['conditionals', 'health'],
    },
    {
      id: 'py-conditionals-l3-04-discount-code',
      title: 'Discount Code',
      level: 3,
      seq: 19,
      type: 'coding',
      objective: 'Case-match a coupon string against known codes.',
      concept: 'String equality branches select the discount percentage.',
      statement: `Read a price (integer rupees) and a coupon code on one line. Print:

Pay: <price after discount>

Codes: SAVE10 takes 10 percent off, SAVE25 takes 25 percent off, NONE (or any other word) pays full — the code must match EXACTLY.`,
      inputFormat: 'One line: price and code separated by a space.',
      outputFormat: 'The Pay line.',
      constraints: 'Price 1 to 100000; code word is uppercase letters',
      complexity: 'O(1)',
      starterBody: `parts = input().split()
price = int(parts[0])
code = parts[1]
# TODO: match code to the discount and print the payable amount
`,
      examples: [
        { input: '100 SAVE10', output: 'Pay: 90', explanation: 'Ten percent off 100 leaves 90.' },
      ],
      tests: [
        { input: '100 SAVE10', output: 'Pay: 90', hidden: false },
        { input: '200 SAVE25', output: 'Pay: 150', hidden: true },
        { input: '100 NONE', output: 'Pay: 100', hidden: true },
        { input: '80 SAVE25', output: 'Pay: 60', hidden: true },
      ],
      hints: [
        'if code == "SAVE10": elif code == "SAVE25": else full price.',
        'Payments stay whole rupees here (test prices divide exactly).',
        'Exactness: save10 would NOT match SAVE10.',
      ],
      solution: {
        code: `parts = input().split()
price = int(parts[0])
code = parts[1]
if code == 'SAVE10':
    pay = price - price * 10 // 100
elif code == 'SAVE25':
    pay = price - price * 25 // 100
else:
    pay = price
print(f"Pay: {pay}")`,
        explanationEn: 'String equality drives the branch; the integer arithmetic 100 - 10//100-style deduction keeps results exact.',
        explanationHi: 'Code se percent; whole rupaye me hi ghat.',
      },
      edgeCases: [],
      tags: ['conditionals', 'strings', 'money'],
    },
    {
      id: 'py-conditionals-l3-05-admission-gate',
      title: 'Both Or Out',
      level: 3,
      seq: 20,
      type: 'coding',
      objective: 'Admit only when two independent conditions hold together.',
      concept: 'The and operator makes a gate: one failure rejects everything.',
      statement: `Read marks and attendance as two integers on one line. Print:

Admitted   (marks >= 40 AND attendance >= 75)
Rejected   (any other combination)`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'Admitted or Rejected.',
      constraints: 'marks 0-100; attendance 0-100',
      complexity: 'O(1)',
      starterBody: `marks, att = map(int, input().split())
# TODO: both conditions must hold for Admitted
`,
      examples: [
        { input: '50 80', output: 'Admitted', explanation: 'Both gates open.' },
      ],
      tests: [
        { input: '50 80', output: 'Admitted', hidden: false },
        { input: '39 80', output: 'Rejected', hidden: true },
        { input: '50 74', output: 'Rejected', hidden: true },
        { input: '40 75', output: 'Admitted', hidden: true },
      ],
      hints: [
        'marks >= 40 and att >= 75 is the condition — literally that.',
        '39 with a perfect attendance still loses: one miss is enough.',
        'A single if/else outputs the word.',
      ],
      solution: {
        code: `marks, att = map(int, input().split())
if marks >= 40 and att >= 75:
    print('Admitted')
else:
    print('Rejected')`,
        explanationEn: 'and demands BOTH operands true; the tests show each side failing alone and both passing at the boundary.',
        explanationHi: 'and me dono chahiye; ek bhi kam ho to Rejected.',
      },
      edgeCases: [],
      tags: ['conditionals', 'boolean'],
    },
  ],
};
