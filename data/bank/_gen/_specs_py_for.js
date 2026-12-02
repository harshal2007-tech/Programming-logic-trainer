'use strict';
/* py-for specs — Python topic 6 of 14.
   Backtick template literals carry real newlines; no \n escape discipline.
   Never put a backtick or ${ inside content. */

module.exports = {
  language: 'python',
  topic: {
    id: 'py-for',
    name: 'For Loops',
    description: 'Python for loops over range(): counting up across ranges, countdowns, evens and odds via step ranges, running totals, reverse ranges with negative step, multiples, per-character enumeration, first-match break, odd-filter with continue, products, search for index, range counting, negation-triggered stops, sliding window sums, nested pair counting.',
    sort_order: 6,
  },
  questions: [
    {
      id: 'py-for-l1-01-times-table',
      title: 'Times Table',
      level: 1,
      seq: 1,
      type: 'coding',
      objective: 'Print a full multiplication table with a for loop.',
      concept: 'range(1, 11) walks the multipliers 1..10.',
      statement: `Read one integer n (1-10). Print ten lines:

<n> x 1 = <n>
<n> x 2 = <n>
...
<n> x 10 = <n>`,
      inputFormat: 'One integer.',
      outputFormat: 'Ten table lines.',
      constraints: 'n from 1 to 10',
      complexity: 'O(1)',
      starterBody: `n = int(input())
# TODO: for i in range(1, 11): print the table row
`,
      examples: [
        { input: '2', output: '2 x 1 = 2\n2 x 2 = 4\n2 x 3 = 6\n2 x 4 = 8\n2 x 5 = 10\n2 x 6 = 12\n2 x 7 = 14\n2 x 8 = 16\n2 x 9 = 18\n2 x 10 = 20', explanation: 'Ten rows for the number 2.' },
      ],
      tests: [
        { input: '2', output: '2 x 1 = 2\n2 x 2 = 4\n2 x 3 = 6\n2 x 4 = 8\n2 x 5 = 10\n2 x 6 = 12\n2 x 7 = 14\n2 x 8 = 16\n2 x 9 = 18\n2 x 10 = 20', hidden: false },
        { input: '7', output: '7 x 1 = 7\n7 x 2 = 14\n7 x 3 = 21\n7 x 4 = 28\n7 x 5 = 35\n7 x 6 = 42\n7 x 7 = 49\n7 x 8 = 56\n7 x 9 = 63\n7 x 10 = 70', hidden: true },
        { input: '5', output: '5 x 1 = 5\n5 x 2 = 10\n5 x 3 = 15\n5 x 4 = 20\n5 x 5 = 25\n5 x 6 = 30\n5 x 7 = 35\n5 x 8 = 40\n5 x 9 = 45\n5 x 10 = 50', hidden: true },
        { input: '1', output: '1 x 1 = 1\n1 x 2 = 2\n1 x 3 = 3\n1 x 4 = 4\n1 x 5 = 5\n1 x 6 = 6\n1 x 7 = 7\n1 x 8 = 8\n1 x 9 = 9\n1 x 10 = 10', hidden: true },
      ],
      hints: [
        'range(1, 11) is the ten multipliers 1 through 10.',
        'The row pattern is f"{n} x {i} = {n * i}".',
        'Both sides of the equal sign keep the exact spacing shown.',
      ],
      solution: {
        code: `n = int(input())
for i in range(1, 11):
    print(f"{n} x {i} = {n * i}")`,
        explanationEn: 'The loop variable becomes each multiplier in turn; the f-string renders the whole equation per pass.',
        explanationHi: '1 se 10 tak loop; har pass me poori line.',
      },
      edgeCases: [],
      tags: ['loops', 'tables'],
    },
    {
      id: 'py-for-l1-02-count-up-range',
      title: 'Count From A To B',
      level: 1,
      seq: 2,
      type: 'coding',
      objective: 'Print all integers in [a, b], one per line.',
      concept: 'range(a, b + 1) includes the end value.',
      statement: `Read two integers a and b on one line. Print each integer from a up to b INCLUSIVE, one per line. When a > b print nothing.`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'The integers a..b, one per line.',
      constraints: '-50 to 50; a <= b for real ranges',
      complexity: 'O(n)',
      starterBody: `a, b = map(int, input().split())
# TODO: loop from a to b inclusive (empty when a > b)
`,
      examples: [
        { input: '1 4', output: '1\n2\n3\n4', explanation: 'Both ends print; 4 is not skipped.' },
      ],
      tests: [
        { input: '1 4', output: '1\n2\n3\n4', hidden: false },
        { input: '-2 2', output: '-2\n-1\n0\n1\n2', hidden: true },
        { input: '5 5', output: '5', hidden: true },
        { input: '3 1', output: '', hidden: true },
      ],
      hints: [
        'The +1 saves b from being dropped by range.',
        'a == b prints exactly one line.',
        'A reversed pair produces no loop iterations at all.',
      ],
      solution: {
        code: `a, b = map(int, input().split())
for v in range(a, b + 1):
    print(v)`,
        explanationEn: 'range(a, b + 1) covers a..b inclusive; an empty range simply does not iterate, printing nothing.',
        explanationHi: 'range(a, b+1) dono endpoints cover kare; ulta ho to kuch nahi.',
      },
      edgeCases: [],
      tags: ['loops', 'range'],
    },
    {
      id: 'py-for-l1-03-sum-to-n',
      title: 'Sum 1 To N',
      level: 1,
      seq: 3,
      type: 'coding',
      objective: 'Accumulate a total across a range.',
      concept: 'total = 0 before the loop; total += current inside.',
      statement: `Read one non-negative integer n (0-100). Print:

Sum: <1 + 2 + ... + n>

n = 0 contributes nothing, so the sum is 0.`,
      inputFormat: 'One integer 0-100.',
      outputFormat: 'The Sum line.',
      constraints: '0 to 100',
      complexity: 'O(n)',
      starterBody: `n = int(input())
total = 0
# TODO: add every value 1..n into total, then print
`,
      examples: [
        { input: '5', output: 'Sum: 15', explanation: '1+2+3+4+5 = 15.' },
      ],
      tests: [
        { input: '5', output: 'Sum: 15', hidden: false },
        { input: '0', output: 'Sum: 0', hidden: true },
        { input: '100', output: 'Sum: 5050', hidden: true },
        { input: '1', output: 'Sum: 1', hidden: true },
      ],
      hints: [
        'range(1, n + 1) yields exactly the values to add.',
        'The accumulator starts at 0 — never at 1.',
        'n = 0 leaves the accumulator untouched.',
      ],
      solution: {
        code: `n = int(input())
total = 0
for v in range(1, n + 1):
    total += v
print(f"Sum: {total}")`,
        explanationEn: 'One addition per pass folds the entire range into the accumulator; the empty range for n = 0 keeps it at 0.',
        explanationHi: 'total me har value jod te jaana; n=0 par 0 hi.',
      },
      edgeCases: [],
      tags: ['loops', 'accumulation'],
    },
    {
      id: 'py-for-l1-04-countdown-lines',
      title: 'Countdown',
      level: 1,
      seq: 4,
      type: 'coding',
      objective: 'Print a countdown from n to 1.',
      concept: 'range(n, 0, -1) walks downward through positive n.',
      statement: `Read one positive integer n (1-20). Print each number from n down to 1, one per line.`,
      inputFormat: 'One integer 1-20.',
      outputFormat: 'n, n-1, ... 1, one per line.',
      constraints: '1 to 20',
      complexity: 'O(n)',
      starterBody: `n = int(input())
# TODO: count DOWN with a negative step
`,
      examples: [
        { input: '3', output: '3\n2\n1', explanation: 'Three values, largest first.' },
      ],
      tests: [
        { input: '3', output: '3\n2\n1', hidden: false },
        { input: '1', output: '1', hidden: true },
        { input: '5', output: '5\n4\n3\n2\n1', hidden: true },
        { input: '2', output: '2\n1', hidden: true },
      ],
      hints: [
        'The step -1 makes the range walk backwards.',
        'The end value 0 is EXCLUDED, 1 stays in.',
        'n = 1 prints a single line.',
      ],
      solution: {
        code: `n = int(input())
for v in range(n, 0, -1):
    print(v)`,
        explanationEn: 'range(n, 0, -1) counts n, n-1, ... 1 — the stop value 0 never prints.',
        explanationHi: 'Step -1 se ulte chalna; 0 aakhri bound par nahi aata.',
      },
      edgeCases: [],
      tags: ['loops', 'range'],
    },
    {
      id: 'py-for-l1-05-evens-in-range',
      title: 'Evens Between',
      level: 1,
      seq: 5,
      type: 'coding',
      objective: 'Filter a range down to its even members.',
      concept: 'Loop the range and print only values passing v % 2 == 0.',
      statement: `Read two integers a and b on one line. Print the even numbers in [a, b] in ascending order, one per line. If there are none, print nothing.`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'The even values in range, one per line.',
      constraints: '-50 to 50; a <= b',
      complexity: 'O(n)',
      starterBody: `a, b = map(int, input().split())
# TODO: loop a..b, print only the evens
`,
      examples: [
        { input: '1 10', output: '2\n4\n6\n8\n10', explanation: 'Five evens across 1..10.' },
      ],
      tests: [
        { input: '1 10', output: '2\n4\n6\n8\n10', hidden: false },
        { input: '3 3', output: '', hidden: true },
        { input: '4 4', output: '4', hidden: true },
        { input: '7 14', output: '8\n10\n12\n14', hidden: true },
      ],
      hints: [
        'Loop over EVERY value and pick evens with an if (simpler than computing the first even).',
        'A single odd value range prints nothing.',
        'A single even value range prints itself.',
      ],
      solution: {
        code: `a, b = map(int, input().split())
for v in range(a, b + 1):
    if v % 2 == 0:
        print(v)`,
        explanationEn: 'One loop plus one filter: the if only lets remainders-of-zero through to print.',
        explanationHi: 'Range me if se sirf even chhape; baaki total chup.',
      },
      edgeCases: [],
      tags: ['loops', 'filtering'],
    },
    {
      id: 'py-for-l1-06-range-sum',
      title: 'Sum Between Extremes',
      level: 1,
      seq: 6,
      type: 'coding',
      objective: 'Sum an arbitrary (possibly empty) inclusive range.',
      concept: 'Accumulation over range(a, b+1) — with a > b meaning an empty, zero-sum range.',
      statement: `Read two integers a and b on one line. Print:

Sum: <a + ... + b>

When a > b the range is empty and the sum is 0.`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'The Sum line.',
      constraints: '-1000 to 1000',
      complexity: 'O(n)',
      starterBody: `a, b = map(int, input().split())
total = 0
# TODO: add up the range a..b inclusive
`,
      examples: [
        { input: '1 10', output: 'Sum: 55', explanation: '1..10 accumulate to 55.' },
      ],
      tests: [
        { input: '1 10', output: 'Sum: 55', hidden: false },
        { input: '5 5', output: 'Sum: 5', hidden: true },
        { input: '3 1', output: 'Sum: 0', hidden: true },
        { input: '-2 2', output: 'Sum: 0', hidden: true },
      ],
      hints: [
        'Include both endpoints in the loop range.',
        'The empty-range rule makes reversed pairs safe to process.',
        'Range -2..2 cancels to exactly 0 — a nice self-check.',
      ],
      solution: {
        code: `a, b = map(int, input().split())
total = 0
for v in range(a, b + 1):
    total += v
print(f"Sum: {total}")`,
        explanationEn: 'The accumulator survives untouched for empty ranges — that is the whole empty-case design.',
        explanationHi: 'Khaali range me total 0 hi rehta hai.',
      },
      edgeCases: [],
      tags: ['loops', 'accumulation'],
    },
    {
      id: 'py-for-l1-07-squares-report',
      title: 'Squaring Report',
      level: 1,
      seq: 7,
      type: 'coding',
      objective: 'Print k*k for each k up to n in equation form.',
      concept: 'The loop variable is used twice per line (as base and in the product).',
      statement: `Read one integer n (1-10). Print n lines:

<k>*<k>=<k squared>

like 3*3=9 for k = 3.`,
      inputFormat: 'One integer 1-10.',
      outputFormat: 'n equation lines.',
      constraints: '1 to 10',
      complexity: 'O(n)',
      starterBody: `n = int(input())
# TODO: for k in 1..n print f"{k}*{k}={k*k}"
`,
      examples: [
        { input: '3', output: '1*1=1\n2*2=4\n3*3=9', explanation: 'Three rows for n = 3.' },
      ],
      tests: [
        { input: '3', output: '1*1=1\n2*2=4\n3*3=9', hidden: false },
        { input: '1', output: '1*1=1', hidden: true },
        { input: '5', output: '1*1=1\n2*2=4\n3*3=9\n4*4=16\n5*5=25', hidden: true },
        { input: '10', output: '1*1=1\n2*2=4\n3*3=9\n4*4=16\n5*5=25\n6*6=36\n7*7=49\n8*8=64\n9*9=81\n10*10=100', hidden: true },
      ],
      hints: [
        'Every line follows the f"{k}*{k}={k*k}" shape; no equals spaces.',
        'range(1, n + 1) starts at 1, never 0.',
        '10 squares to 100 in the last line.',
      ],
      solution: {
        code: `n = int(input())
for k in range(1, n + 1):
    print(f"{k}*{k}={k * k}")`,
        explanationEn: 'The same k drives both sides of the equation text, so the loop body is a single f-string.',
        explanationHi: 'Ek hi k se dono taraf; f-string banati hai poori line.',
      },
      edgeCases: [],
      tags: ['loops', 'squares'],
    },
    {
      id: 'py-for-l1-08-first-n-odds',
      title: 'First N Odds',
      level: 1,
      seq: 8,
      type: 'coding',
      objective: 'Generate odd numbers with a step-2 range.',
      concept: 'range(1, 2n, 2) starts at 1 and hops by 2 — pure odds.',
      statement: `Read one integer n (1-10). Print the first n ODD positive integers, one per line: 1, 3, 5, ...`,
      inputFormat: 'One integer 1-10.',
      outputFormat: 'n odd integers, one per line.',
      constraints: '1 to 10',
      complexity: 'O(n)',
      starterBody: `n = int(input())
# TODO: range with step 2 starting at 1
`,
      examples: [
        { input: '3', output: '1\n3\n5', explanation: 'The first three odds.' },
      ],
      tests: [
        { input: '3', output: '1\n3\n5', hidden: false },
        { input: '1', output: '1', hidden: true },
        { input: '5', output: '1\n3\n5\n7\n9', hidden: true },
        { input: '2', output: '1\n3', hidden: true },
      ],
      hints: [
        'range(1, 2 * n, 2) produces n values starting at 1.',
        'An alternative is looping 1..2n-1 and printing only odds.',
        'Two is the first even — it must never appear.',
      ],
      solution: {
        code: `n = int(input())
for v in range(1, 2 * n, 2):
    print(v)`,
        explanationEn: 'The step-2 range from 1 generates the odd sequence directly; its length is exactly n.',
        explanationHi: 'range(1, 2n, 2) — sirf odd, poore n values.',
      },
      edgeCases: [],
      tags: ['loops', 'range'],
    },
    {
      id: 'py-for-l2-01-running-totals',
      title: 'Running Totals',
      level: 2,
      seq: 9,
      type: 'coding',
      objective: 'Print the prefix sum after each input value.',
      concept: 'The accumulator grows inside the loop and prints per pass.',
      statement: `Read n on line 1, then n integers on line 2 (space separated). After EACH value print:

Running: <sum of the values so far>`,
      inputFormat: 'Line 1: n. Line 2: n integers.',
      outputFormat: 'n Running lines.',
      constraints: 'n 1-20; values -100 to 100',
      complexity: 'O(n)',
      starterBody: `n = int(input())
values = list(map(int, input().split()))
total = 0
# TODO: loop over values; add to total; print Running: <total>
`,
      examples: [
        { input: '4\n1 2 3 4', output: 'Running: 1\nRunning: 3\nRunning: 6\nRunning: 10', explanation: 'Prefix sums 1, 3, 6, 10.' },
      ],
      tests: [
        { input: '4\n1 2 3 4', output: 'Running: 1\nRunning: 3\nRunning: 6\nRunning: 10', hidden: false },
        { input: '1\n7', output: 'Running: 7', hidden: true },
        { input: '3\n5 -5 5', output: 'Running: 5\nRunning: 0\nRunning: 5', hidden: true },
        { input: '2\n0 0', output: 'Running: 0\nRunning: 0', hidden: true },
      ],
      hints: [
        'Print INSIDE the loop, right after the addition.',
        'Negative deltas pull the running total back down.',
        'One Running line per input value — never fewer.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))
total = 0
for v in values:
    total += v
    print(f"Running: {total}")`,
        explanationEn: 'Same accumulator as plain summation, but the print moved into the loop so each partial state leaks out.',
        explanationHi: 'Number ke saath hi print; prefix sums bahar hain.',
      },
      edgeCases: [],
      tags: ['loops', 'accumulation'],
    },
    {
      id: 'py-for-l2-02-desc-endpoint',
      title: 'Descend To Floor',
      level: 2,
      seq: 10,
      type: 'coding',
      objective: 'Walk a countdown that crosses negative values.',
      concept: 'range(a, b - 1, -1) descends INCLUSIVELY to b — even through zero and below.',
      statement: `Read two integers a and b on one line (a >= b). Print each integer from a DOWN TO b inclusive, one per line.`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'The integers descending.',
      constraints: '-50 to 50; a >= b',
      complexity: 'O(n)',
      starterBody: `a, b = map(int, input().split())
# TODO: descend from a to b inclusive with a negative step
`,
      examples: [
        { input: '10 7', output: '10\n9\n8\n7', explanation: 'Four lines, ending at the floor value.' },
      ],
      tests: [
        { input: '10 7', output: '10\n9\n8\n7', hidden: false },
        { input: '5 5', output: '5', hidden: true },
        { input: '0 -3', output: '0\n-1\n-2\n-3', hidden: true },
        { input: '9 0', output: '9\n8\n7\n6\n5\n4\n3\n2\n1\n0', hidden: true },
      ],
      hints: [
        'The trick is the stop: b - 1 because the stop is excluded.',
        'Descending through 0 into negatives works naturally.',
        'a == b prints the single value a.',
      ],
      solution: {
        code: `a, b = map(int, input().split())
for v in range(a, b - 1, -1):
    print(v)`,
        explanationEn: 'With the stop set one BELOW b, the excluded stop leaves b itself as the last printed value.',
        explanationHi: 'Stop b - 1 rakho kyunki stop value kabhi chhap nahi hoti; b aakhri line hai.',
      },
      edgeCases: [],
      tags: ['loops', 'range'],
    },
    {
      id: 'py-for-l2-03-multiples-count',
      title: 'Count The Multiples',
      level: 2,
      seq: 11,
      type: 'coding',
      objective: 'Count multiples of 3 in 1..n via loop and modulo.',
      concept: 'A counter increments only when v % 3 == 0.',
      statement: `Read one positive integer n (1-1000). Print:

Count: <how many numbers from 1 to n divide evenly by 3>`,
      inputFormat: 'One integer 1-1000.',
      outputFormat: 'The Count line.',
      constraints: '1 to 1000',
      complexity: 'O(n)',
      starterBody: `n = int(input())
count = 0
# TODO: count the multiples of 3 up to n
`,
      examples: [
        { input: '10', output: 'Count: 3', explanation: '3, 6, 9 are the multiples up to 10.' },
      ],
      tests: [
        { input: '10', output: 'Count: 3', hidden: false },
        { input: '9', output: 'Count: 3', hidden: true },
        { input: '2', output: 'Count: 0', hidden: true },
        { input: '30', output: 'Count: 10', hidden: true },
      ],
      hints: [
        'The count prints AFTER the loop finishes.',
        'n = 9 keeps 9 itself (it divides by 3).',
        'Below 3 the count stays 0.',
      ],
      solution: {
        code: `n = int(input())
count = 0
for v in range(1, n + 1):
    if v % 3 == 0:
        count += 1
print(f"Count: {count}")`,
        explanationEn: 'Every multiple passes the modulo filter; the counter holds the census after the sweep.',
        explanationHi: 'Har value par 3 se % check; gin gate count jama.',
      },
      edgeCases: [],
      tags: ['loops', 'counting'],
    },
    {
      id: 'py-for-l2-04-indexed-chars',
      title: 'Characters With Positions',
      level: 2,
      seq: 12,
      type: 'coding',
      objective: 'Pair each character with its index.',
      concept: 'range(len(word)) provides indices; word[i] fetches the matching char.',
      statement: `Read one lowercase word (2-12 chars). For every character print:

<i>: <char>

starting at index 0.`,
      inputFormat: 'One lowercase word.',
      outputFormat: 'One index line per character.',
      constraints: 'Length 2-12',
      complexity: 'O(n)',
      starterBody: `word = input()
# TODO: for i in range(len(word)): print i, colon, word[i]
`,
      examples: [
        { input: 'apple', output: '0: a\n1: p\n2: p\n3: l\n4: e', explanation: 'Indices line up letter by letter.' },
      ],
      tests: [
        { input: 'apple', output: '0: a\n1: p\n2: p\n3: l\n4: e', hidden: false },
        { input: 'ab', output: '0: a\n1: b', hidden: true },
        { input: 'zzz', output: '0: z\n1: z\n2: z', hidden: true },
        { input: 'kite', output: '0: k\n1: i\n2: t\n3: e', hidden: true },
      ],
      hints: [
        'Loop the index, not the character — you need both.',
        'The colon sits between the number and the letter.',
        'apple repeats p at indices 1 and 2 — that is fine.',
      ],
      solution: {
        code: `word = input()
for i in range(len(word)):
    print(f"{i}: {word[i]}")`,
        explanationEn: 'Index-driven access pairs every slot with its position; equal characters still get separate lines.',
        explanationHi: 'Index se char plus dono print.',
      },
      edgeCases: [],
      tags: ['loops', 'strings'],
    },
    {
      id: 'py-for-l2-05-first-over-threshold',
      title: 'First Over The Line',
      level: 2,
      seq: 13,
      type: 'coding',
      objective: 'Stop scanning at the first match with break.',
      concept: 'break quits a loop the moment a condition is found.',
      statement: `Read n on line 1, then n integers on line 2. Print:

First over: <the FIRST value greater than 100>

If no value is over 100 print  First over: None  instead.`,
      inputFormat: 'Line 1: n. Line 2: n integers.',
      outputFormat: 'One First over line.',
      constraints: 'n 1-20; values -1000 to 1000',
      complexity: 'O(n)',
      starterBody: `n = int(input())
values = list(map(int, input().split()))
found = None
# TODO: loop; when a value > 100 set found and break
`,
      examples: [
        { input: '3\n50 150 200', output: 'First over: 150', explanation: '150 is the first past 100; the scan stops there.' },
      ],
      tests: [
        { input: '3\n50 150 200', output: 'First over: 150', hidden: false },
        { input: '1\n100', output: 'First over: None', hidden: true },
        { input: '2\n101 5', output: 'First over: 101', hidden: true },
        { input: '3\n10 20 30', output: 'First over: None', hidden: true },
      ],
      hints: [
        '100 exactly is NOT over — test with > 100.',
        'Remember the hit in a variable, then break out immediately.',
        'None stays None when no value qualifies.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))
found = None
for v in values:
    if v > 100:
        found = v
        break
print(f"First over: {found}")`,
        explanationEn: 'The first legal hit is stored, break stops the scan, and whatever happened the single print reports found (a number or None).',
        explanationHi: 'Pehli hit par break; warna None.',
      },
      edgeCases: [],
      tags: ['loops', 'break'],
    },
    {
      id: 'py-for-l2-06-odd-echo',
      title: 'Echo Odds Only',
      level: 2,
      seq: 14,
      type: 'coding',
      objective: 'Skip list values with continue.',
      concept: 'continue jumps to the next iteration, skipping the rest of the body.',
      statement: `Read n on line 1, then n integers on line 2. For every ODD value print:

Odd: <value>

Even values print nothing at all.`,
      inputFormat: 'Line 1: n. Line 2: n integers.',
      outputFormat: 'One Odd line per odd value.',
      constraints: 'n 1-20; values -100 to 100',
      complexity: 'O(n)',
      starterBody: `n = int(input())
values = list(map(int, input().split()))
# TODO: loop; continue on even values
`,
      examples: [
        { input: '5\n1 2 3 4 5', output: 'Odd: 1\nOdd: 3\nOdd: 5', explanation: 'Three odds pass; two evens skipped.' },
      ],
      tests: [
        { input: '5\n1 2 3 4 5', output: 'Odd: 1\nOdd: 3\nOdd: 5', hidden: false },
        { input: '3\n0 0 0', output: '', hidden: true },
        { input: '2\n7 9', output: 'Odd: 7\nOdd: 9', hidden: true },
        { input: '4\n1 1 2 2', output: 'Odd: 1\nOdd: 1', hidden: true },
      ],
      hints: [
        'Negative odds count too (-7 % 2 == 1 in Python).',
        'continue must sit BEFORE the print, so evens never reach it.',
        'A zero-heavy list prints nothing — that is correct.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))
for v in values:
    if v % 2 == 0:
        continue
    print(f"Odd: {v}")`,
        explanationEn: 'The even test bails to the next iteration; whatever survives is an odd and prints.',
        explanationHi: 'continue even par kud jaata hai; odd hi chhap.',
      },
      edgeCases: [],
      tags: ['loops', 'continue'],
    },
    {
      id: 'py-for-l2-07-product-sweep',
      title: 'Product Sweep',
      level: 2,
      seq: 15,
      type: 'coding',
      objective: 'Multiply every value into one accumulator.',
      concept: 'prod *= v mirrors summation with a multiplication identity start of 1.',
      statement: `Read n on line 1, then n integers on line 2 (n at least 1). Print:

Prod: <the product of all n values>`,
      inputFormat: 'Line 1: n. Line 2: n integers.',
      outputFormat: 'The Prod line.',
      constraints: 'n 1-20; values -10 to 10',
      complexity: 'O(n)',
      starterBody: `n = int(input())
values = list(map(int, input().split()))
prod = 1
# TODO: multiply every value in, then print
`,
      examples: [
        { input: '3\n2 3 4', output: 'Prod: 24', explanation: '2 * 3 * 4 = 24.' },
      ],
      tests: [
        { input: '3\n2 3 4', output: 'Prod: 24', hidden: false },
        { input: '1\n7', output: 'Prod: 7', hidden: true },
        { input: '3\n-2 3 5', output: 'Prod: -30', hidden: true },
        { input: '2\n0 9', output: 'Prod: 0', hidden: true },
      ],
      hints: [
        'The identity for multiplication is 1, NOT 0.',
        'A negative sign flips prod once (or an even number of times cancels).',
        'One zero collapses the whole product to 0.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))
prod = 1
for v in values:
    prod *= v
print(f"Prod: {prod}")`,
        explanationEn: 'Multiplicative accumulation mirrors addition: start from the identity 1 and fold each value in.',
        explanationHi: 'prod = 1 se shuru; har value multiply.',
      },
      edgeCases: [],
      tags: ['loops', 'accumulation'],
    },
    {
      id: 'py-for-l3-01-find-index-of',
      title: 'Locate The Target',
      level: 3,
      seq: 16,
      type: 'coding',
      objective: 'Return the FIRST index of a target value or None.',
      concept: 'Index capture with break is the loop version of find.',
      statement: `Read n on line 1, then n integers on line 2, then a target integer on line 3. Print:

At: <first index holding the target, else None>`,
      inputFormat: 'Line 1: n. Line 2: n integers. Line 3: target.',
      outputFormat: 'One At line.',
      constraints: 'n 1-20; values -100 to 100',
      complexity: 'O(n)',
      starterBody: `n = int(input())
values = list(map(int, input().split()))
target = int(input())
answer = None
# TODO: first index whose value equals target; break when found
`,
      examples: [
        { input: '3\n5 7 9\n7', output: 'At: 1', explanation: 'Index 1 (zero-based) holds 7.' },
      ],
      tests: [
        { input: '3\n5 7 9\n7', output: 'At: 1', hidden: false },
        { input: '2\n4 4\n4', output: 'At: 0', hidden: true },
        { input: '3\n1 2 3\n8', output: 'At: None', hidden: true },
        { input: '4\n0 0 5 0\n5', output: 'At: 2', hidden: true },
      ],
      hints: [
        'Capture the INDEX, not the value.',
        'The first of equal values wins — break stops any later copies.',
        'A missing target leaves answer as None.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))
target = int(input())
answer = None
for i in range(n):
    if values[i] == target:
        answer = i
        break
print(f"At: {answer}")`,
        explanationEn: 'Index-driven search with an early break reproduces the semantics of find: first match, else None.',
        explanationHi: 'Index capture karo, target mile to break; warna None.',
      },
      edgeCases: [],
      tags: ['loops', 'search', 'break'],
    },
    {
      id: 'py-for-l3-02-count-in-window',
      title: 'Count Inside [a, b]',
      level: 3,
      seq: 17,
      type: 'coding',
      objective: 'Count how many values fall inside a given closed window.',
      concept: 'Two bounds combine with and; a counter tallies members.',
      statement: `Read n on line 1, n integers on line 2, then a and b on line 3. Print:

In count: <how many of the n values satisfy a <= v <= b>`,
      inputFormat: 'Line 1: n. Line 2: n integers. Line 3: two bounds.',
      outputFormat: 'The In count line.',
      constraints: 'n 1-20; values -100 to 100; bounds -100 to 100',
      complexity: 'O(n)',
      starterBody: `n = int(input())
values = list(map(int, input().split()))
a, b = map(int, input().split())
count = 0
# TODO: count the values inside [a, b]
`,
      examples: [
        { input: '4\n1 5 9 12\n5 12', output: 'In count: 3', explanation: '5, 9, 12 all live inside [5, 12].' },
      ],
      tests: [
        { input: '4\n1 5 9 12\n5 12', output: 'In count: 3', hidden: false },
        { input: '3\n-2 -2 4\n-2 0', output: 'In count: 2', hidden: true },
        { input: '1\n50\n1 10', output: 'In count: 0', hidden: true },
        { input: '5\n1 2 3 4 5\n2 4', output: 'In count: 3', hidden: true },
      ],
      hints: [
        'Bounds are inclusive: 5 and 12 both count here.',
        'Repeated boundary values in the data each count.',
        'A single out-of-window value gives 0.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))
a, b = map(int, input().split())
count = 0
for v in values:
    if a <= v <= b:
        count += 1
print(f"In count: {count}")`,
        explanationEn: 'The chained membership test a <= v <= b replaces two separate comparisons; counting is a one-line bump.',
        explanationHi: 'a <= v <= b ek hi sharat; count++.',
      },
      edgeCases: [],
      tags: ['loops', 'counting'],
    },
    {
      id: 'py-for-l3-03-negative-stop',
      title: 'Stop When Negative',
      level: 3,
      seq: 18,
      type: 'coding',
      objective: 'Abort an accumulation the moment the subtotal goes below zero.',
      concept: 'A watched accumulator plus break for control flow that depends on a running state.',
      statement: `Read n on line 1, then n integers on line 2. Walk the values left to right, keeping a running total that starts at 0. The moment (AFTER adding a value) the total is below zero, print:

Stop after: <the value that dropped it>
Total: <the negative running total>

...and stop processing further values. If the total never goes negative print only:

Total: <the final total>`,
      inputFormat: 'Line 1: n. Line 2: n integers.',
      outputFormat: 'Either the stop pair or the single Total line.',
      constraints: 'n 1-20; values -100 to 100',
      complexity: 'O(n)',
      starterBody: `n = int(input())
values = list(map(int, input().split()))
total = 0
neg_hit = None
# TODO: add each value; if total < 0 record the value and break
`,
      examples: [
        { input: '2\n5 -7', output: 'Stop after: -7\nTotal: -2', explanation: 'The -7 pulls 5 down to -2, which ends the walk immediately.' },
      ],
      tests: [
        { input: '2\n5 -7', output: 'Stop after: -7\nTotal: -2', hidden: false },
        { input: '2\n3 2', output: 'Total: 5', hidden: true },
        { input: '3\n1 -1 2', output: 'Total: 2', hidden: true },
        { input: '4\n10 -15 5 5', output: 'Stop after: -15\nTotal: -5', hidden: true },
      ],
      hints: [
        'Zero is NOT negative — 1 -1 2 keeps going because the subtotal lands on 0 then rises.',
        'When the break fires, print BOTH lines with the just-added value and the current total.',
        'When it never fires, only the plain Total line prints.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))
total = 0
neg_hit = None
for v in values:
    total += v
    if total < 0:
        neg_hit = v
        break
if neg_hit is None:
    print(f"Total: {total}")
else:
    print(f"Stop after: {neg_hit}")
    print(f"Total: {total}")`,
        explanationEn: 'The check happens AFTER each addition, so the responsible value is remembered for the report line; break stops the walk before later values could matter.',
        explanationHi: 'Add ke baad check; negative par value yaad, break; warna sirf Total.',
      },
      edgeCases: [],
      tags: ['loops', 'break', 'accumulation'],
    },
    {
      id: 'py-for-l3-04-sliding-window-sums',
      title: 'Sliding Window Sums',
      level: 3,
      seq: 19,
      type: 'coding',
      objective: 'Sum every k-long consecutive slice.',
      concept: 'Index windows: each i sums positions i..i+k-1.',
      statement: `Read n on line 1, n integers on line 2, then k on line 3 (1 <= k <= n). Print, one per line, the sums of every consecutive k values:

<window 1 (positions 0..k-1) sum>
<window 2 (positions 1..k) sum>
...`,
      inputFormat: 'Line 1: n. Line 2: n integers. Line 3: k.',
      outputFormat: 'n - k + 1 lines of window sums.',
      constraints: 'n 1-20; values -100 to 100; 1 <= k <= n',
      complexity: 'O(n * k)',
      starterBody: `n = int(input())
values = list(map(int, input().split()))
k = int(input())
# TODO: outer loop over each start i (0..n-k); inner sum of k values; print
`,
      examples: [
        { input: '5\n1 2 3 4 5\n2', output: '3\n5\n7\n9', explanation: 'Pairs 1+2, 2+3, 3+4, 4+5.' },
      ],
      tests: [
        { input: '5\n1 2 3 4 5\n2', output: '3\n5\n7\n9', hidden: false },
        { input: '3\n4 0 -1\n3', output: '3', hidden: true },
        { input: '4\n1 1 1 1\n1', output: '1\n1\n1\n1', hidden: true },
        { input: '2\n5 6\n2', output: '11', hidden: true },
      ],
      hints: [
        'Number of windows = n - k + 1.',
        'k = 1 makes every window a single value.',
        'The inner loop slides by one position each time.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))
k = int(input())
for i in range(0, n - k + 1):
    total = 0
    for j in range(i, i + k):
        total += values[j]
    print(total)`,
        explanationEn: 'A nested pair of loops: the outer picks where each window starts, the inner sums exactly k values from there.',
        explanationHi: 'Window start i; andar k values ka jod; har start ki apni line.',
      },
      edgeCases: [],
      tags: ['loops', 'nested', 'windows'],
    },
    {
      id: 'py-for-l3-05-pair-diff-one',
      title: 'Pairs Differing By One',
      level: 3,
      seq: 20,
      type: 'coding',
      objective: 'Count index pairs i < j whose values differ by exactly 1 (either direction).',
      concept: 'A nested i/j loop over indices with order constraint enforces uniqueness.',
      statement: `Read n on line 1, then n integers on line 2. Print:

Pairs: <count of pairs (i, j) with i < j and |values[i] - values[j]| == 1>`,
      inputFormat: 'Line 1: n. Line 2: n integers.',
      outputFormat: 'The Pairs line.',
      constraints: 'n 1-20; values -100 to 100; use abs() for the difference',
      complexity: 'O(n^2)',
      starterBody: `n = int(input())
values = list(map(int, input().split()))
count = 0
# TODO: double loop i < j; abs difference == 1 bumps the counter
`,
      examples: [
        { input: '4\n1 2 3 4', output: 'Pairs: 3', explanation: 'Pairs (1,2), (2,3), (3,4) match.' },
      ],
      tests: [
        { input: '4\n1 2 3 4', output: 'Pairs: 3', hidden: false },
        { input: '3\n5 5 5', output: 'Pairs: 0', hidden: true },
        { input: '4\n3 4 1 2', output: 'Pairs: 3', hidden: true },
        { input: '2\n7 6', output: 'Pairs: 1', hidden: true },
      ],
      hints: [
        'Loop i from 0, then j from i + 1 — the i < j rule without any duplicates.',
        'abs(a - b) == 1 counts either order of the gap.',
        'Equal values (diff 0) never count.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))
count = 0
for i in range(n):
    for j in range(i + 1, n):
        if abs(values[i] - values[j]) == 1:
            count += 1
print(f"Pairs: {count}")`,
        explanationEn: 'The upper-triangular index walk visits each unordered pair once; abs() turns direction into irrelevance.',
        explanationHi: 'i pehle, j > i; abs diff 1 hi count.',
      },
      edgeCases: [],
      tags: ['loops', 'nested', 'pairing'],
    },
  ],
};
