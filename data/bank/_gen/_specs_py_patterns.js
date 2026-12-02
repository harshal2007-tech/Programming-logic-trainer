'use strict';
/* py-patterns specs — Python topic 8 of 14.
   Backtick template literals carry real newlines; no \n escape discipline.
   Never put a backtick or ${ inside content.
   All shapes deliberately DIFFER from the Java patterns topic (square grid, right/inverted
   triangle, counting/repeated/descending rows, rectangle, hash grid, diagonal, pyramids,
   number pyramid, hollow square, number grid, binary parity triangle, diamond, palindrome
   rows, Floyd, Pascal, hollow diamond). */

module.exports = {
  language: 'python',
  topic: {
    id: 'py-patterns',
    name: 'Patterns',
    description: 'Nested-loop visual patterns in Python: row-parity symbols, step-2 star staircases, anti-diagonals, letter checkerboards, widening star pairs, hash waves, labeled rows, alternating symbol chains, Z and X shapes, right-aligned triangles, product grids mod 10, hourglasses, snake-ordered number grids, plus shapes, ring squares, framed crosses, multiples triangles, coordinate-sum grids and input-driven histograms.',
    sort_order: 8,
  },
  questions: [
    {
      id: 'py-patterns-l1-01-star-hash-rows',
      title: 'Star And Hash Rows',
      level: 1,
      seq: 1,
      type: 'coding',
      objective: 'Swap the row symbol based on row parity.',
      concept: 'Odd rows (1-based) use *, even rows use #; the symbol repeats n times per row.',
      statement: `Read n (1-10). Print n rows of n repeated symbols: row 1, 3, 5 ... use *; row 2, 4, 6 ... use #.

Example n = 3: row 1 ***, row 2 ###, row 3 ***.`,
      inputFormat: 'One integer.',
      outputFormat: 'n rows of n symbols.',
      constraints: '1 to 10',
      complexity: 'O(n^2)',
      starterBody: `n = int(input())
# TODO: for each row 1..n pick * for odd rows, # for even rows, repeat n times
`,
      examples: [
        { input: '3', output: '***\n###\n***', explanation: 'Rows alternate symbols; every row has length n.' },
      ],
      tests: [
        { input: '3', output: '***\n###\n***', hidden: false },
        { input: '1', output: '*', hidden: true },
        { input: '5', output: '*****\n#####\n*****\n#####\n*****', hidden: true },
        { input: '4', output: '****\n####\n****\n####', hidden: true },
      ],
      hints: [
        "'*' * n builds the whole row in one expression.",
        'A row is odd when i % 2 == 1 (1-based counting).',
        'Rows and columns use the same n here.',
      ],
      solution: {
        code: `n = int(input())
for i in range(1, n + 1):
    ch = '*' if i % 2 == 1 else '#'
    print(ch * n)`,
        explanationEn: 'The conditional expression picks the row character; string multiplication repeats it n times per line.',
        explanationHi: 'Row parity se symbol; string * n se poori line.',
      },
      edgeCases: [],
      tags: ['patterns', 'nested-loops'],
    },
    {
      id: 'py-patterns-l1-02-step2-stairs',
      title: 'Step-Two Staircase',
      level: 1,
      seq: 2,
      type: 'coding',
      objective: 'Print star rows whose lengths jump by 2.',
      concept: 'Row i (1-based) holds 2i - 1 stars, left-aligned with no padding.',
      statement: `Read n (1-10). Print n rows, left-aligned WITHOUT leading spaces: row 1 has 1 star, row 2 has 3 stars, row 3 has 5 stars, ... row n has 2n-1 stars.

Example n = 3: *, ***, *****.`,
      inputFormat: 'One integer.',
      outputFormat: 'n rows of growing odd star counts.',
      constraints: '1 to 10',
      complexity: 'O(n^2)',
      starterBody: `n = int(input())
# TODO: row i has 2*i - 1 stars, printed left-aligned
`,
      examples: [
        { input: '3', output: '*\n***\n*****', explanation: 'Star counts 1, 3, 5 with no padding spaces.' },
      ],
      tests: [
        { input: '3', output: '*\n***\n*****', hidden: false },
        { input: '1', output: '*', hidden: true },
        { input: '4', output: '*\n***\n*****\n*******', hidden: true },
        { input: '5', output: '*\n***\n*****\n*******\n*********', hidden: true },
      ],
      hints: [
        "The row string is '*' * (2 * i - 1).",
        'Unlike a centered pyramid there are NO leading spaces here.',
        'Counts hop by two: 1, 3, 5, 7.',
      ],
      solution: {
        code: `n = int(input())
for i in range(1, n + 1):
    print('*' * (2 * i - 1))`,
        explanationEn: 'One star-count formula per row and string multiplication make the staircase a two-liner loop.',
        explanationHi: '2i-1 stars per row; padding nahi, left aligned.',
      },
      edgeCases: [],
      tags: ['patterns', 'triangle'],
    },
    {
      id: 'py-patterns-l1-03-anti-diagonal',
      title: 'Backward Diagonal',
      level: 1,
      seq: 3,
      type: 'coding',
      objective: 'March a lone star from the RIGHT edge to the LEFT.',
      concept: 'Row i (0-based) holds (n - 1 - i) spaces and then one star.',
      statement: `Read n (1-10). Print an anti-diagonal: row 0 starts with (n-1) spaces then a star; each next row has one fewer leading space; the last row is just a star.

Example n = 4: the star starts in column 3 and moves left each row.`,
      inputFormat: 'One integer.',
      outputFormat: 'n rows with a moving star.',
      constraints: '1 to 10',
      complexity: 'O(n)',
      starterBody: `n = int(input())
# TODO: row i (0-based): (n - 1 - i) spaces then one star
`,
      examples: [
        { input: '4', output: '   *\n  *\n *\n*', explanation: 'Leading spaces shrink 3, 2, 1, 0.' },
      ],
      tests: [
        { input: '4', output: '   *\n  *\n *\n*', hidden: false },
        { input: '1', output: '*', hidden: true },
        { input: '3', output: '  *\n *\n*', hidden: true },
        { input: '5', output: '    *\n   *\n  *\n *\n*', hidden: true },
      ],
      hints: [
        "The space prefix is ' ' * (n - 1 - i).",
        'Spaces are LEADING only - never after the star.',
        'The final row (i = n-1) has zero spaces.',
      ],
      solution: {
        code: `n = int(input())
for i in range(n):
    print(' ' * (n - 1 - i) + '*')`,
        explanationEn: 'The mirrored diagonal: the space count derives straight from the row index by subtraction.',
        explanationHi: 'Right se left shift: (n-1-i) spaces + star.',
      },
      edgeCases: [],
      tags: ['patterns', 'spaces'],
    },
    {
      id: 'py-patterns-l1-04-letter-checkerboard',
      title: 'Letter Checkerboard',
      level: 1,
      seq: 4,
      type: 'coding',
      objective: 'Fill a square with two symbols by cell parity.',
      concept: 'Cell (i, j) 0-based shows * when (i + j) is even and # when odd, concatenation with no separators.',
      statement: `Read n (1-10). Print an n by n grid where the cell at row i, column j (both 0-based) is * when (i + j) % 2 == 0, otherwise #. Symbols sit directly side by side.

Example n = 2: row 0 '*#', row 1 '#*'.`,
      inputFormat: 'One integer.',
      outputFormat: 'n rows of n alternating symbols.',
      constraints: '1 to 10',
      complexity: 'O(n^2)',
      starterBody: `n = int(input())
# TODO: cell = '*' when (i + j) % 2 == 0 else '#'
`,
      examples: [
        { input: '2', output: '*#\n#*', explanation: 'Two-by-two alternating block.' },
      ],
      tests: [
        { input: '2', output: '*#\n#*', hidden: false },
        { input: '1', output: '*', hidden: true },
        { input: '3', output: '*#*\n#*#\n*#*', hidden: true },
        { input: '4', output: '*#*#\n#*#*\n*#*#\n#*#*', hidden: true },
      ],
      hints: [
        'Build each row as a string in an inner loop, or join cell decisions.',
        'Row 1 flips the symbols because (i + j) parity flips.',
        'No spaces ever appear between symbols - pure concatenation.',
      ],
      solution: {
        code: `n = int(input())
for i in range(n):
    row = ''
    for j in range(n):
        row += '*' if (i + j) % 2 == 0 else '#'
    print(row)`,
        explanationEn: 'A per-cell decision accumulates into the row string; the parity formula automates every alternation.',
        explanationHi: 'Cell decision string me jodte jao; (i+j) even par * warna #.',
      },
      edgeCases: [],
      tags: ['patterns', 'parity'],
    },
    {
      id: 'py-patterns-l1-05-widening-twins',
      title: 'Widening Twins',
      level: 1,
      seq: 5,
      type: 'coding',
      objective: 'Separate two stars by a growing gap.',
      concept: 'Row i (0-based) is star, then i spaces, then star.',
      statement: `Read n (1-10). Print n rows: each row has a * at both ends with (row number) spaces between them. Row 0 has zero spaces (**), row 1 has one space, ... row n-1 has (n-1) spaces.

Example n = 3: **, * *, *  *.`,
      inputFormat: 'One integer.',
      outputFormat: 'n rows of paired stars.',
      constraints: '1 to 10',
      complexity: 'O(n)',
      starterBody: `n = int(input())
# TODO: row i (0-based): star, i spaces, star
`,
      examples: [
        { input: '3', output: '**\n* *\n*  *', explanation: 'The gap grows by one each row.' },
      ],
      tests: [
        { input: '3', output: '**\n* *\n*  *', hidden: false },
        { input: '1', output: '**', hidden: true },
        { input: '4', output: '**\n* *\n*  *\n*   *', hidden: true },
        { input: '5', output: '**\n* *\n*  *\n*   *\n*    *', hidden: true },
      ],
      hints: [
        "The middle is ' ' * i squeezed between two stars.",
        'Row 0 is the degenerate pair: ** with no gap.',
        'Only ONE star pair per row - no fill.',
      ],
      solution: {
        code: `n = int(input())
for i in range(n):
    print('*' + ' ' * i + '*')`,
        explanationEn: 'Three concatenation pieces: boundary star, growing gap, boundary star.',
        explanationHi: 'Do * ke beech i spaces; i badhta jaata hai.',
      },
      edgeCases: [],
      tags: ['patterns', 'spaces'],
    },
    {
      id: 'py-patterns-l1-06-hash-wave',
      title: 'Hash Wave',
      level: 1,
      seq: 6,
      type: 'coding',
      objective: 'Grow hashes left while stars shrink right.',
      concept: 'Row i (0-based) is (i + 1) hashes followed by (n - i - 1) stars; the row length stays n.',
      statement: `Read n (1-10). Print n rows of length n: row 0 is one hash followed by (n-1) stars; each next row gains one hash on the left and loses one star on the right; the last row is all hashes.

Example n = 4 starts '#***'.`,
      inputFormat: 'One integer.',
      outputFormat: 'n hash/star rows of length n.',
      constraints: '1 to 10',
      complexity: 'O(n^2)',
      starterBody: `n = int(input())
# TODO: row i (0-based): (i + 1) hashes then (n - i - 1) stars
`,
      examples: [
        { input: '4', output: '#***\n##**\n###*\n####', explanation: 'The hash prefix grows while the star suffix shrinks.' },
      ],
      tests: [
        { input: '4', output: '#***\n##**\n###*\n####', hidden: false },
        { input: '1', output: '#', hidden: true },
        { input: '3', output: '#**\n##*\n###', hidden: true },
        { input: '5', output: '#****\n##***\n###**\n####*\n#####', hidden: true },
      ],
      hints: [
        "Row = '#' * (i + 1) + '*' * (n - i - 1).",
        'Total width is constant n across all rows.',
        'The two segments never mix boundaries.',
      ],
      solution: {
        code: `n = int(input())
for i in range(n):
    print('#' * (i + 1) + '*' * (n - i - 1))`,
        explanationEn: 'Two complementary string multiplications partition each row: growing prefix plus shrinking suffix.',
        explanationHi: 'Aage # badhte, piche * ghat-te; length n fixed.',
      },
      edgeCases: [],
      tags: ['patterns', 'grids'],
    },
    {
      id: 'py-patterns-l1-07-labeled-rows',
      title: 'Labeled Star Rows',
      level: 1,
      seq: 7,
      type: 'coding',
      objective: 'Mix text labels with growth patterns.',
      concept: 'An f-string merges a text prefix and the star triangle suffix per row.',
      statement: `Read n (1-9). Print n lines: line i (1-based) is

Line <i>: <i stars>

Example: Line 3: ***
(exactly that text: the word Line, the number, a colon, ONE space, then i stars).`,
      inputFormat: 'One integer.',
      outputFormat: 'n labeled lines.',
      constraints: '1 to 9',
      complexity: 'O(n^2)',
      starterBody: `n = int(input())
# TODO: Line i: then i stars
`,
      examples: [
        { input: '3', output: 'Line 1: *\nLine 2: **\nLine 3: ***', explanation: 'Label text and star growth ride the same counter.' },
      ],
      tests: [
        { input: '3', output: 'Line 1: *\nLine 2: **\nLine 3: ***', hidden: false },
        { input: '1', output: 'Line 1: *', hidden: true },
        { input: '4', output: 'Line 1: *\nLine 2: **\nLine 3: ***\nLine 4: ****', hidden: true },
        { input: '2', output: 'Line 1: *\nLine 2: **', hidden: true },
      ],
      hints: [
        "The prefix is f\"Line {i}: \" with exactly one space after the colon.",
        "The stars are '*' * i appended in the same f-string.",
        'One line per row, i from 1 to n.',
      ],
      solution: {
        code: `n = int(input())
for i in range(1, n + 1):
    print(f"Line {i}: {'*' * i}")`,
        explanationEn: 'Text and shape share one counter: the f-string renders the label while multiplication renders the row of stars.',
        explanationHi: 'Label + stars ek f-string: Line {i}: {stars}.',
      },
      edgeCases: [],
      tags: ['patterns', 'formatting'],
    },
    {
      id: 'py-patterns-l1-08-plus-minus-row',
      title: 'Alternating Symbols Row',
      level: 1,
      seq: 8,
      type: 'coding',
      objective: 'Print one chain of alternating symbols.',
      concept: 'A single loop builds ONE line, choosing the symbol by index parity.',
      statement: `Read n (1-20). Print ONE line of n symbols alternating between + and - : position 0 (first) is +, position 1 is -, position 2 is +, and so on.

Example n = 5: +-+-+`,
      inputFormat: 'One integer.',
      outputFormat: 'A single alternating line.',
      constraints: '1 to 20',
      complexity: 'O(n)',
      starterBody: `n = int(input())
# TODO: build one string of alternating + and - (start with +), print it
`,
      examples: [
        { input: '5', output: '+-+-+', explanation: 'Odd length ends on a plus.' },
      ],
      tests: [
        { input: '5', output: '+-+-+', hidden: false },
        { input: '1', output: '+', hidden: true },
        { input: '6', output: '+-+-+-', hidden: true },
        { input: '2', output: '+-', hidden: true },
      ],
      hints: [
        'Even positions (0-based) get +; odd get -.',
        'The output is exactly one line with no trailing spaces.',
        'A running string plus a parity if/else is enough - no nested loop.',
      ],
      solution: {
        code: `n = int(input())
out = ''
for i in range(n):
    out += '+' if i % 2 == 0 else '-'
print(out)`,
        explanationEn: 'One loop, one string: the parity test picks between the two symbols as the chain builds.',
        explanationHi: 'Ek hi line: + - + - alternation by index.',
      },
      edgeCases: [],
      tags: ['patterns', 'alternation'],
    },
    {
      id: 'py-patterns-l2-01-z-shape',
      title: 'Z Shape',
      level: 2,
      seq: 9,
      type: 'coding',
      objective: 'Draw a Z: full top, anti-diagonal walk, full bottom.',
      concept: 'Three zones: row 0 full stars; middle rows hold one star marching left; last row full stars.',
      statement: `Read n (3-10). Print a Z built from stars: row 0 and row n-1 are n stars each; each middle row r (0-based) has (n - 1 - r) spaces followed by one star.

Example n = 5:
*****
   *
  *
 *
*****`,
      inputFormat: 'One integer.',
      outputFormat: 'The Z shape.',
      constraints: '3 to 10 (Z needs at least 3 rows)',
      complexity: 'O(n^2)',
      starterBody: `n = int(input())
for r in range(n):
    if r == 0 or r == n - 1:
        # TODO: print the full row of n stars
    else:
        # TODO: middle row: (n - 1 - r) spaces then one star
`,
      examples: [
        { input: '5', output: '*****\n   *\n  *\n *\n*****', explanation: 'The middle star walks left from column 3 to column 1.' },
      ],
      tests: [
        { input: '5', output: '*****\n   *\n  *\n *\n*****', hidden: false },
        { input: '3', output: '***\n *\n***', hidden: true },
        { input: '4', output: '****\n  *\n *\n****', hidden: true },
        { input: '6', output: '******\n    *\n   *\n  *\n *\n******', hidden: true },
      ],
      hints: [
        'Row 0 and row n-1 print n stars; handle them with one condition.',
        'Middle rows reuse the backward-diagonal count (n - 1 - r) spaces.',
        'The middle star never reaches column 0 or column n-1 - those paths belong to the Z terminals.',
      ],
      solution: {
        code: `n = int(input())
for r in range(n):
    if r == 0 or r == n - 1:
        print('*' * n)
    else:
        print(' ' * (n - 1 - r) + '*')`,
        explanationEn: 'The shape decomposes into two full bars and a reverse diagonal; one if statement switches between the two renderings.',
        explanationHi: 'Upar niche full rows; beech me backward diagonal.',
      },
      edgeCases: [],
      tags: ['patterns', 'shapes'],
    },
    {
      id: 'py-patterns-l2-02-x-shape',
      title: 'X Shape',
      level: 2,
      seq: 10,
      type: 'coding',
      objective: 'Cross two diagonals into an X.',
      concept: 'Cell (r, c) 0-based is a star when c == r or c == n - 1 - r, spaces elsewhere.',
      statement: `Read odd n (5 to 9). Print an X: a star appears in row r at BOTH column r and column (n - 1 - r); every other position is a space. Rows are n characters wide.

Example n = 5:
*   *
 * *
  *
 * *
*   *`,
      inputFormat: 'One odd integer.',
      outputFormat: 'The X shape.',
      constraints: '5 to 9, odd only',
      complexity: 'O(n^2)',
      starterBody: `n = int(input())
for r in range(n):
    # TODO: build the row: star when c == r or c == n - 1 - r
`,
      examples: [
        { input: '5', output: '*   *\n * * \n  *  \n * * \n*   *', explanation: 'Two diagonals cross mid-center.' },
      ],
      tests: [
        { input: '5', output: '*   *\n * * \n  *  \n * * \n*   *', hidden: false },
        { input: '7', output: '*     *\n *   * \n  * *  \n   *   \n  * *  \n *   * \n*     *', hidden: true },
        { input: '9', output: '*       *\n *     * \n  *   *  \n   * *   \n    *    \n   * *   \n  *   *  \n *     * \n*       *', hidden: true },
      ],
      hints: [
        'Loop columns 0..n-1 and decide each cell - space or star.',
        'Odd rows below the middle mirror the rows above (symmetry check!).',
        'Row widths are constant n; only internal spaces vary.',
      ],
      solution: {
        code: `n = int(input())
for r in range(n):
    row = ''
    for c in range(n):
        row += '*' if c == r or c == n - 1 - r else ' '
    print(row)`,
        explanationEn: 'Two anti-diagonal predicates OR together; the row builder prints exactly one star-pair per line except at the crossing.',
        explanationHi: 'Do diagonals ka if: c == r ya c == n-1-r; baaki space.',
      },
      edgeCases: [],
      tags: ['patterns', 'shapes', 'cell-based'],
    },
    {
      id: 'py-patterns-l2-03-right-aligned-triangle',
      title: 'Right-Aligned Triangle',
      level: 2,
      seq: 11,
      type: 'coding',
      objective: 'Push the growing triangle to the right edge.',
      concept: 'Row i (1-based) holds (n - i) leading spaces then i stars.',
      statement: `Read n (1-10). Print a right-aligned star triangle: every row is n characters wide, with the stars flush right. Row 1 has one star (n-1 spaces); row n has n stars (0 spaces).

Example n = 4:
   *
  **
 ***
****`,
      inputFormat: 'One integer.',
      outputFormat: 'n right-aligned rows.',
      constraints: '1 to 10',
      complexity: 'O(n^2)',
      starterBody: `n = int(input())
# TODO: row i: (n - i) spaces then i stars
`,
      examples: [
        { input: '4', output: '   *\n  **\n ***\n****', explanation: 'Leading pads 3, 2, 1, 0.' },
      ],
      tests: [
        { input: '4', output: '   *\n  **\n ***\n****', hidden: false },
        { input: '1', output: '*', hidden: true },
        { input: '3', output: '  *\n **\n***', hidden: true },
        { input: '5', output: '    *\n   **\n  ***\n ****\n*****', hidden: true },
      ],
      hints: [
        "The pad is ' ' * (n - i), the stars '*' * i.",
        'All rows share width n - the pad shrinks as the stars grow.',
        'No trailing spaces: the star run ends each row.',
      ],
      solution: {
        code: `n = int(input())
for i in range(1, n + 1):
    print(' ' * (n - i) + '*' * i)`,
        explanationEn: 'Pad-then-grow reverses the visual inertia of the usual left triangle; the same n keeps every line equal width.',
        explanationHi: 'Right side se flush: (n-i) spaces + i stars.',
      },
      edgeCases: [],
      tags: ['patterns', 'triangle', 'spaces'],
    },
    {
      id: 'py-patterns-l2-04-product-grid',
      title: 'Product Grid Mod Ten',
      level: 2,
      seq: 12,
      type: 'coding',
      objective: 'Fill a grid with last digits of row-column products.',
      concept: 'Cell (i, j) 1-based holds (i * j) % 10; concatenated digits, n per row.',
      statement: `Read n (1-9). Print n rows of n concatenated digits; the digit for row i, column j (both 1-based) is (i * j) % 10 (the last digit of the product).

Example n = 4: row 1 is 1 2 3 4 concatenated -> 1234.`,
      inputFormat: 'One integer.',
      outputFormat: 'n rows of n digits.',
      constraints: '1 to 9',
      complexity: 'O(n^2)',
      starterBody: `n = int(input())
# TODO: cell digit = (i * j) % 10
`,
      examples: [
        { input: '4', output: '1234\n2468\n3692\n4826', explanation: 'Row 3 ends with 12 -> digit 2; row 4 with 16 -> digit 6.' },
      ],
      tests: [
        { input: '4', output: '1234\n2468\n3692\n4826', hidden: false },
        { input: '1', output: '1', hidden: true },
        { input: '5', output: '12345\n24680\n36925\n48260\n50505', hidden: true },
        { input: '3', output: '123\n246\n369', hidden: true },
      ],
      hints: [
        'The % 10 trick keeps every cell exactly one digit.',
        'Row 5 of the n=5 case includes products 5, 10, 15, 20, 25 -> digits 5 0 5 0 5.',
        'Digits concatenate with NO separators.',
      ],
      solution: {
        code: `n = int(input())
for i in range(1, n + 1):
    row = ''
    for j in range(1, n + 1):
        row += str((i * j) % 10)
    print(row)`,
        explanationEn: 'The mod-10 rule converts uneven products into uniform single digits, so rows stay aligned without spacing.',
        explanationHi: '(i*j) % 10: last digit; bina space jodkar row banao.',
      },
      edgeCases: [],
      tags: ['patterns', 'grids', 'numbers'],
    },
    {
      id: 'py-patterns-l2-05-hourglass',
      title: 'Hourglass',
      level: 2,
      seq: 13,
      type: 'coding',
      objective: 'Combine inverted pyramid and pyramid sharing the waist.',
      concept: 'Rows 1..n pad left with (i-1) spaces and print 2(n-i+1)-1 stars; then rows k = 1..n-1 climb back out with (n-1-k) pads and (2k+1) stars.',
      statement: `Read n (2-9). Print an hourglass: the top half is an inverted pyramid (row 1: 2n-1 stars with no pad), a single star waist, then the climb back out to the full base.

Example n = 3:
*****
 ***
  *
 ***
*****`,
      inputFormat: 'One integer.',
      outputFormat: 'The hourglass shape.',
      constraints: '2 to 9',
      complexity: 'O(n^2)',
      starterBody: `n = int(input())
# TODO: top loop with growing pad + shrinking stars, then a climb-out loop below
`,
      examples: [
        { input: '3', output: '*****\n ***\n  *\n ***\n*****', explanation: 'Waist at row 3; pads grow down then shrink back.' },
      ],
      tests: [
        { input: '3', output: '*****\n ***\n  *\n ***\n*****', hidden: false },
        { input: '2', output: '***\n *\n***', hidden: true },
        { input: '4', output: '*******\n *****\n  ***\n   *\n  ***\n *****\n*******', hidden: true },
        { input: '5', output: '*********\n *******\n  *****\n   ***\n    *\n   ***\n  *****\n *******\n*********', hidden: true },
      ],
      hints: [
        'Top rows (i = 1..n): pad (i - 1), then 2 * (n - i + 1) - 1 stars.',
        'Bottom rows (k = 1..n-1): pad (n - 1 - k), then 2 * k + 1 stars - the climb back out to the base.',
        'The single-star waist row appears ONCE, printed by the top loop.',
      ],
      solution: {
        code: `n = int(input())
for i in range(1, n + 1):
    print(' ' * (i - 1) + '*' * (2 * (n - i + 1) - 1))
for k in range(1, n):
    print(' ' * (n - 1 - k) + '*' * (2 * k + 1))`,
        explanationEn: 'Two blocks share the waist row: the descent shrinks stars as pads grow; the climb-out regrows them step by step back to the base.',
        explanationHi: 'Upad (pad badhte) aur stars ghat-te; niche pyramid wapas.',
      },
      edgeCases: [],
      tags: ['patterns', 'shapes', 'mirror'],
    },
    {
      id: 'py-patterns-l2-06-snake-grid',
      title: 'Snake Number Grid',
      level: 2,
      seq: 14,
      type: 'coding',
      objective: 'Alternate row direction while counting upward.',
      concept: 'Row r (0-based) of n: even rows print r*n+1 .. r*n+n left to right; odd rows print them right to left.',
      statement: `Read n (2-9). Print n rows of n space-separated numbers filled in snake order: row 0 counts up 1..n; row 1 walks back down 2n..n+1; row 2 counts up n+1..2n; alternating forever.

Example n = 4 rows: 1 2 3 4 then 8 7 6 5.`,
      inputFormat: 'One integer.',
      outputFormat: 'n snake rows.',
      constraints: '2 to 9',
      complexity: 'O(n^2)',
      starterBody: `n = int(input())
for r in range(n):
    # TODO: even r -> ascending r*n+1..; odd r -> descending (r+1)*n..
`,
      examples: [
        { input: '4', output: '1 2 3 4\n8 7 6 5\n9 10 11 12\n16 15 14 13', explanation: 'The finger maze: right, left, right, left.' },
      ],
      tests: [
        { input: '4', output: '1 2 3 4\n8 7 6 5\n9 10 11 12\n16 15 14 13', hidden: false },
        { input: '2', output: '1 2\n4 3', hidden: true },
        { input: '3', output: '1 2 3\n6 5 4\n7 8 9', hidden: true },
        { input: '5', output: '1 2 3 4 5\n10 9 8 7 6\n11 12 13 14 15\n20 19 18 17 16\n21 22 23 24 25', hidden: true },
      ],
      hints: [
        'The cell value on even rows is r * n + j (j ascending 1..n).',
        'The cell value on odd rows is (r + 1) * n - j + 1 (still j ascending 1..n!).',
        'Keep values space separated - numbers can go two digits wide.',
      ],
      solution: {
        code: `n = int(input())
for r in range(n):
    row = []
    for j in range(1, n + 1):
        if r % 2 == 0:
            row.append(str(r * n + j))
        else:
            row.append(str((r + 1) * n - j + 1))
    print(' '.join(row))`,
        explanationEn: 'One j-loop feeds either formula by row parity; the list fills in print order either way because the formula itself reverses.',
        explanationHi: 'Even row me seedha count, odd row me formula hi ulta kar deta hai.',
      },
      edgeCases: [],
      tags: ['patterns', 'grids', 'numbers'],
    },
    {
      id: 'py-patterns-l2-07-plus-shape',
      title: 'Plus Shape',
      level: 2,
      seq: 15,
      type: 'coding',
      objective: 'Draw a symmetric cross inside a square.',
      concept: 'Cell (r, c) 0-based is a star when r == mid or c == mid (mid = n // 2); spaces elsewhere.',
      statement: `Read odd n (3-9). Print a plus sign of stars inside an n by n field of spaces: the middle row and the middle column are ALL stars; all other cells are spaces.

Example n = 5:
  *  
  *  
*****
  *  
  *  `,
      inputFormat: 'One odd integer.',
      outputFormat: 'The plus shape.',
      constraints: '3 to 9, odd only',
      complexity: 'O(n^2)',
      starterBody: `n = int(input())
mid = n // 2
for r in range(n):
    # TODO: star when r == mid or c == mid
`,
      examples: [
        { input: '5', output: '  *  \n  *  \n*****\n  *  \n  *  ', explanation: 'Vertical bar meets horizontal bar at the exact center.' },
      ],
      tests: [
        { input: '5', output: '  *  \n  *  \n*****\n  *  \n  *  ', hidden: false },
        { input: '3', output: ' *\n***\n *', hidden: true },
        { input: '7', output: '   *   \n   *   \n   *   \n*******\n   *   \n   *   \n   *   ', hidden: true },
        { input: '9', output: '    *    \n    *    \n    *    \n    *    \n*********\n    *    \n    *    \n    *    \n    *    ', hidden: true },
      ],
      hints: [
        'The condition is r == mid or c == mid - a two-way OR like the X pattern.',
        'Arm rows render identically - no special case is needed for any single row.',
        'Internal spaces ARE part of the shape (grade them like real cells).',
      ],
      solution: {
        code: `n = int(input())
mid = n // 2
for r in range(n):
    row = ''
    for c in range(n):
        row += '*' if r == mid or c == mid else ' '
    print(row)`,
        explanationEn: 'Center-cross predicates: one cell test distinguishes arms from background; the shape writes itself.',
        explanationHi: 'mid row ya mid col par * ; warna space.',
      },
      edgeCases: [],
      tags: ['patterns', 'shapes', 'cell-based'],
    },
    {
      id: 'py-patterns-l3-01-ring-square',
      title: 'Ring Square',
      level: 3,
      seq: 16,
      type: 'coding',
      objective: 'Concentric numbered rings in a square.',
      concept: 'Cell (i, j) 0-based holds min(i, j, n-1-i, n-1-j) + 1 - the ring distance.',
      statement: `Read n (1-9). Print n rows of n SPACE-SEPARATED values; the value at row i, col j (0-based) is min(i, j, n-1-i, n-1-j) + 1 (1 for the outer ring, 2 for the next, and so on).

Example n = 4:
1 1 1 1
1 2 2 1
1 2 2 1
1 1 1 1`,
      inputFormat: 'One integer.',
      outputFormat: 'n ring rows.',
      constraints: '1 to 9',
      complexity: 'O(n^2)',
      starterBody: `n = int(input())
for i in range(n):
    # TODO: value = min(i, j, n-1-i, n-1-j) + 1
`,
      examples: [
        { input: '4', output: '1 1 1 1\n1 2 2 1\n1 2 2 1\n1 1 1 1', explanation: 'Distance to the nearest border decides the ring number.' },
      ],
      tests: [
        { input: '4', output: '1 1 1 1\n1 2 2 1\n1 2 2 1\n1 1 1 1', hidden: false },
        { input: '1', output: '1', hidden: true },
        { input: '5', output: '1 1 1 1 1\n1 2 2 2 1\n1 2 3 2 1\n1 2 2 2 1\n1 1 1 1 1', hidden: true },
        { input: '3', output: '1 1 1\n1 2 1\n1 1 1', hidden: true },
      ],
      hints: [
        'The 4-way minimum IS the ring number: min(i, j, n - 1 - i, n - 1 - j) + 1.',
        'Ring 2 cells sit exactly one step inside ring 1; ring 3 is two steps inside, and so on.',
        'For n = 3 the center cell is the only ring-2 cell; everything else is ring 1.',
      ],
      solution: {
        code: `n = int(input())
for i in range(n):
    row = []
    for j in range(n):
        row.append(str(min(i, j, n - 1 - i, n - 1 - j) + 1))
    print(' '.join(row))`,
        explanationEn: 'Space-separated ring values come from the 4-way minimum; no branch bookkeeping required.',
        explanationHi: 'Chaar distance ka min hi ring number deta hai +1.',
      },
      edgeCases: [],
      tags: ['patterns', 'grids', 'geometry'],
    },
    {
      id: 'py-patterns-l3-02-framed-cross',
      title: 'Framed Cross',
      level: 3,
      seq: 17,
      type: 'coding',
      objective: 'Overlay a boundary frame and a plus cross.',
      concept: 'Cell (r, c) is a star when r or c sits at an edge OR equals the middle index; the frame and the cross merge into a window-pane grid.',
      statement: `Read odd n (3-9). Print an n by n grid where a star appears when the cell is on the outer border (row 0, row n-1, column 0, or column n-1) OR on the middle row OR on the middle column. Everything else is a space.

Example n = 5:
*****
* * *
*****
* * *
*****`,
      inputFormat: 'One odd integer.',
      outputFormat: 'The framed cross.',
      constraints: '3 to 9, odd only',
      complexity: 'O(n^2)',
      starterBody: `n = int(input())
mid = n // 2
for r in range(n):
    # TODO: border OR cross decides the star
`,
      examples: [
        { input: '5', output: '*****\n* * *\n*****\n* * *\n*****', explanation: 'Side border columns 0 and 4 stay starred in every row, so interior rows read * * *.' },
      ],
      tests: [
        { input: '5', output: '*****\n* * *\n*****\n* * *\n*****', hidden: false },
        { input: '3', output: '***\n***\n***', hidden: true },
        { input: '7', output: '*******\n*  *  *\n*  *  *\n*******\n*  *  *\n*  *  *\n*******', hidden: true },
        { input: '9', output: '*********\n*   *   *\n*   *   *\n*   *   *\n*********\n*   *   *\n*   *   *\n*   *   *\n*********', hidden: true },
      ],
      hints: [
        'Border test: r == 0 or r == n - 1 or c == 0 or c == n - 1.',
        'Cross test: r == mid or c == mid.',
        'n = 3 fills the frame entirely (cross and border overlap everywhere).',
      ],
      solution: {
        code: `n = int(input())
mid = n // 2
for r in range(n):
    row = ''
    for c in range(n):
        border = r == 0 or r == n - 1 or c == 0 or c == n - 1
        cross = r == mid or c == mid
        row += '*' if border or cross else ' '
    print(row)`,
        explanationEn: 'Two shape predicates OR together at each cell: the frame test plus the cross test, merged in one decision.',
        explanationHi: 'Border ya cross me se sirf ek hit par bhi * ; kisi me bhi space.',
      },
      edgeCases: [],
      tags: ['patterns', 'shapes', 'cell-based'],
    },
    {
      id: 'py-patterns-l3-03-multiples-triangle',
      title: 'Multiples Triangle',
      level: 3,
      seq: 18,
      type: 'coding',
      objective: 'Triangularize a times table.',
      concept: 'Row i (1-based) lists the multiples of i from i*1 up to i*i, space separated.',
      statement: `Read n (1-9). Print n rows: row i contains i space-separated numbers - the multiples of i: i*1, i*2, ..., i*i.

Example n = 4:
1
2 4
3 6 9
4 8 12 16`,
      inputFormat: 'One integer.',
      outputFormat: 'n multiples rows.',
      constraints: '1 to 9',
      complexity: 'O(n^2)',
      starterBody: `n = int(input())
for i in range(1, n + 1):
    # TODO: row of i multiples, space separated
`,
      examples: [
        { input: '4', output: '1\n2 4\n3 6 9\n4 8 12 16', explanation: 'Row i times i cells wide, value i*j.' },
      ],
      tests: [
        { input: '4', output: '1\n2 4\n3 6 9\n4 8 12 16', hidden: false },
        { input: '1', output: '1', hidden: true },
        { input: '5', output: '1\n2 4\n3 6 9\n4 8 12 16\n5 10 15 20 25', hidden: true },
        { input: '3', output: '1\n2 4\n3 6 9', hidden: true },
      ],
      hints: [
        "The cell value is i * j with j running 1..i.",
        "Join with ' '.join over the string list, or manage a first-space flag.",
        'Numbers may turn two-digit at row 4+.',
      ],
      solution: {
        code: `n = int(input())
for i in range(1, n + 1):
    row = [str(i * j) for j in range(1, i + 1)]
    print(' '.join(row))`,
        explanationEn: 'The list comprehension makes the row in one shot from the row multiplier; joining handles every separator.',
        explanationHi: 'Row i ka factor; i*j list banake join karo.',
      },
      edgeCases: [],
      tags: ['patterns', 'triangle', 'numbers'],
    },
    {
      id: 'py-patterns-l3-04-coordinate-sum-grid',
      title: 'Coordinate Sum Grid',
      level: 3,
      seq: 19,
      type: 'coding',
      objective: 'Map row-plus-column sums onto a square.',
      concept: 'Cell (i, j) 0-based holds i + j; square n by n, space separated.',
      statement: `Read n (1-9). Print n rows of n space-separated sums: the value at row i, column j (0-based) is i + j. So row 0 counts from 0 and every next row starts and ends one higher.

Example n = 3:
0 1 2
1 2 3
2 3 4`,
      inputFormat: 'One integer.',
      outputFormat: 'n rows of sums.',
      constraints: '1 to 9',
      complexity: 'O(n^2)',
      starterBody: `n = int(input())
# TODO: value at (i, j) = i + j
`,
      examples: [
        { input: '3', output: '0 1 2\n1 2 3\n2 3 4', explanation: 'Anti-diagonals share the same sum - look at the constant diagonals.' },
      ],
      tests: [
        { input: '3', output: '0 1 2\n1 2 3\n2 3 4', hidden: false },
        { input: '1', output: '0', hidden: true },
        { input: '4', output: '0 1 2 3\n1 2 3 4\n2 3 4 5\n3 4 5 6', hidden: true },
        { input: '5', output: '0 1 2 3 4\n1 2 3 4 5\n2 3 4 5 6\n3 4 5 6 7\n4 5 6 7 8', hidden: true },
      ],
      hints: [
        'The loop indices ARE the cell values - no extra arithmetic.',
        'Each anti-diagonal holds one constant value.',
        'Row 0 starts at 0 (both coordinates zero-based).',
      ],
      solution: {
        code: `n = int(input())
for i in range(n):
    row = []
    for j in range(n):
        row.append(str(i + j))
    print(' '.join(row))`,
        explanationEn: 'Pure coordinate math: the sum of the two loop counters defines each cell, which naturally produces the diagonal bands.',
        explanationHi: 'i + j hi cell; zero-based indexing se shuru.',
      },
      edgeCases: [],
      tags: ['patterns', 'grids', 'numbers'],
    },
    {
      id: 'py-patterns-l3-05-signal-histogram',
      title: 'Signal Histogram',
      level: 3,
      seq: 20,
      type: 'coding',
      objective: 'Rotate bar heights into horizontal rows.',
      concept: 'Row k of the output corresponds to height level max - k; a column prints # exactly when its data height reaches that level.',
      statement: `Read n (1-12) on line 1, then n heights (1-9) on line 2. Find the max height M. Print M rows (top row first): row k (k = 0..M-1) has, for EACH of the n columns (left to right), a # when the height at that column is at least M - k, otherwise a space.

Example heights 3 1 2 (M = 3):
#  
# #
###
(note: row 1 is # followed by two spaces for the two shorter bars)`,
      inputFormat: 'Line 1: n. Line 2: n heights.',
      outputFormat: 'M histogram rows, top first.',
      constraints: '1 to 12 columns; heights 1 to 9',
      complexity: 'O(n * M)',
      starterBody: `n = int(input())
heights = list(map(int, input().split()))
m = max(heights)
# TODO: for level in m down to 1: row of # or space per column
`,
      examples: [
        { input: '3\n3 1 2', output: '#  \n# #\n###', explanation: 'Top row only bar 1 reaches 3; middle row bars 1 and 3 reach 2; bottom full.' },
      ],
      tests: [
        { input: '3\n3 1 2', output: '#  \n# #\n###', hidden: false },
        { input: '2\n2 2', output: '##\n##', hidden: true },
        { input: '1\n5', output: '#\n#\n#\n#\n#', hidden: true },
        { input: '4\n1 2 4 3', output: '  #\n  ##\n ###\n####', hidden: true },
      ],
      hints: [
        'Level check for row k: print # when height >= M - k.',
        'Leading spaces matter - bar gaps show up as real cells.',
        'Trailing spaces may appear in your output; the checker trims them, so concentrate on the leading cells.',
      ],
      solution: {
        code: `n = int(input())
heights = list(map(int, input().split()))
m = max(heights)
for k in range(m):
    row = ''
    for h in heights:
        if h >= m - k:
            row += '#'
        else:
            row += ' '
    print(row)`,
        explanationEn: 'Rotated printing: rows walk top-down through levels; the level membership test supplies each cell.',
        explanationHi: 'Level M-k tak pahunchne wale bars # ; warna space.',
      },
      edgeCases: [],
      tags: ['patterns', 'histogram', 'data'],
    },
  ],
};
