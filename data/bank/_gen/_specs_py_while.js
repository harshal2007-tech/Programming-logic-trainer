'use strict';
/* py-while specs — Python topic 7 of 14.
   Backtick template literals carry real newlines; no \n escape discipline.
   Never put a backtick or ${ inside content. */

module.exports = {
  language: 'python',
  topic: {
    id: 'py-while',
    name: 'While Loops',
    description: 'Python while loops driven by conditions instead of ranges: shrinking counters, halving steps, sentinel reading until a special line, sums until sentinels or limits, doubling counts, step-skip descents, square gates, character walks, password attempts, repeated-multiplication powers, running maxima, Collatz steps, decline-on-insufficient-balance guards, primality by trial division, Euclid GCD and LCM, reverse-add palindromes, hailstone maxima, binary conversion.',
    sort_order: 7,
  },
  questions: [
    {
      id: 'py-while-l1-01-shrink-by-two',
      title: 'Shrink By Two',
      level: 1,
      seq: 1,
      type: 'coding',
      objective: 'Print a value chain that steps down by 2.',
      concept: 'The loop prints FIRST, then updates — every pass still sees the current value.',
      statement: `Read one non-negative integer n. While n is greater than 0, print n (one per line) and then set n = n - 2. Stop when n is 0 or less.

Examples: 6 prints 6, 4, 2; 5 prints 5, 3, 1 (odd paths stop at 1).`,
      inputFormat: 'One integer 0-100.',
      outputFormat: 'The chain values, one per line.',
      constraints: '0 to 100',
      complexity: 'O(n/2)',
      starterBody: `n = int(input())
# TODO: while n > 0: print n, then n -= 2
`,
      examples: [
        { input: '6', output: '6\n4\n2', explanation: 'The even chain halts at 0 exactly.' },
      ],
      tests: [
        { input: '6', output: '6\n4\n2', hidden: false },
        { input: '5', output: '5\n3\n1', hidden: true },
        { input: '2', output: '2', hidden: true },
        { input: '7', output: '7\n5\n3\n1', hidden: true },
      ],
      hints: [
        'Print before subtracting, otherwise the first value vanishes.',
        'Odd starters leave their chain at 1, not 0.',
        'n = 0 prints nothing at all.',
      ],
      solution: {
        code: `n = int(input())
while n > 0:
    print(n)
    n -= 2`,
        explanationEn: 'The condition is re-checked after every pass; the -2 step is what guarantees termination.',
        explanationHi: 'Pehle print, phir -2; condition har pass dobara check hoti hai.',
      },
      edgeCases: [],
      tags: ['loops', 'while'],
    },
    {
      id: 'py-while-l1-02-halving-steps',
      title: 'Halving Steps',
      level: 1,
      seq: 2,
      type: 'coding',
      objective: 'Count how many divisions by 2 reach 1.',
      concept: 'An event counter plus a shrinking subject — the loop counts its own passes.',
      statement: `Read one positive integer n (1-1000000). Repeatedly halve it with integer division (n //= 2) until it becomes 1. Print:

Steps: <how many halvings happened>

n = 1 needs no halvings: Steps: 0.`,
      inputFormat: 'One integer 1-1000000.',
      outputFormat: 'The Steps line.',
      constraints: '1 to 1000000',
      complexity: 'O(log n)',
      starterBody: `n = int(input())
steps = 0
# TODO: while n > 1: n //= 2; steps += 1
`,
      examples: [
        { input: '10', output: 'Steps: 3', explanation: '10 -> 5 -> 2 -> 1 takes three halvings.' },
      ],
      tests: [
        { input: '10', output: 'Steps: 3', hidden: false },
        { input: '7', output: 'Steps: 2', hidden: true },
        { input: '1', output: 'Steps: 0', hidden: true },
        { input: '16', output: 'Steps: 4', hidden: true },
      ],
      hints: [
        'Count INSIDE the loop, one per halving pass.',
        'Trace 7: 7 -> 3 (one), 3 -> 1 (two) — just two steps.',
        'Power-of-two inputs need exactly their exponent in steps.',
      ],
      solution: {
        code: `n = int(input())
steps = 0
while n > 1:
    n //= 2
    steps += 1
print(f"Steps: {steps}")`,
        explanationEn: 'The loop body shrinks n and bumps the count together; the condition is re-tested each round.',
        explanationHi: 'Har pass me n aadha aur count bada; n == 1 par ruk jaate hain.',
      },
      edgeCases: [],
      tags: ['loops', 'while', 'counting'],
    },
    {
      id: 'py-while-l1-03-until-open',
      title: 'Keep Reading Until OPEN',
      level: 1,
      seq: 3,
      type: 'coding',
      objective: 'Read lines until a sentinel value appears.',
      concept: 'while True + break, or while line != sentinel — reading is INSIDE the loop.',
      statement: `Each input line is a command word. Read commands one by one until the line 'open' arrives (inclusive). Print:

Tries: <how many lines were read total, including 'open'>`,
      inputFormat: 'Lines of words; the last line is open.',
      outputFormat: 'The Tries line.',
      constraints: '1 to 20 lines; lowercase words',
      complexity: 'O(n)',
      starterBody: `count = 0
command = None
# TODO: while command != 'open': read the next line and count it
`,
      examples: [
        { input: 'open', output: 'Tries: 1', explanation: 'The very first line ends the loop and already counts.' },
      ],
      tests: [
        { input: 'open', output: 'Tries: 1', hidden: false },
        { input: 'hi\nopen', output: 'Tries: 2', hidden: true },
        { input: 'a\nb\nc\nopen', output: 'Tries: 4', hidden: true },
        { input: 'open\nopen', output: 'Tries: 1', hidden: true },
      ],
      hints: [
        'Counting happens for EVERY read, including the sentinel itself.',
        'Read inside the loop body — outside reads misplace the first try.',
        'A second open never matters: the first one ended the scan.',
      ],
      solution: {
        code: `command = ''
count = 0
while command != 'open':
    command = input()
    count += 1
print(f"Tries: {count}")`,
        explanationEn: 'The variable starts empty so the condition holds; each pass reads one line and counts it, and the sentinel line counts too before the loop exits.',
        explanationHi: 'Har read par count++ (sentinel included); "open" aane par tweak.',
      },
      edgeCases: [],
      tags: ['loops', 'sentinel'],
    },
    {
      id: 'py-while-l1-04-sentinel-sum',
      title: 'Sum Until The Sentinel',
      level: 1,
      seq: 4,
      type: 'coding',
      objective: 'Accumulate values whose terminator is -999.',
      concept: 'The sentinel is processed as a DATA marker, never added to the sum.',
      statement: `Read one integer per line. Stop reading when the line is -999 (never add it). Print:

Sum: <total of all values before -999>`,
      inputFormat: 'Integers, one per line, ending -999.',
      outputFormat: 'The Sum line.',
      constraints: 'Values -1000 to 1000; at least the sentinel',
      complexity: 'O(n)',
      starterBody: `total = 0
value = int(input())
while value != -999:
    # TODO: add value to total, read the NEXT value
`,
      examples: [
        { input: '5\n3\n-999', output: 'Sum: 8', explanation: '5 + 3 accumulate; -999 merely stops.' },
      ],
      tests: [
        { input: '5\n3\n-999', output: 'Sum: 8', hidden: false },
        { input: '-999', output: 'Sum: 0', hidden: true },
        { input: '10\n-999', output: 'Sum: 10', hidden: true },
        { input: '1\n2\n3\n4\n-999', output: 'Sum: 10', hidden: true },
      ],
      hints: [
        'Read-try-add-read pattern: one read before the loop, one at the END of the body.',
        'A lone sentinel means the sum is simply 0.',
        'The terminator never enters the arithmetic.',
      ],
      solution: {
        code: `total = 0
value = int(input())
while value != -999:
    total += value
    value = int(input())
print(f"Sum: {total}")`,
        explanationEn: 'The classic read-check-add-reread dance; the final reread either brings more data or the sentinel that frees the loop.',
        explanationHi: 'Doosra read loop ke END me; -999 par loop se bahar, jod nahi.',
      },
      edgeCases: [],
      tags: ['loops', 'sentinel', 'accumulation'],
    },
    {
      id: 'py-while-l1-05-doubling-coins',
      title: 'Doubling Coins',
      level: 1,
      seq: 5,
      type: 'coding',
      objective: 'Count how many doublings clear a goal.',
      concept: 'A doubling total outgrows any fixed goal — while total < goal counts the passes.',
      statement: `You start with 1 coin and double the pile each round. Read a goal (1-100). Print:

Coins: <how many doublings until the pile is at least the goal>

If the starting pile already meets the goal the answer is 0.`,
      inputFormat: 'One integer 1-100.',
      outputFormat: 'The Coins line.',
      constraints: '1 to 100',
      complexity: 'O(log n)',
      starterBody: `goal = int(input())
total = 1
count = 0
# TODO: while total < goal: double total, count the pass
`,
      examples: [
        { input: '5', output: 'Coins: 3', explanation: '1 -> 2 -> 4 -> 8; the third doubling clears 5.' },
      ],
      tests: [
        { input: '5', output: 'Coins: 3', hidden: false },
        { input: '1', output: 'Coins: 0', hidden: true },
        { input: '16', output: 'Coins: 4', hidden: true },
        { input: '9', output: 'Coins: 4', hidden: true },
      ],
      hints: [
        'The pile sequence is 1, 2, 4, 8, 16 — powers of two.',
        'A goal met by the STARTING pile needs zero doublings.',
        '9 sits between 8 and 16, so 8 is not enough and the 4th doubling lands 16.',
      ],
      solution: {
        code: `goal = int(input())
total = 1
count = 0
while total < goal:
    total *= 2
    count += 1
print(f"Coins: {count}")`,
        explanationEn: 'The condition guards each doubling; the count equals the number of passes, i.e. the exponent reached.',
        explanationHi: '1 se shuru, do guna har baar; goal cross hote hi count.',
      },
      edgeCases: [],
      tags: ['loops', 'while', 'counting'],
    },
    {
      id: 'py-while-l1-06-minus-three-chain',
      title: 'Minus Three Chain',
      level: 1,
      seq: 6,
      type: 'coding',
      objective: 'Descend by 3 keeping only positive members.',
      concept: 'The condition filters; members below 1 never print.',
      statement: `Read one positive integer n (1-100). While n > 0 print n (one per line), then n -= 3. Stop when the next value would be 0 or negative.

Examples: 10 prints 10, 7, 4, 1; 9 prints 9, 6, 3 (stops before 0).`,
      inputFormat: 'One integer 1-100.',
      outputFormat: 'The chain values, one per line.',
      constraints: '1 to 100',
      complexity: 'O(n/3)',
      starterBody: `n = int(input())
# TODO: while n > 0: print n, then n -= 3
`,
      examples: [
        { input: '10', output: '10\n7\n4\n1', explanation: 'Four members, ending on the positive 1.' },
      ],
      tests: [
        { input: '10', output: '10\n7\n4\n1', hidden: false },
        { input: '9', output: '9\n6\n3', hidden: true },
        { input: '5', output: '5\n2', hidden: true },
        { input: '3', output: '3', hidden: true },
      ],
      hints: [
        'Exactly like shrink-by-two but with step 3.',
        '9 - 3 hits exactly 0, which is NOT printed.',
        'Single small inputs print just one line.',
      ],
      solution: {
        code: `n = int(input())
while n > 0:
    print(n)
    n -= 3`,
        explanationEn: 'Print-then-step keeps current values visible; the > 0 test stops before zero or negative leftovers.',
        explanationHi: '0 par koi line nahi; 1 tak chalta hai.',
      },
      edgeCases: [],
      tags: ['loops', 'while'],
    },
    {
      id: 'py-while-l1-07-square-gate',
      title: 'Square Gate',
      level: 1,
      seq: 7,
      type: 'coding',
      objective: 'Find the smallest k whose square exceeds a limit.',
      concept: 'while k*k <= limit: advance k — post-loop k is the answer.',
      statement: `Read a limit (0-10000). Find the smallest integer k >= 1 such that k*k > limit. Print:

First: <k>`,
      inputFormat: 'One integer 0-10000.',
      outputFormat: 'The First line.',
      constraints: '0 to 10000',
      complexity: 'O(sqrt n)',
      starterBody: `k = 1
# TODO: while k * k <= limit: k += 1; then print k
`,
      examples: [
        { input: '100', output: 'First: 11', explanation: '10*10 = 100 is not over; 11*11 = 121 is.' },
      ],
      tests: [
        { input: '100', output: 'First: 11', hidden: false },
        { input: '15', output: 'First: 4', hidden: true },
        { input: '64', output: 'First: 9', hidden: true },
        { input: '0', output: 'First: 1', hidden: true },
      ],
      hints: [
        'The equality case counts as NOT over the limit, so 100 needs 11.',
        'limit 0 is beaten by k = 1 immediately.',
        '64 = 8*8 exactly, so the pass continues to 9.',
      ],
      solution: {
        code: `limit = int(input())
k = 1
while k * k <= limit:
    k += 1
print(f"First: {k}")`,
        explanationEn: 'The loop keeps pushing k while the square still fits; the first failing square belongs to the printed k.',
        explanationHi: 'k = 1 se; square limit ke andar ho to k + 1; pehli over-quare hi jawab.',
      },
      edgeCases: [],
      tags: ['loops', 'while', 'squares'],
    },
    {
      id: 'py-while-l1-08-walk-to-x',
      title: 'Walk Until x',
      level: 1,
      seq: 8,
      type: 'coding',
      objective: 'Print characters until an x appears (exclusive).',
      concept: 'A while condition mixes string indexing and a stop character.',
      statement: `Read one lowercase word (3-8 chars). Print its characters one per line, starting from index 0, stopping BEFORE the first 'x'. If there is no 'x', print all characters. If the word starts with 'x', print nothing.`,
      inputFormat: 'One lowercase word.',
      outputFormat: 'The allowed characters, one per line.',
      constraints: 'Length 3-8; lowercase letters',
      complexity: 'O(n)',
      starterBody: `word = input()
i = 0
# TODO: while i < len(word) and word[i] != 'x': print word[i], i += 1
`,
      examples: [
        { input: 'boxer', output: 'b\no', explanation: 'b and o print; the walk stops right at x.' },
      ],
      tests: [
        { input: 'boxer', output: 'b\no', hidden: false },
        { input: 'zoot', output: 'z\no\no\nt', hidden: true },
        { input: 'xray', output: '', hidden: true },
        { input: 'box', output: 'b\no', hidden: true },
      ],
      hints: [
        'The while test has TWO parts: still inside the word AND not an x.',
        'The x itself never prints in any case.',
        'A leading x means zero lines.',
      ],
      solution: {
        code: `word = input()
i = 0
while i < len(word) and word[i] != 'x':
    print(word[i])
    i += 1`,
        explanationEn: 'Both guard clauses live in the while condition: bounds and the stop character. A leading x satisfies neither check and prints nothing.',
        explanationHi: 'Do shartin ek saath: limit ke andar aur x nahi; x tak kuch ho to wahin ruk.',
      },
      edgeCases: [],
      tags: ['loops', 'while', 'strings'],
    },
    {
      id: 'py-while-l2-01-total-to-limit',
      title: 'Add Up To The Limit',
      level: 2,
      seq: 9,
      type: 'coding',
      objective: 'Add consecutive integers until the total reaches or passes a limit.',
      concept: 'Both the pass count and the final total report; the pass that crosses prints too.',
      statement: `Read a limit (1-100). Start total at 0 and add the numbers 1, 2, 3, ... in order. Stop once total >= limit. Print TWO lines:

Added: <how many numbers were added>
Total: <running total when it stopped>

Example trace for limit 10: after adding 1,2,3,4 the total is exactly 10, so stop: Added 4, Total 10.`,
      inputFormat: 'One integer 1-100.',
      outputFormat: 'The Added and Total lines.',
      constraints: '1 to 100',
      complexity: 'O(sqrt n)',
      starterBody: `limit = int(input())
total = 0
count = 0
# TODO: while total < limit: count += 1 first, then add count to total
`,
      examples: [
        { input: '10', output: 'Added: 4\nTotal: 10', explanation: '1+2+3+4 = 10 exactly meets the limit.' },
      ],
      tests: [
        { input: '10', output: 'Added: 4\nTotal: 10', hidden: false },
        { input: '1', output: 'Added: 1\nTotal: 1', hidden: true },
        { input: '11', output: 'Added: 5\nTotal: 15', hidden: true },
        { input: '50', output: 'Added: 10\nTotal: 55', hidden: true },
      ],
      hints: [
        'Bump the count to know WHICH value is being added this pass.',
        'The loop stops AFTER the pass that crossed (or exactly hit) the limit.',
        'Limit 11: passing 10 with a total of 4-adds is still short, so 5-adds to 15 happens.',
      ],
      solution: {
        code: `limit = int(input())
total = 0
count = 0
while total < limit:
    count += 1
    total += count
print(f"Added: {count}")
print(f"Total: {total}")`,
        explanationEn: 'The same variable drives value AND pass number; the first total touching or crossing the limit freezes both counters.',
        explanationHi: 'count hi value bhi hai; limit touch ya cross par dono freeze.',
      },
      edgeCases: [],
      tags: ['loops', 'while', 'accumulation'],
    },
    {
      id: 'py-while-l2-02-pin-attempts',
      title: 'Pin Attempts',
      level: 2,
      seq: 10,
      type: 'coding',
      objective: 'Count guesses until the match.',
      concept: 'String equality as the loop condition, attempts counted inclusive.',
      statement: `Read lines (attempt strings) until an attempt equals '1234'. Print:

OK after: <number of attempts, including the correct one>`,
      inputFormat: 'Lines of attempt words; the last line is 1234.',
      outputFormat: 'The OK after line.',
      constraints: '1 to 20 attempts; digits lines',
      complexity: 'O(n)',
      starterBody: `tries = 0
attempt = ''
# TODO: while attempt != '1234': read attempt; count it
`,
      examples: [
        { input: '1234', output: 'OK after: 1', explanation: 'First attempt is the pin.' },
      ],
      tests: [
        { input: '1234', output: 'OK after: 1', hidden: false },
        { input: '0\n1234', output: 'OK after: 2', hidden: true },
        { input: '1\n2\n3\n1234', output: 'OK after: 4', hidden: true },
        { input: '12\n34\n123\n1234', output: 'OK after: 4', hidden: true },
      ],
      hints: [
        'Similar to the open-sentinel question: read inside, count every read.',
        '123 is NOT the pin — only the full 1234 works.',
        'Attempts are strings; no int conversion.',
      ],
      solution: {
        code: `attempt = ''
tries = 0
while attempt != '1234':
    attempt = input()
    tries += 1
print(f"OK after: {tries}")`,
        explanationEn: 'Equality-driven reading: every consumed line counts, the matching one last.',
        explanationHi: '1234 aane tak read; har line ginti me.',
      },
      edgeCases: [],
      tags: ['loops', 'sentinel'],
    },
    {
      id: 'py-while-l2-03-power-repeated',
      title: 'Power By Repeated Multiply',
      level: 2,
      seq: 11,
      type: 'coding',
      objective: 'Compute p to the e WITHOUT the ** operator.',
      concept: 'Multiplication counter-driven loop; the exponent counts down.',
      statement: `Read base p and exponent e on one line (e is 0-10, p is -5 to 5). Compute the power by multiplying p into an accumulator exactly e times. Print:

Pow: <result>

Note: anything to the power 0 is 1 (even zero multiplications).`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'The Pow line.',
      constraints: 'p -5..5; e 0..10',
      complexity: 'O(e)',
      starterBody: `p, e = map(int, input().split())
result = 1
# TODO: while e > 0: result *= p; e -= 1
`,
      examples: [
        { input: '3 2', output: 'Pow: 9', explanation: '3 * 3 across two passes.' },
      ],
      tests: [
        { input: '3 2', output: 'Pow: 9', hidden: false },
        { input: '3 0', output: 'Pow: 1', hidden: true },
        { input: '2 5', output: 'Pow: 32', hidden: true },
        { input: '-2 3', output: 'Pow: -8', hidden: true },
      ],
      hints: [
        'The accumulator starts at 1 (the multiply-identity).',
        'Zero exponent means the loop never runs: result stays 1.',
        'A negative base flips sign once per odd pass.',
      ],
      solution: {
        code: `p, e = map(int, input().split())
result = 1
while e > 0:
    result *= p
    e -= 1
print(f"Pow: {result}")`,
        explanationEn: 'The exponent acts as a countdown counter; each pass multiplies once. Sign parity falls out naturally.',
        explanationHi: 'e countdown; result me - har pass; e=0 par 1.',
      },
      edgeCases: [],
      tags: ['loops', 'while', 'power'],
    },
    {
      id: 'py-while-l2-04-stream-max',
      title: 'Stream Max',
      level: 2,
      seq: 12,
      type: 'coding',
      objective: 'Track the largest value of a sentinel-terminated stream.',
      concept: 'Max-tracking while reading, sentinel excluded.',
      statement: `Read one integer per line until -999 (never a data value; you may assume at least one data value arrives). Print:

Max: <the largest data value seen>`,
      inputFormat: 'Integers one per line, ending -999; at least one value before it.',
      outputFormat: 'The Max line.',
      constraints: 'Values -1000 to 1000',
      complexity: 'O(n)',
      starterBody: `first = int(input())
best = None
value = first
while value != -999:
    # TODO: compare to best, update; read next value
`,
      examples: [
        { input: '3\n7\n-999', output: 'Max: 7', explanation: '7 beats 3 across the stream.' },
      ],
      tests: [
        { input: '3\n7\n-999', output: 'Max: 7', hidden: false },
        { input: '5\n-999', output: 'Max: 5', hidden: true },
        { input: '9\n2\n6\n-999', output: 'Max: 9', hidden: true },
        { input: '-5\n-9\n-999', output: 'Max: -5', hidden: true },
      ],
      hints: [
        'Initialise best from the FIRST data value (read before the loop).',
        'Update on strictly greater — or just >=, same outcome here.',
        'The sentinel never competes for Max.',
      ],
      solution: {
        code: `x = int(input())
best = x
while x != -999:
    if x > best:
        best = x
    x = int(input())
print(f"Max: {best}")`,
        explanationEn: 'The first read seeds the maximum; each subsequent value either dethrones it or passes by, until the sentinel ends the stream.',
        explanationHi: 'Pehla read hi seed; baad me bade par replace; -999 data nahi hai.',
      },
      edgeCases: [],
      tags: ['loops', 'sentinel', 'max'],
    },
    {
      id: 'py-while-l2-05-collatz-steps',
      title: 'Collatz Steps',
      level: 2,
      seq: 13,
      type: 'coding',
      objective: 'Count how many steps the famous sequence needs to reach 1.',
      concept: 'even -> halve, odd -> triple-plus-one; the process provably reaches 1 for tested inputs.',
      statement: `Read n (1-1000). Repeat until n becomes 1: if n is even, n //= 2; otherwise n = 3*n + 1. Print:

Steps: <number of transformations applied>

n = 1 is already done: Steps: 0.`,
      inputFormat: 'One integer 1-1000.',
      outputFormat: 'The Steps line.',
      constraints: '1 to 1000 (steps stay below 200 for these)',
      complexity: 'O(log n) average',
      starterBody: `n = int(input())
steps = 0
# TODO: while n > 1: apply the even/odd rule; count
`,
      examples: [
        { input: '6', output: 'Steps: 8', explanation: '6->3->10->5->16->8->4->2->1.' },
      ],
      tests: [
        { input: '6', output: 'Steps: 8', hidden: false },
        { input: '1', output: 'Steps: 0', hidden: true },
        { input: '2', output: 'Steps: 1', hidden: true },
        { input: '7', output: 'Steps: 16', hidden: true },
      ],
      hints: [
        'Odd pass = n * 3 + 1; even pass = n // 2.',
        'Stop the moment n hits 1, not below.',
        'Seven climbs to 52 before descending from above.',
      ],
      solution: {
        code: `n = int(input())
steps = 0
while n > 1:
    if n % 2 == 0:
        n //= 2
    else:
        n = 3 * n + 1
    steps += 1
print(f"Steps: {steps}")`,
        explanationEn: 'One branch per pass picks the rule; the counter rides along until the descent reaches 1.',
        explanationHi: 'Even aadha, odd 3n+1; 1 par steps final.',
      },
      edgeCases: [],
      tags: ['loops', 'while', 'collatz'],
    },
    {
      id: 'py-while-l2-06-withdraw-guard',
      title: 'Withdraw With Guard',
      level: 2,
      seq: 14,
      type: 'coding',
      objective: 'Process spend attempts but decline anything beyond the balance.',
      concept: 'A guarded subtraction: the comparison drives which branch prints.',
      statement: `Read the starting balance b (0-10000) on line 1, then a space-separated list of amounts on line 2. Process amounts left to right: if the balance is at least the amount print

Paid: <amount>

and subtract it; otherwise the amount prints

Declined: <amount>

and NOTHING further processes (later amounts are ignored completely).`,
      inputFormat: 'Line 1: balance. Line 2: amounts.',
      outputFormat: 'One Paid/Declined line per processed amount.',
      constraints: 'Balance and amounts 0-10000; at least 1 amount',
      complexity: 'O(n)',
      starterBody: `balance = int(input())
amounts = list(map(int, input().split()))
for amount in amounts:
    if amount > balance:
        # decline and stop processing everything after
        ...
    else:
        balance -= amount
        print(f"Paid: {amount}")
`,
      examples: [
        { input: '100\n30 40 50', output: 'Paid: 30\nPaid: 40\nDeclined: 50', explanation: 'After 70 is spent only 30 remain, and 50 is refused.' },
      ],
      tests: [
        { input: '100\n30 40 50', output: 'Paid: 30\nPaid: 40\nDeclined: 50', hidden: false },
        { input: '210\n100 200', output: 'Paid: 100\nDeclined: 200', hidden: true },
        { input: '0\n1', output: 'Declined: 1', hidden: true },
        { input: '50\n25 25 10', output: 'Paid: 25\nPaid: 25\nDeclined: 10', hidden: true },
      ],
      hints: [
        'The decline case must also HALT the remaining amounts — a break after printing it.',
        'A zero balance declines everything non-zero instantly.',
        'Paid lines show the amount exactly as read.',
      ],
      solution: {
        code: `balance = int(input())
amounts = list(map(int, input().split()))
for amount in amounts:
    if amount > balance:
        print(f"Declined: {amount}")
        break
    balance -= amount
    print(f"Paid: {amount}")`,
        explanationEn: 'The guard compares before spending; a decline prints and breaks, so the loop freezes mid-list.',
        explanationHi: 'Pehle compare, phir paid/declined ka faisla; decline par aage kuch nahi.',
      },
      edgeCases: [],
      tags: ['loops', 'break', 'money'],
    },
    {
      id: 'py-while-l2-07-wheel-prime',
      title: 'Trial Division Prime',
      level: 2,
      seq: 15,
      type: 'coding',
      objective: 'Test primality with a divisor wheel.',
      concept: 'Stop the scan at d*d > n and prove no smaller divisor exists.',
      statement: `Read n (2-1000000). Test divisibility by every d from 2 upward while d*d <= n. Print:

Prime: True
Prime: False
whichever applies (the two lines are alternatives - print only ONE).`,
      inputFormat: 'One integer 2-1000000.',
      outputFormat: 'One Prime line.',
      constraints: '2 to 1000000 (use n % d == 0 and break on first hit)',
      complexity: 'O(sqrt n)',
      starterBody: `n = int(input())
is_prime = True
d = 2
# TODO: while d * d <= n and is_prime: if n % d == 0 -> is_prime = False; else d += 1
`,
      examples: [
        { input: '11', output: 'Prime: True', explanation: 'No divisor up to 3 (11 < 16 end of scan): prime.' },
      ],
      tests: [
        { input: '11', output: 'Prime: True', hidden: false },
        { input: '2', output: 'Prime: True', hidden: true },
        { input: '9', output: 'Prime: False', hidden: true },
        { input: '100', output: 'Prime: False', hidden: true },
      ],
      hints: [
        'n = 2 skips the wheel entirely: while 2*2 <= 2 is false from the start.',
        '9 fails at d = 3: 9 <= 9 is true, and 9 % 3 == 0.',
        'The scan saves big time by only trying divisors up to sqrt(n).',
      ],
      solution: {
        code: `n = int(input())
is_prime = True
d = 2
while d * d <= n and is_prime:
    if n % d == 0:
        is_prime = False
    else:
        d += 1
print(f"Prime: {is_prime}")`,
        explanationEn: 'Every divisor found downgrades is_prime; passing the square-root line without a hit certifies primality.',
        explanationHi: 'd*d tak check; koi bhaag mila to False warna prime.',
      },
      edgeCases: [],
      tags: ['loops', 'while', 'primes'],
    },
    {
      id: 'py-while-l3-01-gcd-euclid',
      title: 'Euclid GCD',
      level: 3,
      seq: 16,
      type: 'coding',
      objective: 'Compute the greatest common divisor by the classic slide.',
      concept: 'Replace (a, b) with (b, a % b) until b hits 0; surviving a is the GCD.',
      statement: `Read two positive integers a and b on one line. Print:

GCD: <greatest common divisor of a and b>`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'The GCD line.',
      constraints: '1 to 1000000 each',
      complexity: 'O(log min)',
      starterBody: `a, b = map(int, input().split())
# TODO: while b > 0: a, b = b, a % b; then print a
`,
      examples: [
        { input: '48 18', output: 'GCD: 6', explanation: '48, 18 -> 18, 12 -> 12, 6 -> 6, 0; a survives as 6.' },
      ],
      tests: [
        { input: '48 18', output: 'GCD: 6', hidden: false },
        { input: '100 75', output: 'GCD: 25', hidden: true },
        { input: '7 13', output: 'GCD: 1', hidden: true },
        { input: '81 27', output: 'GCD: 27', hidden: true },
      ],
      hints: [
        'The parallel assignment does BOTH half-steps in one line.',
        'b becoming 0 means a now holds the answer.',
        'Coprime pairs like 7 and 13 land at GCD 1.',
      ],
      solution: {
        code: `a, b = map(int, input().split())
while b > 0:
    a, b = b, a % b
print(f"GCD: {a}")`,
        explanationEn: 'Each pass shifts a down to the remainder pair; Euclid proved the GCD survives every slide.',
        explanationHi: 'a, b = b, a % b — jab tak b zero; bache a hi GCD.',
      },
      edgeCases: [],
      tags: ['loops', 'while', 'number-theory'],
    },
    {
      id: 'py-while-l3-02-lcm-from-gcd',
      title: 'LCM Via GCD',
      level: 3,
      seq: 17,
      type: 'coding',
      objective: 'Reuse the Euclid slide to derive the least common multiple.',
      concept: 'lcm = a*b // gcd(a, b) — the GCD part is the while loop.',
      statement: `Read two positive integers a and b on one line. Print:

LCM: <least common multiple>

Compute the GCD with a while loop, then divide the product by it.`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'The LCM line.',
      constraints: '1 to 100000 each; product fits 32 bits of python int anyway',
      complexity: 'O(log min)',
      starterBody: `a, b = map(int, input().split())
# TODO: slide (a, b) = (b, a % b) until b == 0; lcm = product // a
`,
      examples: [
        { input: '4 6', output: 'LCM: 12', explanation: 'GCD is 2; 24/2 = 12.' },
      ],
      tests: [
        { input: '4 6', output: 'LCM: 12', hidden: false },
        { input: '3 5', output: 'LCM: 15', hidden: true },
        { input: '10 10', output: 'LCM: 10', hidden: true },
        { input: '8 12', output: 'LCM: 24', hidden: true },
      ],
      hints: [
        'Keep the ORIGINAL product before the slides destroy a and b.',
        'Equal inputs have GCD = a = b, giving LCM = a directly.',
        'Coprime pairs keep the full product (GCD 1).',
      ],
      solution: {
        code: `a, b = map(int, input().split())
product = a * b
while b > 0:
    a, b = b, a % b
print(f"LCM: {product // a}")`,
        explanationEn: 'The product is banked before Euclid runs; whichever a survives the slides is the GCD divisor of that product.',
        explanationHi: 'Product pehle bank; slides ke baad product // GCD = LCM.',
      },
      edgeCases: [],
      tags: ['loops', 'while', 'number-theory'],
    },
    {
      id: 'py-while-l3-03-reverse-add-palindrome',
      title: 'Reverse-Add Palindrome',
      level: 3,
      seq: 18,
      type: 'coding',
      objective: 'Drive a number to palindrome status with repeated add-its-reverse.',
      concept: 'n = n + reverse(n) recomputed each pass; step count tracked.',
      statement: `Read n (1-999; every test input reaches a palindrome within 26 steps). Repeat: let r be n written backwards; if r == n you are done; otherwise set n = n + r. Print:

Palindrome: <final n>
Steps: <how many additions happened>

Example: 195 + 591 = 786, + 687 = 1473, + 3741 = 5214, + 4125 = 9339 (palindrome, 4 steps).`,
      inputFormat: 'One integer 1-999.',
      outputFormat: 'Palindrome and Steps lines.',
      constraints: '1 to 999; guaranteed palindrome within 26 steps',
      complexity: 'O(steps * digits)',
      starterBody: `n = int(input())
steps = 0
# TODO: loop: r = int(str(n)[::-1]); stop when r == n; else n += r
`,
      examples: [
        { input: '195', output: 'Palindrome: 9339\nSteps: 4', explanation: 'Four reverse-adds end on 9339.' },
      ],
      tests: [
        { input: '195', output: 'Palindrome: 9339\nSteps: 4', hidden: false },
        { input: '48', output: 'Palindrome: 363\nSteps: 2', hidden: true },
        { input: '7', output: 'Palindrome: 7\nSteps: 0', hidden: true },
        { input: '89', output: 'Palindrome: 8813200023188\nSteps: 24', hidden: true },
      ],
      hints: [
        'str(n)[::-1] then int() extracts the reverse each pass.',
        'A already-palindrome input (7) does zero additions.',
        '89 is the famous 24-step climber to 8813200023188.',
      ],
      solution: {
        code: `n = int(input())
steps = 0
while True:
    r = int(str(n)[::-1])
    if r == n:
        break
    n += r
    steps += 1
print(f"Palindrome: {n}")
print(f"Steps: {steps}")`,
        explanationEn: 'Compute the mirror freshly each pass; equality first, addition second keeps every step honest.',
        explanationHi: 'Har pass naya ulta (reverse); barabar? ruk. warna jod.',
      },
      edgeCases: [],
      tags: ['loops', 'while', 'palindrome'],
    },
    {
      id: 'py-while-l3-04-hail-max',
      title: 'Hailstone Peak',
      level: 3,
      seq: 19,
      type: 'coding',
      objective: 'Report both the peak altitude and step count of a Collatz walk.',
      concept: 'The Collatz walker paired with a running maximum, FROM the start value included.',
      statement: `Read n (1-999). Walk the Collatz process (even: halve, odd: 3n+1) down to 1, counting every transformation and tracking the LARGEST value ever seen (the starting n counts if it is the peak). Print:

Max: <peak value>
Steps: <transformations counted>`,
      inputFormat: 'One integer 1-999.',
      outputFormat: 'The Max and Steps lines.',
      constraints: '1 to 999; steps stay below 200',
      complexity: 'O(log n) average',
      starterBody: `n = int(input())
steps = 0
peak = n
# TODO: while n > 1: step, count, and keep the peak fresh
`,
      examples: [
        { input: '6', output: 'Max: 16\nSteps: 8', explanation: 'The walk 6-3-10-5-16-8-4-2-1 peaks at 16.' },
      ],
      tests: [
        { input: '6', output: 'Max: 16\nSteps: 8', hidden: false },
        { input: '1', output: 'Max: 1\nSteps: 0', hidden: true },
        { input: '2', output: 'Max: 2\nSteps: 1', hidden: true },
        { input: '7', output: 'Max: 52\nSteps: 16', hidden: true },
      ],
      hints: [
        'The start value seeds the peak; 1-walks show Max 1 Steps 0.',
        'Track the peak INSIDE the loop with max(peak, n) or an if.',
        'Seven climbs through 22, 34, 17 to the top 52.',
      ],
      solution: {
        code: `n = int(input())
steps = 0
peak = n
while n > 1:
    if n % 2 == 0:
        n //= 2
    else:
        n = 3 * n + 1
    steps += 1
    if n > peak:
        peak = n
print(f"Max: {peak}")
print(f"Steps: {steps}")`,
        explanationEn: 'The step rule and the peak tracker ride the same loop; every fresh n competes with the current peak.',
        explanationHi: 'Har naye n ko peak se takkar; steps saath hi ginte hain.',
      },
      edgeCases: [],
      tags: ['loops', 'while', 'collatz'],
    },
    {
      id: 'py-while-l3-05-binary-build',
      title: 'Binary Build',
      level: 3,
      seq: 20,
      type: 'coding',
      objective: 'Convert to binary by repeated division, building the string.',
      concept: 'n % 2 produces bits from the RIGHT; n //= 2 retires them; a zero input prints 0.',
      statement: `Read a non-negative integer n (0-1000000). Build its binary form with a while loop: each pass appends the bit n % 2 at the FRONT of the result, then does n //= 2. Print:

Binary: <string>

n = 0 has no bits from the loop, so the answer is simply 0.`,
      inputFormat: 'One integer 0-1000000.',
      outputFormat: 'The Binary line.',
      constraints: '0 to 1000000',
      complexity: 'O(log n)',
      starterBody: `n = int(input())
bits = ''
if n == 0:
    bits = '0'
# TODO: while n > 0: bits = str(n % 2) + bits; n //= 2
`,
      examples: [
        { input: '5', output: 'Binary: 101', explanation: '5 = 4 + 1 = binary 101.' },
      ],
      tests: [
        { input: '5', output: 'Binary: 101', hidden: false },
        { input: '0', output: 'Binary: 0', hidden: true },
        { input: '8', output: 'Binary: 1000', hidden: true },
        { input: '1', output: 'Binary: 1', hidden: true },
      ],
      hints: [
        'Prepending (bits = bit + bits) keeps the leftmost bit leftmost.',
        'Powers of two are a 1 followed by zeros: 8 is 1000.',
        'Zero needs the special-case write since its loop produces no bits.',
      ],
      solution: {
        code: `n = int(input())
bits = ''
if n == 0:
    bits = '0'
while n > 0:
    bits = str(n % 2) + bits
    n //= 2
print(f"Binary: {bits}")`,
        explanationEn: 'The remainder digits pop from least significant first, so each new bit goes in FRONT; the zero case bypasses the empty loop.',
        explanationHi: 'Har pass ka bit aage jodte hain (prepend); 0 par write-on condition.',
      },
      edgeCases: [],
      tags: ['loops', 'while', 'binary'],
    },
  ],
};
