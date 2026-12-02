'use strict';
/* py-operators specs — Python topic 3 of 14.
   Backtick template literals carry real newlines; no \n escape discipline.
   Never put a backtick or ${ inside content. */

module.exports = {
  language: 'python',
  topic: {
    id: 'py-operators',
    name: 'Operators',
    description: 'Python operator semantics: precedence and parentheses, ** power, / vs // vs %, floor division with negative operands, comparison and chained comparisons, bool operators and short-circuit evaluation traces, membership in/find, string repetition with *, bitwise & | ^ and shifts, truthiness with not, augmented assignments.',
    sort_order: 3,
  },
  questions: [
    {
      id: 'py-operators-l1-01-precedence-demo',
      title: 'Precedence in Four Lines',
      level: 1,
      seq: 1,
      type: 'coding',
      objective: 'Observe that * happens before + and that / produces a float.',
      concept: 'Multiplication outranks addition; / always makes a float while // stays integral.',
      statement: `Write a program that prints EXACTLY these four lines (numbers already computed for you — your job is the order of lines and text):

Mul first: 14
Parens first: 20
Div is float: 2.5
Floor div: 2

They come from the expressions 2+3*4, (2+3)*4, 5/2 and 5//2 — print each with its label in the given order.`,
      inputFormat: 'No input.',
      outputFormat: 'Exactly the four listed lines.',
      constraints: 'Output text must match exactly, one line each',
      complexity: 'O(1)',
      starterBody: `# TODO: four print() lines - the program reads nothing
`,
      examples: [
        { input: '', output: 'Mul first: 14\nParens first: 20\nDiv is float: 2.5\nFloor div: 2', explanation: '2+3*4 = 2+12 = 14 while (2+3)*4 = 20; 5/2 is 2.5 but 5//2 is 2.' },
      ],
      tests: [
        { input: '', output: 'Mul first: 14\nParens first: 20\nDiv is float: 2.5\nFloor div: 2', hidden: false },
        { input: '', output: 'Mul first: 14\nParens first: 20\nDiv is float: 2.5\nFloor div: 2', hidden: true },
        { input: '', output: 'Mul first: 14\nParens first: 20\nDiv is float: 2.5\nFloor div: 2', hidden: true },
        { input: '', output: 'Mul first: 14\nParens first: 20\nDiv is float: 2.5\nFloor div: 2', hidden: true },
      ],
      hints: [
        'No input() call at all in this program.',
        'Let Python compute: print(f"Mul first: {2 + 3 * 4}") etc.',
        '5/2 prints as 2.5 and 5//2 as 2 — the labels already say which is which.',
      ],
      solution: {
        code: `print(f"Mul first: {2 + 3 * 4}")
print(f"Parens first: {(2 + 3) * 4}")
print(f"Div is float: {5 / 2}")
print(f"Floor div: {5 // 2}")`,
        explanationEn: 'Four f-strings, each embedding an expression. The first two show precedence flipping the result; the last two show / floating and // flooring.',
        explanationHi: 'Chaar print, har f-string me expression. Pehle do precedence ka farak, aakhri do / aur // ka farak.',
      },
      edgeCases: [],
      tags: ['operators', 'precedence'],
    },
    {
      id: 'py-operators-l1-02-power-pair',
      title: 'Power Practice',
      level: 1,
      seq: 2,
      type: 'coding',
      objective: 'Use the ** operator twice with two related values.',
      concept: '** raises to a power; squaring (a+b) re-uses the sum.',
      statement: `Read two integers a and b on one line (b is 0 or more). Print:

Power: <a to the b>
Square of sum: <(a + b) squared>`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'Two lines as shown.',
      constraints: '-20 to 20 for a; b from 0 to 10',
      complexity: 'O(1)',
      starterBody: `a, b = map(int, input().split())
# TODO: print Power with a ** b, then the squared sum
`,
      examples: [
        { input: '2 3', output: 'Power: 8\nSquare of sum: 25', explanation: '2 ** 3 = 8 and (2+3) ** 2 = 25.' },
      ],
      tests: [
        { input: '2 3', output: 'Power: 8\nSquare of sum: 25', hidden: false },
        { input: '5 2', output: 'Power: 25\nSquare of sum: 49', hidden: true },
        { input: '-2 2', output: 'Power: 4\nSquare of sum: 0', hidden: true },
        { input: '1 10', output: 'Power: 1\nSquare of sum: 121', hidden: true },
      ],
      hints: [
        'a ** b raises a to exponent b.',
        'The second line squares a + b, not a and b separately.',
        'Even negative bases give whole numbers when the exponent is non-negative.',
      ],
      solution: {
        code: `a, b = map(int, input().split())
print(f"Power: {a ** b}")
print(f"Square of sum: {(a + b) ** 2}")`,
        explanationEn: 'Both lines are single ** expressions; parentheses in the second one delay the squaring until after addition.',
        explanationHi: '** hi power ka operator hai; doosri line me pehle jod phir square.',
      },
      edgeCases: [],
      tags: ['operators', 'power'],
    },
    {
      id: 'py-operators-l1-03-compare-bool-words',
      title: 'Compare As Words',
      level: 1,
      seq: 3,
      type: 'coding',
      objective: 'Print comparison results as the words True and False.',
      concept: 'Comparisons return bool values; Python prints them capitalised.',
      statement: `Read two integers a and b on one line. Print:

A bigger than B: <True or False>
A equals B: <True or False>`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'Two labelled bool lines.',
      constraints: '-1000 to 1000',
      complexity: 'O(1)',
      starterBody: `a, b = map(int, input().split())
# TODO: print the two comparison results (they print as True/False)
`,
      examples: [
        { input: '7 3', output: 'A bigger than B: True\nA equals B: False', explanation: '7 > 3 is True; 7 == 3 is False.' },
      ],
      tests: [
        { input: '7 3', output: 'A bigger than B: True\nA equals B: False', hidden: false },
        { input: '4 4', output: 'A bigger than B: False\nA equals B: True', hidden: true },
        { input: '-9 2', output: 'A bigger than B: False\nA equals B: False', hidden: true },
        { input: '0 -1', output: 'A bigger than B: True\nA equals B: False', hidden: true },
      ],
      hints: [
        'Do NOT write your own if/else text — Python prints bools as True/False itself.',
        'a > b and a == b are whole expressions inside the f-string.',
        'Equal values make the first line False and the second True.',
      ],
      solution: {
        code: `a, b = map(int, input().split())
print(f"A bigger than B: {a > b}")
print(f"A equals B: {a == b}")`,
        explanationEn: 'The f-string converts the bool to its display form automatically: True or False with capital letters.',
        explanationHi: 'f-string bool ko True/False hi chhap deta hai — apna if likhne ki zarurat nahi.',
      },
      edgeCases: [],
      tags: ['operators', 'comparison'],
    },
    {
      id: 'py-operators-l1-04-mod-two-negative',
      title: 'Mod Two Of Everything',
      level: 1,
      seq: 4,
      type: 'coding',
      objective: 'Observe that Python % keeps the divisor sign for negatives.',
      concept: 'Python remainder takes the sign of the divisor: -7 % 2 is 1, not -1.',
      statement: `Read one integer n. Print:

Mod: <n % 2>

The answer is always 0 or 1, even when n is negative.`,
      inputFormat: 'One integer.',
      outputFormat: 'The Mod line.',
      constraints: '-1000000 to 1000000',
      complexity: 'O(1)',
      starterBody: `n = int(input())
# TODO: print n % 2
`,
      examples: [
        { input: '7', output: 'Mod: 1', explanation: 'Odd positives give 1.' },
      ],
      tests: [
        { input: '7', output: 'Mod: 1', hidden: false },
        { input: '6', output: 'Mod: 0', hidden: true },
        { input: '-7', output: 'Mod: 1', hidden: true },
        { input: '-6', output: 'Mod: 0', hidden: true },
      ],
      hints: [
        'Python keeps the result of % in 0..1 here because the divisor 2 is positive.',
        '-7 = -4 * 2 + 1 in floor-division world, so the remainder is 1.',
        'Do not branch on sign — one expression covers every case.',
      ],
      solution: {
        code: `n = int(input())
print(f"Mod: {n % 2}")`,
        explanationEn: 'Python floors its division, so the remainder of a negative dividend stays non-negative when the divisor is positive: -7 // 2 = -4 with remainder 1.',
        explanationHi: 'Python floor karta hai: -7 % 2 bhi 1 deta hai, -1 nahi.',
      },
      edgeCases: [],
      tags: ['operators', 'modulo'],
    },
    {
      id: 'py-operators-l1-05-augment-chain',
      title: 'Augment Twice',
      level: 1,
      seq: 5,
      type: 'coding',
      objective: 'Chain += and *= on one variable.',
      concept: 'n += 5 grows n, then n *= 2 doubles the NEW value.',
      statement: `Read one integer n. Apply, in this order: add 5 to n (with +=), then multiply n by 2 (with *=). Print:

Final: <result>`,
      inputFormat: 'One integer.',
      outputFormat: 'The Final line.',
      constraints: '-100000 to 100000',
      complexity: 'O(1)',
      starterBody: `n = int(input())
# TODO: n += 5, then n *= 2, then print Final
`,
      examples: [
        { input: '0', output: 'Final: 10', explanation: '(0 + 5) * 2 = 10.' },
      ],
      tests: [
        { input: '0', output: 'Final: 10', hidden: false },
        { input: '1', output: 'Final: 12', hidden: true },
        { input: '-3', output: 'Final: 4', hidden: true },
        { input: '100', output: 'Final: 210', hidden: true },
      ],
      hints: [
        'n += 5 is a shortcut for n = n + 5.',
        'Order matters: the doubling sees the value AFTER the addition.',
        'Two assignment lines, then one final print.',
      ],
      solution: {
        code: `n = int(input())
n += 5
n *= 2
print(f"Final: {n}")`,
        explanationEn: 'Each augmented operator rewrites the same variable in place-ish; the second consumes the first result. Trace 100: +5 = 105, x2 = 210.',
        explanationHi: 'n += 5 pehle, phir n *= 2 — dono eksat variable par; 100 ke liye 105 fir 210.',
      },
      edgeCases: [],
      tags: ['operators', 'augmented'],
    },
    {
      id: 'py-operators-l1-06-string-times',
      title: 'String * Number',
      level: 1,
      seq: 6,
      type: 'coding',
      objective: 'Repeat a whole string with a single *.',
      concept: 'str * int makes one longer string (宴会 of copies), unlike a loop printing lines.',
      statement: `Read a word on line 1 and a count n on line 2. Print ONE line:

Repeat: <the word repeated n times with no separator>

With n = 0 the repeated part is empty.`,
      inputFormat: 'Line 1: word. Line 2: count.',
      outputFormat: 'A single Repeat line.',
      constraints: 'n from 0 to 10; word 1-20 chars',
      complexity: 'O(1)',
      starterBody: `word = input()
n = int(input())
# TODO: print the word repeated n times after Repeat:
`,
      examples: [
        { input: 'ab\n3', output: 'Repeat: ababab', explanation: 'ab * 3 is the single string ababab.' },
      ],
      tests: [
        { input: 'ab\n3', output: 'Repeat: ababab', hidden: false },
        { input: 'x\n5', output: 'Repeat: xxxxx', hidden: true },
        { input: 'hi\n0', output: 'Repeat: ', hidden: true },
        { input: 'py\n2', output: 'Repeat: pypy', hidden: true },
      ],
      hints: [
        'One * and one string make all the copies at once.',
        'For n = 0 the copies vanish: the value after Repeat: is empty.',
        'This is ONE output line — different from the repeat-lines pattern.',
      ],
      solution: {
        code: `word = input()
n = int(input())
print(f"Repeat: {word * n}")`,
        explanationEn: 'Python trick: the * operator concatenates n copies into one string; n = 0 yields the empty string.',
        explanationHi: 'word * n — ek hi line me sab copies; n = 0 par khaali.',
      },
      edgeCases: [],
      tags: ['operators', 'strings'],
    },
    {
      id: 'py-operators-l1-07-bool-table',
      title: 'Bool Table',
      level: 1,
      seq: 7,
      type: 'coding',
      objective: 'Print the and/or/not results for two given booleans.',
      concept: 'Input words turn into bools through an == comparison, then bool operators act.',
      statement: `Read two words on one line, each either true or false (lowercase). Treat them as booleans a and b, then print:

And: <a and b>
Or: <a or b>
Not: <not a>`,
      inputFormat: 'Two words each true/false separated by a space.',
      outputFormat: 'Three labelled bool lines.',
      complexity: 'O(1)',
      constraints: 'Only the words true and false appear',
      starterBody: `parts = input().split()
a = parts[0] == 'true'
b = parts[1] == 'true'
# TODO: print And, Or and Not lines
`,
      examples: [
        { input: 'true true', output: 'And: True\nOr: True\nNot: False', explanation: 'true and true -> True; or -> True; not a -> False.' },
      ],
      tests: [
        { input: 'true true', output: 'And: True\nOr: True\nNot: False', hidden: false },
        { input: 'true false', output: 'And: False\nOr: True\nNot: False', hidden: true },
        { input: 'false true', output: 'And: False\nOr: True\nNot: True', hidden: true },
        { input: 'false false', output: 'And: False\nOr: False\nNot: True', hidden: true },
      ],
      hints: [
        'parts[i] == "true" is a bool: True when the word matched.',
        'or is True when EITHER side is True.',
        'not flips whatever a holds.',
      ],
      solution: {
        code: `parts = input().split()
a = parts[0] == 'true'
b = parts[1] == 'true'
print(f"And: {a and b}")
print(f"Or: {a or b}")
print(f"Not: {not a}")`,
        explanationEn: 'Word-to-bool conversion by comparison, then the three classic operators printed straight out — a truth table computed live.',
        explanationHi: '"true" se compare kar bool bana; and/or/not seedha chhap.',
      },
      edgeCases: [],
      tags: ['operators', 'boolean'],
    },
    {
      id: 'py-operators-l1-08-min-max-builtin',
      title: 'Min And Max Pair',
      level: 1,
      seq: 8,
      type: 'coding',
      objective: 'Use min() and max() over two read values.',
      concept: 'Builtins take multiple arguments and return the smallest/largest.',
      statement: `Read two integers a and b on one line. Print:

Min: <smaller value>
Max: <larger value>

When they are equal both lines carry the same number.`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'Min and Max lines.',
      constraints: '-1000 to 1000',
      complexity: 'O(1)',
      starterBody: `a, b = map(int, input().split())
# TODO: print min(a, b) then max(a, b)
`,
      examples: [
        { input: '3 9', output: 'Min: 3\nMax: 9', explanation: 'The pair is ordered smallest first then largest.' },
      ],
      tests: [
        { input: '3 9', output: 'Min: 3\nMax: 9', hidden: false },
        { input: '8 2', output: 'Min: 2\nMax: 8', hidden: true },
        { input: '-5 -2', output: 'Min: -5\nMax: -2', hidden: true },
        { input: '7 7', output: 'Min: 7\nMax: 7', hidden: true },
      ],
      hints: [
        'min(a, b) picks the smaller; max(a, b) the larger.',
        'Both built-ins accept exactly the two values here.',
        'Equal inputs still print two lines with the same number.',
      ],
      solution: {
        code: `a, b = map(int, input().split())
print(f"Min: {min(a, b)}")
print(f"Max: {max(a, b)}")`,
        explanationEn: 'min and max compare internally and hand back one value each, replacing hand-written if/else pairs.',
        explanationHi: 'min aur max apni-apni baat ke sahi value atta hai; if-likhe bina.',
      },
      edgeCases: [],
      tags: ['operators', 'builtins'],
    },
    {
      id: 'py-operators-l2-01-floor-trace',
      title: 'Floor Division With Negatives',
      level: 2,
      seq: 9,
      type: 'coding',
      objective: 'Show that Python floors towards negative infinity, unlike languages that truncate.',
      concept: 'For negative dividends // goes DOWN (further from zero) and % stays non-negative for a positive divisor.',
      statement: `Read integers a and b on one line (b is 1 or more; a may be negative). Print:

Div: <a // b>
Mod: <a % b>

Reminder of the definition: floor division rounds DOWN to the nearest whole number, and a = (a//b)*b + (a%b) always.`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'Div and Mod lines.',
      constraints: 'a from -1000000 to 1000000; b from 1 to 1000',
      complexity: 'O(1)',
      starterBody: `a, b = map(int, input().split())
# TODO: print a // b and a % b
`,
      examples: [
        { input: '7 2', output: 'Div: 3\nMod: 1', explanation: 'Positives behave as usual: 3 groups with 1 leftover.' },
      ],
      tests: [
        { input: '7 2', output: 'Div: 3\nMod: 1', hidden: false },
        { input: '-7 2', output: 'Div: -4\nMod: 1', hidden: true },
        { input: '9 3', output: 'Div: 3\nMod: 0', hidden: true },
        { input: '-10 4', output: 'Div: -3\nMod: 2', hidden: true },
      ],
      hints: [
        '-7 // 2 is -4, NOT -3: floor rounds towards the floor (-4 is below -3.5).',
        'The leftover then rebuilds the number: -4 * 2 + 1 = -7.',
        '-10 with divisor 4: -3 * 4 = -12 is below -10, so -10 = -12 + 2.',
      ],
      solution: {
        code: `a, b = map(int, input().split())
print(f"Div: {a // b}")
print(f"Mod: {a % b}")`,
        explanationEn: 'Python floor-division always moves to the SMALLER integer; the remainder then pays back the difference and comes out non-negative for a positive divisor.',
        explanationHi: 'Floor matlab neeche: -7//2 = -4, aur bache 1. Java se asul farak yahan hai.',
      },
      edgeCases: [],
      tags: ['operators', 'floor', 'modulo'],
    },
    {
      id: 'py-operators-l2-02-short-circuit-trace',
      title: 'Trace The Short Circuit',
      level: 2,
      seq: 10,
      type: 'coding',
      objective: 'Prove that and stops on the first False and or jumps at the first True.',
      concept: 'Recording which operand functions got CALLED shows exactly which sub-expressions Python evaluated.',
      statement: `No input. Build a call-recording function: it appends its own name to a list each time it is called and returns a given value. Compute:

And: <help(a)=False and help(b)=True>
AndOrder: <letters of the calls made while computing the And>
Or: <help(a)=False or help(b)=True>
OrOrder: <letters of the calls made while computing the Or>

Exact output (four lines):

And: False
AndOrder: a
Or: True
OrOrder: ab

Because: and sees False first and never asks b; or needs b to decide.`,
      inputFormat: 'No input.',
      outputFormat: 'Exactly the four listed lines.',
      constraints: 'One call-recording function; no hard-coded strings except the labels — the values must come from live and/or evaluation',
      complexity: 'O(1)',
      starterBody: `def demo(op_name, first):
    order = []
    def f(n, v):
        order.append(n)
        return v
    a = f('a', first)
    if op_name == 'and':
        r = a and f('b', True)
    else:
        r = a or f('b', True)
    return (r, ''.join(order))

# TODO: call demo for and, then for or; print the four lines
`,
      examples: [
        { input: '', output: 'And: False\nAndOrder: a\nOr: True\nOrOrder: ab', explanation: 'and short-circuits at a=False; or must reach b.' },
      ],
      tests: [
        { input: '', output: 'And: False\nAndOrder: a\nOr: True\nOrOrder: ab', hidden: false },
        { input: '', output: 'And: False\nAndOrder: a\nOr: True\nOrOrder: ab', hidden: true },
        { input: '', output: 'And: False\nAndOrder: a\nOr: True\nOrOrder: ab', hidden: true },
        { input: '', output: 'And: False\nAndOrder: a\nOr: True\nOrOrder: ab', hidden: true },
      ],
      hints: [
        'The order list shows WHICH f() calls happened — that is the whole point.',
        'For the and run: a is False, so b is never called -> order has one letter.',
        'For the or run: a is False, so Python must call b -> two letters.',
      ],
      solution: {
        code: `def demo(op_name, first):
    order = []
    def f(n, v):
        order.append(n)
        return v
    a = f('a', first)
    if op_name == 'and':
        r = a and f('b', True)
    else:
        r = a or f('b', True)
    return (r, ''.join(order))

r1, o1 = demo('and', False)
r2, o2 = demo('or', False)
print(f"And: {r1}")
print(f"AndOrder: {o1}")
print(f"Or: {r2}")
print(f"OrOrder: {o2}")`,
        explanationEn: 'Each demo run isolates one operator with its own call log. The and run logs a only (short-circuit), while the or run logs a then b — exact proof of lazy evaluation.',
        explanationHi: 'f() ke calls hi kahaani: and par a ke baad rok, or par a-phir-b. Proof ready.',
      },
      edgeCases: [],
      tags: ['operators', 'boolean', 'short-circuit'],
    },
    {
      id: 'py-operators-l2-03-member-find',
      title: 'In And Find',
      level: 2,
      seq: 11,
      type: 'coding',
      objective: 'Use in for membership and .find() for the first position.',
      concept: 'in answers a yes/no question; .find() returns the index or -1 when absent.',
      statement: `Read a word on line 1 and a single character on line 2. Print:

Has: <letter in word -> True or False>
Position: <word.find(letter), -1 if not there>`,
      inputFormat: 'Line 1: word. Line 2: one character.',
      outputFormat: 'Has and Position lines.',
      constraints: 'Word 3-12 chars; letter is one character',
      complexity: 'O(n)',
      starterBody: `word = input()
letter = input()
# TODO: print Has with the in operator, Position with word.find(letter)
`,
      examples: [
        { input: 'banana\na', output: 'Has: True\nPosition: 1', explanation: 'a occurs; the first a sits at index 1.' },
      ],
      tests: [
        { input: 'banana\na', output: 'Has: True\nPosition: 1', hidden: false },
        { input: 'mango\ng', output: 'Has: True\nPosition: 3', hidden: true },
        { input: 'kiwi\nk', output: 'Has: True\nPosition: 0', hidden: true },
        { input: 'cherry\nz', output: 'Has: False\nPosition: -1', hidden: true },
      ],
      hints: [
        'letter in word alone is already the Yes/No answer.',
        'find() gives the FIRST match index (kiwi -> 0 for k).',
        'A letter that is not in the word leaves find() telling with -1.',
      ],
      solution: {
        code: `word = input()
letter = input()
print(f"Has: {letter in word}")
print(f"Position: {word.find(letter)}")`,
        explanationEn: 'The membership operator and find() answer complementary questions; -1 is the standard not-found signal.',
        explanationHi: 'in sawaal deta hai, find() jagah batata hai; na mile to -1.',
      },
      edgeCases: [],
      tags: ['operators', 'strings', 'membership'],
    },
    {
      id: 'py-operators-l2-04-chain-compare',
      title: 'Chained Comparison',
      level: 2,
      seq: 12,
      type: 'coding',
      objective: 'Verify the ascending order a < b < c the Pythonic way.',
      concept: 'Python chains comparisons: a < b < c means BOTH a < b AND b < c (b used once).',
      statement: `Read three integers a, b, c on one line. Print:

Chain: <a < b < c>`,
      inputFormat: 'Three integers separated by spaces.',
      outputFormat: 'One Chain line.',
      constraints: '-1000 to 1000',
      complexity: 'O(1)',
      starterBody: `a, b, c = map(int, input().split())
# TODO: print the chained comparison a < b < c
`,
      examples: [
        { input: '1 2 3', output: 'Chain: True', explanation: '1 < 2 and 2 < 3, so the chain holds.' },
      ],
      tests: [
        { input: '1 2 3', output: 'Chain: True', hidden: false },
        { input: '1 2 2', output: 'Chain: False', hidden: true },
        { input: '5 3 4', output: 'Chain: False', hidden: true },
        { input: '-3 0 7', output: 'Chain: True', hidden: true },
      ],
      hints: [
        'Write a < b < c directly — no and needed.',
        '1 2 2 fails because 2 < 2 is False even though 1 < 2 held.',
        'The chain answers in one expression whatever the order of numbers.',
      ],
      solution: {
        code: `a, b, c = map(int, input().split())
print(f"Chain: {a < b < c}")`,
        explanationEn: 'The chain a < b < c is parsed as (a < b) and (b < c) with b evaluated once — the classic ascending test.',
        explanationHi: 'a < b < c Python me seedha chalti hai: dono sharat aath ho to True.',
      },
      edgeCases: [],
      tags: ['operators', 'comparison'],
    },
    {
      id: 'py-operators-l2-05-precedence-trace',
      title: 'Five Mixed Expressions',
      level: 2,
      seq: 13,
      type: 'coding',
      objective: 'Nail down * before +, ** before *, unary minus and %, left-to-right for same rank.',
      concept: 'Precedence order: () then ** then unary (-) then */% then +/- left to right.',
      statement: `No input. Print EXACTLY these five lines (compute the numbers in code, never paste them):

Mix1: <2 + 3 * 4 ** 2>
Mix2: <(2 + 3) * 4 ** 2>
Mix3: <-(2 - 10) // 4>
Mix4: <2 * 3 % 4>
Mix5: <5 - 2 * 3 + 1>

Expected numbers: 50, 80, 2, 2 and 0 respectively.`,
      inputFormat: 'No input.',
      outputFormat: 'Five labelled lines whose values come from the live expressions.',
      constraints: 'Expressions appear exactly as given inside the prints',
      complexity: 'O(1)',
      starterBody: `# TODO: five print lines; write each expression inside its f-string
`,
      examples: [
        { input: '', output: 'Mix1: 50\nMix2: 80\nMix3: 2\nMix4: 2\nMix5: 0', explanation: 'Mix1: 4**2=16 then 3*16=48 then +2. Mix3: -(2-10)=8 then 8//4=2. Mix5: left-to-right 5-6+1.' },
      ],
      tests: [
        { input: '', output: 'Mix1: 50\nMix2: 80\nMix3: 2\nMix4: 2\nMix5: 0', hidden: false },
        { input: '', output: 'Mix1: 50\nMix2: 80\nMix3: 2\nMix4: 2\nMix5: 0', hidden: true },
        { input: '', output: 'Mix1: 50\nMix2: 80\nMix3: 2\nMix4: 2\nMix5: 0', hidden: true },
        { input: '', output: 'Mix1: 50\nMix2: 80\nMix3: 2\nMix4: 2\nMix5: 0', hidden: true },
      ],
      hints: [
        'Mix1: the ** fires first (16), then * (48), only then + 2.',
        'Mix3: the minus applies to the WHOLE bracket, so -1 * -8 = 8 before // 4.',
        'Mix5: two same-rank +/- operators run left to right.',
      ],
      solution: {
        code: `print(f"Mix1: {2 + 3 * 4 ** 2}")
print(f"Mix2: {(2 + 3) * 4 ** 2}")
print(f"Mix3: {-(2 - 10) // 4}")
print(f"Mix4: {2 * 3 % 4}")
print(f"Mix5: {5 - 2 * 3 + 1}")`,
        explanationEn: 'Each line isolates one precedence rule: power first, unary minus scope, and the left-to-right rule for equal ranks (2*3=6, 6%4=2; 5-6=-1, -1+1=0).',
        explanationHi: 'Power sabse pehle, phir */% aur unary minus, plus/minus aakhir me; barabar rank par left se right.',
      },
      edgeCases: [],
      tags: ['operators', 'precedence'],
    },
    {
      id: 'py-operators-l2-06-bit-trio',
      title: 'Bitwise Trio And Shifts',
      level: 2,
      seq: 14,
      type: 'coding',
      objective: 'Compute &, |, ^ and 1-bit shifts on read integers.',
      concept: 'Bitwise operators act on the binary digits; shifting doubles or halves (for positives).',
      statement: `Read two non-negative integers a and b on one line. Print:

And: <a & b>
Or: <a | b>
Xor: <a ^ b>
ShiftL: <a shifted left by 1>
ShiftR: <a shifted right by 1>`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'Five labelled lines.',
      constraints: 'a and b from 0 to 1000',
      complexity: 'O(1)',
      starterBody: `a, b = map(int, input().split())
# TODO: print the five bitwise results
`,
      examples: [
        { input: '5 3', output: 'And: 1\nOr: 7\nXor: 6\nShiftL: 10\nShiftR: 2', explanation: '5 is 101, 3 is 011: and 001, or 111, xor 110; 5<<1 = 10, 5>>1 = 2.' },
      ],
      tests: [
        { input: '5 3', output: 'And: 1\nOr: 7\nXor: 6\nShiftL: 10\nShiftR: 2', hidden: false },
        { input: '8 4', output: 'And: 0\nOr: 12\nXor: 12\nShiftL: 16\nShiftR: 4', hidden: true },
        { input: '7 7', output: 'And: 7\nOr: 7\nXor: 0\nShiftL: 14\nShiftR: 3', hidden: true },
        { input: '0 5', output: 'And: 0\nOr: 5\nXor: 5\nShiftL: 0\nShiftR: 0', hidden: true },
      ],
      hints: [
        '2 is 10 in binary: bits of 5 (101) and 3 (011) line up column by column.',
        'Xor outputs 1 only where the bits DIFFER; equal bits (7 7) give 0.',
        '<<1 appends a zero bit (doubles for positives); >>1 drops the last bit (halves).',
      ],
      solution: {
        code: `a, b = map(int, input().split())
print(f"And: {a & b}")
print(f"Or: {a | b}")
print(f"Xor: {a ^ b}")
print(f"ShiftL: {a << 1}")
print(f"ShiftR: {a >> 1}")`,
        explanationEn: 'Five bitwise one-liners. The example dissects 101 and 011 bit by bit, and shifting is just digit movement.',
        explanationHi: 'Bitwisepainch operator; << 1 ka double, >> 1 aadha (positive par).',
      },
      edgeCases: [],
      tags: ['operators', 'bitwise'],
    },
    {
      id: 'py-operators-l2-07-truthiness-not',
      title: 'Five Nots Of Truthiness',
      level: 2,
      seq: 15,
      type: 'coding',
      objective: 'Explore what not considers falsy versus truthy.',
      concept: 'Empty containers and 0 are falsy; non-zero numbers and non-empty text are truthy.',
      statement: `No input. Print EXACTLY these five lines (the numbers/expressions in code):

NotTrue: <not True>
NotFalse: <not False>
NotZero: <not 0>
NotNum: <not 7>
NotStr: <not ''>`,
      inputFormat: 'No input.',
      outputFormat: 'The five labelled lines.',
      constraints: 'Empty string is written as two apostrophes',
      complexity: 'O(1)',
      starterBody: `# TODO: five print lines using not with the shown values
`,
      examples: [
        { input: '', output: 'NotTrue: False\nNotFalse: True\nNotZero: True\nNotNum: False\nNotStr: True', explanation: '0 and the empty string are falsy; 7 is truthy.' },
      ],
      tests: [
        { input: '', output: 'NotTrue: False\nNotFalse: True\nNotZero: True\nNotNum: False\nNotStr: True', hidden: false },
        { input: '', output: 'NotTrue: False\nNotFalse: True\nNotZero: True\nNotNum: False\nNotStr: True', hidden: true },
        { input: '', output: 'NotTrue: False\nNotFalse: True\nNotZero: True\nNotNum: False\nNotStr: True', hidden: true },
        { input: '', output: 'NotTrue: False\nNotFalse: True\nNotZero: True\nNotNum: False\nNotStr: True', hidden: true },
      ],
      hints: [
        'not maps every value towards its truthiness: falsy -> True, truthy -> False.',
        'Zero and the empty string are both falsy in Python.',
        'True and False flip into each other.',
      ],
      solution: {
        code: `print(f"NotTrue: {not True}")
print(f"NotFalse: {not False}")
print(f"NotZero: {not 0}")
print(f"NotNum: {not 7}")
print(f"NotStr: {not ''}")`,
        explanationEn: 'Truthiness rules made visible: only 0, empty strings (and other empties) flip to True under not.',
        explanationHi: 'not 0 aur not khaali string True deta hai; not 7 False — truthiness.',
      },
      edgeCases: [],
      tags: ['operators', 'boolean', 'truthiness'],
    },
    {
      id: 'py-operators-l3-01-guarded-quotient',
      title: 'Guarded Quotient',
      level: 3,
      seq: 16,
      type: 'coding',
      objective: 'Divide safely using a single short-circuit expression.',
      concept: 'The (b != 0) and (a // b) pattern never reaches the division when b is 0.',
      statement: `Read integers a and b on one line. Print ONE line:

Result: <(b != 0) and (a // b)>

When b is zero the line shows False (no crash); otherwise it shows the integer quotient.`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'One Result line.',
      constraints: 'a from -10000 to 10000; b may be zero (when non-zero the division is well defined)',
      complexity: 'O(1)',
      starterBody: `a, b = map(int, input().split())
# TODO: print the guarded expression - no if/else allowed
`,
      examples: [
        { input: '8 2', output: 'Result: 4', explanation: 'b is non-zero, so the quotient is evaluated and printed.' },
      ],
      tests: [
        { input: '8 2', output: 'Result: 4', hidden: false },
        { input: '8 0', output: 'Result: False', hidden: true },
        { input: '0 5', output: 'Result: 0', hidden: true },
        { input: '-9 3', output: 'Result: -3', hidden: true },
      ],
      hints: [
        'and short-circuits: False on the left keeps the division from running.',
        'b != 0 is itself the whole left operand.',
        'The f-string prints False as the word when b is 0 and the bare number otherwise.',
      ],
      solution: {
        code: `a, b = map(int, input().split())
print(f"Result: {(b != 0) and (a // b)}")`,
        explanationEn: 'Short-circuit as a guard: the left test blocks the crash, and whatever the right side returns is printed as-is.',
        explanationHi: '(b != 0) and (a // b) — b 0 ho to bhaag tak nahi pahunchta, seedha False.',
      },
      edgeCases: [],
      tags: ['operators', 'short-circuit', 'safety'],
    },
    {
      id: 'py-operators-l3-02-bit-parity-pow2',
      title: 'Bit Detective',
      level: 3,
      seq: 17,
      type: 'coding',
      objective: 'Detect parity with & 1 and power-of-two status with the classic (n & (n-1)) trick.',
      concept: 'n & 1 isolates the lowest bit; (n & (n-1)) == 0 holds exactly for powers of two (0 counts as not a power).',
      statement: `Read one non-negative integer n. Print:

LSB: <n & 1>
PowTwo: <True when n > 0 and n & (n - 1) == 0, else False>`,
      inputFormat: 'One non-negative integer.',
      outputFormat: 'LSB and PowTwo lines.',
      constraints: '0 to 1000000000',
      complexity: 'O(1)',
      starterBody: `n = int(input())
# TODO: print n & 1, then the power-of-two check as one and-expression
`,
      examples: [
        { input: '8', output: 'LSB: 0\nPowTwo: True', explanation: '8 is 1000: lowest bit 0; 8 & 7 = 0 so power of two.' },
      ],
      tests: [
        { input: '8', output: 'LSB: 0\nPowTwo: True', hidden: false },
        { input: '7', output: 'LSB: 1\nPowTwo: False', hidden: true },
        { input: '1', output: 'LSB: 1\nPowTwo: True', hidden: true },
        { input: '0', output: 'LSB: 0\nPowTwo: False', hidden: true },
      ],
      hints: [
        'n & 1 keeps just the last binary digit — 1 means odd.',
        'For n = 7: 7 & 6 = 110 & 101 = 100 = 4, not zero -> not a power of two.',
        'n = 0 must print False: the n > 0 short-circuit on the left handles it.',
      ],
      solution: {
        code: `n = int(input())
print(f"LSB: {n & 1}")
print(f"PowTwo: {(n > 0) and (n & (n - 1) == 0)}")`,
        explanationEn: 'Two bitwise idioms in one program; the power-of-two test relies on n-1 flipping the lowest set bit so that & collapses it, and n > 0 rejects 0 first.',
        explanationHi: 'n & 1 se parity; n & (n-1) == 0 se power-of-two — 0 par pehli sharat hi rok deti hai.',
      },
      edgeCases: [],
      tags: ['operators', 'bitwise'],
    },
    {
      id: 'py-operators-l3-03-xor-swap',
      title: 'Xor Swap',
      level: 3,
      seq: 18,
      type: 'coding',
      objective: 'Exchange two integers using only ^.',
      concept: 'XOR is its own inverse: running ^= through both variables twice swaps them with no temp.',
      statement: `Read two integers a and b on one line. Print:

Before: a=<a> b=<b>
After: a=<b> b=<a>

Swap them with the XOR trick (three ^= steps) instead of Python tuple assignment.`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'Before and After lines.',
      constraints: '-10000 to 10000',
      complexity: 'O(1)',
      starterBody: `a, b = map(int, input().split())
# TODO: print Before, then a ^= b, b ^= a, a ^= b, then print After
`,
      examples: [
        { input: '5 9', output: 'Before: a=5 b=9\nAfter: a=9 b=5', explanation: 'Three XOR steps leave the values exchanged.' },
      ],
      tests: [
        { input: '5 9', output: 'Before: a=5 b=9\nAfter: a=9 b=5', hidden: false },
        { input: '-4 3', output: 'Before: a=-4 b=3\nAfter: a=3 b=-4', hidden: true },
        { input: '0 0', output: 'Before: a=0 b=0\nAfter: a=0 b=0', hidden: true },
        { input: '7 7', output: 'Before: a=7 b=7\nAfter: a=7 b=7', hidden: true },
      ],
      hints: [
        'Step 1: a ^= b (a now holds the combined state).',
        'Step 2: b ^= a (b gets the original a back).',
        'Step 3: a ^= b (a gets the original b back). Equal values survive untouched.',
      ],
      solution: {
        code: `a, b = map(int, input().split())
print(f"Before: a={a} b={b}")
a ^= b
b ^= a
a ^= b
print(f"After: a={a} b={b}")`,
        explanationEn: 'Because x ^ x = 0 and x ^ 0 = x, the three ^= steps pass both numbers through each other and out the other side — the classic zero-temp integer swap.',
        explanationHi: 'x ^ x = 0 aur x ^ 0 = x ka fayda: teen ^= se badal-remplacement hoga.',
      },
      edgeCases: [],
      tags: ['operators', 'bitwise', 'swap'],
    },
    {
      id: 'py-operators-l3-04-de-morgan-check',
      title: 'De Morgan Live',
      level: 3,
      seq: 19,
      type: 'coding',
      objective: 'Verify De Morgan laws with real Python expressions rather than pasted text.',
      concept: 'not (x or y) equals (not x) and (not y); not (x and y) equals (not x) or (not y).',
      statement: `No input. With a = True, b = False, c = d = False, print EXACTLY five lines where each value is computed from live boolean expressions:

DM1: <not (a or b) == ((not a) and (not b))>
DM2: <not (a and b) == ((not a) or (not b))>
DM3: <not (c or d) == ((not c) and (not d))>
DM4: <1 == 2 or 3 == 4>
DM5: <not (5 > 3 and 2 > 3)>

Expected words: True, True, True, False, True.`,
      inputFormat: 'No input.',
      outputFormat: 'Five DM lines.',
      constraints: 'All five values must come from evaluated expressions',
      complexity: 'O(1)',
      starterBody: `a = True
b = False
c = False
d = False
# TODO: print the five DM lines, each comparing live expressions
`,
      examples: [
        { input: '', output: 'DM1: True\nDM2: True\nDM3: True\nDM4: False\nDM5: True', explanation: 'The laws hold for the chosen pairs, DM4 has no true side and DM5 collapses to True.' },
      ],
      tests: [
        { input: '', output: 'DM1: True\nDM2: True\nDM3: True\nDM4: False\nDM5: True', hidden: false },
        { input: '', output: 'DM1: True\nDM2: True\nDM3: True\nDM4: False\nDM5: True', hidden: true },
        { input: '', output: 'DM1: True\nDM2: True\nDM3: True\nDM4: False\nDM5: True', hidden: true },
        { input: '', output: 'DM1: True\nDM2: True\nDM3: True\nDM4: False\nDM5: True', hidden: true },
      ],
      hints: [
        'DM1..DM3 compare the law and its expansion with ==, yielding a bool.',
        'DM4 chains or over two False comparisons on purpose.',
        'DM5: 5 > 3 is True but 2 > 3 is False; and makes False, then not flips it.',
      ],
      solution: {
        code: `a = True
b = False
c = False
d = False
print(f"DM1: {(not (a or b)) == ((not a) and (not b))}")
print(f"DM2: {(not (a and b)) == ((not a) or (not b))}")
print(f"DM3: {(not (c or d)) == ((not c) and (not d))}")
print(f"DM4: {1 == 2 or 3 == 4}")
print(f"DM5: {not (5 > 3 and 2 > 3)}")`,
        explanationEn: 'Each printed value comes from actually evaluating both sides and comparing — De Morgan verified by the interpreter, not memorised.',
        explanationHi: 'De Morgan ke dono side evaluate karke == se compare — sahis proof.',
      },
      edgeCases: [],
      tags: ['operators', 'boolean', 'logic'],
    },
    {
      id: 'py-operators-l3-05-pitfall-bundle',
      title: 'Five Pitfalls With Input',
      level: 3,
      seq: 20,
      type: 'coding',
      objective: 'Compute five expressions over user values where precedence decides each.',
      concept: 'Same precedence ladder applied to runtime values: power first, floor before/after, left-to-right subtraction.',
      statement: `Read three integers a, b, c on one line (c is 1 or more). Print five lines, each from a live expression:

R1: <a + b * c>
R2: <(a + b) * c>
R3: <a - b - c>
R4: <a ** 2 + b // c>
R5: <a + b // c ** 2>`,
      inputFormat: 'Three integers separated by spaces.',
      outputFormat: 'R1..R5 lines.',
      constraints: '-50 to 50 for a, b; c from 1 to 50',
      complexity: 'O(1)',
      starterBody: `a, b, c = map(int, input().split())
# TODO: print R1..R5, each from its own live expression
`,
      examples: [
        { input: '2 3 4', output: 'R1: 14\nR2: 20\nR3: -5\nR4: 4\nR5: 2', explanation: 'R1: 2+12; R3: 2-3-4; R4: 4+0 (3//4); R5: 2+0 (3//16).' },
      ],
      tests: [
        { input: '2 3 4', output: 'R1: 14\nR2: 20\nR3: -5\nR4: 4\nR5: 2', hidden: false },
        { input: '5 6 2', output: 'R1: 17\nR2: 22\nR3: -3\nR4: 28\nR5: 6', hidden: true },
        { input: '-3 1 2', output: 'R1: -1\nR2: -4\nR3: -6\nR4: 9\nR5: -3', hidden: true },
        { input: '7 0 5', output: 'R1: 7\nR2: 35\nR3: 2\nR4: 49\nR5: 7', hidden: true },
      ],
      hints: [
        'R4 vs R5 is the trap: b // c happens BEFORE adding in R4, while R5 squares c first and THEN floors b.',
        'Trace test 2: R1 = 5 + 12, R4 = 25 + 3 (6//2), R5 = 5 + 1 (6//4).',
        'R3 keeps subtracting left to right.',
      ],
      solution: {
        code: `a, b, c = map(int, input().split())
print(f"R1: {a + b * c}")
print(f"R2: {(a + b) * c}")
print(f"R3: {a - b - c}")
print(f"R4: {a ** 2 + b // c}")
print(f"R5: {a + b // c ** 2}")`,
        explanationEn: 'Every line re-arranges the same three values under Python precedence; R4 and R5 differ only in the order their // and ** fire.',
        explanationHi: 'Precedence hi kahani hai: ** pehle, phir //, jod/ghatav baad me — R4 aur R5 me order ka asar dikhe.',
      },
      edgeCases: [],
      tags: ['operators', 'precedence'],
    },
  ],
};
