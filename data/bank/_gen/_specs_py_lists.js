'use strict';
/* py-lists specs — Python topic 9 of 14.
   Backtick template literals carry real newlines; no \n escape discipline.
   Never put a backtick or ${ inside content.
   Deliberately distinct from py-for filters (odd echo, running totals, find-index-of-target,
   pair diff): this topic teaches list building, mutation methods, slicing and builtins. */

module.exports = {
  language: 'python',
  topic: {
    id: 'py-lists',
    name: 'Lists',
    description: 'Python list operations: append-built collections, first/last indexing, reversed views, duplicated values, even/odd counting, min/max builtins, len and sum, first-last swaps, one-step rotations, position inserts, value removal and replacement, inclusive slices, second-largest lookup, sorted checks, order-preserving dedupe, index of the maximum, min-max swaps, even/odd splits and mirrored pair sums.',
    sort_order: 9,
  },
  questions: [
    {
      id: 'py-lists-l1-01-collect-evens',
      title: 'Collect The Evens',
      level: 1,
      seq: 1,
      type: 'coding',
      objective: 'Build a list with append while scanning input values.',
      concept: 'Start an empty list; append each even value; join with spaces for output.',
      statement: `Read n (1-100) and then n integers. Collect ONLY the even values (in order) into a new list using append. Print one line: Evens: followed by the collected values space-separated.

Example: for values 1 2 3 4 5 the line is Evens: 2 4`,
      inputFormat: 'Line 1: n. Line 2: n integers.',
      outputFormat: 'One Evens: line.',
      constraints: '1 to 100 values',
      complexity: 'O(n)',
      starterBody: `n = int(input())
values = list(map(int, input().split()))
# TODO: build an evens list with append, then print it joined
`,
      examples: [
        { input: '5\n1 2 3 4 5', output: 'Evens: 2 4', explanation: 'Only 2 and 4 are even; order is preserved.' },
      ],
      tests: [
        { input: '5\n1 2 3 4 5', output: 'Evens: 2 4', hidden: false },
        { input: '4\n2 2 3 6', output: 'Evens: 2 2 6', hidden: true },
        { input: '3\n7 9 4', output: 'Evens: 4', hidden: true },
        { input: '6\n10 5 8 3 2 1', output: 'Evens: 10 8 2', hidden: true },
      ],
      hints: [
        "evens = [] before the loop; evens.append(v) when v % 2 == 0.",
        "' '.join maps numbers to strings, so wrap with str first.",
        'Even test uses modulo; 0 is even.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))
evens = []
for v in values:
    if v % 2 == 0:
        evens.append(v)
print('Evens: ' + ' '.join(map(str, evens)))`,
        explanationEn: 'An accumulator list grows by one append per qualifying value; the join renders the final collection.',
        explanationHi: 'Khali list se shuru; even milne par append; end me join.',
      },
      edgeCases: [],
      tags: ['lists', 'append'],
    },
    {
      id: 'py-lists-l1-02-first-last',
      title: 'First And Last',
      level: 1,
      seq: 2,
      type: 'coding',
      objective: 'Reach list ends by index.',
      concept: 'Indexing with position 0 and position -1 reads the two ends of any list.',
      statement: `Read n (1-100) and then n integers. Print the FIRST value and the LAST value using index 0 and index -1 - two lines:

First: <first>
Last: <last>

Example: for 11 22 33 44 the lines are First: 11 and Last: 44`,
      inputFormat: 'Line 1: n. Line 2: n integers.',
      outputFormat: 'Two lines: First: and Last:.',
      constraints: '1 to 100 values',
      complexity: 'O(1)',
      starterBody: `n = int(input())
values = list(map(int, input().split()))
# TODO: print values[0] and values[-1]
`,
      examples: [
        { input: '4\n11 22 33 44', output: 'First: 11\nLast: 44', explanation: 'Index 0 reads the first cell; -1 reads the last.' },
      ],
      tests: [
        { input: '4\n11 22 33 44', output: 'First: 11\nLast: 44', hidden: false },
        { input: '1\n7', output: 'First: 7\nLast: 7', hidden: true },
        { input: '5\n3 1 4 1 5', output: 'First: 3\nLast: 5', hidden: true },
        { input: '2\n9 8', output: 'First: 9\nLast: 8', hidden: true },
      ],
      hints: [
        'values[0] is the first element by definition.',
        'values[-1] counts from the end - no length math needed.',
        'For a single-value list both ends print the same number.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))
print('First: ' + str(values[0]))
print('Last: ' + str(values[-1]))`,
        explanationEn: 'Negative indexing is a Python shortcut: -1 always addresses the final element regardless of length.',
        explanationHi: '0 se pehla, -1 se aakhri element - koi length jodna nahi.',
      },
      edgeCases: [],
      tags: ['lists', 'indexing'],
    },
    {
      id: 'py-lists-l1-03-reverse-joined',
      title: 'Reverse Order Line',
      level: 1,
      seq: 3,
      type: 'coding',
      objective: 'Read a slice that walks backwards.',
      concept: 'The step -1 slice [::-1] yields the elements in reverse order without changing the original.',
      statement: `Read n (1-100) and then n integers. Print the values in REVERSE order on one line, space-separated.

Example: for 1 2 3 4 the line is 4 3 2 1`,
      inputFormat: 'Line 1: n. Line 2: n integers.',
      outputFormat: 'One line of reversed values.',
      constraints: '1 to 100 values',
      complexity: 'O(n)',
      starterBody: `n = int(input())
values = list(map(int, input().split()))
# TODO: print the reversed list joined with spaces
`,
      examples: [
        { input: '4\n1 2 3 4', output: '4 3 2 1', explanation: 'The slice [::-1] walks from the last element back to the first.' },
      ],
      tests: [
        { input: '4\n1 2 3 4', output: '4 3 2 1', hidden: false },
        { input: '1\n7', output: '7', hidden: true },
        { input: '5\n10 20 30 40 50', output: '50 40 30 20 10', hidden: true },
        { input: '3\n5 5 5', output: '5 5 5', hidden: true },
      ],
      hints: [
        "values[::-1] builds a reversed copy - print(' '.join(...)) over it.",
        'A manual from-the-end loop works too, but the slice is one token.',
        'The original list is untouched by slicing.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))
print(' '.join(map(str, values[::-1])))`,
        explanationEn: 'The extended slice with step -1 reverses any sequence; mapping to strings readies it for join.',
        explanationHi: '[::-1] slice hi ulta kar deta hai; string bana ke join.',
      },
      edgeCases: [],
      tags: ['lists', 'slicing'],
    },
    {
      id: 'py-lists-l1-04-doubled-joined',
      title: 'Doubled Line',
      level: 1,
      seq: 4,
      type: 'coding',
      objective: 'Transform every element in one expression.',
      concept: 'A list comprehension multiplies each value by 2; the join prints the transformed copy.',
      statement: `Read n (1-100) and then n integers. Print each value DOUBLED (value * 2) on one line, space-separated, in the same order.

Example: for 1 2 3 the line is 2 4 6`,
      inputFormat: 'Line 1: n. Line 2: n integers.',
      outputFormat: 'One line of doubled values.',
      constraints: '1 to 100 values',
      complexity: 'O(n)',
      starterBody: `n = int(input())
values = list(map(int, input().split()))
# TODO: list comprehension doubling each value, then a joined print
`,
      examples: [
        { input: '3\n1 2 3', output: '2 4 6', explanation: 'Every element maps to its double; order unchanged.' },
      ],
      tests: [
        { input: '3\n1 2 3', output: '2 4 6', hidden: false },
        { input: '4\n10 0 5 12', output: '20 0 10 24', hidden: true },
        { input: '5\n-2 3 0 1 8', output: '-4 6 0 2 16', hidden: true },
        { input: '1\n6', output: '12', hidden: true },
      ],
      hints: [
        "The comprehension is [v * 2 for v in values].",
        'Join needs strings - map str over the new list.',
        'Order never changes; only values transform.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))
print(' '.join(map(str, [v * 2 for v in values])))`,
        explanationEn: 'Comprehension over the list produces a same-length transformed copy in a single declarative line.',
        explanationHi: 'Comprehension sab values ko 2 se guna; join se print.',
      },
      edgeCases: [],
      tags: ['lists', 'comprehension'],
    },
    {
      id: 'py-lists-l1-05-count-even-odd',
      title: 'Even Odd Tally',
      level: 1,
      seq: 5,
      type: 'coding',
      objective: 'Tally a binary property across the list.',
      concept: 'Two counters update inside a single scan; modulo decides each bucket.',
      statement: `Read n (1-100) and then n integers. Print the count of EVEN values and the count of ODD values:

Even: <e>
Odd: <o>

Example: for 2 3 4 5 6 7 both counts are 3`,
      inputFormat: 'Line 1: n. Line 2: n integers.',
      outputFormat: 'Two lines with the tallies.',
      constraints: '1 to 100 values',
      complexity: 'O(n)',
      starterBody: `n = int(input())
values = list(map(int, input().split()))
# TODO: count even and odd values
`,
      examples: [
        { input: '6\n2 3 4 5 6 7', output: 'Even: 3\nOdd: 3', explanation: 'Evens 2, 4, 6; odds 3, 5, 7.' },
      ],
      tests: [
        { input: '6\n2 3 4 5 6 7', output: 'Even: 3\nOdd: 3', hidden: false },
        { input: '4\n1 3 5 7', output: 'Even: 0\nOdd: 4', hidden: true },
        { input: '5\n8 0 12 9 4', output: 'Even: 4\nOdd: 1', hidden: true },
        { input: '1\n6', output: 'Even: 1\nOdd: 0', hidden: true },
      ],
      hints: [
        'One pass, two counters - no second loop needed.',
        'v % 2 == 0 means even; increment one counter, else the other.',
        'Tallies start at zero and grow by one per qualifying value.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))
even = 0
for v in values:
    if v % 2 == 0:
        even += 1
print('Even: ' + str(even))
print('Odd: ' + str(n - even))`,
        explanationEn: 'One scan fills even; the odd tally follows by subtraction since every value lands in exactly one bucket.',
        explanationHi: 'Even gino; baki sab Odd hi honge (n - even).',
      },
      edgeCases: [],
      tags: ['lists', 'counting'],
    },
    {
      id: 'py-lists-l1-06-min-max-builtin',
      title: 'Min And Max Builtins',
      level: 1,
      seq: 6,
      type: 'coding',
      objective: 'Let builtins scan the list for you.',
      concept: 'min() and max() each walk the whole list once and return the extreme value.',
      statement: `Read n (1-100) and then n integers. Print the smallest and the largest values using the min() and max() builtins:

Min: <m>
Max: <M>

Example: for 4 9 1 7 9 the lines are Min: 1 and Max: 9`,
      inputFormat: 'Line 1: n. Line 2: n integers.',
      outputFormat: 'Two lines: Min: and Max:.',
      constraints: '1 to 100 values',
      complexity: 'O(n)',
      starterBody: `n = int(input())
values = list(map(int, input().split()))
# TODO: print min(values) and max(values)
`,
      examples: [
        { input: '5\n4 9 1 7 9', output: 'Min: 1\nMax: 9', explanation: 'The builtins return the extremes directly.' },
      ],
      tests: [
        { input: '5\n4 9 1 7 9', output: 'Min: 1\nMax: 9', hidden: false },
        { input: '1\n5', output: 'Min: 5\nMax: 5', hidden: true },
        { input: '7\n10 10 10 10 10 10 10', output: 'Min: 10\nMax: 10', hidden: true },
        { input: '3\n-4 0 -9', output: 'Min: -9\nMax: 0', hidden: true },
      ],
      hints: [
        "print('Min: ' + str(min(values))) is a complete step.",
        'With one element, min and max coincide.',
        'Negative values compare exactly like positives - no special handling.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))
print('Min: ' + str(min(values)))
print('Max: ' + str(max(values)))`,
        explanationEn: 'min and max are single-call scans; delegating to them removes hand-written comparison logic.',
        explanationHi: 'min()/max() hi chal kar answers laate hain; loop nahi likhna.',
      },
      edgeCases: [],
      tags: ['lists', 'builtins'],
    },
    {
      id: 'py-lists-l1-07-len-sum-builtin',
      title: 'Len And Sum',
      level: 1,
      seq: 7,
      type: 'coding',
      objective: 'Report size and total with builtins.',
      concept: 'len() counts elements; sum() adds them - two builtin calls replace any manual loop.',
      statement: `Read n (1-100) and then n integers. Call len() and sum() on the list and print:

Len: <count>
Sum: <total>

Example: for 1 2 3 4 5 the lines are Len: 5 and Sum: 15`,
      inputFormat: 'Line 1: n. Line 2: n integers.',
      outputFormat: 'Two lines: Len: and Sum:.',
      constraints: '1 to 100 values',
      complexity: 'O(n)',
      starterBody: `n = int(input())
values = list(map(int, input().split()))
# TODO: print len(values) and sum(values)
`,
      examples: [
        { input: '5\n1 2 3 4 5', output: 'Len: 5\nSum: 15', explanation: 'len reads the size, sum totals all cells.' },
      ],
      tests: [
        { input: '5\n1 2 3 4 5', output: 'Len: 5\nSum: 15', hidden: false },
        { input: '1\n42', output: 'Len: 1\nSum: 42', hidden: true },
        { input: '4\n10 20 30 40', output: 'Len: 4\nSum: 100', hidden: true },
        { input: '3\n0 0 0', output: 'Len: 3\nSum: 0', hidden: true },
      ],
      hints: [
        'len(values) is the element count (equal to n here).',
        'sum(values) is the total; zeros add nothing.',
        'Both calls take the whole list in one argument.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))
print('Len: ' + str(len(values)))
print('Sum: ' + str(sum(values)))`,
        explanationEn: 'Builtins express intent (count, total) without loop bookkeeping; each scans the list once.',
        explanationHi: 'len() ginta hai, sum() jodta hai - dono ek line me.',
      },
      edgeCases: [],
      tags: ['lists', 'builtins'],
    },
    {
      id: 'py-lists-l1-08-swap-first-last',
      title: 'Swap First And Last',
      level: 1,
      seq: 8,
      type: 'coding',
      objective: 'Mutate two cells with tuple assignment.',
      concept: "Python's a, b = b, a pattern swaps list cells in one statement before printing.",
      statement: `Read n (1-100) and then n integers. Swap the FIRST and LAST elements (in the list, with tuple assignment) and print the resulting list space-separated on one line.

Example: for 1 2 3 4 the line is 4 2 3 1`,
      inputFormat: 'Line 1: n. Line 2: n integers.',
      outputFormat: 'One line after the swap.',
      constraints: '1 to 100 values',
      complexity: 'O(n)',
      starterBody: `n = int(input())
values = list(map(int, input().split()))
# TODO: swap values[0] and values[-1], then print joined
`,
      examples: [
        { input: '4\n1 2 3 4', output: '4 2 3 1', explanation: 'Ends trade places; middle values stay put.' },
      ],
      tests: [
        { input: '4\n1 2 3 4', output: '4 2 3 1', hidden: false },
        { input: '1\n7', output: '7', hidden: true },
        { input: '6\n10 20 30 40 50 60', output: '60 20 30 40 50 10', hidden: true },
        { input: '2\n5 9', output: '9 5', hidden: true },
      ],
      hints: [
        'values[0], values[-1] = values[-1], values[0] does the whole job.',
        'With a single element the swap is a no-op.',
        'Print AFTER the swap, joined with spaces.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))
values[0], values[-1] = values[-1], values[0]
print(' '.join(map(str, values)))`,
        explanationEn: 'Tuple assignment evaluates both sides before assigning, so no temporary variable is needed for the swap.',
        explanationHi: 'Tuple assignment se dono cells ek hi line me swap - temp ki zaroorat nahi.',
      },
      edgeCases: [],
      tags: ['lists', 'mutation'],
    },
    {
      id: 'py-lists-l2-01-rotate-left-one',
      title: 'Rotate One Left',
      level: 2,
      seq: 9,
      type: 'coding',
      objective: 'Rebuild a list from concatenated slices.',
      concept: 'values[1:] + values[:1] shifts every element one place left; the first wraps to the end.',
      statement: `Read n (1-100) and then n integers. Rotate the list ONE step to the left (element at index 0 moves to the end) and print the result space-separated.

Example: for 1 2 3 4 the line is 2 3 4 1`,
      inputFormat: 'Line 1: n. Line 2: n integers.',
      outputFormat: 'One line after the rotation.',
      constraints: '1 to 100 values',
      complexity: 'O(n)',
      starterBody: `n = int(input())
values = list(map(int, input().split()))
# TODO: values[1:] joined with values[:1]
`,
      examples: [
        { input: '4\n1 2 3 4', output: '2 3 4 1', explanation: 'The tail slides left and the head wraps around.' },
      ],
      tests: [
        { input: '4\n1 2 3 4', output: '2 3 4 1', hidden: false },
        { input: '1\n7', output: '7', hidden: true },
        { input: '2\n10 20', output: '20 10', hidden: true },
        { input: '5\n1 5 9 2 6', output: '5 9 2 6 1', hidden: true },
      ],
      hints: [
        "values[1:] drops the head; values[:1] IS the head list.",
        'List concatenation with + glues the two slices.',
        'A single-element list rotates into itself.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))
rotated = values[1:] + values[:1]
print(' '.join(map(str, rotated)))`,
        explanationEn: 'Two slices partition the list at index 1; concatenating them in swapped order is the entire rotation.',
        explanationHi: 'Sir[1:] + sir[:1]: tail aage, sir niche - rotate done.',
      },
      edgeCases: [],
      tags: ['lists', 'slicing'],
    },
    {
      id: 'py-lists-l2-02-insert-at',
      title: 'Insert At Position',
      level: 2,
      seq: 10,
      type: 'coding',
      objective: 'Grow the list at an exact slot.',
      concept: 'List.insert(index, value) pushes the tail right; slide positions are 0-based so a 1-based position needs one subtraction.',
      statement: `Read n (1-100), then n integers, then a line with value x and position p (1-based; 1 <= p <= n+1). Insert x at position p (the old occupant of p shifts right). Print the resulting list space-separated.

Example: for 10 20 30 with x=99, p=2 the line is 10 99 20 30`,
      inputFormat: 'Line 1: n. Line 2: n integers. Line 3: x and p.',
      outputFormat: 'One line after the insert.',
      constraints: '1 to 100 values; p from 1 to n+1',
      complexity: 'O(n)',
      starterBody: `n = int(input())
values = list(map(int, input().split()))
x, p = map(int, input().split())
# TODO: values.insert(p - 1, x), then print joined
`,
      examples: [
        { input: '3\n10 20 30\n99 2', output: '10 99 20 30', explanation: '99 takes slot 2 and the rest shift right.' },
      ],
      tests: [
        { input: '3\n10 20 30\n99 2', output: '10 99 20 30', hidden: false },
        { input: '3\n10 20 30\n7 1', output: '7 10 20 30', hidden: true },
        { input: '2\n5 6\n8 3', output: '5 6 8', hidden: true },
        { input: '4\n1 2 3 4\n0 4', output: '1 2 3 0 4', hidden: true },
      ],
      hints: [
        'insert uses 0-based indices: position p means insert(p - 1, x).',
        'Position 1 inserts at the front; position n+1 appends at the back.',
        'Everything from the old position p onward shifts right by one.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))
x, p = map(int, input().split())
values.insert(p - 1, x)
print(' '.join(map(str, values)))`,
        explanationEn: 'insert() handles the shift internally; converting the 1-based position with minus one is the only arithmetic.',
        explanationHi: 'insert(p-1, x): 1-based position se ek minus; shift khud hota hai.',
      },
      edgeCases: [],
      tags: ['lists', 'insert'],
    },
    {
      id: 'py-lists-l2-03-remove-all-x',
      title: 'Remove Every X',
      level: 2,
      seq: 11,
      type: 'coding',
      objective: 'Filter a value out of the list while keeping order.',
      concept: 'Build a result list skipping all occurrences of x; the join renders whatever remains.',
      statement: `Read n (1-100), then n integers, then one value x. Remove EVERY occurrence of x from the list (keep the order of the rest) and print the remaining values space-separated. If x never appears, the list prints unchanged.

Example: for 3 1 3 2 3 with x=3 the line is 1 2`,
      inputFormat: 'Line 1: n. Line 2: n integers. Line 3: x.',
      outputFormat: 'One line after removal.',
      constraints: '1 to 100 values',
      complexity: 'O(n)',
      starterBody: `n = int(input())
values = list(map(int, input().split()))
x = int(input())
# TODO: build the list without any x, then print joined
`,
      examples: [
        { input: '5\n3 1 3 2 3\n3', output: '1 2', explanation: 'All three 3s vanish; 1 and 2 keep their order.' },
      ],
      tests: [
        { input: '5\n3 1 3 2 3\n3', output: '1 2', hidden: false },
        { input: '4\n10 20 30 40\n25', output: '10 20 30 40', hidden: true },
        { input: '3\n7 7 2\n7', output: '2', hidden: true },
        { input: '5\n1 9 2 9 3\n9', output: '1 2 3', hidden: true },
      ],
      hints: [
        'Loop over values and append v to the result only when v != x.',
        'Skipping in the result list is safer than repeated .remove() calls.',
        'If no value matches, the result equals the input - no special case.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))
x = int(input())
kept = []
for v in values:
    if v != x:
        kept.append(v)
print(' '.join(map(str, kept)))`,
        explanationEn: 'One pass appends survivors to a fresh list; x occurrences simply fail the test and never join.',
        explanationHi: 'x ke alawa sab append; dublicate remove() calls se safer.',
      },
      edgeCases: [],
      tags: ['lists', 'filtering'],
    },
    {
      id: 'py-lists-l2-04-replace-x-y',
      title: 'Replace X With Y',
      level: 2,
      seq: 12,
      type: 'coding',
      objective: 'Rewrite matched cells in place conceptually.',
      concept: 'A walk over the list substitutes y wherever v equals x; everything else passes through.',
      statement: `Read n (1-100), then n integers, then a line with x and y. Replace every occurrence of x with y (other values unchanged, order kept) and print the resulting list space-separated. If x never appears, the list prints unchanged.

Example: for 4 1 4 2 4 with x=4 y=9 the line is 9 1 9 2 9`,
      inputFormat: 'Line 1: n. Line 2: n integers. Line 3: x and y.',
      outputFormat: 'One line after replacement.',
      constraints: '1 to 100 values',
      complexity: 'O(n)',
      starterBody: `n = int(input())
values = list(map(int, input().split()))
x, y = map(int, input().split())
# TODO: build the replaced list, then print joined
`,
      examples: [
        { input: '5\n4 1 4 2 4\n4 9', output: '9 1 9 2 9', explanation: 'Every 4 turns into 9; the rest pass through.' },
      ],
      tests: [
        { input: '5\n4 1 4 2 4\n4 9', output: '9 1 9 2 9', hidden: false },
        { input: '3\n5 6 7\n9 0', output: '5 6 7', hidden: true },
        { input: '4\n2 2 2 2\n2 5', output: '5 5 5 5', hidden: true },
        { input: '2\n1 2\n1 3', output: '3 2', hidden: true },
      ],
      hints: [
        'The pick is y if v == x else v - a per-value decision while building.',
        'Building a NEW list avoids index juggling on the old one.',
        'No match means the built list equals the input.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))
x, y = map(int, input().split())
replaced = [y if v == x else v for v in values]
print(' '.join(map(str, replaced)))`,
        explanationEn: 'The conditional expression inside the comprehension swaps only matched cells; order and length never move.',
        explanationHi: 'Comprehension: match par y warna v - jagah aur order same.',
      },
      edgeCases: [],
      tags: ['lists', 'mutation'],
    },
    {
      id: 'py-lists-l2-05-inclusive-slice',
      title: 'Inclusive Slice',
      level: 2,
      seq: 13,
      type: 'coding',
      objective: 'Line up human counting with Python slice bounds.',
      concept: 'A 1-based inclusive range [p, q] maps to the slice [p-1 : q] - the end sticks because slicing excludes it.',
      statement: `Read n (1-100), then n integers, then a line with positions p and q (1-based, p <= q). Print the elements from position p THROUGH position q (both inclusive) space-separated.

Example: for 10 20 30 40 50 with p=2 q=4 the line is 20 30 40`,
      inputFormat: 'Line 1: n. Line 2: n integers. Line 3: p and q.',
      outputFormat: 'One line with the slice.',
      constraints: '1 <= p <= q <= n',
      complexity: 'O(n)',
      starterBody: `n = int(input())
values = list(map(int, input().split()))
p, q = map(int, input().split())
# TODO: print values[p-1:q] joined
`,
      examples: [
        { input: '5\n10 20 30 40 50\n2 4', output: '20 30 40', explanation: 'Positions 2, 3, 4 print - the slice end index q stays as-is.' },
      ],
      tests: [
        { input: '5\n10 20 30 40 50\n2 4', output: '20 30 40', hidden: false },
        { input: '5\n10 20 30 40 50\n1 5', output: '10 20 30 40 50', hidden: true },
        { input: '3\n7 8 9\n2 2', output: '8', hidden: true },
        { input: '6\n1 2 3 4 5 6\n4 6', output: '4 5 6', hidden: true },
      ],
      hints: [
        'Start index: p - 1 (0-based). End index: q (slices stop BEFORE the end index).',
        'The full range is just values[0:n] - p=1, q=n covers everything.',
        'A single position means an end index one larger than its start index.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))
p, q = map(int, input().split())
print(' '.join(map(str, values[p - 1:q])))`,
        explanationEn: 'The inclusive human range slots directly into Python slicing: start shifts by one, the exclusive end absorbs the inclusivity.',
        explanationHi: '[p-1:q] hi 1-based inclusive range deta hai; end index waise hi.',
      },
      edgeCases: [],
      tags: ['lists', 'slicing'],
    },
    {
      id: 'py-lists-l2-06-second-largest',
      title: 'Second Largest Different',
      level: 2,
      seq: 14,
      type: 'coding',
      objective: 'Hunt the runner-up among differing values.',
      concept: 'Find the maximum, then take the maximum of everything strictly BELOW it - two max() passes.',
      statement: `Read n (2-100) and then n integers. Print the SECOND LARGEST value defined as the largest value strictly smaller than the overall maximum. Guarantee for the tests: at least one value differs from the maximum.

Line: Second: <value>

Example: for 4 9 1 7 the line is Second: 7`,
      inputFormat: 'Line 1: n. Line 2: n integers.',
      outputFormat: 'One Second: line.',
      constraints: '2 to 100 values; at least one value differs from the max',
      complexity: 'O(n)',
      starterBody: `n = int(input())
values = list(map(int, input().split()))
# TODO: m = max; then max of values strictly below m
`,
      examples: [
        { input: '4\n4 9 1 7', output: 'Second: 7', explanation: 'Max is 9; the largest below it is 7.' },
      ],
      tests: [
        { input: '4\n4 9 1 7', output: 'Second: 7', hidden: false },
        { input: '3\n9 9 1', output: 'Second: 1', hidden: true },
        { input: '5\n3 3 8 8 5', output: 'Second: 5', hidden: true },
        { input: '2\n10 2', output: 'Second: 2', hidden: true },
      ],
      hints: [
        'First pass: m = max(values).',
        "Second pass: max(v for v in values if v < m) - the strict less-than drops duplicates of the max.",
        '9 9 1 becomes Second 1 because only 1 is strictly below 9.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))
m = max(values)
second = max(v for v in values if v < m)
print('Second: ' + str(second))`,
        explanationEn: 'Two max scans: the first fixes the ceiling; the strict filter ensures the second scan stays below it, so tie behavior is deterministic.',
        explanationHi: 'Pehle max; phir usse strictly niche walon ka max - ties ka confusion khatam.',
      },
      edgeCases: [],
      tags: ['lists', 'builtins'],
    },
    {
      id: 'py-lists-l2-07-sorted-check',
      title: 'Sorted Or Not',
      level: 2,
      seq: 15,
      type: 'coding',
      objective: 'Verify non-decreasing order by adjacent comparison.',
      concept: 'Every pair of neighbors must satisfy values[i] <= values[i+1]; all() collapses that check.',
      statement: `Read n (1-100) and then n integers. Print True if the list is sorted in NON-DECREASING order (equal neighbors allowed), otherwise False.

Example: 1 2 2 3 4 prints True; 3 1 2 prints False`,
      inputFormat: 'Line 1: n. Line 2: n integers.',
      outputFormat: 'One line: True or False.',
      constraints: '1 to 100 values',
      complexity: 'O(n)',
      starterBody: `n = int(input())
values = list(map(int, input().split()))
# TODO: check every neighbor pair, print True / False
`,
      examples: [
        { input: '5\n1 2 2 3 4', output: 'True', explanation: 'Non-decreasing holds - equality does not break the order.' },
      ],
      tests: [
        { input: '5\n1 2 2 3 4', output: 'True', hidden: false },
        { input: '3\n3 1 2', output: 'False', hidden: true },
        { input: '4\n5 5 5 5', output: 'True', hidden: true },
        { input: '1\n9', output: 'True', hidden: true },
      ],
      hints: [
        'all(values[i] <= values[i + 1] for i in range(len(values) - 1)) is the whole check.',
        'One element (or zero bad pairs) is automatically True.',
        'A single violation anywhere flips the answer to False.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))
ordered = all(values[i] <= values[i + 1] for i in range(len(values) - 1))
print('True' if ordered else 'False')`,
        explanationEn: 'The generator walks neighbor pairs once; all() short-circuits at the first violation, so the cost is a single degraded scan.',
        explanationHi: 'Bagal wale pair ka rule <=; ek bhi galat ho to False.',
      },
      edgeCases: [],
      tags: ['lists', 'checking'],
    },
    {
      id: 'py-lists-l3-01-dedupe-keep-order',
      title: 'Dedupe Keeps First',
      level: 3,
      seq: 16,
      type: 'coding',
      objective: 'Strip repeats without disturbing first-arrival order.',
      concept: 'A membership-checked accumulator: append a value only if it has not appeared yet.',
      statement: `Read n (1-100) and then n integers. Print the values with DUPLICATES removed, keeping each value at its FIRST appearance position, space-separated.

Example: for 3 1 3 2 1 the line is 3 1 2`,
      inputFormat: 'Line 1: n. Line 2: n integers.',
      outputFormat: 'One line of unique values.',
      constraints: '1 to 100 values',
      complexity: 'O(n*k) membership scan',
      starterBody: `n = int(input())
values = list(map(int, input().split()))
# TODO: keep first occurrences only, then print joined
`,
      examples: [
        { input: '5\n3 1 3 2 1', output: '3 1 2', explanation: 'Later 3 and 1 are repeats of earlier positions - dropped.' },
      ],
      tests: [
        { input: '5\n3 1 3 2 1', output: '3 1 2', hidden: false },
        { input: '3\n5 5 5', output: '5', hidden: true },
        { input: '6\n1 2 3 1 2 3', output: '1 2 3', hidden: true },
        { input: '4\n9 8 8 9', output: '9 8', hidden: true },
      ],
      hints: [
        'Track a seen list; v joins it only when v not in seen.',
        'The membership test preserves ORDER automatically - no sorting involved.',
        'All-same input collapses to exactly one value.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))
seen = []
for v in values:
    if v not in seen:
        seen.append(v)
print(' '.join(map(str, seen)))`,
        explanationEn: 'The accumulator doubles as the record of arrivals; appending only on misses yields first-occurrence order without any sort.',
        explanationHi: 'Not-in-seen check: pehli baar aaya to append, repeat to skip.',
      },
      edgeCases: [],
      tags: ['lists', 'dedupe'],
    },
    {
      id: 'py-lists-l3-02-index-of-max',
      title: 'Index Of The Maximum',
      level: 3,
      seq: 17,
      type: 'coding',
      objective: 'Report where the biggest value lives.',
      concept: 'max() fetches the value; .index() translates it into the first position where it occurs.',
      statement: `Read n (1-100) and then n integers. Print the 0-BASED index of the maximum value; with ties, report the FIRST (smallest) index.

Line: Index: <i>

Example: for 2 7 7 1 the maximum 7 first sits at index 1, so the line is Index: 1`,
      inputFormat: 'Line 1: n. Line 2: n integers.',
      outputFormat: 'One Index: line.',
      constraints: '1 to 100 values',
      complexity: 'O(n)',
      starterBody: `n = int(input())
values = list(map(int, input().split()))
# TODO: max(values) then .index() - print Index: i
`,
      examples: [
        { input: '4\n2 7 7 1', output: 'Index: 1', explanation: 'Two cells hold 7; the earlier one wins.' },
      ],
      tests: [
        { input: '4\n2 7 7 1', output: 'Index: 1', hidden: false },
        { input: '1\n5', output: 'Index: 0', hidden: true },
        { input: '5\n1 3 2 3 3', output: 'Index: 1', hidden: true },
        { input: '3\n10 2 4', output: 'Index: 0', hidden: true },
      ],
      hints: [
        "Two calls: m = max(values), then values.index(m).",
        '.index() returns the FIRST matching position - exactly the tie rule.',
        'The index is 0-based; a list starting with its max reports 0.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))
m = max(values)
print('Index: ' + str(values.index(m)))`,
        explanationEn: 'Value hunts and position hunts are separate concerns; max(valuess list-scan plus .index() chain them cleanly.',
        explanationHi: 'Pehle max value nikalo, phir .index() se uski pehli jagah.',
      },
      edgeCases: [],
      tags: ['lists', 'builtins'],
    },
    {
      id: 'py-lists-l3-03-swap-min-max-cells',
      title: 'Swap Min And Max',
      level: 3,
      seq: 18,
      type: 'coding',
      objective: 'Exchange the extreme cells by looked-up indices.',
      concept: 'min() and max() give values; .index() gives positions; tuple assignment swaps those two cells.',
      statement: `Read n (1-100) and then n integers. Swap the FIRST occurrence of the minimum with the FIRST occurrence of the maximum (the values trade cells) and print the list space-separated. If the same cell is both (all values equal, or n = 1), the list is unchanged.

Example: for 3 5 1 5 the line is 3 1 5 5`,
      inputFormat: 'Line 1: n. Line 2: n integers.',
      outputFormat: 'One line after the swap.',
      constraints: '1 to 100 values',
      complexity: 'O(n)',
      starterBody: `n = int(input())
values = list(map(int, input().split()))
# TODO: find indices of min and max, swap those cells, print joined
`,
      examples: [
        { input: '4\n3 5 1 5', output: '3 1 5 5', explanation: 'Min 1 (index 2) and first max 5 (index 1) trade places.' },
      ],
      tests: [
        { input: '4\n3 5 1 5', output: '3 1 5 5', hidden: false },
        { input: '5\n4 2 8 2 9', output: '4 9 8 2 2', hidden: true },
        { input: '1\n5', output: '5', hidden: true },
        { input: '2\n7 7', output: '7 7', hidden: true },
      ],
      hints: [
        'i_min = values.index(min(values)); i_max = values.index(max(values)).',
        'Tuple swap: values[i_min], values[i_max] = values[i_max], values[i_min].',
        'When min == max both indices coincide and nothing visually changes.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))
i_min = values.index(min(values))
i_max = values.index(max(values))
values[i_min], values[i_max] = values[i_max], values[i_min]
print(' '.join(map(str, values)))`,
        explanationEn: 'Look up both extreme positions first, then one tuple assignment completes the exchange; identical indices collapse to a no-op.',
        explanationHi: 'Dono indices nikalo; tuple swap ek line me. Same index par kuch nahi badalta.',
      },
      edgeCases: [],
      tags: ['lists', 'mutation', 'builtins'],
    },
    {
      id: 'py-lists-l3-04-split-evens-odds',
      title: 'Split Evens Odds',
      level: 3,
      seq: 19,
      type: 'coding',
      objective: 'Pin a list into two labeled buckets.',
      concept: 'Two comprehension buckets render under separate headers; an empty bucket prints just its header.',
      statement: `Read n (1-100) and then n integers. Split the values into evens and odds (relative order kept in each bucket) and print exactly two lines:

Evens: <even values space-separated>
Odds: <odd values space-separated>

An empty bucket prints only its header (nothing after the colon).

Example: for 1 2 3 4 the lines are Evens: 2 4 and Odds: 1 3`,
      inputFormat: 'Line 1: n. Line 2: n integers.',
      outputFormat: 'Two lines: Evens: and Odds:.',
      constraints: '1 to 100 values',
      complexity: 'O(n)',
      starterBody: `n = int(input())
values = list(map(int, input().split()))
# TODO: two comprehension buckets, two printed lines
`,
      examples: [
        { input: '4\n1 2 3 4', output: 'Evens: 2 4\nOdds: 1 3', explanation: 'Order inside each bucket matches input order.' },
      ],
      tests: [
        { input: '4\n1 2 3 4', output: 'Evens: 2 4\nOdds: 1 3', hidden: false },
        { input: '3\n2 4 6', output: 'Evens: 2 4 6\nOdds:', hidden: true },
        { input: '5\n7 3 9 5 1', output: 'Evens:\nOdds: 7 3 9 5 1', hidden: true },
        { input: '6\n2 4 5 7 8 9', output: 'Evens: 2 4 8\nOdds: 5 7 9', hidden: true },
      ],
      hints: [
        "evens = [v for v in values if v % 2 == 0]; odds = [v for v in values if v % 2 != 0].",
        'Join of an empty list is an empty string - the header prints alone.',
        'Two separate comprehensions keep each bucket ordered.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))
evens = [v for v in values if v % 2 == 0]
odds = [v for v in values if v % 2 != 0]
print('Evens: ' + ' '.join(map(str, evens)))
print('Odds: ' + ' '.join(map(str, odds)))`,
        explanationEn: 'Two declarative comprehensions partition the scan; joins with empty sources degenerate safely into header-only lines.',
        explanationHi: 'Do lists banao (even/odd); khali ho to header akeela print.',
      },
      edgeCases: [],
      tags: ['lists', 'partition'],
    },
    {
      id: 'py-lists-l3-05-mirror-sums',
      title: 'Mirror Pair Sums',
      level: 3,
      seq: 20,
      type: 'coding',
      objective: 'Fold the list from both ends by addition.',
      concept: 'For each i the mirrored partners are values[i] and values[n-1-i]; an odd middle value carries over at the end.',
      statement: `Read n (1-100) and then n integers. Add mirrored pairs: first + last, second + second-last, and so on, stopping when the pair crosses the middle. If n is odd, the lone middle value is reported (by itself) at the END. Print all results space-separated on ONE line.

Example: for 1 2 3 4 5 the sums are 6 6, and the middle 3 follows -> 6 6 3`,
      inputFormat: 'Line 1: n. Line 2: n integers.',
      outputFormat: 'One line of mirror sums.',
      constraints: '1 to 100 values',
      complexity: 'O(n)',
      starterBody: `n = int(input())
values = list(map(int, input().split()))
# TODO: pair sums from both ends; middle value last when n is odd
`,
      examples: [
        { input: '5\n1 2 3 4 5', output: '6 6 3', explanation: '1+5 and 2+4 make the pairs; 3 rides alone at the end.' },
      ],
      tests: [
        { input: '5\n1 2 3 4 5', output: '6 6 3', hidden: false },
        { input: '4\n1 2 3 4', output: '5 5', hidden: true },
        { input: '1\n7', output: '7', hidden: true },
        { input: '6\n2 4 6 8 10 12', output: '14 14 14', hidden: true },
      ],
      hints: [
        'Loop i in range(n // 2) and add values[i] + values[n - 1 - i].',
        'After the loop, if n % 2 == 1 append values[n // 2].',
        'For n = 1 there are no pairs - only the lone middle prints.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))
sums = []
for i in range(n // 2):
    sums.append(values[i] + values[n - 1 - i])
if n % 2 == 1:
    sums.append(values[n // 2])
print(' '.join(map(str, sums)))`,
        explanationEn: 'Two-index folding (i and its mirror) pairs the ends; the odd-length middle is appended after the loop as the unpaired remainder.',
        explanationHi: 'Aage-piche jodte jao; n odd ho to middle aakhir me akeelaa.',
      },
      edgeCases: [],
      tags: ['lists', 'two-pointers'],
    },
  ],
};
