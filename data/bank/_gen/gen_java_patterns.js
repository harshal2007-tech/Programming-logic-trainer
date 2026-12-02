'use strict';
/* Generator for data/bank/java/patterns.json — nested-loop printing patterns (stars, numbers, shapes). */
const fs = require('fs');
const path = require('path');
const START = "import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n";
const END = "        sc.close();\n    }\n}";
function starter(body) { return START + body + END; }
const questions = [];
function q(spec) { questions.push(spec); }

q({
  id: 'java-patterns-l1-01-stars-square', title: 'Square of Stars', level: 1, seq: 1, type: 'coding',
  objective: 'Print an n by n grid of stars.', concept: 'Outer loop for rows; inner loop for columns; println ends each row.',
  statement: 'Read n (integer 1-15) and print an n x n square of * characters: n rows, each with n stars.',
  inputFormat: 'One integer.', outputFormat: 'n rows of n stars.', constraints: '1-15', complexity: 'O(n^2)',
  starterCode: starter('        // outer loop rows; inner loop prints stars; println per row\n\n'),
  examples: [{ input: '3', output: '***\n***\n***', explanation: 'Three rows of three stars.' }],
  tests: [
    { input: '3', output: '***\n***\n***', hidden: false },
    { input: '1', output: '*', hidden: true },
    { input: '5', output: '*****\n*****\n*****\n*****\n*****', hidden: true }
  ],
  hints: [ 'The inner loop prints * with System.out.print (no newline).', 'After the inner loop, one println moves to the next row.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        for (int i = 1; i <= n; i++) {\n            for (int j = 1; j <= n; j++) {\n                System.out.print(\'*\');\n            }\n            System.out.println();\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'The nested-loop grid: outer loop counts rows, inner loop fills the row, println terminates it.',
    explanationHi: 'Bahar row, andar column; print (nahi println) andar; row ke baad println.'
  },
  edgeCases: [], tags: ['patterns', 'nested-loops']
});

q({
  id: 'java-patterns-l1-02-right-triangle', title: 'Right Triangle Stars', level: 1, seq: 2, type: 'coding',
  objective: 'Grow a row with every line.', concept: 'Row i prints i stars — the row index feeds the inner bound.',
  statement: 'Read n (1-15). Print a right-angled triangle: row 1 has 1 star, row 2 has 2 stars, ..., row n has n stars.',
  inputFormat: 'One integer.', outputFormat: 'n growing rows.', constraints: '1-15', complexity: 'O(n^2)',
  starterCode: starter('        // row i: print i stars then newline\n\n'),
  examples: [{ input: '4', output: '*\n**\n***\n****', explanation: 'Rows grow 1,2,3,4.' }],
  tests: [
    { input: '4', output: '*\n**\n***\n****', hidden: false },
    { input: '1', output: '*', hidden: true },
    { input: '6', output: '*\n**\n***\n****\n*****\n******', hidden: true }
  ],
  hints: [ 'The inner loop stops at j == i (or i - 1 with 0-based).', 'Loop i from 1 to n.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        for (int i = 1; i <= n; i++) {\n            for (int j = 1; j <= i; j++) {\n                System.out.print(\'*\');\n            }\n            System.out.println();\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'Linking the inner bound to the outer counter is the essence of triangular printing.',
    explanationHi: 'Inner loop ka bound outer counter i tak — yahi triangle ka trick.'
  },
  edgeCases: [], tags: ['patterns', 'triangle']
});

q({
  id: 'java-patterns-l1-03-inverted-triangle', title: 'Inverted Triangle Stars', level: 1, seq: 3, type: 'coding',
  objective: 'Shrink rows line by line.', concept: 'Row i prints (n - i + 1) stars — decreasing bound.',
  statement: 'Read n (1-15). Print an inverted right-angled triangle: the first row has n stars and each next row has one fewer; the last row has a single star.',
  inputFormat: 'One integer.', outputFormat: 'n shrinking rows.', constraints: '1-15', complexity: 'O(n^2)',
  starterCode: starter('        // row i: print n-i+1 stars then newline\n\n'),
  examples: [{ input: '3', output: '***\n**\n*', explanation: '3, 2, 1.' }],
  tests: [
    { input: '3', output: '***\n**\n*', hidden: false },
    { input: '1', output: '*', hidden: true },
    { input: '5', output: '*****\n****\n***\n**\n*', hidden: true }
  ],
  hints: [ 'Stars in a row = n - i + 1 when i counts 1..n.', 'i + stars = n + 1 always.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        for (int i = 1; i <= n; i++) {\n            for (int j = 1; j <= n - i + 1; j++) {\n                System.out.print(\'*\');\n            }\n            System.out.println();\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'The same growing pattern mirrored: derive the shrinking bound from the row index.',
    explanationHi: 'Bound ghat-te-chalo: n-i+1 stars per row.'
  },
  edgeCases: [], tags: ['patterns', 'triangle']
});

q({
  id: 'java-patterns-l1-04-number-triangle', title: 'Counting Triangle', level: 1, seq: 4, type: 'coding',
  objective: 'Print numbers 1..i per row.', concept: 'Space-separated inner values derived from the row number.',
  statement: 'Read n (1-12). Print n rows where row i contains the numbers 1 to i, separated by single spaces:\n1\n1 2\n1 2 3 ...',
  inputFormat: 'One integer.', outputFormat: 'n rows of spaced numbers.', constraints: '1-12', complexity: 'O(n^2)',
  starterCode: starter('        // row i: print 1..i with spaces between\n\n'),
  examples: [{ input: '3', output: '1\n1 2\n1 2 3', explanation: 'Row 3 lists 1-3.' }],
  tests: [
    { input: '3', output: '1\n1 2\n1 2 3', hidden: false },
    { input: '1', output: '1', hidden: true },
    { input: '5', output: '1\n1 2\n1 2 3\n1 2 3 4\n1 2 3 4 5', hidden: true }
  ],
  hints: [ 'Print the space BEFORE each value except the first (j > 1 check).', 'Outer loop rows, inner loop values.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        for (int i = 1; i <= n; i++) {\n            for (int j = 1; j <= i; j++) {\n                if (j > 1) System.out.print(\' \');\n                System.out.print(j);\n            }\n            System.out.println();\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'Number patterns reuse the triangle skeleton; managing the separator avoids trailing spaces.',
    explanationHi: 'Space pehle value ke (j>1), last me space nahi.'
  },
  edgeCases: [], tags: ['patterns', 'triangle', 'numbers']
});

q({
  id: 'java-patterns-l1-05-repeat-number-rows', title: 'Repeated Number Rows', level: 1, seq: 5, type: 'coding',
  objective: 'Repeat the row number itself.', concept: 'The printed value is constant within a row — i repeats i times.',
  statement: 'Read n (1-12). Row i contains the number i repeated i times, separated by single spaces:\n1\n2 2\n3 3 3 ...',
  inputFormat: 'One integer.', outputFormat: 'n rows of repeated numbers.', constraints: '1-12', complexity: 'O(n^2)',
  starterCode: starter('        // row i: print i, i times, spaced\n\n'),
  examples: [{ input: '4', output: '1\n2 2\n3 3 3\n4 4 4 4', explanation: 'Each row repeats its index.' }],
  tests: [
    { input: '4', output: '1\n2 2\n3 3 3\n4 4 4 4', hidden: false },
    { input: '1', output: '1', hidden: true },
    { input: '3', output: '1\n2 2\n3 3 3', hidden: true }
  ],
  hints: [ 'Inside a row, the column position changes but the printed value stays i.', 'Same separator discipline: space before 2nd..ith item.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        for (int i = 1; i <= n; i++) {\n            for (int j = 1; j <= i; j++) {\n                if (j > 1) System.out.print(\' \');\n                System.out.print(i);\n            }\n            System.out.println();\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'Constant-per-row values: the outer counter is the content, the inner loop is the repetition.',
    explanationHi: 'Row me value const i; count = repetition.'
  },
  edgeCases: [], tags: ['patterns', 'numbers']
});

q({
  id: 'java-patterns-l1-06-rectangle', title: 'Rectangle of Stars', level: 1, seq: 6, type: 'coding',
  objective: 'Control rows and columns independently.', concept: 'Two input dimensions: r rows of c stars.',
  statement: 'Read r and c (space-separated, each 1-15). Print r rows, each containing c stars.',
  inputFormat: 'Two integers on one line.', outputFormat: 'r x c star rectangle.', complexity: 'O(r*c)',
  constraints: '1-15 each',
  starterCode: starter('        // outer r rows, inner c stars\n\n'),
  examples: [{ input: '2 5', output: '*****\n*****', explanation: 'Two rows, five stars.' }],
  tests: [
    { input: '2 5', output: '*****\n*****', hidden: false },
    { input: '4 1', output: '*\n*\n*\n*', hidden: true },
    { input: '3 3', output: '***\n***\n***', hidden: true }
  ],
  hints: [ 'The row loop runs r times; the star loop c times.', 'Both bounds come from input now.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int r = sc.nextInt(), c = sc.nextInt();\n        for (int i = 1; i <= r; i++) {\n            for (int j = 1; j <= c; j++) {\n                System.out.print(\'*\');\n            }\n            System.out.println();\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'Non-square grids prove the two loops are independent — outer bound and inner bound differ.',
    explanationHi: 'Rows r, columns c — dono alag input.'
  },
  edgeCases: [], tags: ['patterns', 'nested-loops']
});

q({
  id: 'java-patterns-l1-07-hash-grid', title: 'Hash Grid', level: 1, seq: 7, type: 'coding',
  objective: 'Print a symbol grid with different characters.', concept: 'Same grid skeleton, different fill character.',
  statement: 'Read n (1-15). Print an n x n grid of # characters.',
  inputFormat: 'One integer.', outputFormat: 'n rows of n hashes.', constraints: '1-15', complexity: 'O(n^2)',
  starterCode: starter('        // same grid pattern with #\n\n'),
  examples: [{ input: '2', output: '##\n##', explanation: 'Two rows of ##.' }],
  tests: [
    { input: '2', output: '##\n##', hidden: false },
    { input: '4', output: '####\n####\n####\n####', hidden: true }
  ],
  hints: [ 'Copy the star-square logic; swap * for #.', 'print vs println boundaries stay identical.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        for (int i = 1; i <= n; i++) {\n            for (int j = 1; j <= n; j++) {\n                System.out.print(\'#\');\n            }\n            System.out.println();\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'Pattern skeletons transfer: change the payload, keep the structure.',
    explanationHi: '# makel — wahi grid logic.'
  },
  edgeCases: [], tags: ['patterns', 'grid']
});

q({
  id: 'java-patterns-l1-08-descending-rows', title: 'Descending Number Rows', level: 1, seq: 8, type: 'coding',
  objective: 'Run an inner loop backwards.', concept: 'Row i prints i, i-1, ..., 1.',
  statement: 'Read n (1-12). Row i contains the numbers from i down to 1, separated by single spaces:\n1\n2 1\n3 2 1 ...',
  inputFormat: 'One integer.', outputFormat: 'n descending rows.', constraints: '1-12', complexity: 'O(n^2)',
  starterCode: starter('        // row i: for (j = i; j >= 1; j--) print j\n\n'),
  examples: [{ input: '3', output: '1\n2 1\n3 2 1', explanation: 'Row 3 lists 3 2 1.' }],
  tests: [
    { input: '3', output: '1\n2 1\n3 2 1', hidden: false },
    { input: '1', output: '1', hidden: true },
    { input: '4', output: '1\n2 1\n3 2 1\n4 3 2 1', hidden: true }
  ],
  hints: [ 'The inner loop decrements: i down to 1.', 'Separator rule unchanged — space before non-first items.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        for (int i = 1; i <= n; i++) {\n            for (int j = i; j >= 1; j--) {\n                if (j < i) System.out.print(\' \');\n                System.out.print(j);\n            }\n            System.out.println();\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'A reversed inner walk is all it takes: i counts up, j counts down within the row.',
    explanationHi: 'Inner loop ulta: i se 1 tak.'
  },
  edgeCases: [], tags: ['patterns', 'numbers']
});

q({
  id: 'java-patterns-l2-01-diagonal', title: 'Diagonal Line', level: 2, seq: 9, type: 'coding',
  objective: 'Position a star with leading spaces.', concept: 'Row i (0-based) has i spaces, then one star.',
  statement: 'Read n (1-15). Print a diagonal from top-left to bottom-right: row 1 has a lone star, row 2 has one space then a star, and so on.',
  inputFormat: 'One integer.', outputFormat: 'n rows, star marching right.', constraints: '1-15', complexity: 'O(n)',
  starterCode: starter('        // row i: i spaces then *\n\n'),
  examples: [{ input: '4', output: '*\n *\n  *\n   *', explanation: 'The star marches one column right per row.' }],
  tests: [
    { input: '4', output: '*\n *\n  *\n   *', hidden: false },
    { input: '1', output: '*', hidden: true },
    { input: '3', output: '*\n *\n  *', hidden: true }
  ],
  hints: [ 'Leading spaces use 0-based row index.', 'One star per row; spaces then println(\'*\').', 'Each line must not end with spaces.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        for (int i = 0; i < n; i++) {\n            for (int s = 0; s < i; s++) {\n                System.out.print(\' \');\n            }\n            System.out.println(\'*\');\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'Whitespace becomes content: printed spaces position the star, and nothing trails after it.',
    explanationHi: 'Spaces ko print karo, phir single star.'
  },
  edgeCases: [], tags: ['patterns', 'spaces']
});

q({
  id: 'java-patterns-l2-02-pyramid', title: 'Centered Pyramid', level: 2, seq: 10, type: 'coding',
  objective: 'Combine leading spaces with growing stars.', concept: 'Row i: (n - i) spaces, then (2i - 1) stars.',
  statement: 'Read n (1-15). Print a centered pyramid of stars: row 1 has (n-1) spaces + 1 star; row 2 has (n-2) spaces + 3 stars; ...; row n has 0 spaces + (2n-1) stars.',
  inputFormat: 'One integer.', outputFormat: 'The pyramid.', constraints: '1-15', complexity: 'O(n^2)',
  starterCode: starter('        // row i: spaces = n-i, stars = 2*i-1\n\n'),
  examples: [{ input: '4', output: '   *\n  ***\n *****\n*******', explanation: 'Space floors shrink as stars grow.' }],
  tests: [
    { input: '4', output: '   *\n  ***\n *****\n*******', hidden: false },
    { input: '1', output: '*', hidden: true },
    { input: '3', output: '  *\n ***\n*****', hidden: true }
  ],
  hints: [ 'Two inner loops per row: one for spaces, one for stars.', 'Star count grows by 2 each row: 1, 3, 5, ...', 'Stars connect with no space between them.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        for (int i = 1; i <= n; i++) {\n            for (int s = 0; s < n - i; s++) System.out.print(\' \');\n            for (int j = 0; j < 2 * i - 1; j++) System.out.print(\'*\');\n            System.out.println();\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'The pyramid is two dependent inner jobs: pad left with (n - i) spaces, then lay down (2i - 1) contiguous stars.',
    explanationHi: 'Do inner loops: pehle spaces (n-i), phir stars (2i-1).'
  },
  edgeCases: [], tags: ['patterns', 'pyramid']
});

q({
  id: 'java-patterns-l2-03-inverted-pyramid', title: 'Inverted Pyramid', level: 2, seq: 11, type: 'coding',
  objective: 'Grow spaces while shrinking stars.', concept: 'Row i: (i - 1) spaces, then 2(n - i + 1) - 1 stars.',
  statement: 'Read n (1-15). Print an upside-down pyramid: row 1 has 0 spaces + (2n-1) stars; row 2 has 1 space + (2n-3) stars; the last row has (n-1) spaces + 1 star.',
  inputFormat: 'One integer.', outputFormat: 'The inverted pyramid.', constraints: '1-15', complexity: 'O(n^2)',
  starterCode: starter('        // row i: spaces = i-1, stars = 2*(n-i+1)-1\n\n'),
  examples: [{ input: '4', output: '*******\n *****\n  ***\n   *', explanation: 'Stars shrink as indent grows.' }],
  tests: [
    { input: '4', output: '*******\n *****\n  ***\n   *', hidden: false },
    { input: '1', output: '*', hidden: true },
    { input: '2', output: '***\n *', hidden: true }
  ],
  hints: [ 'Spaces count = i - 1; star count = 2*(n - i + 1) - 1.', 'Both formulas change with i at constant total width.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        for (int i = 1; i <= n; i++) {\n            for (int s = 1; s < i; s++) System.out.print(\' \');\n            for (int j = 0; j < 2 * (n - i + 1) - 1; j++) System.out.print(\'*\');\n            System.out.println();\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'Mirror the pyramid: swap which loop shrinks and which grows; the total line width stays 2n - 1.',
    explanationHi: 'Spaces badhte hain (i-1), stars ghat-te (2(n-i+1)-1).'
  },
  edgeCases: [], tags: ['patterns', 'pyramid']
});

q({
  id: 'java-patterns-l2-04-number-pyramid', title: 'Number Pyramid', level: 2, seq: 12, type: 'coding',
  objective: 'Pad, then print a numbered run.', concept: 'Leading spaces + the 1..i run with separators.',
  statement: 'Read n (1-10). Row i has (n - i) leading spaces, then the numbers 1 to i separated by single spaces.',
  inputFormat: 'One integer.', outputFormat: 'The number pyramid.', constraints: '1-10', complexity: 'O(n^2)',
  starterCode: starter('        // pad (n-i) spaces; print 1..i spaced\n\n'),
  examples: [{ input: '4', output: '   1\n  1 2\n 1 2 3\n1 2 3 4', explanation: 'Left-padded counting runs.' }],
  tests: [
    { input: '4', output: '   1\n  1 2\n 1 2 3\n1 2 3 4', hidden: false },
    { input: '1', output: '1', hidden: true },
    { input: '2', output: ' 1\n1 2', hidden: true }
  ],
  hints: [ 'Spaces first (n - i of them), then the j = 1..i loop with space-before-j > 1.', 'Row width ends with the latest number — no trailing space.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        for (int i = 1; i <= n; i++) {\n            for (int s = 0; s < n - i; s++) System.out.print(\' \');\n            for (int j = 1; j <= i; j++) {\n                if (j > 1) System.out.print(\' \');\n                System.out.print(j);\n            }\n            System.out.println();\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'Three-layer inheritance: spaces layer, number layer, newline — all keyed to the single outer counter.',
    explanationHi: 'Spaces phir numbers; teeno layer i se chalte hain.'
  },
  edgeCases: [], tags: ['patterns', 'pyramid', 'numbers']
});

q({
  id: 'java-patterns-l2-05-hollow-square', title: 'Hollow Square', level: 2, seq: 13, type: 'coding',
  objective: 'Print borders only.', concept: 'Row and column tests: print star at edge positions, space otherwise.',
  statement: 'Read n (2-15). Print an n x n square with * on the border and spaces inside. Rows 1 and n are full star rows; middle rows have a star, (n-2) spaces, and a star.',
  inputFormat: 'One integer.', outputFormat: 'The hollow square.', constraints: '2-15', complexity: 'O(n^2)',
  starterCode: starter('        // stars at i==1 || i==n || j==1 || j==n\n\n'),
  examples: [{ input: '4', output: '****\n*  *\n*  *\n****', explanation: 'Star border, space core.' }],
  tests: [
    { input: '4', output: '****\n*  *\n*  *\n****', hidden: false },
    { input: '2', output: '**\n**', hidden: true },
    { input: '5', output: '*****\n*   *\n*   *\n*   *\n*****', hidden: true }
  ],
  hints: [ 'A cell is a border cell when its row or column sits at 1 or n — one if condition decides star vs space.', 'For n = 2 every cell is a border cell.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        for (int i = 1; i <= n; i++) {\n            for (int j = 1; j <= n; j++) {\n                if (i == 1 || i == n || j == 1 || j == n) System.out.print(\'*\');\n                else System.out.print(\' \');\n            }\n            System.out.println();\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'Cell-pattern thinking: decide each cell by combining row/column predicates instead of special-casing rows.',
    explanationHi: 'Har cell ko if (row/col edge) print star warna space.'
  },
  edgeCases: [], tags: ['patterns', 'hollow', 'borders']
});

q({
  id: 'java-patterns-l2-06-number-grid', title: 'Number Grid', level: 2, seq: 14, type: 'coding',
  objective: 'Print identical numbered rows.', concept: 'Rows repeat the same 1..n content.',
  statement: 'Read n (1-10). Print n rows; every row contains the numbers 1 to n separated by single spaces.',
  inputFormat: 'One integer.', outputFormat: 'n identical rows.', constraints: '1-10', complexity: 'O(n^2)',
  starterCode: starter('        // outer n rows; inner prints 1..n\n\n'),
  examples: [{ input: '3', output: '1 2 3\n1 2 3\n1 2 3', explanation: 'Each row the same.' }],
  tests: [
    { input: '3', output: '1 2 3\n1 2 3\n1 2 3', hidden: false },
    { input: '1', output: '1', hidden: true },
    { input: '5', output: '1 2 3 4 5\n1 2 3 4 5\n1 2 3 4 5\n1 2 3 4 5\n1 2 3 4 5', hidden: true }
  ],
  hints: [ 'Row count and column count both come from the same n.', 'Separator handling identical to earlier number patterns.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        for (int i = 1; i <= n; i++) {\n            for (int j = 1; j <= n; j++) {\n                if (j > 1) System.out.print(\' \');\n                System.out.print(j);\n            }\n            System.out.println();\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'Row index is unused information — the inner loop does not depend on i, an important认清 contrast with triangles.',
    explanationHi: 'Inner loop i par depend nahi karti — grid vs triangle difference.'
  },
  edgeCases: [], tags: ['patterns', 'grid', 'numbers']
});

q({
  id: 'java-patterns-l2-07-binary-triangle', title: 'Binary Triangle', level: 2, seq: 15, type: 'coding',
  objective: 'Compute cell values from coordinates.', concept: '1 when (row + col) is even, else 0.',
  statement: 'Read n (1-12). Print n rows; row i has i cells where the value at (row i, col j) is 1 when (i + j) is even, otherwise 0, separated by single spaces.',
  inputFormat: 'One integer.', outputFormat: 'The binary triangle.', constraints: '1-12', complexity: 'O(n^2)',
  starterCode: starter('        // value = ((i + j) % 2 == 0) ? 1 : 0\n\n'),
  examples: [{ input: '3', output: '1\n0 1\n1 0 1', explanation: 'Checkerboard values.' }],
  tests: [
    { input: '3', output: '1\n0 1\n1 0 1', hidden: false },
    { input: '1', output: '1', hidden: true },
    { input: '4', output: '1\n0 1\n1 0 1\n0 1 0 1', hidden: true }
  ],
  hints: [ 'Parity maths: (i + j) % 2 decides everything.', 'Row parity flips the starting value — automatic via the formula.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        for (int i = 1; i <= n; i++) {\n            for (int j = 1; j <= i; j++) {\n                if (j > 1) System.out.print(\' \');\n                System.out.print((i + j) % 2 == 0 ? 1 : 0);\n            }\n            System.out.println();\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'Computed patterns beat hand-tracking alternate flags: a direct parity formula assigns every cell.',
    explanationHi: 'Formula (i+j)%2 se cell value; alternation free me.'
  },
  edgeCases: [], tags: ['patterns', 'parity', 'numbers']
});

q({
  id: 'java-patterns-l3-01-diamond', title: 'Solid Diamond', level: 3, seq: 16, type: 'coding',
  objective: 'Great and bottom mirror each other.', concept: 'Rows 1..h grow; rows h-1..1 repeat the growth in reverse.',
  statement: 'Read h (integer 1-10) for the half-height of a diamond. Print a full diamond of contiguous stars: width 2h-1, growing rows 1..h, then shrinking rows h-1..1.\nh = 3:\n  *\n ***\n*****\n ***\n  *',
  inputFormat: 'One integer.', outputFormat: 'The diamond.', constraints: '1-10', complexity: 'O(h^2)',
  starterCode: starter('        // top loop 1..h (pad n-i, stars 2i-1) then reversed copy\n\n'),
  examples: [{ input: '3', output: '  *\n ***\n*****\n ***\n  *', explanation: 'Mirror both directions.' }],
  tests: [
    { input: '3', output: '  *\n ***\n*****\n ***\n  *', hidden: false },
    { input: '1', output: '*', hidden: true },
    { input: '2', output: ' *\n***\n *', hidden: true }
  ],
  hints: [ 'Copy the pyramid block; run the same block again with i descending from h-1 to 1.', 'The top half alone is exactly the centered pyramid for n = h.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int h = sc.nextInt();\n        for (int i = 1; i <= h; i++) {\n            for (int s = 0; s < h - i; s++) System.out.print(\' \');\n            for (int j = 0; j < 2 * i - 1; j++) System.out.print(\'*\');\n            System.out.println();\n        }\n        for (int i = h - 1; i >= 1; i--) {\n            for (int s = 0; s < h - i; s++) System.out.print(\' \');\n            for (int j = 0; j < 2 * i - 1; j++) System.out.print(\'*\');\n            System.out.println();\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'Reusing a rendering block twice — once ascending, once descending — is the diamond in its purest form.',
    explanationHi: 'Pyramid block do baar: upar 1..h, niche h-1..1.'
  },
  edgeCases: [], tags: ['patterns', 'diamond', 'mirror']
});

q({
  id: 'java-patterns-l3-02-palindrome-rows', title: 'Palindrome Number Rows', level: 3, seq: 17, type: 'coding',
  objective: 'Build a V-shaped number run.', concept: 'Row i lists i down to 1 then back up to i.',
  statement: 'Read n (1-9). Row i contains: i, i-1, ..., 1, then 2, 3, ..., i (a palindrome of numbers), all separated by single spaces.',
  inputFormat: 'One integer.', outputFormat: 'n palindromic rows.', constraints: '1-9', complexity: 'O(n^2)',
  starterCode: starter('        // down run i..1 then up run 2..i\n\n'),
  examples: [{ input: '4', output: '1\n2 1 2\n3 2 1 2 3\n4 3 2 1 2 3 4', explanation: 'Peak at 1 in the middle.' }],
  tests: [
    { input: '4', output: '1\n2 1 2\n3 2 1 2 3\n4 3 2 1 2 3 4', hidden: false },
    { input: '1', output: '1', hidden: true },
    { input: '2', output: '1\n2 1 2', hidden: true }
  ],
  hints: [ 'Two loops per row: descending from i to 1, then ascending from 2 to i.', 'Alternatively a single loop j = 1..(2i-1) with value i - |i - j|... careful: that maps centre 1 to index i; j=1 gives i.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        for (int i = 1; i <= n; i++) {\n            boolean first = true;\n            for (int j = i; j >= 1; j--) {\n                if (!first) System.out.print(\' \');\n                System.out.print(j);\n                first = false;\n            }\n            for (int j = 2; j <= i; j++) {\n                System.out.print(\' \');\n                System.out.print(j);\n            }\n            System.out.println();\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'A two-phase row: descending limb plus ascending limb, with a first-print flag managing separators cleanly across both limbs.',
    explanationHi: 'Do limbs: ghat-te i..1, phir badh-te 2..i.'
  },
  edgeCases: [], tags: ['patterns', 'palindrome', 'numbers']
});

q({
  id: 'java-patterns-l3-03-floyds-triangle', title: 'Floyd\'s Triangle', level: 3, seq: 18, type: 'coding',
  objective: 'Let a counter survive rows.', concept: 'A running number declared OUTSIDE both loops keeps increasing.',
  statement: 'Read n (1-12). Print Floyd\'s triangle: row 1 = 1; row 2 = 2 3; row 3 = 4 5 6; ... each value is one more than the previous printed value.',
  inputFormat: 'One integer.', outputFormat: 'Floyd\'s triangle.', constraints: '1-12', complexity: 'O(n^2)',
  starterCode: starter('        // int num = 1; rows take i consecutive values\n\n'),
  examples: [{ input: '4', output: '1\n2 3\n4 5 6\n7 8 9 10', explanation: 'Counter never resets.' }],
  tests: [
    { input: '4', output: '1\n2 3\n4 5 6\n7 8 9 10', hidden: false },
    { input: '1', output: '1', hidden: true },
    { input: '5', output: '1\n2 3\n4 5 6\n7 8 9 10\n11 12 13 14 15', hidden: true }
  ],
  hints: [ 'Declare num = 1 before the row loop; increment only when a value is printed.', 'Separator via the j > 1 rule as usual.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int num = 1;\n        for (int i = 1; i <= n; i++) {\n            for (int j = 1; j <= i; j++) {\n                if (j > 1) System.out.print(\' \');\n                System.out.print(num);\n                num++;\n            }\n            System.out.println();\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'Cross-row state: the counter lives outside both loops, so its lifetime spans the whole triangle.',
    explanationHi: 'num bahar declare — row ke beech zinda rehta hai.'
  },
  edgeCases: [], tags: ['patterns', 'counter', 'triangle']
});

q({
  id: 'java-patterns-l3-04-pascal-triangle', title: 'Pascal\'s Triangle', level: 3, seq: 19, type: 'coding',
  objective: 'Compute each cell from its neighbours-agnostic formula.', concept: 'Across a row multiply and divide: r = r * (i - 1 - c) / (c + 1).',
  statement: 'Read n (1-10). Print Pascal\'s triangle\'s first n rows; row i has i values: the leftmost 1, then each next value = previous * (i - 1 - c) / (c + 1) for column c, space separated.\nRow 4: 1 3 3 1',
  inputFormat: 'One integer.', outputFormat: 'n Pascal rows.', constraints: '1-10', complexity: 'O(n^2)',
  starterCode: starter('        // per row: r=1; print; r = r * (i - 1 - c) / (c + 1)\n\n'),
  examples: [{ input: '5', output: '1\n1 1\n1 2 1\n1 3 3 1\n1 4 6 4 1', explanation: 'Shift your eyes — each row builds the next.' }],
  tests: [
    { input: '5', output: '1\n1 1\n1 2 1\n1 3 3 1\n1 4 6 4 1', hidden: false },
    { input: '1', output: '1', hidden: true },
    { input: '7', output: '1\n1 1\n1 2 1\n1 3 3 1\n1 4 6 4 1\n1 5 10 10 5 1\n1 6 15 20 15 6 1', hidden: true }
  ],
  hints: [ 'Start every row with r = 1, print it, then update r with the neighbour formula for each next column.', 'Integer division is exact here because r * (i - 1 - c) is always divisible by (c + 1) at that point.', 'Use long r for safety near row 10.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        for (int i = 1; i <= n; i++) {\n            long r = 1;\n            for (int c = 0; c < i; c++) {\n                if (c > 0) System.out.print(\' \');\n                System.out.print(r);\n                r = r * (i - 1 - c) / (c + 1);\n            }\n            System.out.println();\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'The multiplicative row update r = r * (i - 1 - c) / (c + 1) walks through exact binomial coefficients without factorials.',
    explanationHi: 'r = r * (i-c) / (c+1) — bina factorial-exact values.'
  },
  edgeCases: [], tags: ['patterns', 'pascal', 'math']
});

q({
  id: 'java-patterns-l3-05-hollow-diamond', title: 'Hollow Diamond', level: 3, seq: 20, type: 'coding',
  objective: 'Place only boundary stars.', concept: 'Apex single star; other rows print star, inner spaces, star.',
  statement: 'Read h (1-10). Print a hollow diamond of stars: row 0 (apex) has (h-1) spaces + 1 star; row r (0 < r < h) has (h-1-r) spaces + * + (2r-1) spaces + *; then mirror rows h-2..0.\nh = 3:\n  *\n * *\n*   *\n * *\n  *',
  inputFormat: 'One integer.', outputFormat: 'The hollow diamond.', constraints: '1-10', complexity: 'O(h^2)',
  starterCode: starter('        // rows 0..h-1 and mirror: pad, star, inner spaces, star\n\n'),
  examples: [{ input: '3', output: '  *\n * *\n*   *\n * *\n  *', explanation: 'Only the outline glitters.' }],
  tests: [
    { input: '3', output: '  *\n * *\n*   *\n * *\n  *', hidden: false },
    { input: '1', output: '*', hidden: true },
    { input: '2', output: ' *\n* *\n *', hidden: true }
  ],
  hints: [ 'Apex row is special: no inner part. Every other row has exactly two stars and (2r-1) inner spaces.', 'Lead spaces: (h - 1 - r). Mirror shares code if extracted or duplicated.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    static void row(int h, int r) {\n        for (int s = 0; s < h - 1 - r; s++) System.out.print(\' \');\n        System.out.print(\'*\');\n        if (r > 0) {\n            for (int s = 0; s < 2 * r - 1; s++) System.out.print(\' \');\n            System.out.print(\'*\');\n        }\n        System.out.println();\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int h = sc.nextInt();\n        for (int r = 0; r < h; r++) row(h, r);\n        for (int r = h - 2; r >= 0; r--) row(h, r);\n        sc.close();\n    }\n}',
    explanationEn: 'Factoring the row printer into a helper makes the mirror trivial and keeps separator rules in one place.',
    explanationHi: 'Row printer helper se mirror easy; special apex sirf ek star.'
  },
  edgeCases: [], tags: ['patterns', 'diamond', 'hollow']
});

/* ---------- emit ---------- */
const data = {
  language: 'java',
  topic: { id: 'java-patterns', name: 'Patterns', description: 'Nested-loop printing: grids, triangles, pyramids, hollow shapes, number runs and cell-formula patterns.', sort_order: 9 },
  questions
};
const out = path.join(__dirname, '..', 'java', 'patterns.json');
fs.writeFileSync(out, JSON.stringify(data, null, 1));
const counts = {};
questions.forEach((x) => { counts[x.level] = (counts[x.level] || 0) + 1; });
console.log('WROTE', out, '| questions:', questions.length, '| by level:', JSON.stringify(counts));
