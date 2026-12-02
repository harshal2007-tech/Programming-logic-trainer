'use strict';
/* py-functions specs — Python topic 11 of 14.
   Backtick template literals carry real newlines; no \n escape discipline.
   Never put a backtick or ${ inside content.
   Every solution defines at least one function and calls it.
   Distinct from py-strings ('Count The Character' counts a given char; 'Vowel Tally'
   counts vowels): this topic teaches def, parameters, return values and composition. */

module.exports = {
  language: 'python',
  topic: {
    id: 'py-functions',
    name: 'Functions',
    description: 'Writing and calling Python functions: add, square, negativity checks, concatenated repeats, larger-of-two, three-number sums, length thresholds, temperature conversion, averages, digit counting, inclusive range sums, digit sums, grade letters, rectangle areas, string shrinking, composed pipelines, tuple returns, bounds pairs, three-way medians and packaged statistics.',
    sort_order: 11,
  },
  questions: [
    {
      id: 'py-functions-l1-01-add-fn',
      title: 'Add Function',
      level: 1,
      seq: 1,
      type: 'coding',
      objective: 'Wrap an addition into your first function.',
      concept: 'def names the task; parameters ride in; return sends the answer back out.',
      statement: `Define a function:

def add(a, b):
    return the sum of a and b

Then read two integers, call it, and print: Add: <sum>

Example: inputs 3 and 4 print Add: 7`,
      inputFormat: 'One line: two integers.',
      outputFormat: 'One Add: line.',
      constraints: 'Any integers',
      complexity: 'O(1)',
      starterBody: `a, b = map(int, input().split())\n\ndef add(x, y):\n    # TODO: return the sum\n    pass\n\n# TODO: print Add: <add(a, b)>\n`,
      examples: [
        { input: '3 4', output: 'Add: 7', explanation: 'add(3, 4) returns 7 and the print shows it.' },
      ],
      tests: [
        { input: '3 4', output: 'Add: 7', hidden: false },
        { input: '10 20', output: 'Add: 30', hidden: true },
        { input: '-5 5', output: 'Add: 0', hidden: true },
        { input: '0 0', output: 'Add: 0', hidden: true },
      ],
      hints: [
        'The body is a single return a + b line.',
        'Call with add(a, b) - names inside the def do not have to match the variables.',
        'The function RETURNS the value; the print lives outside.',
      ],
      solution: {
        code: `a, b = map(int, input().split())

def add(x, y):
    return x + y

print('Add: ' + str(add(a, b)))`,
        explanationEn: 'The def block defines the recipe once; each call executes it with fresh arguments and hands back the result.',
        explanationHi: 'def add: return x + y; print bade se call hua.',
      },
      edgeCases: [],
      tags: ['functions', 'basics'],
    },
    {
      id: 'py-functions-l1-02-square-return',
      title: 'Square Return',
      level: 1,
      seq: 2,
      type: 'coding',
      objective: 'Return a computed value from one input.',
      concept: 'A one-parameter function maps its argument to a result through multiplication.',
      statement: `Define def square(x) that returns x * x. Read one integer and print: Square: <value>

Example: input 6 prints Square: 36`,
      inputFormat: 'One integer.',
      outputFormat: 'One Square: line.',
      constraints: 'Any integer',
      complexity: 'O(1)',
      starterBody: `n = int(input())\n\ndef square(x):\n    # TODO: return x * x\n    pass\n\n# TODO: print Square: <square(n)>\n`,
      examples: [
        { input: '6', output: 'Square: 36', explanation: 'Six times six - any sign disappears into the product.' },
      ],
      tests: [
        { input: '6', output: 'Square: 36', hidden: false },
        { input: '12', output: 'Square: 144', hidden: true },
        { input: '-7', output: 'Square: 49', hidden: true },
        { input: '0', output: 'Square: 0', hidden: true },
      ],
      hints: [
        'x * x (never x ** x) is the square.',
        'A negative input squares to a positive number.',
        'Pass n straight into square(n).',
      ],
      solution: {
        code: `n = int(input())

def square(x):
    return x * x

print('Square: ' + str(square(n)))`,
        explanationEn: 'Single-parameter functions isolate a tiny pure transformation; the call site stays clutter-free.',
        explanationHi: 'x * x return karo; -7 bhi 49 hi dega.',
      },
      edgeCases: [],
      tags: ['functions', 'basics'],
    },
    {
      id: 'py-functions-l1-03-negative-check-fn',
      title: 'Negative Check Function',
      level: 1,
      seq: 3,
      type: 'coding',
      objective: 'Return a boolean verdict.',
      concept: 'Functions can return comparisons directly - the expression IS the boolean.',
      statement: `Define def is_neg(x) that returns True when x is negative, False otherwise (zero is NOT negative). Read one integer and print: Neg: <True or False>

Example: input -4 prints Neg: True`,
      inputFormat: 'One integer.',
      outputFormat: 'One Neg: line.',
      constraints: 'Any integer',
      complexity: 'O(1)',
      starterBody: `n = int(input())\n\ndef is_neg(x):\n    # TODO: return the comparison result\n    pass\n\n# TODO: print Neg: <is_neg(n)>\n`,
      examples: [
        { input: '-4', output: 'Neg: True', explanation: '-4 sits below zero.' },
      ],
      tests: [
        { input: '-4', output: 'Neg: True', hidden: false },
        { input: '7', output: 'Neg: False', hidden: true },
        { input: '0', output: 'Neg: False', hidden: true },
        { input: '-1', output: 'Neg: True', hidden: true },
      ],
      hints: [
        'return x < 0 alone gives True or False - no if needed.',
        'Zero is neither negative nor positive: False.',
        'Python booleans print exactly as True and False.',
      ],
      solution: {
        code: `n = int(input())

def is_neg(x):
    return x < 0

print('Neg: ' + str(is_neg(n)))`,
        explanationEn: 'The comparison expression evaluates to a real boolean; returning it directly is the idiomatic one-liner.',
        explanationHi: 'x < 0 khud True/False hai; return hi kaafi.',
      },
      edgeCases: [],
      tags: ['functions', 'boolean'],
    },
    {
      id: 'py-functions-l1-04-repeat-concat-fn',
      title: 'Repeat Concatenate',
      level: 1,
      seq: 4,
      type: 'coding',
      objective: 'Mix parameters of different kinds.',
      concept: 'One string parameter and one int parameter flow in; a built string flows out.',
      statement: `Define def repeat_word(w, k) that returns the word w glued to itself k times (plain concatenation, NO separator). Read a word and a count k (1-5) and print: Word: <glued>

Example: word apple with k=2 prints Word: appleapple`,
      inputFormat: 'One line: a word and k.',
      outputFormat: 'One Word: line.',
      constraints: 'Word length 1-10; k 1-5',
      complexity: 'O(k * len)',
      starterBody: `w, k = input().split()\nk = int(k)\n\ndef repeat_word(word, times):\n    # TODO: return the word glued together times times\n    pass\n\n# TODO: print Word: <repeat_word(w, k)>\n`,
      examples: [
        { input: 'apple 2', output: 'Word: appleapple', explanation: 'Two copies back to back, nothing between them.' },
      ],
      tests: [
        { input: 'apple 2', output: 'Word: appleapple', hidden: false },
        { input: 'hi 3', output: 'Word: hihihi', hidden: true },
        { input: 'um 1', output: 'Word: um', hidden: true },
        { input: 'go 4', output: 'Word: gogogogo', hidden: true },
      ],
      hints: [
        "In Python the string * int operator repeats: word * times.",
        'A manual loop appending k copies works too - build an empty string first.',
        'No dashes, no spaces: characters sit directly against each other.',
      ],
      solution: {
        code: `w, k = input().split()
k = int(k)

def repeat_word(word, times):
    return word * times

print('Word: ' + repeat_word(w, k))`,
        explanationEn: "The sequence-repeat operator scales any word; wrapping it in a function adds a name the whole program can reuse.",
        explanationHi: 'word * times hi glue karta; k=1 par wahi word.',
      },
      edgeCases: [],
      tags: ['functions', 'strings'],
    },
    {
      id: 'py-functions-l1-05-bigger-two-fn',
      title: 'Bigger Of Two',
      level: 1,
      seq: 5,
      type: 'coding',
      objective: 'Compare inside the function, answer outside.',
      concept: 'A branch inside the function body selects which argument to return.',
      statement: `Define def bigger(a, b) that returns the larger of the two values. Read two integers and print: Bigger: <value>

Example: inputs 5 and 9 print Bigger: 9`,
      inputFormat: 'One line: two integers.',
      outputFormat: 'One Bigger: line.',
      constraints: 'Any integers',
      complexity: 'O(1)',
      starterBody: `a, b = map(int, input().split())\n\ndef bigger(x, y):\n    # TODO: return whichever is larger\n    pass\n\n# TODO: print Bigger: <bigger(a, b)>\n`,
      examples: [
        { input: '5 9', output: 'Bigger: 9', explanation: 'Nine beats five.' },
      ],
      tests: [
        { input: '5 9', output: 'Bigger: 9', hidden: false },
        { input: '12 3', output: 'Bigger: 12', hidden: true },
        { input: '7 7', output: 'Bigger: 7', hidden: true },
        { input: '-2 -9', output: 'Bigger: -2', hidden: true },
      ],
      hints: [
        'if x >= y: return x else return y - one branch, one return each.',
        'max(x, y) is allowed and equivalent.',
        'Equal inputs return that shared value.',
      ],
      solution: {
        code: `a, b = map(int, input().split())

def bigger(x, y):
    if x >= y:
        return x
    return y

print('Bigger: ' + str(bigger(a, b)))`,
        explanationEn: 'The comparison lives inside the def; the caller only sees a clean value regardless of which branch fired.',
        explanationHi: 'Bade ko return; baraber par bhi yahi.',
      },
      edgeCases: [],
      tags: ['functions', 'comparison'],
    },
    {
      id: 'py-functions-l1-06-sum-three-fn',
      title: 'Sum Of Three',
      level: 1,
      seq: 6,
      type: 'coding',
      objective: 'Grow the parameter list.',
      concept: 'Three parameters compose into one returned total - the same def scales to any arity.',
      statement: `Define def sum_three(a, b, c) that returns their total. Read three integers on one line and print: Sum: <total>

Example: inputs 1 2 3 print Sum: 6`,
      inputFormat: 'One line: three integers.',
      outputFormat: 'One Sum: line.',
      constraints: 'Any integers',
      complexity: 'O(1)',
      starterBody: `a, b, c = map(int, input().split())\n\ndef sum_three(x, y, z):\n    # TODO: return the total\n    pass\n\n# TODO: print Sum: <sum_three(a, b, c)>\n`,
      examples: [
        { input: '1 2 3', output: 'Sum: 6', explanation: 'Three into one.' },
      ],
      tests: [
        { input: '1 2 3', output: 'Sum: 6', hidden: false },
        { input: '10 20 30', output: 'Sum: 60', hidden: true },
        { input: '-1 -2 -3', output: 'Sum: -6', hidden: true },
        { input: '5 0 5', output: 'Sum: 10', hidden: true },
      ],
      hints: [
        'return x + y + z in one line.',
        'The call site passes three real arguments in the same order.',
        'Signs add like any other numbers.',
      ],
      solution: {
        code: `a, b, c = map(int, input().split())

def sum_three(x, y, z):
    return x + y + z

print('Sum: ' + str(sum_three(a, b, c)))`,
        explanationEn: 'Arity grows, the shape does not: parameters in, single return out.',
        explanationHi: 'Teen jo do ek return me.',
      },
      edgeCases: [],
      tags: ['functions', 'basics'],
    },
    {
      id: 'py-functions-l1-07-too-long-fn',
      title: 'Too Long Check',
      level: 1,
      seq: 7,
      type: 'coding',
      objective: 'Apply a threshold to a length.',
      concept: 'The function combines len() with a strict-greater comparison and returns the boolean.',
      statement: `Define def too_long(w, limit) that returns True when the word is STRICTLY longer than limit, False otherwise. Read a word and a limit (0-20) and print: TooLong: <True or False>

Example: word cat with limit 2 prints TooLong: True (length 3 beats 2)`,
      inputFormat: 'One line: word and limit.',
      outputFormat: 'One TooLong: line.',
      constraints: 'Word 1-20 chars; limit 0-20',
      complexity: 'O(1)',
      starterBody: `w, limit = input().split()\nlimit = int(limit)\n\ndef too_long(word, cap):\n    # TODO: strict comparison against the length\n    pass\n\n# TODO: print TooLong: <too_long(w, limit)>\n`,
      examples: [
        { input: 'cat 2', output: 'TooLong: True', explanation: 'Length 3 over the cap 2.' },
      ],
      tests: [
        { input: 'cat 2', output: 'TooLong: True', hidden: false },
        { input: 'cat 3', output: 'TooLong: False', hidden: true },
        { input: 'kiwi 5', output: 'TooLong: False', hidden: true },
        { input: 'python 4', output: 'TooLong: True', hidden: true },
      ],
      hints: [
        'Strictly longer means len(word) > cap - equal is NOT too long.',
        'Return the bare comparison; no if/else required.',
        'The word rides in as the first parameter, the cap as the second.',
      ],
      solution: {
        code: `w, limit = input().split()
limit = int(limit)

def too_long(word, cap):
    return len(word) > cap

print('TooLong: ' + str(too_long(w, limit)))`,
        explanationEn: 'len feeds straight into the boolean expression - the function is a named policy, not a procedure.',
        explanationHi: 'len > cap hi jawab; baraber chhota hi nahi.',
      },
      edgeCases: [],
      tags: ['functions', 'strings'],
    },
    {
      id: 'py-functions-l1-08-to-fahrenheit-fn',
      title: 'Celsius To Fahrenheit',
      level: 1,
      seq: 8,
      type: 'coding',
      objective: 'Package a formula into a unit-shifter.',
      concept: 'The formula lives once in the def; callers stay one call away from the conversion.',
      statement: `Define def to_f(c) that returns c * 9 / 5 + 32 (Celsius to Fahrenheit). Read one Celsius value (integer) and print the Fahrenheit value with exactly ONE decimal digit:

F: <value>

Example: input 37 prints F: 98.6`,
      inputFormat: 'One integer (Celsius).',
      outputFormat: 'One F: line with one decimal digit.',
      constraints: 'Celsius -100 to 100',
      complexity: 'O(1)',
      starterBody: `c = int(input())\n\ndef to_f(c):\n    # TODO: return the converted value\n    pass\n\n# TODO: print F: with one decimal digit\n`,
      examples: [
        { input: '37', output: 'F: 98.6', explanation: 'Body temperature: 37 * 9 / 5 + 32 = 98.6.' },
      ],
      tests: [
        { input: '37', output: 'F: 98.6', hidden: false },
        { input: '0', output: 'F: 32.0', hidden: true },
        { input: '100', output: 'F: 212.0', hidden: true },
        { input: '-40', output: 'F: -40.0', hidden: true },
      ],
      hints: [
        'Format the returned float as f"{value:.1f}".',
        'Division in Python 3 yields a float - 9 / 5 stays 1.8.',
        'The famous equality point: -40 both scales.',
      ],
      solution: {
        code: `c = int(input())

def to_f(c):
    return c * 9 / 5 + 32

print('F: ' + f"{to_f(c):.1f}")`,
        explanationEn: 'Pure numeric functions shine when formulas stay in one place; the f-string only styles the presentation.',
        explanationHi: 'c*9/5+32 return; print me .1f.',
      },
      edgeCases: [],
      tags: ['functions', 'math'],
    },
    {
      id: 'py-functions-l2-01-average-fn',
      title: 'Average Formatter',
      level: 2,
      seq: 9,
      type: 'coding',
      objective: 'Return a float and format it at the call site.',
      concept: 'The function returns the raw average; presentation formatting stays outside the def.',
      statement: `Define def avg(a, b, c) that returns the mean of the three numbers. Read three integers on one line and print the average with exactly TWO decimal digits:

Avg: <value>

Example: 1 2 4 averages 7/3 = 2.333... and prints Avg: 2.33`,
      inputFormat: 'One line: three integers.',
      outputFormat: 'One Avg: line with two decimal digits.',
      constraints: 'Any integers',
      complexity: 'O(1)',
      starterBody: `a, b, c = map(int, input().split())\n\ndef avg(x, y, z):\n    # TODO: return the mean\n    pass\n\n# TODO: print Avg: with two decimal digits\n`,
      examples: [
        { input: '1 2 4', output: 'Avg: 2.33', explanation: '7/3 formats down to 2.33 at two digits.' },
      ],
      tests: [
        { input: '1 2 4', output: 'Avg: 2.33', hidden: false },
        { input: '1 2 6', output: 'Avg: 3.00', hidden: true },
        { input: '2 4 6', output: 'Avg: 4.00', hidden: true },
        { input: '1 1 2', output: 'Avg: 1.33', hidden: true },
      ],
      hints: [
        'Division by three floats naturally: (x + y + z) / 3.',
        'The .2f format rounds 2.333... to 2.33.',
        'Whole-number averages still print with two digits: 3.00.',
      ],
      solution: {
        code: `a, b, c = map(int, input().split())

def avg(x, y, z):
    return (x + y + z) / 3

print('Avg: ' + f"{avg(a, b, c):.2f}")`,
        explanationEn: 'Keeping the def pure (raw float) and formatting at the print site separates computation from presentation.',
        explanationHi: 'Mean return karo; .2f bhranti ke bahar.',
      },
      edgeCases: [],
      tags: ['functions', 'formatting'],
    },
    {
      id: 'py-functions-l2-02-count-digits-fn',
      title: 'Digit Counter',
      level: 2,
      seq: 10,
      type: 'coding',
      objective: 'Loop inside a function over characters.',
      concept: 'The def body contains the scan; each qualifying character nudges a local counter before the return.',
      statement: `Define def count_digits(s) that returns how many characters of the string s are digits (characters 0 to 9). Read one string WITHOUT spaces and print: Digits: <k>

Example: for a1b2 the line is Digits: 2`,
      inputFormat: 'One string (no spaces).',
      outputFormat: 'One Digits: line.',
      constraints: 'String 1-30 chars',
      complexity: 'O(len)',
      starterBody: `s = input()\n\ndef count_digits(text):\n    # TODO: count characters between 0 and 9\n    pass\n\n# TODO: print Digits: <count_digits(s)>\n`,
      examples: [
        { input: 'a1b2', output: 'Digits: 2', explanation: 'Only the 1 and the 2 qualify.' },
      ],
      tests: [
        { input: 'a1b2', output: 'Digits: 2', hidden: false },
        { input: '12345', output: 'Digits: 5', hidden: true },
        { input: 'hello', output: 'Digits: 0', hidden: true },
        { input: 'x9y8z7', output: 'Digits: 3', hidden: true },
      ],
      hints: [
        'Test each character: "0" <= ch <= "9" (or ch.isdigit()).',
        'Keep a local count = 0 inside the def and return it at the end.',
        'Letters and other symbols never count.',
      ],
      solution: {
        code: `s = input()

def count_digits(text):
    count = 0
    for ch in text:
        if '0' <= ch <= '9':
            count += 1
    return count

print('Digits: ' + str(count_digits(s)))`,
        explanationEn: 'The local counter reset happens per call, so repeated calls never leak state between scans.',
        explanationHi: 'Function ke andar count 0 se shuru; digit mile to badhe.',
      },
      edgeCases: [],
      tags: ['functions', 'strings', 'loop'],
    },
    {
      id: 'py-functions-l2-03-sum-range-fn',
      title: 'Range Sum Function',
      level: 2,
      seq: 11,
      type: 'coding',
      objective: 'Accumulate over a bounded interval.',
      concept: 'Loop from a to b inclusive inside the def; a local total walks upward to the return.',
      statement: `Define def sum_range(a, b) that returns the total of all integers from a THROUGH b (inclusive, may go through negatives). Read two integers a and b (a <= b) and print: Sum: <t>

Example: 3 6 totals 3 + 4 + 5 + 6 = 18 and prints Sum: 18`,
      inputFormat: 'One line: a and b (a <= b).',
      outputFormat: 'One Sum: line.',
      constraints: '-20 <= a <= b <= 20',
      complexity: 'O(b - a)',
      starterBody: `a, b = map(int, input().split())\n\ndef sum_range(x, y):\n    # TODO: loop x..y inclusive, keep a running total, return it\n    pass\n\n# TODO: print Sum: <sum_range(a, b)>\n`,
      examples: [
        { input: '3 6', output: 'Sum: 18', explanation: 'Four numbers add up to 18.' },
      ],
      tests: [
        { input: '3 6', output: 'Sum: 18', hidden: false },
        { input: '5 5', output: 'Sum: 5', hidden: true },
        { input: '1 4', output: 'Sum: 10', hidden: true },
        { input: '-2 2', output: 'Sum: 0', hidden: true },
      ],
      hints: [
        'The loop must include BOTH ends: range(a, b + 1).',
        'Single-element range (a == b) returns a itself.',
        'Negative and positive parts of a symmetric span cancel to zero.',
      ],
      solution: {
        code: `a, b = map(int, input().split())

def sum_range(x, y):
    total = 0
    for i in range(x, y + 1):
        total += i
    return total

print('Sum: ' + str(sum_range(a, b)))`,
        explanationEn: 'A local running total grows across the inclusive loop; the single return exports the final state.',
        explanationHi: 'range(x, y + 1) dono side include; total jodo.',
      },
      edgeCases: [],
      tags: ['functions', 'loops'],
    },
    {
      id: 'py-functions-l2-04-digit-sum-fn',
      title: 'Digit Sum Function',
      level: 2,
      seq: 12,
      type: 'coding',
      objective: 'Decompose a number inside a def.',
      concept: 'Modulo extracts the last digit, integer division removes it - the loop runs inside the function.',
      statement: `Define def digit_sum(n) that returns the sum of the decimal digits of the non-negative integer n. Read n and print: DigitSum: <s>

Example: 123 splits into 1 + 2 + 3 = 6 and prints DigitSum: 6`,
      inputFormat: 'One non-negative integer.',
      outputFormat: 'One DigitSum: line.',
      constraints: '0 <= n <= 999999',
      complexity: 'O(digits)',
      starterBody: `n = int(input())\n\ndef digit_sum(k):\n    # TODO: peel digits with % 10 and // 10, keep a running sum\n    pass\n\n# TODO: print DigitSum: <digit_sum(n)>\n`,
      examples: [
        { input: '123', output: 'DigitSum: 6', explanation: 'Digits 1, 2, 3 total six.' },
      ],
      tests: [
        { input: '123', output: 'DigitSum: 6', hidden: false },
        { input: '9', output: 'DigitSum: 9', hidden: true },
        { input: '405', output: 'DigitSum: 9', hidden: true },
        { input: '1000', output: 'DigitSum: 1', hidden: true },
      ],
      hints: [
        'n % 10 gives the last digit; n // 10 chops the number down.',
        'While n > 0 keep peeling - zero itself ends with digit sum 0.',
        'The accumulator starts at 0 before the loop.',
      ],
      solution: {
        code: `n = int(input())

def digit_sum(k):
    total = 0
    while k > 0:
        total += k % 10
        k //= 10
    return total

print('DigitSum: ' + str(digit_sum(n)))`,
        explanationEn: 'Both arithmetic tools (% and //) act local to the function; the parameter itself gets exhausted, callers unaffected.',
        explanationHi: '% 10 digit, // 10 kat jaate; jab tak number bacha hai.',
      },
      edgeCases: [],
      tags: ['functions', 'math', 'loop'],
    },
    {
      id: 'py-functions-l2-05-grade-letter-fn',
      title: 'Grade Letter Function',
      level: 2,
      seq: 13,
      type: 'coding',
      objective: 'Classify inside a function.',
      concept: 'The if/elif/else ladder returns ONE string verdict - the def becomes a reusable classifier.',
      statement: `Define def grade(m) that returns exactly one letter: A when m >= 90, B when m >= 75, C when m >= 50, otherwise F. Read one mark (0-100) and print: Grade: <letter>

Example: 75 hits the B branch and prints Grade: B`,
      inputFormat: 'One mark (0-100).',
      outputFormat: 'One Grade: line.',
      constraints: '0 <= m <= 100',
      complexity: 'O(1)',
      starterBody: `m = int(input())\n\ndef grade(k):\n    # TODO: if / elif / else ladder returning one letter\n    pass\n\n# TODO: print Grade: <grade(m)>\n`,
      examples: [
        { input: '75', output: 'Grade: B', explanation: '75 hits the B boundary exactly - inclusive.' },
      ],
      tests: [
        { input: '95', output: 'Grade: A', hidden: false },
        { input: '75', output: 'Grade: B', hidden: true },
        { input: '74', output: 'Grade: C', hidden: true },
        { input: '49', output: 'Grade: F', hidden: true },
      ],
      hints: [
        'Check the biggest threshold FIRST (A before B before C).',
        'Boundaries are inclusive: 75 is B, 74 is C.',
        'Return inside each branch - one letter per call.',
      ],
      solution: {
        code: `m = int(input())

def grade(k):
    if k >= 90:
        return 'A'
    if k >= 75:
        return 'B'
    if k >= 50:
        return 'C'
    return 'F'

print('Grade: ' + grade(m))`,
        explanationEn: 'Threshold order guarantees correctness; early returns drop out the moment a matching band locks in.',
        explanationHi: 'Zyada wala threshold pehle; 75 par B, 74 par C.',
      },
      edgeCases: [],
      tags: ['functions', 'classification'],
    },
    {
      id: 'py-functions-l2-06-rect-area-fn',
      title: 'Rectangle Area',
      level: 2,
      seq: 14,
      type: 'coding',
      objective: 'A two-parameter geometry helper.',
      concept: 'Lengths in, product out - the def hides the formula behind a name.',
      statement: `Define def area(w, h) that returns width times height. Read two positive integers w and h and print: Area: <a>

Example: 3 5 prints Area: 15`,
      inputFormat: 'One line: w and h.',
      outputFormat: 'One Area: line.',
      constraints: '1 <= w, h <= 1000',
      complexity: 'O(1)',
      starterBody: `w, h = map(int, input().split())\n\ndef area(width, height):\n    # TODO: return width * height\n    pass\n\n# TODO: print Area: <area(w, h)>\n`,
      examples: [
        { input: '3 5', output: 'Area: 15', explanation: 'Three rows of five.' },
      ],
      tests: [
        { input: '3 5', output: 'Area: 15', hidden: false },
        { input: '7 2', output: 'Area: 14', hidden: true },
        { input: '10 10', output: 'Area: 100', hidden: true },
        { input: '1 9', output: 'Area: 9', hidden: true },
      ],
      hints: [
        'One multiplication in the body is the entire def.',
        'Argument order does not matter for multiplication.',
        'The unit-scaled square (10 10) makes 100.',
      ],
      solution: {
        code: `w, h = map(int, input().split())

def area(width, height):
    return width * height

print('Area: ' + str(area(w, h)))`,
        explanationEn: 'Naming beats inlining: area(w, h) states intent at the call site and centralizes the formula.',
        explanationHi: 'width * height return; call karo aur ye.',
      },
      edgeCases: [],
      tags: ['functions', 'math'],
    },
    {
      id: 'py-functions-l2-07-inner-shrink-fn',
      title: 'Inner Shrink',
      level: 2,
      seq: 15,
      type: 'coding',
      objective: 'Return a derived substring safely.',
      concept: 'The slice s[1:-1] drops both edge characters; short strings may reduce to the EMPTY string.',
      statement: `Define def inner(s) that returns the string WITHOUT its first and last character (s[1:-1]). Read one word (1-15 chars) and print:

Inner: <remainder>

If the remainder is EMPTY, print just Inner: (nothing after the colon; trailing formats trim cleanly).

Example: hello shrinks to ell and prints Inner: ell`,
      inputFormat: 'One word (1-15 chars).',
      outputFormat: 'One Inner: line.',
      constraints: 'Word 1-15 chars',
      complexity: 'O(len)',
      starterBody: `s = input()\n\ndef inner(word):\n    # TODO: return word[1:-1]\n    pass\n\n# TODO: print Inner: <inner(s)>\n`,
      examples: [
        { input: 'hello', output: 'Inner: ell', explanation: 'h and o drop; e, l, l survive.' },
      ],
      tests: [
        { input: 'hello', output: 'Inner: ell', hidden: false },
        { input: 'abc', output: 'Inner: b', hidden: true },
        { input: 'ab', output: 'Inner:', hidden: true },
        { input: 'x', output: 'Inner:', hidden: true },
      ],
      hints: [
        'word[1:-1] literally cuts position 0 and the final position.',
        'A length-2 word yields an EMPTY string - print the label alone.',
        'A length-1 word yields an EMPTY string too - the slice clamps harmlessly.',
      ],
      solution: {
        code: `s = input()

def inner(word):
    return word[1:-1]

print('Inner: ' + inner(s))`,
        explanationEn: 'Slicing tolerates impossible boundaries by clamping to empty, so the short-word edge cases need no special branch.',
        explanationHi: '[1:-1] chhota hua bhi safe; khali banta to sirf label print.',
      },
      edgeCases: [],
      tags: ['functions', 'strings', 'slicing'],
    },
    {
      id: 'py-functions-l3-01-composed-pipeline',
      title: 'Composed Pipeline',
      level: 3,
      seq: 16,
      type: 'coding',
      objective: 'Nest one function inside another.',
      concept: 'add_ten(double(x)) evaluates the inner call first - the outer consumes the inner result.',
      statement: `Define TWO functions: def double(x) returns x * 2, and def add_ten(x) returns x + 10. Read one integer and apply them COMPOSED: first double, then add ten to that result. Print:

Out: <final>

Example: 5 doubles to 10, then gains 10 more -> Out: 20`,
      inputFormat: 'One integer.',
      outputFormat: 'One Out: line.',
      constraints: 'Any integer',
      complexity: 'O(1)',
      starterBody: `n = int(input())\n\ndef double(x):\n    # TODO: return x * 2\n    pass\n\ndef add_ten(x):\n    # TODO: return x + 10\n    pass\n\n# TODO: print Out: <add_ten(double(n))>\n`,
      examples: [
        { input: '5', output: 'Out: 20', explanation: 'double(5) = 10, add_ten(10) = 20.' },
      ],
      tests: [
        { input: '5', output: 'Out: 20', hidden: false },
        { input: '0', output: 'Out: 10', hidden: true },
        { input: '-5', output: 'Out: 0', hidden: true },
        { input: '100', output: 'Out: 210', hidden: true },
      ],
      hints: [
        'The inner call (double) runs FIRST; its return feeds add_ten.',
        'Writing long(n) then feeding through both keeps the nesting visible.',
        'Order matters: reversed composition add_ten first would give a different number.',
      ],
      solution: {
        code: `n = int(input())

def double(x):
    return x * 2

def add_ten(x):
    return x + 10

print('Out: ' + str(add_ten(double(n))))`,
        explanationEn: 'Nested calls chain transformations; the innermost expression completes before any outer step executes.',
        explanationHi: 'Pehle double, uska result add_ten me.',
      },
      edgeCases: [],
      tags: ['functions', 'composition'],
    },
    {
      id: 'py-functions-l3-02-swapped-pair-fn',
      title: 'Swapped Pair Return',
      level: 3,
      seq: 17,
      type: 'coding',
      objective: 'Return TWO results in one shot.',
      concept: 'return b, a packs a tuple; the caller unpacks it into two names.',
      statement: `Define def swapped(a, b) that returns BOTH values in reversed order (return b, a). Read two integers, call it, and print the unpacked pair on one line:

Swapped: <second-second> <first-first>

Example: inputs 5 and 9 print Swapped: 9 5`,
      inputFormat: 'One line: two integers.',
      outputFormat: 'One Swapped: line.',
      constraints: 'Any integers',
      complexity: 'O(1)',
      starterBody: `a, b = map(int, input().split())\n\ndef swapped(x, y):\n    # TODO: return y, x\n    pass\n\n# TODO: unpack the result and print Swapped: p q\n`,
      examples: [
        { input: '5 9', output: 'Swapped: 9 5', explanation: 'The tuple comes back reversed and unpacks into two names.' },
      ],
      tests: [
        { input: '5 9', output: 'Swapped: 9 5', hidden: false },
        { input: '100 1', output: 'Swapped: 1 100', hidden: true },
        { input: '-3 0', output: 'Swapped: 0 -3', hidden: true },
        { input: '7 7', output: 'Swapped: 7 7', hidden: true },
      ],
      hints: [
        "return y, x creates and ships a tuple in a single statement.",
        'Unpack with p, q = swapped(a, b).',
        'Equal inputs still print correctly - order of same values is invisible.',
      ],
      solution: {
        code: `a, b = map(int, input().split())

def swapped(x, y):
    return y, x

p, q = swapped(a, b)
print('Swapped: ' + str(p) + ' ' + str(q))`,
        explanationEn: 'Tuple returns let one call hand back multiple values without building a container class; unpacking keeps both names meaningful.',
        explanationHi: 'return y, x tuple deta; do naam me unpack.',
      },
      edgeCases: [],
      tags: ['functions', 'tuples'],
    },
    {
      id: 'py-functions-l3-03-bounds-pair-fn',
      title: 'Bounds Pair',
      level: 3,
      seq: 18,
      type: 'coding',
      objective: 'Compute a min AND max together.',
      concept: 'One function, two derived values, one tuple return - callers unpack at need.',
      statement: `Define def bounds(values) that returns BOTH the minimum and the maximum of the integer list (min first, max second - a tuple). Read n (1-100), then n integers, and print:

Bounds: <min> <max>

Example: for 4 9 1 7 the line is Bounds: 1 9`,
      inputFormat: 'Line 1: n. Line 2: n integers.',
      outputFormat: 'One Bounds: line.',
      constraints: '1 to 100 values',
      complexity: 'O(n)',
      starterBody: `n = int(input())\nvalues = list(map(int, input().split()))\n\ndef bounds(items):\n    # TODO: return min, max together\n    pass\n\n# TODO: unpack and print Bounds: mn mx\n`,
      examples: [
        { input: '4\n4 9 1 7', output: 'Bounds: 1 9', explanation: 'The pair trips out minimum 1 and maximum 9.' },
      ],
      tests: [
        { input: '4\n4 9 1 7', output: 'Bounds: 1 9', hidden: false },
        { input: '1\n5', output: 'Bounds: 5 5', hidden: true },
        { input: '2\n10 10', output: 'Bounds: 10 10', hidden: true },
        { input: '3\n-3 5 -1', output: 'Bounds: -3 5', hidden: true },
      ],
      hints: [
        'return min(items), max(items) - the tuple build is automatic.',
        'Unpack: lo, hi = bounds(values).',
        'One-element lists make min and max the same number.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))

def bounds(items):
    return min(items), max(items)

lo, hi = bounds(values)
print('Bounds: ' + str(lo) + ' ' + str(hi))`,
        explanationEn: 'Two scans hide behind one call; the tuple return keeps the pair atomic so callers cannot mix up the halves.',
        explanationHi: 'min, max ek hi tuple me; unpack karke print.',
      },
      edgeCases: [],
      tags: ['functions', 'tuples'],
    },
    {
      id: 'py-functions-l3-04-median-three-fn',
      title: 'Median Of Three',
      level: 3,
      seq: 19,
      type: 'coding',
      objective: 'Isolate the middle value logically.',
      concept: 'median = total - max - min is a clean algebraic shortcut for three values.',
      statement: `Define def median3(a, b, c) that returns the value that is neither the maximum nor the minimum of the three. Read three integers and print: Median: <m>

Example: 5 1 9 has median 5 and prints Median: 5`,
      inputFormat: 'One line: three integers.',
      outputFormat: 'One Median: line.',
      constraints: 'Any integers',
      complexity: 'O(1)',
      starterBody: `a, b, c = map(int, input().split())\n\ndef median3(x, y, z):\n    # TODO: return the middle value\n    pass\n\n# TODO: print Median: <median3(a, b, c)>\n`,
      examples: [
        { input: '5 1 9', output: 'Median: 5', explanation: 'Min 1, max 9; what remains is 5.' },
      ],
      tests: [
        { input: '5 1 9', output: 'Median: 5', hidden: false },
        { input: '1 2 3', output: 'Median: 2', hidden: true },
        { input: '3 3 1', output: 'Median: 3', hidden: true },
        { input: '2 2 2', output: 'Median: 2', hidden: true },
      ],
      hints: [
        'The shortcut: x + y + z - max(x, y, z) - min(x, y, z).',
        'With ties (3 3 1) both extremes remove one 3 and the 1, leaving a 3 - still correct.',
        'All equal removes to the same value.',
      ],
      solution: {
        code: `a, b, c = map(int, input().split())

def median3(x, y, z):
    return x + y + z - max(x, y, z) - min(x, y, z)

print('Median: ' + str(median3(a, b, c)))`,
        explanationEn: 'Subtracting the extremes leaves exactly the middle element - an elegant branch-free classifier for three inputs.',
        explanationHi: 'Total me se max aur min minus: jo bacha wo median.',
      },
      edgeCases: [],
      tags: ['functions', 'math'],
    },
    {
      id: 'py-functions-l3-05-stats-triple-fn',
      title: 'Stats Triple',
      level: 3,
      seq: 20,
      type: 'coding',
      objective: 'Package several statistics at once.',
      concept: 'A tuple return of (count, total, min) campaigns through one call; unpack and print all three.',
      statement: `Define def stats(values) that returns a tuple: (number of elements, overall sum, smallest value). Read n (1-100), then n integers, and print ONE line:

Stats: <count> <sum> <min>

Example: for 4 9 1 7 the line is Stats: 4 21 1`,
      inputFormat: 'Line 1: n. Line 2: n integers.',
      outputFormat: 'One Stats: line (count, sum, min).',
      constraints: '1 to 100 values',
      complexity: 'O(n)',
      starterBody: `n = int(input())\nvalues = list(map(int, input().split()))\n\ndef stats(items):\n    # TODO: return len, sum, min in one tuple\n    pass\n\n# TODO: unpack and print Stats: c t m\n`,
      examples: [
        { input: '4\n4 9 1 7', output: 'Stats: 4 21 1', explanation: 'Four values, total 21, minimum 1.' },
      ],
      tests: [
        { input: '4\n4 9 1 7', output: 'Stats: 4 21 1', hidden: false },
        { input: '1\n5', output: 'Stats: 1 5 5', hidden: true },
        { input: '2\n2 2', output: 'Stats: 2 4 2', hidden: true },
        { input: '3\n10 -4 3', output: 'Stats: 3 9 -4', hidden: true },
      ],
      hints: [
        'return len(items), sum(items), min(items) - one tuple, three facts.',
        'Unpack order must match: c, t, m = stats(values).',
        'The min of one element is that element.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))

def stats(items):
    return len(items), sum(items), min(items)

c, t, m = stats(values)
print('Stats: ' + str(c) + ' ' + str(t) + ' ' + str(m))`,
        explanationEn: 'One call transports a small report; unpacking makes each statistic readable by name at the print site.',
        explanationHi: 'Len, sum, min ek hi tuple me - teen jawab ek call se.',
      },
      edgeCases: [],
      tags: ['functions', 'tuples'],
    },
  ],
};
