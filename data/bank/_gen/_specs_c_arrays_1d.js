'use strict';
/* c-arrays-1d specs — C topic 9 of 12 (20 q: L1 x8, L2 x7, L3 x5).
   Duplicate check vs java/arrays (Ends, Total, Largest, Sum of Evens,
   Backwards, Negative Scan, Double Every Element, Is It There, Second
   Largest, Sorted or Not, Reverse In Place, Frequency, Swap Adjacent, All
   Same, Rotate Right by K, Dedup Sorted, Zero Shifter, Bubble Sort, Matrix
   Row Sums, Longest Equal Run) and python/lists (Collect Evens, First/Last,
   Reverse Order, Doubled, Even Odd Tally, Min Max Builtins, Len Sum, Swap
   Ends, Rotate Left, Insert, Remove Every X, Replace X/Y, Inclusive Slice,
   Second Largest Different, Sorted Or Not, Dedupe First, Index Of Max, Swap
   Min Max, Split Evens Odds, Mirror Pair Sums). This deck teaches C array
   MECHANICS with fresh tasks: fixed capacity arrays, fill-then-print loops,
   max-min span, index strides, copying then transforming, sizeof vs count,
   running prefix sums, above-average counting, palindrome pairs, dot
   product, shared-value membership, reversing only even positions, local
   peaks, Kadane's maximum subarray, merging two sorted arrays, distinct
   counting without sorting, inversion counting and equilibrium indexes. */

module.exports = {
  language: 'c',
  topic: {
    id: 'c-arrays-1d',
    name: 'Arrays (1D)',
    description: 'One-dimensional arrays in C: fixed-size declarations, filling with scanf loops, printing with separators, max-min spans, stride access, copying arrays, sizeof capacity vs element count, prefix sums, averages, palindrome pair checks, dot products, membership scans, in-place index tricks, local peaks, Kadane maximum subarray, merging sorted arrays, distinct counts, inversions and equilibrium points.',
    sort_order: 9,
  },
  questions: [
    {
      id: 'c-arrays-1d-l1-01-array-echo',
      title: 'Array Echo',
      level: 1,
      seq: 1,
      type: 'coding',
      objective: 'Fill an array and print it back.',
      concept: 'Read n, store each value in a[i], then print from index 0 to n-1 with spaces between values.',
      statement: `Read n (1-100), then n integers. Store them in an array and print them in the same order, separated by single spaces. No trailing space.

Example: input 3 1 2 3 prints 1 2 3.`,
      inputFormat: 'One line: n followed by n integers.',
      outputFormat: 'One line of space-separated values.',
      constraints: '1 <= n <= 100; values -1000..1000',
      complexity: 'O(n)',
      starterBody: '    int n, a[100];\n    scanf("%d", &n);\n\n    /* TODO: scanf each a[i], then print with spaces */\n',
      examples: [
        { input: '3 1 2 3', output: '1 2 3', explanation: 'Same order, single spaces.' },
      ],
      tests: [
        { input: '3 1 2 3', output: '1 2 3', hidden: false },
        { input: '1 7', output: '7', hidden: true },
        { input: '3 -1 0 5', output: '-1 0 5', hidden: true },
        { input: '2 10 20', output: '10 20', hidden: true },
      ],
      hints: [
        'The first scanf reads n; the rest of the loop fills a[0] through a[n-1].',
        'Print a space before every value except the first.',
        'Print the newline once after the loop.',
      ],
      solution: {
        code: '#include <stdio.h>\n\nint main(void) {\n    int n, a[100];\n    scanf("%d", &n);\n\n    for (int i = 0; i < n; i++) {\n        scanf("%d", &a[i]);\n    }\n\n    for (int i = 0; i < n; i++) {\n        if (i > 0) printf(" ");\n        printf("%d", a[i]);\n    }\n    printf("\\n");\n\n    return 0;\n}\n',
        explanationEn: 'Arrays pair with loops: one loop fills by index, another prints by index.',
        explanationHi: 'array aur loop jodi: bharna bhi index se, chhapna bhi.',
      },
      edgeCases: [],
      tags: ['arrays', 'io'],
    },
    {
      id: 'c-arrays-1d-l1-02-array-span',
      title: 'Array Span',
      level: 1,
      seq: 2,
      type: 'coding',
      objective: 'Track a running max and min.',
      concept: 'Initialize max and min with a[0], then compare every element; the span is max minus min.',
      statement: `Read n (1-100), then n integers. Print the span (largest minus smallest) as:
Span: <value>

Example: 5 4 9 1 7 3 -> Span: 8.`,
      inputFormat: 'One line: n followed by n integers.',
      outputFormat: 'One Span: line.',
      constraints: '1 <= n <= 100; values -1000..1000',
      complexity: 'O(n)',
      starterBody: '    int n, a[100];\n    scanf("%d", &n);\n\n    /* TODO: fill, find max and min, print max - min */\n',
      examples: [
        { input: '5 4 9 1 7 3', output: 'Span: 8', explanation: 'Nine minus one.' },
      ],
      tests: [
        { input: '5 4 9 1 7 3', output: 'Span: 8', hidden: false },
        { input: '1 5', output: 'Span: 0', hidden: true },
        { input: '4 -3 -9 2 0', output: 'Span: 11', hidden: true },
        { input: '3 10 10 10', output: 'Span: 0', hidden: true },
      ],
      hints: [
        'Start both max and min at a[0] AFTER filling, not at 0.',
        'A single element has span zero.',
        'Negative values mean min must start low enough - a[0] solves that.',
      ],
      solution: {
        code: '#include <stdio.h>\n\nint main(void) {\n    int n, a[100];\n    scanf("%d", &n);\n\n    for (int i = 0; i < n; i++) {\n        scanf("%d", &a[i]);\n    }\n\n    int max = a[0], min = a[0];\n    for (int i = 1; i < n; i++) {\n        if (a[i] > max) max = a[i];\n        if (a[i] < min) min = a[i];\n    }\n\n    printf("Span: %d\\n", max - min);\n\n    return 0;\n}\n',
        explanationEn: 'Initializing from real data avoids magic bounds that break on negatives.',
        explanationHi: 'max/min ko a[0] se shuru; negative bhi sambhal jaate.',
      },
      edgeCases: [],
      tags: ['arrays', 'min-max'],
    },
    {
      id: 'c-arrays-1d-l1-03-odd-indexes',
      title: 'Odd Indexes',
      level: 1,
      seq: 3,
      type: 'coding',
      objective: 'Step through an array with stride two.',
      concept: 'Index i += 2 visits 1, 3, 5 ... in 0-based arrays - the second, fourth, ... elements.',
      statement: `Read n (1-100), then n integers. Print the elements at ODD indexes (1, 3, 5, ...) separated by single spaces. If there are none, print an empty line.

Example: 5 10 20 30 40 50 prints 20 40.`,
      inputFormat: 'One line: n followed by n integers.',
      outputFormat: 'One line of values (possibly empty).',
      constraints: '1 <= n <= 100',
      complexity: 'O(n)',
      starterBody: '    int n, a[100];\n    scanf("%d", &n);\n\n    /* TODO: loop i = 1; i < n; i += 2 */\n',
      examples: [
        { input: '5 10 20 30 40 50', output: '20 40', explanation: 'Indexes one and three.' },
      ],
      tests: [
        { input: '5 10 20 30 40 50', output: '20 40', hidden: false },
        { input: '1 7', output: '', hidden: true },
        { input: '4 1 2 3 4', output: '2 4', hidden: true },
        { input: '2 7 8', output: '8', hidden: true },
      ],
      hints: [
        'Start at index 1, not 0.',
        'The loop condition is i < n; the last odd index depends on n.',
        'Use a flag or a check to print spaces only between values.',
      ],
      solution: {
        code: '#include <stdio.h>\n\nint main(void) {\n    int n, a[100];\n    scanf("%d", &n);\n\n    for (int i = 0; i < n; i++) {\n        scanf("%d", &a[i]);\n    }\n\n    int first = 1;\n    for (int i = 1; i < n; i += 2) {\n        if (!first) printf(" ");\n        printf("%d", a[i]);\n        first = 0;\n    }\n    printf("\\n");\n\n    return 0;\n}\n',
        explanationEn: 'The stride lives in the update: i += 2 selects every second slot.',
        explanationHi: 'i += 2 se har doosra element; index 1 se shuru.',
      },
      edgeCases: [],
      tags: ['arrays', 'stride'],
    },
    {
      id: 'c-arrays-1d-l1-04-threes-count',
      title: 'Threes Count',
      level: 1,
      seq: 4,
      type: 'coding',
      objective: 'Count elements matching a divisibility rule.',
      concept: 'n % 3 == 0 works for negative values too; zero is divisible by every non-zero number.',
      statement: `Read n (1-100), then n integers. Count how many are divisible by 3.

Output: Threes: <count>

Example: 5 3 6 10 12 7 -> Threes: 3.`,
      inputFormat: 'One line: n followed by n integers.',
      outputFormat: 'One Threes: line.',
      constraints: '1 <= n <= 100; values -1000..1000',
      complexity: 'O(n)',
      starterBody: '    int n, a[100];\n    scanf("%d", &n);\n\n    /* TODO: fill and count a[i] % 3 == 0 */\n',
      examples: [
        { input: '5 3 6 10 12 7', output: 'Threes: 3', explanation: 'Three, six and twelve.' },
      ],
      tests: [
        { input: '5 3 6 10 12 7', output: 'Threes: 3', hidden: false },
        { input: '1 1', output: 'Threes: 0', hidden: true },
        { input: '4 -3 0 9 1', output: 'Threes: 3', hidden: true },
        { input: '3 2 4 5', output: 'Threes: 0', hidden: true },
      ],
      hints: [
        'The modulo test is the whole algorithm.',
        'Negative multiples such as -3 also pass.',
        'Zero is divisible by three and must be counted.',
      ],
      solution: {
        code: '#include <stdio.h>\n\nint main(void) {\n    int n, a[100];\n    scanf("%d", &n);\n\n    int count = 0;\n    for (int i = 0; i < n; i++) {\n        scanf("%d", &a[i]);\n        if (a[i] % 3 == 0) count++;\n    }\n\n    printf("Threes: %d\\n", count);\n\n    return 0;\n}\n',
        explanationEn: 'Reading and testing in the same pass is fine when you never need the array afterwards.',
        explanationHi: 'padhte waqt hi ginti; array baad me chahiye nahi.',
      },
      edgeCases: [],
      tags: ['arrays', 'count'],
    },
    {
      id: 'c-arrays-1d-l1-05-index-sums',
      title: 'Index Sums',
      level: 1,
      seq: 5,
      type: 'coding',
      objective: 'Separate sums by index parity.',
      concept: 'Two accumulators, one loop: even indexes add to one total, odd indexes to the other.',
      statement: `Read n (1-100), then n integers. Compute the sum of elements at even indexes (0, 2, 4 ...) and the sum at odd indexes (1, 3, 5 ...).

Output: EvenIdx: <sum> OddIdx: <sum>

Example: 5 1 2 3 4 5 -> EvenIdx: 9 OddIdx: 6.`,
      inputFormat: 'One line: n followed by n integers.',
      outputFormat: 'One EvenIdx/OddIdx line.',
      constraints: '1 <= n <= 100; values -1000..1000',
      complexity: 'O(n)',
      starterBody: '    int n, a[100];\n    scanf("%d", &n);\n\n    /* TODO: even/odd index accumulators */\n',
      examples: [
        { input: '5 1 2 3 4 5', output: 'EvenIdx: 9 OddIdx: 6', explanation: '1+3+5 and 2+4.' },
      ],
      tests: [
        { input: '5 1 2 3 4 5', output: 'EvenIdx: 9 OddIdx: 6', hidden: false },
        { input: '1 8', output: 'EvenIdx: 8 OddIdx: 0', hidden: true },
        { input: '4 10 20 30 40', output: 'EvenIdx: 40 OddIdx: 60', hidden: true },
        { input: '2 -1 1', output: 'EvenIdx: -1 OddIdx: 1', hidden: true },
      ],
      hints: [
        'Zero is even, so a[0] belongs to the even total.',
        'The test is i % 2 == 0, not a[i] % 2 == 0.',
        'An odd-length array leaves the odd total with one fewer element.',
      ],
      solution: {
        code: '#include <stdio.h>\n\nint main(void) {\n    int n, a[100];\n    scanf("%d", &n);\n\n    int evenSum = 0, oddSum = 0;\n    for (int i = 0; i < n; i++) {\n        scanf("%d", &a[i]);\n        if (i % 2 == 0) {\n            evenSum += a[i];\n        } else {\n            oddSum += a[i];\n        }\n    }\n\n    printf("EvenIdx: %d OddIdx: %d\\n", evenSum, oddSum);\n\n    return 0;\n}\n',
        explanationEn: 'Index parity and value parity are different ideas; this question is deliberately about the index.',
        explanationHi: 'index ka even/odd alag cheez hai; yahan index par dhyan.',
      },
      edgeCases: [],
      tags: ['arrays', 'sum'],
    },
    {
      id: 'c-arrays-1d-l1-06-copied-negatives',
      title: 'Copied Negatives',
      level: 1,
      seq: 6,
      type: 'coding',
      objective: 'Copy an array and modify the copy.',
      concept: 'b[i] = a[i] copies by value; changing b does not touch a, which matters in real data pipelines.',
      statement: `Read n (1-100), then n integers. Copy them into a second array, negate every value in the copy, and print the copy separated by single spaces.

Example: 3 1 -2 3 -> -1 2 -3.`,
      inputFormat: 'One line: n followed by n integers.',
      outputFormat: 'One line of space-separated values.',
      constraints: '1 <= n <= 100; values -1000..1000',
      complexity: 'O(n)',
      starterBody: '    int n, a[100], b[100];\n    scanf("%d", &n);\n\n    /* TODO: fill a, copy into b, negate b, print b */\n',
      examples: [
        { input: '3 1 -2 3', output: '-1 2 -3', explanation: 'Every sign flips in the copy.' },
      ],
      tests: [
        { input: '3 1 -2 3', output: '-1 2 -3', hidden: false },
        { input: '1 0', output: '0', hidden: true },
        { input: '4 5 -5 10 -10', output: '-5 5 -10 10', hidden: true },
        { input: '2 7 7', output: '-7 -7', hidden: true },
      ],
      hints: [
        'First fill a[i] from input.',
        'The copy loop is b[i] = a[i]; the negation can happen in the same pass.',
        'Zero negates to zero - no special case needed.',
      ],
      solution: {
        code: '#include <stdio.h>\n\nint main(void) {\n    int n, a[100], b[100];\n    scanf("%d", &n);\n\n    for (int i = 0; i < n; i++) {\n        scanf("%d", &a[i]);\n        b[i] = -a[i];\n    }\n\n    for (int i = 0; i < n; i++) {\n        if (i > 0) printf(" ");\n        printf("%d", b[i]);\n    }\n    printf("\\n");\n\n    return 0;\n}\n',
        explanationEn: 'A second array is independent storage; assignment copies the number, not a link.',
        explanationHi: 'doosra array alag dabba; value copy hoti, link nahi.',
      },
      edgeCases: [],
      tags: ['arrays', 'copy'],
    },
    {
      id: 'c-arrays-1d-l1-07-square-sum',
      title: 'Square Sum',
      level: 1,
      seq: 7,
      type: 'coding',
      objective: 'Accumulate a computed value per element.',
      concept: 'a[i] * a[i] squares each element; summing the squares needs a wide-enough int.',
      statement: `Read n (1-100), then n integers. Print the sum of their squares.

Output: SqSum: <value>

Example: 3 1 2 3 -> SqSum: 14 (1 + 4 + 9).`,
      inputFormat: 'One line: n followed by n integers.',
      outputFormat: 'One SqSum: line.',
      constraints: '1 <= n <= 100; values -100..100',
      complexity: 'O(n)',
      starterBody: '    int n, a[100];\n    scanf("%d", &n);\n\n    /* TODO: sum a[i] * a[i] */\n',
      examples: [
        { input: '3 1 2 3', output: 'SqSum: 14', explanation: 'One plus four plus nine.' },
      ],
      tests: [
        { input: '3 1 2 3', output: 'SqSum: 14', hidden: false },
        { input: '1 5', output: 'SqSum: 25', hidden: true },
        { input: '4 -2 2 -3 3', output: 'SqSum: 26', hidden: true },
        { input: '2 10 0', output: 'SqSum: 100', hidden: true },
      ],
      hints: [
        'Squares are never negative, even for negative inputs.',
        'Accumulate into an int; constraints keep it below overflow.',
        'Use a[i] * a[i], not a[i] * 2.',
      ],
      solution: {
        code: '#include <stdio.h>\n\nint main(void) {\n    int n, a[100];\n    scanf("%d", &n);\n\n    int sum = 0;\n    for (int i = 0; i < n; i++) {\n        scanf("%d", &a[i]);\n        sum += a[i] * a[i];\n    }\n\n    printf("SqSum: %d\\n", sum);\n\n    return 0;\n}\n',
        explanationEn: 'Element-wise transforms are just expressions inside the loop body.',
        explanationHi: 'har element ka square; jodte jao.',
      },
      edgeCases: [],
      tags: ['arrays', 'sum'],
    },
    {
      id: 'c-arrays-1d-l1-08-capacity-check',
      title: 'Capacity Check',
      level: 1,
      seq: 8,
      type: 'coding',
      objective: 'Distinguish array capacity from element count.',
      concept: 'sizeof(a) / sizeof(a[0]) is the declared capacity (10 here), while n is how many slots are filled.',
      statement: `Declare int a[10]; read n (1-10) and n values into it. Print:
Capacity: 10 Count: <n>

using sizeof(a) / sizeof(a[0]) for the capacity.

Example: 3 1 2 3 prints Capacity: 10 Count: 3.`,
      inputFormat: 'One line: n followed by n integers.',
      outputFormat: 'One Capacity/Count line.',
      constraints: '1 <= n <= 10',
      complexity: 'O(n)',
      starterBody: '    int n, a[10];\n    scanf("%d", &n);\n\n    /* TODO: fill a; print sizeof(a)/sizeof(a[0]) and n */\n',
      examples: [
        { input: '3 1 2 3', output: 'Capacity: 10 Count: 3', explanation: 'Three slots used out of ten.' },
      ],
      tests: [
        { input: '3 1 2 3', output: 'Capacity: 10 Count: 3', hidden: false },
        { input: '1 9', output: 'Capacity: 10 Count: 1', hidden: true },
        { input: '10 1 2 3 4 5 6 7 8 9 10', output: 'Capacity: 10 Count: 10', hidden: true },
        { input: '5 5 4 3 2 1', output: 'Capacity: 10 Count: 5', hidden: true },
      ],
      hints: [
        'sizeof(a) is the whole array in bytes; sizeof(a[0]) is one element.',
        'Dividing them gives the DECLARED size, not the number of values read.',
        'Cast to int when printing with %d.',
      ],
      solution: {
        code: '#include <stdio.h>\n\nint main(void) {\n    int n, a[10];\n    scanf("%d", &n);\n\n    for (int i = 0; i < n; i++) {\n        scanf("%d", &a[i]);\n    }\n\n    int capacity = (int)(sizeof(a) / sizeof(a[0]));\n    printf("Capacity: %d Count: %d\\n", capacity, n);\n\n    return 0;\n}\n',
        explanationEn: 'C arrays do not remember how many slots you filled; capacity and count are different numbers.',
        explanationHi: 'array ko yaad nahi kitne bhare; capacity aur count alag.',
      },
      edgeCases: [],
      tags: ['arrays', 'sizeof'],
    },
    {
      id: 'c-arrays-1d-l2-01-running-sums',
      title: 'Running Sums',
      level: 2,
      seq: 9,
      type: 'coding',
      objective: 'Build prefix sums in a second array.',
      concept: 'prefix[i] = prefix[i-1] + a[i], with prefix[0] = a[0].',
      statement: `Read n (1-100), then n integers. Print the running (prefix) sums: after reading each element, show the total so far.

Example: 4 1 2 3 4 -> 1 3 6 10.`,
      inputFormat: 'One line: n followed by n integers.',
      outputFormat: 'One line of n space-separated sums.',
      constraints: '1 <= n <= 100; values -1000..1000',
      complexity: 'O(n)',
      starterBody: '    int n, a[100], prefix[100];\n    scanf("%d", &n);\n\n    /* TODO: prefix[0] = a[0]; prefix[i] = prefix[i-1] + a[i] */\n',
      examples: [
        { input: '4 1 2 3 4', output: '1 3 6 10', explanation: 'Each value adds onto the previous total.' },
      ],
      tests: [
        { input: '4 1 2 3 4', output: '1 3 6 10', hidden: false },
        { input: '1 5', output: '5', hidden: true },
        { input: '3 -1 2 -3', output: '-1 1 -2', hidden: true },
        { input: '5 10 -10 10 -10 10', output: '10 0 10 0 10', hidden: true },
      ],
      hints: [
        'Handle i = 0 separately, or start prefix[0] directly.',
        'prefix[i - 1] is the sum of everything before i.',
        'The last prefix is the total of the whole array.',
      ],
      solution: {
        code: '#include <stdio.h>\n\nint main(void) {\n    int n, a[100], prefix[100];\n    scanf("%d", &n);\n\n    for (int i = 0; i < n; i++) {\n        scanf("%d", &a[i]);\n    }\n\n    prefix[0] = a[0];\n    for (int i = 1; i < n; i++) {\n        prefix[i] = prefix[i - 1] + a[i];\n    }\n\n    for (int i = 0; i < n; i++) {\n        if (i > 0) printf(" ");\n        printf("%d", prefix[i]);\n    }\n    printf("\\n");\n\n    return 0;\n}\n',
        explanationEn: 'Prefix sums trade memory for speed: any range sum becomes one subtraction.',
        explanationHi: 'prefix array se range sum ek ghatav me; memory ka badla speed.',
      },
      edgeCases: [],
      tags: ['arrays', 'prefix'],
    },
    {
      id: 'c-arrays-1d-l2-02-above-average',
      title: 'Above Average',
      level: 2,
      seq: 10,
      type: 'coding',
      objective: 'Use a double threshold after one pass.',
      concept: 'Sum in an int, divide by (double)n, then a second pass counts strictly greater values.',
      statement: `Read n (1-100), then n integers. Compute their average and count how many values are STRICTLY greater than it.

Output: Above: <count>

Example: 4 2 4 6 8 has average 5.0, so Above: 2.`,
      inputFormat: 'One line: n followed by n integers.',
      outputFormat: 'One Above: line.',
      constraints: '1 <= n <= 100; values -1000..1000',
      complexity: 'O(n)',
      starterBody: '    int n, a[100];\n    scanf("%d", &n);\n\n    /* TODO: sum, average as double, count a[i] > average */\n',
      examples: [
        { input: '4 2 4 6 8', output: 'Above: 2', explanation: 'Six and eight beat the average of five.' },
      ],
      tests: [
        { input: '4 2 4 6 8', output: 'Above: 2', hidden: false },
        { input: '3 1 2 3', output: 'Above: 1', hidden: true },
        { input: '1 7', output: 'Above: 0', hidden: true },
        { input: '5 1 1 1 1 5', output: 'Above: 1', hidden: true },
      ],
      hints: [
        'Divide by (double)n to keep the fractional average.',
        'The comparison is strict: equal values do not count.',
        'A single element is never above its own average.',
      ],
      solution: {
        code: '#include <stdio.h>\n\nint main(void) {\n    int n, a[100];\n    scanf("%d", &n);\n\n    int sum = 0;\n    for (int i = 0; i < n; i++) {\n        scanf("%d", &a[i]);\n        sum += a[i];\n    }\n\n    double avg = sum / (double)n;\n    int count = 0;\n    for (int i = 0; i < n; i++) {\n        if (a[i] > avg) count++;\n    }\n\n    printf("Above: %d\\n", count);\n\n    return 0;\n}\n',
        explanationEn: 'Two passes are unavoidable when the threshold depends on all the data.',
        explanationHi: 'average pehle, phir ginti; do pass lazmi.',
      },
      edgeCases: [],
      tags: ['arrays', 'average'],
    },
    {
      id: 'c-arrays-1d-l2-03-array-palindrome',
      title: 'Array Palindrome',
      level: 2,
      seq: 11,
      type: 'coding',
      objective: 'Compare mirrored index pairs.',
      concept: 'For every i < n/2, a[i] must equal a[n-1-i]; one mismatch is enough to answer Not.',
      statement: `Read n (1-100), then n integers. Decide whether the sequence reads the same forwards and backwards.

Output: Palindrome or Not

Example: 5 1 2 3 2 1 -> Palindrome; 3 1 2 2 -> Not.`,
      inputFormat: 'One line: n followed by n integers.',
      outputFormat: 'One word: Palindrome or Not.',
      constraints: '1 <= n <= 100; values -1000..1000',
      complexity: 'O(n)',
      starterBody: '    int n, a[100];\n    scanf("%d", &n);\n\n    /* TODO: compare a[i] with a[n-1-i] for i < n/2 */\n',
      examples: [
        { input: '5 1 2 3 2 1', output: 'Palindrome', explanation: 'The middle element matches itself.' },
      ],
      tests: [
        { input: '5 1 2 3 2 1', output: 'Palindrome', hidden: false },
        { input: '3 1 2 2', output: 'Not', hidden: true },
        { input: '4 1 2 2 1', output: 'Palindrome', hidden: true },
        { input: '1 9', output: 'Palindrome', hidden: true },
      ],
      hints: [
        'Only half the array needs checking.',
        'The partner index is n - 1 - i.',
        'A single element is trivially a palindrome.',
      ],
      solution: {
        code: '#include <stdio.h>\n\nint main(void) {\n    int n, a[100];\n    scanf("%d", &n);\n\n    for (int i = 0; i < n; i++) {\n        scanf("%d", &a[i]);\n    }\n\n    int ok = 1;\n    for (int i = 0; i < n / 2; i++) {\n        if (a[i] != a[n - 1 - i]) {\n            ok = 0;\n            break;\n        }\n    }\n\n    if (ok) {\n        printf("Palindrome\\n");\n    } else {\n        printf("Not\\n");\n    }\n\n    return 0;\n}\n',
        explanationEn: 'Mirror pairs turn symmetry into a simple index arithmetic check.',
        explanationHi: 'a[i] aur a[n-1-i] ka joda; ek mismatch to Not.',
      },
      edgeCases: [],
      tags: ['arrays', 'palindrome'],
    },
    {
      id: 'c-arrays-1d-l2-04-dot-product',
      title: 'Dot Product',
      level: 2,
      seq: 12,
      type: 'coding',
      objective: 'Combine two arrays index by index.',
      concept: 'The dot product is the sum of a[i] * b[i] over matching indexes.',
      statement: `Read n (1-100), then n values for array a, then n values for array b. Compute their dot product.

Output: Dot: <value>

Example: 3 1 2 3 4 5 6 -> Dot: 32 (4 + 10 + 18).`,
      inputFormat: 'One line: n, then a values, then b values.',
      outputFormat: 'One Dot: line.',
      constraints: '1 <= n <= 100; values -100..100',
      complexity: 'O(n)',
      starterBody: '    int n, a[100], b[100];\n    scanf("%d", &n);\n\n    /* TODO: read a, read b, sum a[i] * b[i] */\n',
      examples: [
        { input: '3 1 2 3 4 5 6', output: 'Dot: 32', explanation: 'One times four, two times five, three times six.' },
      ],
      tests: [
        { input: '3 1 2 3 4 5 6', output: 'Dot: 32', hidden: false },
        { input: '1 2 3', output: 'Dot: 6', hidden: true },
        { input: '2 -1 2 3 4', output: 'Dot: 5', hidden: true },
        { input: '4 1 1 1 1 1 1 1 1', output: 'Dot: 4', hidden: true },
      ],
      hints: [
        'All of a comes first, then all of b.',
        'Use two separate read loops.',
        'The result can be negative when signs differ.',
      ],
      solution: {
        code: '#include <stdio.h>\n\nint main(void) {\n    int n, a[100], b[100];\n    scanf("%d", &n);\n\n    for (int i = 0; i < n; i++) {\n        scanf("%d", &a[i]);\n    }\n    for (int i = 0; i < n; i++) {\n        scanf("%d", &b[i]);\n    }\n\n    int dot = 0;\n    for (int i = 0; i < n; i++) {\n        dot += a[i] * b[i];\n    }\n\n    printf("Dot: %d\\n", dot);\n\n    return 0;\n}\n',
        explanationEn: 'Positional alignment is the contract: same index means paired values.',
        explanationHi: 'same index ka matlab jodi; guna karke jodo.',
      },
      edgeCases: [],
      tags: ['arrays', 'dot'],
    },
    {
      id: 'c-arrays-1d-l2-05-shared-values',
      title: 'Shared Values',
      level: 2,
      seq: 13,
      type: 'coding',
      objective: 'Search one array from another.',
      concept: 'For each value of a, scan b; count the position in a when any b[j] matches.',
      statement: `Read n (1-100), then n values of array a, then n values of array b. Count how many POSITIONS in a contain a value that appears somewhere in b (duplicates in a count per position).

Output: Shared: <count>

Example: 3 1 2 3 2 3 4 -> a = [1,2,3], b = [2,3,4]; positions 2 and 3 match -> Shared: 2.`,
      inputFormat: 'One line: n, then a values, then b values.',
      outputFormat: 'One Shared: line.',
      constraints: '1 <= n <= 100; values -100..100',
      complexity: 'O(n^2)',
      starterBody: '    int n, a[100], b[100];\n    scanf("%d", &n);\n\n    /* TODO: for each a[i], scan b for a match */\n',
      examples: [
        { input: '3 1 2 3 2 3 4', output: 'Shared: 2', explanation: 'Only one and four are absent from the other array.' },
      ],
      tests: [
        { input: '3 1 2 3 2 3 4', output: 'Shared: 2', hidden: false },
        { input: '4 1 1 2 2 1 2 3 4', output: 'Shared: 4', hidden: true },
        { input: '2 5 6 7 8', output: 'Shared: 0', hidden: true },
        { input: '1 9 9', output: 'Shared: 1', hidden: true },
      ],
      hints: [
        'Use a found flag for each position of a.',
        'The inner loop can stop as soon as a match is found.',
        'Each position of a counts at most once, even if b contains repeats.',
      ],
      solution: {
        code: '#include <stdio.h>\n\nint main(void) {\n    int n, a[100], b[100];\n    scanf("%d", &n);\n\n    for (int i = 0; i < n; i++) {\n        scanf("%d", &a[i]);\n    }\n    for (int i = 0; i < n; i++) {\n        scanf("%d", &b[i]);\n    }\n\n    int count = 0;\n    for (int i = 0; i < n; i++) {\n        int found = 0;\n        for (int j = 0; j < n; j++) {\n            if (a[i] == b[j]) {\n                found = 1;\n                break;\n            }\n        }\n        if (found) count++;\n    }\n\n    printf("Shared: %d\\n", count);\n\n    return 0;\n}\n',
        explanationEn: 'Membership is a nested-loop search when the array is unsorted - O(n) per query.',
        explanationHi: 'bina sort ke dhoondhna nested loop; har query O(n).',
      },
      edgeCases: [],
      tags: ['arrays', 'search'],
    },
    {
      id: 'c-arrays-1d-l2-06-reverse-evens',
      title: 'Reverse Evens',
      level: 2,
      seq: 14,
      type: 'coding',
      objective: 'Swap selected positions in place.',
      concept: 'Two pointers walking the EVEN indexes toward each other reverse that subsequence without touching odd indexes.',
      statement: `Read n (1-100), then n integers. Reverse ONLY the elements at even indexes (0, 2, 4 ...) in place, leaving odd indexes untouched. Print the result.

Example: 5 1 2 3 4 5 -> 5 2 3 4 1 (even positions 1 and 5 swap).`,
      inputFormat: 'One line: n followed by n integers.',
      outputFormat: 'One line of space-separated values.',
      constraints: '1 <= n <= 100; values -1000..1000',
      complexity: 'O(n)',
      starterBody: '    int n, a[100];\n    scanf("%d", &n);\n\n    /* TODO: two even indexes moving inward, swap */\n',
      examples: [
        { input: '5 1 2 3 4 5', output: '5 2 3 4 1', explanation: 'The inner 3 at index two stays put.' },
      ],
      tests: [
        { input: '5 1 2 3 4 5', output: '5 2 3 4 1', hidden: false },
        { input: '6 1 2 3 4 5 6', output: '5 2 3 4 1 6', hidden: true },
        { input: '1 9', output: '9', hidden: true },
        { input: '4 10 20 30 40', output: '30 20 10 40', hidden: true },
      ],
      hints: [
        'Left starts at 0; right starts at n-1 when n is odd, n-2 when n is even.',
        'Both pointers move by 2 each swap.',
        'The loop continues while left < right.',
      ],
      solution: {
        code: '#include <stdio.h>\n\nint main(void) {\n    int n, a[100];\n    scanf("%d", &n);\n\n    for (int i = 0; i < n; i++) {\n        scanf("%d", &a[i]);\n    }\n\n    int left = 0;\n    int right = (n % 2 == 0) ? n - 2 : n - 1;\n    while (left < right) {\n        int t = a[left];\n        a[left] = a[right];\n        a[right] = t;\n        left += 2;\n        right -= 2;\n    }\n\n    for (int i = 0; i < n; i++) {\n        if (i > 0) printf(" ");\n        printf("%d", a[i]);\n    }\n    printf("\\n");\n\n    return 0;\n}\n',
        explanationEn: 'In-place reversal generalizes: choose the positions, then walk two indexes inward.',
        explanationHi: 'in-place reverse ka pattern: do pointer andar ki taraf.',
      },
      edgeCases: [],
      tags: ['arrays', 'in-place'],
    },
    {
      id: 'c-arrays-1d-l2-07-local-peaks',
      title: 'Local Peaks',
      level: 2,
      seq: 15,
      type: 'coding',
      objective: 'Detect strict local maxima.',
      concept: 'An interior element is a peak when it is strictly greater than both neighbours; ends cannot be peaks.',
      statement: `Read n (1-100), then n integers. Count local peaks: interior positions i (0 < i < n-1) where a[i] > a[i-1] AND a[i] > a[i+1].

Output: Peaks: <count>

Example: 5 2 9 1 8 2 -> Peaks: 2.`,
      inputFormat: 'One line: n followed by n integers.',
      outputFormat: 'One Peaks: line.',
      constraints: '1 <= n <= 100; values -1000..1000',
      complexity: 'O(n)',
      starterBody: '    int n, a[100];\n    scanf("%d", &n);\n\n    /* TODO: interior positions only; strict on both sides */\n',
      examples: [
        { input: '5 2 9 1 8 2', output: 'Peaks: 2', explanation: 'Nine and eight are higher than both neighbours.' },
      ],
      tests: [
        { input: '5 2 9 1 8 2', output: 'Peaks: 2', hidden: false },
        { input: '3 1 2 3', output: 'Peaks: 0', hidden: true },
        { input: '1 5', output: 'Peaks: 0', hidden: true },
        { input: '4 3 1 2 3', output: 'Peaks: 0', hidden: true },
      ],
      hints: [
        'Start the loop at 1 and stop before n-1.',
        'Both comparisons must be strict: equal neighbours are not peaks.',
        'Arrays shorter than three have no interior positions.',
      ],
      solution: {
        code: '#include <stdio.h>\n\nint main(void) {\n    int n, a[100];\n    scanf("%d", &n);\n\n    for (int i = 0; i < n; i++) {\n        scanf("%d", &a[i]);\n    }\n\n    int peaks = 0;\n    for (int i = 1; i < n - 1; i++) {\n        if (a[i] > a[i - 1] && a[i] > a[i + 1]) {\n            peaks++;\n        }\n    }\n\n    printf("Peaks: %d\\n", peaks);\n\n    return 0;\n}\n',
        explanationEn: 'Neighbour checks need bounds care: the ends have only one neighbour each.',
        explanationHi: 'kinaron ke paas ek hi padosi; isliye 1 se n-2 tak.',
      },
      edgeCases: [],
      tags: ['arrays', 'scan'],
    },
    {
      id: 'c-arrays-1d-l3-01-max-subarray',
      title: 'Best Window',
      level: 3,
      seq: 16,
      type: 'coding',
      objective: 'Run Kadane maximum-subarray scan.',
      concept: 'At each step, either extend the current run or restart at the current value; keep the best seen.',
      statement: `Read n (1-100), then n integers. Find the maximum sum of any NON-EMPTY contiguous subarray.

Output: Best: <sum>

Example: 8 -2 1 -3 4 -1 2 1 -5 -> Best: 6 (the window 4 -1 2 1).`,
      inputFormat: 'One line: n followed by n integers.',
      outputFormat: 'One Best: line.',
      constraints: '1 <= n <= 100; values -100..100',
      complexity: 'O(n)',
      starterBody: '    int n, a[100];\n    scanf("%d", &n);\n\n    /* TODO: current = max(a[i], current + a[i]); best = max(best, current) */\n',
      examples: [
        { input: '8 -2 1 -3 4 -1 2 1 -5', output: 'Best: 6', explanation: 'Restarting at four beats carrying the negative prefix.' },
      ],
      tests: [
        { input: '8 -2 1 -3 4 -1 2 1 -5', output: 'Best: 6', hidden: false },
        { input: '3 -1 -2 -3', output: 'Best: -1', hidden: true },
        { input: '1 5', output: 'Best: 5', hidden: true },
        { input: '4 1 2 3 4', output: 'Best: 10', hidden: true },
      ],
      hints: [
        'Initialize both current and best with a[0], not zero.',
        'When current + a[i] is smaller than a[i], start fresh at a[i].',
        'All-negative inputs still have a best: the least negative element.',
      ],
      solution: {
        code: '#include <stdio.h>\n\nint main(void) {\n    int n, a[100];\n    scanf("%d", &n);\n\n    for (int i = 0; i < n; i++) {\n        scanf("%d", &a[i]);\n    }\n\n    int current = a[0];\n    int best = a[0];\n    for (int i = 1; i < n; i++) {\n        if (current + a[i] > a[i]) {\n            current = current + a[i];\n        } else {\n            current = a[i];\n        }\n        if (current > best) best = current;\n    }\n\n    printf("Best: %d\\n", best);\n\n    return 0;\n}\n',
        explanationEn: 'Kadane works because any best window ending at i is either an extension or a fresh start.',
        explanationHi: 'har i par ya purana jod, ya naya start; jo bada wahi best.',
      },
      edgeCases: [],
      tags: ['arrays', 'kadane'],
    },
    {
      id: 'c-arrays-1d-l3-02-merge-sorted',
      title: 'Merge Sorted',
      level: 3,
      seq: 17,
      type: 'coding',
      objective: 'Merge two sorted arrays with two pointers.',
      concept: 'Compare the current heads of both arrays, output the smaller, and advance only that pointer.',
      statement: `Read n and n sorted integers, then m and m sorted integers (one line, n first). Merge them into one sorted sequence.

Output: the merged values separated by single spaces.

Example: 3 1 3 5 4 2 4 6 8 -> 1 2 3 4 5 6 8.`,
      inputFormat: 'One line: n, n values, m, m values.',
      outputFormat: 'One line of merged values.',
      constraints: '1 <= n, m <= 100; values -1000..1000; both parts sorted ascending',
      complexity: 'O(n + m)',
      starterBody: '    int n, a[100], m, b[100];\n    scanf("%d", &n);\n\n    /* TODO: read a, read m, read b, merge with two pointers */\n',
      examples: [
        { input: '3 1 3 5 4 2 4 6 8', output: '1 2 3 4 5 6 8', explanation: 'Pointers advance only on the chosen value.' },
      ],
      tests: [
        { input: '3 1 3 5 4 2 4 6 8', output: '1 2 3 4 5 6 8', hidden: false },
        { input: '2 1 2 2 3 4', output: '1 2 3 4', hidden: true },
        { input: '3 1 2 3 1 4', output: '1 2 3 4', hidden: true },
        { input: '1 5 1 6', output: '5 6', hidden: true },
      ],
      hints: [
        'The first scanf after reading a is m, then b follows.',
        'While both pointers are in range, append the smaller head.',
        'After one side runs out, copy the rest of the other side.',
      ],
      solution: {
        code: '#include <stdio.h>\n\nint main(void) {\n    int n, a[100], m, b[100];\n    scanf("%d", &n);\n    for (int i = 0; i < n; i++) {\n        scanf("%d", &a[i]);\n    }\n    scanf("%d", &m);\n    for (int i = 0; i < m; i++) {\n        scanf("%d", &b[i]);\n    }\n\n    int i = 0, j = 0, first = 1;\n    while (i < n && j < m) {\n        int value;\n        if (a[i] <= b[j]) {\n            value = a[i];\n            i++;\n        } else {\n            value = b[j];\n            j++;\n        }\n        if (!first) printf(" ");\n        printf("%d", value);\n        first = 0;\n    }\n    while (i < n) {\n        if (!first) printf(" ");\n        printf("%d", a[i]);\n        first = 0;\n        i++;\n    }\n    while (j < m) {\n        if (!first) printf(" ");\n        printf("%d", b[j]);\n        first = 0;\n        j++;\n    }\n    printf("\\n");\n\n    return 0;\n}\n',
        explanationEn: 'Merge is the core of merge sort; two pointers guarantee linear time.',
        explanationHi: 'do pointer, chhota pehle; merge sort ka dil.',
      },
      edgeCases: [],
      tags: ['arrays', 'merge'],
    },
    {
      id: 'c-arrays-1d-l3-03-distinct-count',
      title: 'Distinct Count',
      level: 3,
      seq: 18,
      type: 'coding',
      objective: 'Count unique values without sorting.',
      concept: 'A value is new when no earlier position holds the same value; nested scans keep the order intact.',
      statement: `Read n (1-100), then n integers. Count how many DISTINCT values the array contains, without sorting.

Output: Distinct: <count>

Example: 6 1 2 1 3 2 4 -> Distinct: 4.`,
      inputFormat: 'One line: n followed by n integers.',
      outputFormat: 'One Distinct: line.',
      constraints: '1 <= n <= 100; values -1000..1000',
      complexity: 'O(n^2)',
      starterBody: '    int n, a[100];\n    scanf("%d", &n);\n\n    /* TODO: for each i, check whether a[i] appeared before */\n',
      examples: [
        { input: '6 1 2 1 3 2 4', output: 'Distinct: 4', explanation: 'The set is 1, 2, 3 and 4.' },
      ],
      tests: [
        { input: '6 1 2 1 3 2 4', output: 'Distinct: 4', hidden: false },
        { input: '1 7', output: 'Distinct: 1', hidden: true },
        { input: '4 5 5 5 5', output: 'Distinct: 1', hidden: true },
        { input: '5 -1 0 -1 0 1', output: 'Distinct: 3', hidden: true },
      ],
      hints: [
        'For position i, scan j from 0 to i-1.',
        'If a match is found, a[i] is a repeat - skip counting it.',
        'Do not modify the array; the task forbids sorting.',
      ],
      solution: {
        code: '#include <stdio.h>\n\nint main(void) {\n    int n, a[100];\n    scanf("%d", &n);\n\n    for (int i = 0; i < n; i++) {\n        scanf("%d", &a[i]);\n    }\n\n    int distinct = 0;\n    for (int i = 0; i < n; i++) {\n        int seen = 0;\n        for (int j = 0; j < i; j++) {\n            if (a[j] == a[i]) {\n                seen = 1;\n                break;\n            }\n        }\n        if (!seen) distinct++;\n    }\n\n    printf("Distinct: %d\\n", distinct);\n\n    return 0;\n}\n',
        explanationEn: 'Looking backwards only at earlier positions is what makes each distinct value count exactly once.',
        explanationHi: 'peeche dekhna hi kaafi; pehli baar wala hi gine.',
      },
      edgeCases: [],
      tags: ['arrays', 'distinct'],
    },
    {
      id: 'c-arrays-1d-l3-04-inversions',
      title: 'Inversions',
      level: 3,
      seq: 19,
      type: 'coding',
      objective: 'Count out-of-order pairs.',
      concept: 'An inversion is a pair i < j with a[i] > a[j]; nested loops count all pairs in O(n^2).',
      statement: `Read n (1-100), then n integers. Count inversions: pairs of positions (i, j) with i < j but a[i] > a[j].

Output: Inversions: <count>

Example: 4 2 4 1 3 -> Inversions: 3 ((2,1), (4,1), (4,3)).`,
      inputFormat: 'One line: n followed by n integers.',
      outputFormat: 'One Inversions: line.',
      constraints: '1 <= n <= 100; values -1000..1000',
      complexity: 'O(n^2)',
      starterBody: '    int n, a[100];\n    scanf("%d", &n);\n\n    /* TODO: nested i < j checks with a[i] > a[j] */\n',
      examples: [
        { input: '4 2 4 1 3', output: 'Inversions: 3', explanation: 'Two and four both jump over one; four jumps over three.' },
      ],
      tests: [
        { input: '4 2 4 1 3', output: 'Inversions: 3', hidden: false },
        { input: '3 3 2 1', output: 'Inversions: 3', hidden: true },
        { input: '1 5', output: 'Inversions: 0', hidden: true },
        { input: '5 1 2 3 4 5', output: 'Inversions: 0', hidden: true },
      ],
      hints: [
        'The outer loop is i, the inner loop starts at i+1.',
        'Count when a[i] > a[j]; equal values are not inversions.',
        'A sorted array has zero inversions; a reversed array has n(n-1)/2.',
      ],
      solution: {
        code: '#include <stdio.h>\n\nint main(void) {\n    int n, a[100];\n    scanf("%d", &n);\n\n    for (int i = 0; i < n; i++) {\n        scanf("%d", &a[i]);\n    }\n\n    int count = 0;\n    for (int i = 0; i < n; i++) {\n        for (int j = i + 1; j < n; j++) {\n            if (a[i] > a[j]) {\n                count++;\n            }\n        }\n    }\n\n    printf("Inversions: %d\\n", count);\n\n    return 0;\n}\n',
        explanationEn: 'Inversion counting measures how far an array is from sorted; merge sort can do it in O(n log n).',
        explanationHi: 'kitna unsorted hai uska naap; nested loop se seedha.',
      },
      edgeCases: [],
      tags: ['arrays', 'pairs'],
    },
    {
      id: 'c-arrays-1d-l3-05-equilibrium',
      title: 'Equilibrium Index',
      level: 3,
      seq: 20,
      type: 'coding',
      objective: 'Find an index whose left and right sums match.',
      concept: 'Track the left sum while the total is known; the right sum is total - left - a[i].',
      statement: `Read n (1-100), then n integers. Find the FIRST equilibrium index: an index i where the sum of elements before it equals the sum of elements after it.

Output: Equilibrium: <i>, or Equilibrium: -1 if none exists.

Example: 5 1 2 3 2 1 -> Equilibrium: 2 (left 1+2 = 3, right 2+1 = 3).`,
      inputFormat: 'One line: n followed by n integers.',
      outputFormat: 'One Equilibrium: line.',
      constraints: '1 <= n <= 100; values -1000..1000',
      complexity: 'O(n)',
      starterBody: '    int n, a[100];\n    scanf("%d", &n);\n\n    /* TODO: total, left running; right = total - left - a[i] */\n',
      examples: [
        { input: '5 1 2 3 2 1', output: 'Equilibrium: 2', explanation: 'Index two splits three and three.' },
      ],
      tests: [
        { input: '5 1 2 3 2 1', output: 'Equilibrium: 2', hidden: false },
        { input: '3 1 2 1', output: 'Equilibrium: 1', hidden: true },
        { input: '1 5', output: 'Equilibrium: 0', hidden: true },
        { input: '4 1 2 3 4', output: 'Equilibrium: -1', hidden: true },
      ],
      hints: [
        'Compute the total in the first pass.',
        'At index i, left is the sum so far; right is total - left - a[i].',
        'Return immediately on the first match; single elements are always balanced.',
      ],
      solution: {
        code: '#include <stdio.h>\n\nint main(void) {\n    int n, a[100];\n    scanf("%d", &n);\n\n    int total = 0;\n    for (int i = 0; i < n; i++) {\n        scanf("%d", &a[i]);\n        total += a[i];\n    }\n\n    int left = 0;\n    int answer = -1;\n    for (int i = 0; i < n; i++) {\n        int right = total - left - a[i];\n        if (left == right) {\n            answer = i;\n            break;\n        }\n        left += a[i];\n    }\n\n    printf("Equilibrium: %d\\n", answer);\n\n    return 0;\n}\n',
        explanationEn: 'Running sums let each candidate index be checked in O(1) after one total pass.',
        explanationHi: 'total pehle, phir left badhta; right nikalna aasan.',
      },
      edgeCases: [],
      tags: ['arrays', 'prefix'],
    },
  ],
};
