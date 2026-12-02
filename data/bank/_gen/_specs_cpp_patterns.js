'use strict';
/* cpp-patterns specs — C++ topic 7 of 14 (20 q: L1 x8, L2 x7, L3 x5).
   Duplicate check vs java/patterns (Square of Stars, Right Triangle, Inverted
   Triangle, Counting Triangle, Repeated Number Rows, Rectangle, Hash Grid,
   Descending Number Rows, Diagonal, Centered Pyramid, Inverted Pyramid,
   Number Pyramid, Hollow Square, Number Grid, Binary Triangle, Solid Diamond,
   Palindrome Number Rows, Floyd, Pascal, Hollow Diamond) and python/patterns
   (Star/Hash Rows, Step-Two Staircase, Backward Diagonal, Letter Checkerboard,
   Widening Twins, Hash Wave, Labeled Star Rows, Alternating Symbols, Z, X,
   Right-Aligned Triangle, Product Grid, Hourglass, Snake Grid, Plus, Ring
   Square, Framed Cross, Multiples Triangle, Coordinate Sum Grid, Signal
   Histogram). Fresh C++ PATTERN tasks: chessboard, alphabet square, repeated
   letters, odd-number triangle, alphabet triangle, alternating letter rows,
   even-number triangle, reverse-letter triangle, hollow right triangle, solid
   rhombus, hollow pyramid, powers-of-two triangle, Floyd letters, border-ones
   grid, letter pyramid, bowtie, hollow rhombus, concentric number square,
   alphabet diamond and butterfly. Code uses endl; outputs have no trailing
   spaces. */

module.exports = {
  language: 'cpp',
  topic: {
    id: 'cpp-patterns',
    name: 'Patterns',
    description: 'C++ nested-loop patterns: rows and columns, leading spaces, triangles, pyramids, rhombuses, hollow outlines, checkerboards, concentric rings, bowties and butterflies.',
    sort_order: 7,
  },
  questions: [
    {
      id: 'cpp-patterns-l1-01-chessboard',
      title: 'Chessboard',
      level: 1,
      seq: 1,
      type: 'coding',
      objective: 'Alternate two characters across rows and columns.',
      concept: 'The parity of row + column decides the colour of a square.',
      statement: `Read n. Print an n by n chessboard using # and ., with no spaces between characters.

The top-left square is #.`,
      inputFormat: 'One integer.',
      outputFormat: 'n lines of n characters.',
      constraints: '1 <= n <= 20',
      complexity: 'O(n^2)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: for each row, choose # when (row + col) is even */`,
      examples: [
        { input: '3', output: `#.#
.#.
#.#`, explanation: 'Every neighbouring square alternates.' },
      ],
      tests: [
        { input: '3', output: `#.#
.#.
#.#`, hidden: false },
        { input: '1', output: '#', hidden: true },
        { input: '2', output: `#.
.#`, hidden: true },
        { input: '4', output: `#.#.
.#.#
#.#.
.#.#`, hidden: true },
      ],
      hints: [
        `Use nested loops: one for rows and one for columns.`,
        `When (row + col) is even print #, otherwise print a dot.`,
        `Print a newline after each row, not after every character.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    for (int row = 0; row < n; ++row) {
        for (int col = 0; col < n; ++col) {
            if ((row + col) % 2 == 0) {
                cout << '#';
            } else {
                cout << '.';
            }
        }
        cout << endl;
    }

    return 0;
}
`,
        explanationEn: 'Parity of the coordinate sum is the whole rule behind a chessboard.',
        explanationHi: 'coordinate sum ki parity hi chessboard ka pura rule hai.',
      },
      edgeCases: [],
      tags: ['cpp', 'patterns', 'nested-loops'],
    },
    {
      id: 'cpp-patterns-l1-02-alphabet-square',
      title: 'Alphabet Square',
      level: 1,
      seq: 2,
      type: 'coding',
      objective: 'Walk the alphabet row-major through a square.',
      concept: 'A running counter modulo 26 converts to A-Z with the character code.',
      statement: `Read n. Print an n by n square of consecutive letters in row-major order, starting at A and wrapping after Z.

Letters are written without spaces.`,
      inputFormat: 'One integer.',
      outputFormat: 'n lines of n letters.',
      constraints: '1 <= n <= 10',
      complexity: 'O(n^2)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: keep a running index k; print 'A' + k % 26 */`,
      examples: [
        { input: '3', output: `ABC
DEF
GHI`, explanation: 'The alphabet continues across each row.' },
      ],
      tests: [
        { input: '3', output: `ABC
DEF
GHI`, hidden: false },
        { input: '1', output: 'A', hidden: true },
        { input: '4', output: `ABCD
EFGH
IJKL
MNOP`, hidden: true },
        { input: '6', output: `ABCDEF
GHIJKL
MNOPQR
STUVWX
YZABCD
EFGHIJ`, hidden: true },
      ],
      hints: [
        `Keep one counter outside both loops.`,
        `The character is char('A' + counter % 26).`,
        `Increment the counter after printing each letter.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    int k = 0;
    for (int row = 0; row < n; ++row) {
        for (int col = 0; col < n; ++col) {
            cout << char('A' + k % 26);
            k++;
        }
        cout << endl;
    }

    return 0;
}
`,
        explanationEn: 'The modulo wraps the running index after Z without any special case.',
        explanationHi: 'modulo Z ke baad running index ko bina special case wrap karta.',
      },
      edgeCases: [],
      tags: ['cpp', 'patterns', 'char'],
    },
    {
      id: 'cpp-patterns-l1-03-repeated-letters',
      title: 'Repeated Letters',
      level: 1,
      seq: 3,
      type: 'coding',
      objective: 'Make the row number control both letter and length.',
      concept: 'Row i uses letter A + i - 1 and prints it i times.',
      statement: `Read n. Row i prints the i-th uppercase letter i times, forming:
A
BB
CCC
...`,
      inputFormat: 'One integer.',
      outputFormat: 'n lines of repeated letters.',
      constraints: '1 <= n <= 26',
      complexity: 'O(n^2)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: outer row loop; inner loop prints the row letter */`,
      examples: [
        { input: '3', output: `A
BB
CCC`, explanation: 'Each row repeats its own letter.' },
      ],
      tests: [
        { input: '1', output: 'A', hidden: false },
        { input: '2', output: `A
BB`, hidden: true },
        { input: '3', output: `A
BB
CCC`, hidden: true },
        { input: '5', output: `A
BB
CCC
DDDD
EEEEE`, hidden: true },
      ],
      hints: [
        `The row letter is char('A' + row - 1) for a one-based row.`,
        `The inner loop runs exactly row times.`,
        `Do not print a space between repeated letters.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    for (int row = 1; row <= n; ++row) {
        char letter = char('A' + row - 1);
        for (int col = 0; col < row; ++col) {
            cout << letter;
        }
        cout << endl;
    }

    return 0;
}
`,
        explanationEn: 'Both the symbol and the repetition count come from the row number.',
        explanationHi: 'symbol aur repetition count dono row number se aate hain.',
      },
      edgeCases: [],
      tags: ['cpp', 'patterns', 'char'],
    },
    {
      id: 'cpp-patterns-l1-04-odd-number-triangle',
      title: 'Odd Number Triangle',
      level: 1,
      seq: 4,
      type: 'coding',
      objective: 'Generate odd numbers from a loop index.',
      concept: 'The j-th odd number is 2 * j - 1, so each row restarts from one.',
      statement: `Read n. Row i prints the first i odd numbers separated by single spaces:
1
1 3
1 3 5
...`,
      inputFormat: 'One integer.',
      outputFormat: 'n lines of odd numbers.',
      constraints: '1 <= n <= 20',
      complexity: 'O(n^2)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: inner loop prints 2*j - 1 for j = 1..row */`,
      examples: [
        { input: '3', output: `1
1 3
1 3 5`, explanation: 'Every row starts again at one.' },
      ],
      tests: [
        { input: '1', output: '1', hidden: false },
        { input: '2', output: `1
1 3`, hidden: true },
        { input: '3', output: `1
1 3
1 3 5`, hidden: true },
        { input: '4', output: `1
1 3
1 3 5
1 3 5 7`, hidden: true },
      ],
      hints: [
        `Inner loop j goes from 1 to row.`,
        `The value is 2 * j - 1.`,
        `Print a space before every value except the first in the row.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    for (int row = 1; row <= n; ++row) {
        for (int j = 1; j <= row; ++j) {
            if (j > 1) {
                cout << ' ';
            }
            cout << 2 * j - 1;
        }
        cout << endl;
    }

    return 0;
}
`,
        explanationEn: 'Restarting the inner index is what makes each row begin at one.',
        explanationHi: 'inner index restart karne se har row ek se shuru hoti.',
      },
      edgeCases: [],
      tags: ['cpp', 'patterns', 'nested-loops'],
    },
    {
      id: 'cpp-patterns-l1-05-alphabet-triangle',
      title: 'Alphabet Triangle',
      level: 1,
      seq: 5,
      type: 'coding',
      objective: 'Grow the number of letters with the row.',
      concept: 'Row i prints the first i letters of the alphabet.',
      statement: `Read n. Row i prints A through the i-th letter, without spaces:
A
AB
ABC
...`,
      inputFormat: 'One integer.',
      outputFormat: 'n lines of letters.',
      constraints: '1 <= n <= 26',
      complexity: 'O(n^2)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: inner loop prints 'A' + col for col = 0..row-1 */`,
      examples: [
        { input: '3', output: `A
AB
ABC`, explanation: 'Each row adds the next letter.' },
      ],
      tests: [
        { input: '1', output: 'A', hidden: false },
        { input: '2', output: `A
AB`, hidden: true },
        { input: '3', output: `A
AB
ABC`, hidden: true },
        { input: '5', output: `A
AB
ABC
ABCD
ABCDE`, hidden: true },
      ],
      hints: [
        `For row i, the inner loop runs i times.`,
        `Column zero is A, column one is B.`,
        `The letter is char('A' + col).`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    for (int row = 1; row <= n; ++row) {
        for (int col = 0; col < row; ++col) {
            cout << char('A' + col);
        }
        cout << endl;
    }

    return 0;
}
`,
        explanationEn: 'This is the letter counterpart of the counting triangle.',
        explanationHi: 'yeh counting triangle ka letter version hai.',
      },
      edgeCases: [],
      tags: ['cpp', 'patterns', 'char'],
    },
    {
      id: 'cpp-patterns-l1-06-alternating-letter-rows',
      title: 'Alternating Letter Rows',
      level: 1,
      seq: 6,
      type: 'coding',
      objective: 'Keep the letter constant across a row.',
      concept: 'The row index selects the letter; the column loop only controls repetition.',
      statement: `Read n. Row i prints its letter n times:
AAA
BBB
CCC
...`,
      inputFormat: 'One integer.',
      outputFormat: 'n lines of repeated letters.',
      constraints: '1 <= n <= 26',
      complexity: 'O(n^2)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: pick one letter per row; print it n times */`,
      examples: [
        { input: '3', output: `AAA
BBB
CCC`, explanation: 'Each row changes the letter but keeps the width.' },
      ],
      tests: [
        { input: '1', output: 'A', hidden: false },
        { input: '2', output: `AA
BB`, hidden: true },
        { input: '3', output: `AAA
BBB
CCC`, hidden: true },
        { input: '4', output: `AAAA
BBBB
CCCC
DDDD`, hidden: true },
      ],
      hints: [
        `Compute the row letter once before the inner loop.`,
        `The inner loop should not depend on the letter.`,
        `Print exactly n copies per row.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    for (int row = 0; row < n; ++row) {
        char letter = char('A' + row);
        for (int col = 0; col < n; ++col) {
            cout << letter;
        }
        cout << endl;
    }

    return 0;
}
`,
        explanationEn: 'Separating the row choice from the repetition keeps the pattern rule simple.',
        explanationHi: 'row choice aur repetition alag rakhne se pattern rule simple rehta.',
      },
      edgeCases: [],
      tags: ['cpp', 'patterns', 'char'],
    },
    {
      id: 'cpp-patterns-l1-07-even-number-triangle',
      title: 'Even Number Triangle',
      level: 1,
      seq: 7,
      type: 'coding',
      objective: 'Generate even numbers from a loop index.',
      concept: 'The j-th even number is 2 * j, and every row restarts at two.',
      statement: `Read n. Row i prints the first i even numbers separated by single spaces:
2
2 4
2 4 6
...`,
      inputFormat: 'One integer.',
      outputFormat: 'n lines of even numbers.',
      constraints: '1 <= n <= 20',
      complexity: 'O(n^2)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: inner loop prints 2*j for j = 1..row */`,
      examples: [
        { input: '3', output: `2
2 4
2 4 6`, explanation: 'The evens restart at two on each row.' },
      ],
      tests: [
        { input: '1', output: '2', hidden: false },
        { input: '2', output: `2
2 4`, hidden: true },
        { input: '3', output: `2
2 4
2 4 6`, hidden: true },
        { input: '4', output: `2
2 4
2 4 6
2 4 6 8`, hidden: true },
      ],
      hints: [
        `Inner loop j goes from 1 to row.`,
        `The value is 2 * j.`,
        `Separate values with one space, not a trailing space.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    for (int row = 1; row <= n; ++row) {
        for (int j = 1; j <= row; ++j) {
            if (j > 1) {
                cout << ' ';
            }
            cout << 2 * j;
        }
        cout << endl;
    }

    return 0;
}
`,
        explanationEn: 'The same nested-loop skeleton can produce odds, evens or any arithmetic sequence.',
        explanationHi: 'wahi nested-loop skeleton odds, evens ya koi arithmetic sequence bana sakta.',
      },
      edgeCases: [],
      tags: ['cpp', 'patterns', 'nested-loops'],
    },
    {
      id: 'cpp-patterns-l1-08-reverse-letter-triangle',
      title: 'Reverse Letter Triangle',
      level: 1,
      seq: 8,
      type: 'coding',
      objective: 'Run an inner loop backwards.',
      concept: 'Row i prints letters from A + i - 1 down to A.',
      statement: `Read n. Row i prints its letter down to A, without spaces:
A
BA
CBA
...`,
      inputFormat: 'One integer.',
      outputFormat: 'n lines of descending letters.',
      constraints: '1 <= n <= 26',
      complexity: 'O(n^2)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: inner loop runs j = row-1 down to 0 */`,
      examples: [
        { input: '3', output: `A
BA
CBA`, explanation: 'The rows run backwards to A.' },
      ],
      tests: [
        { input: '1', output: 'A', hidden: false },
        { input: '2', output: `A
BA`, hidden: true },
        { input: '3', output: `A
BA
CBA`, hidden: true },
        { input: '5', output: `A
BA
CBA
DCBA
EDCBA`, hidden: true },
      ],
      hints: [
        `For row i, start the inner index at i - 1.`,
        `Decrement the inner index each iteration.`,
        `Stop after printing A at index zero.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    for (int row = 1; row <= n; ++row) {
        for (int j = row - 1; j >= 0; --j) {
            cout << char('A' + j);
        }
        cout << endl;
    }

    return 0;
}
`,
        explanationEn: 'A descending inner loop is all that separates this from the forward triangle.',
        explanationHi: 'descending inner loop hi isko forward triangle se alag karta.',
      },
      edgeCases: [],
      tags: ['cpp', 'patterns', 'char'],
    },
    {
      id: 'cpp-patterns-l2-01-hollow-right-triangle',
      title: 'Hollow Right Triangle',
      level: 2,
      seq: 9,
      type: 'coding',
      objective: 'Draw only the border of a right triangle.',
      concept: 'Interior rows print two stars with spaces between; the first and last rows are solid.',
      statement: `Read n (2 or more). Print a hollow right triangle of n rows:
*
**
* *
****

The first and last rows are solid; middle rows have stars only at the edges.`,
      inputFormat: 'One integer.',
      outputFormat: 'n lines of the hollow triangle.',
      constraints: '2 <= n <= 30',
      complexity: 'O(n^2)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: solid rows at 1 and n; otherwise edge stars with inner spaces */`,
      examples: [
        { input: '4', output: `*
**
* *
****`, explanation: 'The third row is hollow; the last row closes the triangle.' },
      ],
      tests: [
        { input: '2', output: `*
**`, hidden: false },
        { input: '3', output: `*
**
***`, hidden: true },
        { input: '4', output: `*
**
* *
****`, hidden: true },
        { input: '5', output: `*
**
* *
*  *
*****`, hidden: true },
      ],
      hints: [
        `Check row == 1 and row == n first.`,
        `A middle row prints a star, then row - 2 spaces, then a star.`,
        `Do not print an extra space after the closing star.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    for (int row = 1; row <= n; ++row) {
        if (row == 1 || row == n) {
            for (int col = 0; col < row; ++col) {
                cout << '*';
            }
        } else {
            cout << '*';
            for (int col = 0; col < row - 2; ++col) {
                cout << ' ';
            }
            cout << '*';
        }
        cout << endl;
    }

    return 0;
}
`,
        explanationEn: 'Only the two edge columns are filled on interior rows.',
        explanationHi: 'interior rows me sirf do edge columns bharte hain.',
      },
      edgeCases: [],
      tags: ['cpp', 'patterns', 'hollow'],
    },
    {
      id: 'cpp-patterns-l2-02-solid-rhombus',
      title: 'Solid Rhombus',
      level: 2,
      seq: 10,
      type: 'coding',
      objective: 'Shift identical rows to make a parallelogram.',
      concept: 'Each row prints one fewer leading space than the previous row and the same n stars.',
      statement: `Read n. Print a solid rhombus of n rows and n stars per row, with the top row indented n - 1 spaces:
  ***
 ***
***`,
      inputFormat: 'One integer.',
      outputFormat: 'n lines of shifted stars.',
      constraints: '1 <= n <= 20',
      complexity: 'O(n^2)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: leading spaces = n - row; then n stars */`,
      examples: [
        { input: '3', output: `  ***
 ***
***`, explanation: 'Every row has three stars but shifts left.' },
      ],
      tests: [
        { input: '1', output: '*', hidden: false },
        { input: '2', output: ` **
**`, hidden: true },
        { input: '3', output: `  ***
 ***
***`, hidden: true },
        { input: '4', output: `   ****
  ****
 ****
****`, hidden: true },
      ],
      hints: [
        `The number of stars never changes.`,
        `Leading spaces decrease as the row grows.`,
        `Spaces come before the stars, never between them.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    for (int row = 1; row <= n; ++row) {
        for (int s = 0; s < n - row; ++s) {
            cout << ' ';
        }
        for (int col = 0; col < n; ++col) {
            cout << '*';
        }
        cout << endl;
    }

    return 0;
}
`,
        explanationEn: 'A rhombus is just a rectangle whose rows start at different columns.',
        explanationHi: 'rhombus bas woh rectangle hai jiski rows alag columns se shuru hoti.',
      },
      edgeCases: [],
      tags: ['cpp', 'patterns', 'spaces'],
    },
    {
      id: 'cpp-patterns-l2-03-hollow-pyramid',
      title: 'Hollow Pyramid',
      level: 2,
      seq: 11,
      type: 'coding',
      objective: 'Build a pyramid outline with spaces.',
      concept: 'Interior pyramid rows have two stars separated by an odd number of spaces.',
      statement: `Read n (2 or more). Print a hollow pyramid of n rows. The top row has one star, the bottom row has 2n - 1 stars, and middle rows show only their two edges.`,
      inputFormat: 'One integer.',
      outputFormat: 'n lines of the hollow pyramid.',
      constraints: '2 <= n <= 20',
      complexity: 'O(n^2)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: n - row leading spaces; solid top and bottom */`,
      examples: [
        { input: '4', output: `   *
  * *
 *   *
*******`, explanation: 'The last row closes the pyramid base.' },
      ],
      tests: [
        { input: '2', output: ` *
***`, hidden: false },
        { input: '3', output: `  *
 * *
*****`, hidden: true },
        { input: '4', output: `   *
  * *
 *   *
*******`, hidden: true },
        { input: '5', output: `    *
   * *
  *   *
 *     *
*********`, hidden: true },
      ],
      hints: [
        `Leading spaces are n - row.`,
        `The top row prints one star; the bottom prints 2n - 1.`,
        `A middle row prints star, 2*row - 3 spaces, star.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    for (int row = 1; row <= n; ++row) {
        for (int s = 0; s < n - row; ++s) {
            cout << ' ';
        }

        if (row == 1) {
            cout << '*';
        } else if (row == n) {
            for (int col = 0; col < 2 * n - 1; ++col) {
                cout << '*';
            }
        } else {
            cout << '*';
            for (int col = 0; col < 2 * row - 3; ++col) {
                cout << ' ';
            }
            cout << '*';
        }

        cout << endl;
    }

    return 0;
}
`,
        explanationEn: 'Pyramid width grows by two each row, so the inner gap grows by two as well.',
        explanationHi: 'pyramid width har row do badhti; andar ka gap bhi do badhta.',
      },
      edgeCases: [],
      tags: ['cpp', 'patterns', 'hollow'],
    },
    {
      id: 'cpp-patterns-l2-04-powers-of-two-triangle',
      title: 'Powers Of Two Triangle',
      level: 2,
      seq: 12,
      type: 'coding',
      objective: 'Generate a geometric sequence per row.',
      concept: 'Each row starts at one and doubles the value for every additional column.',
      statement: `Read n. Row i prints the first i powers of two separated by spaces:
1
1 2
1 2 4
...`,
      inputFormat: 'One integer.',
      outputFormat: 'n lines of powers of two.',
      constraints: '1 <= n <= 20',
      complexity: 'O(n^2)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: value starts at 1; double it after each print */`,
      examples: [
        { input: '3', output: `1
1 2
1 2 4`, explanation: 'Every row starts from one and doubles.' },
      ],
      tests: [
        { input: '1', output: '1', hidden: false },
        { input: '2', output: `1
1 2`, hidden: true },
        { input: '3', output: `1
1 2
1 2 4`, hidden: true },
        { input: '5', output: `1
1 2
1 2 4
1 2 4 8
1 2 4 8 16`, hidden: true },
      ],
      hints: [
        `Reset value to one at the start of every row.`,
        `Multiply value by two after printing it.`,
        `A space goes before every term except the first.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    for (int row = 1; row <= n; ++row) {
        int value = 1;
        for (int col = 0; col < row; ++col) {
            if (col > 0) {
                cout << ' ';
            }
            cout << value;
            value *= 2;
        }
        cout << endl;
    }

    return 0;
}
`,
        explanationEn: 'The inner value resets because each row restarts the geometric sequence.',
        explanationHi: 'inner value reset hoti kyunki har row sequence phir se shuru karti.',
      },
      edgeCases: [],
      tags: ['cpp', 'patterns', 'math'],
    },
    {
      id: 'cpp-patterns-l2-05-floyd-letters',
      title: 'Floyd Letters',
      level: 2,
      seq: 13,
      type: 'coding',
      objective: 'Keep a running letter across a triangle.',
      concept: 'Floyd-style filling uses one counter that never resets between rows.',
      statement: `Read n. Fill a triangle with consecutive letters in row-major order, without spaces:
A
BC
DEF
...

Use at most six rows so the alphabet is not exhausted.`,
      inputFormat: 'One integer.',
      outputFormat: 'n lines of consecutive letters.',
      constraints: '1 <= n <= 6',
      complexity: 'O(n^2)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: one letter counter outside both loops; increment after each print */`,
      examples: [
        { input: '3', output: `A
BC
DEF`, explanation: 'The alphabet continues across row boundaries.' },
      ],
      tests: [
        { input: '1', output: 'A', hidden: false },
        { input: '3', output: `A
BC
DEF`, hidden: true },
        { input: '5', output: `A
BC
DEF
GHIJ
KLMNO`, hidden: true },
        { input: '6', output: `A
BC
DEF
GHIJ
KLMNO
PQRSTU`, hidden: true },
      ],
      hints: [
        `Unlike the repeated-letter triangle, the counter does not reset.`,
        `Row i has i letters.`,
        `Increment the letter immediately after printing it.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    char letter = 'A';
    for (int row = 1; row <= n; ++row) {
        for (int col = 0; col < row; ++col) {
            cout << letter;
            letter++;
        }
        cout << endl;
    }

    return 0;
}
`,
        explanationEn: 'This is Floyd-style filling applied to letters instead of numbers.',
        explanationHi: 'yeh Floyd-style filling hai; numbers ki jagah letters.',
      },
      edgeCases: [],
      tags: ['cpp', 'patterns', 'char'],
    },
    {
      id: 'cpp-patterns-l2-06-border-ones-grid',
      title: 'Border Ones Grid',
      level: 2,
      seq: 14,
      type: 'coding',
      objective: 'Test border membership for every cell.',
      concept: 'A cell is on the border when its row or column is at either edge.',
      statement: `Read n. Print an n by n grid where border cells are 1 and interior cells are 0, separated by single spaces:
1 1 1
1 0 1
1 1 1`,
      inputFormat: 'One integer.',
      outputFormat: 'n lines of 0 and 1.',
      constraints: '1 <= n <= 20',
      complexity: 'O(n^2)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: border when row is 0/n-1 or col is 0/n-1 */`,
      examples: [
        { input: '3', output: `1 1 1
1 0 1
1 1 1`, explanation: 'Only the centre is interior.' },
      ],
      tests: [
        { input: '1', output: '1', hidden: false },
        { input: '2', output: `1 1
1 1`, hidden: true },
        { input: '3', output: `1 1 1
1 0 1
1 1 1`, hidden: true },
        { input: '4', output: `1 1 1 1
1 0 0 1
1 0 0 1
1 1 1 1`, hidden: true },
      ],
      hints: [
        `Check row == 0, row == n - 1, col == 0 or col == n - 1.`,
        `Every cell needs its own value.`,
        `Separate columns with one space.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    for (int row = 0; row < n; ++row) {
        for (int col = 0; col < n; ++col) {
            if (col > 0) {
                cout << ' ';
            }
            bool border = (row == 0 || row == n - 1 || col == 0 || col == n - 1);
            cout << (border ? 1 : 0);
        }
        cout << endl;
    }

    return 0;
}
`,
        explanationEn: 'Border membership is a pure coordinate test, so no special row cases are needed.',
        explanationHi: 'border membership pure coordinate test hai; special row cases nahi chahiye.',
      },
      edgeCases: [],
      tags: ['cpp', 'patterns', 'grid'],
    },
    {
      id: 'cpp-patterns-l2-07-letter-pyramid',
      title: 'Letter Pyramid',
      level: 2,
      seq: 15,
      type: 'coding',
      objective: 'Mirror a letter sequence around its peak.',
      concept: 'Row i climbs from A to its peak letter and then descends back to A.',
      statement: `Read n. Print a centred letter pyramid:
  A
 ABA
ABCBA

Row i has n - i leading spaces and climbs A to the i-th letter, then back down to A.`,
      inputFormat: 'One integer.',
      outputFormat: 'n lines of the letter pyramid.',
      constraints: '1 <= n <= 26',
      complexity: 'O(n^2)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: leading spaces, ascending letters, descending letters */`,
      examples: [
        { input: '3', output: `  A
 ABA
ABCBA`, explanation: 'The peak grows by one letter per row.' },
      ],
      tests: [
        { input: '1', output: 'A', hidden: false },
        { input: '2', output: ` A
ABA`, hidden: true },
        { input: '3', output: `  A
 ABA
ABCBA`, hidden: true },
        { input: '4', output: `   A
  ABA
 ABCBA
ABCDCBA`, hidden: true },
      ],
      hints: [
        `Leading spaces are n - row.`,
        `The ascent prints columns 0 through row - 1.`,
        `The descent starts at row - 2 and goes down to zero.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    for (int row = 1; row <= n; ++row) {
        for (int s = 0; s < n - row; ++s) {
            cout << ' ';
        }
        for (int col = 0; col < row; ++col) {
            cout << char('A' + col);
        }
        for (int col = row - 2; col >= 0; --col) {
            cout << char('A' + col);
        }
        cout << endl;
    }

    return 0;
}
`,
        explanationEn: 'The peak letter is printed once by the ascent; the descent starts one letter earlier.',
        explanationHi: 'peak letter ascent ek baar print karta; descent ek letter pehle se shuru.',
      },
      edgeCases: [],
      tags: ['cpp', 'patterns', 'char'],
    },
    {
      id: 'cpp-patterns-l3-01-bowtie',
      title: 'Bowtie',
      level: 3,
      seq: 16,
      type: 'coding',
      objective: 'Combine a shrinking gap with growing edge blocks.',
      concept: 'Both halves use the same row formula; the lower half mirrors the upper without repeating the middle.',
      statement: `Read n (2 or more). Print a bowtie with 2n - 1 rows:
*    *
**  **
******
**  **
*    *

Row i of the top half has i stars, 2(n - i) spaces, then i stars. The middle row is solid.`,
      inputFormat: 'One integer.',
      outputFormat: '2n - 1 lines of the bowtie.',
      constraints: '2 <= n <= 20',
      complexity: 'O(n^2)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: top half rows 1..n, then mirrored rows n-1..1 */`,
      examples: [
        { input: '3', output: `*    *
**  **
******
**  **
*    *`, explanation: 'The middle row joins the two triangles.' },
      ],
      tests: [
        { input: '2', output: `*  *
****
*  *`, hidden: false },
        { input: '3', output: `*    *
**  **
******
**  **
*    *`, hidden: true },
        { input: '4', output: `*      *
**    **
***  ***
********
***  ***
**    **
*      *`, hidden: true },
        { input: '5', output: `*        *
**      **
***    ***
****  ****
**********
****  ****
***    ***
**      **
*        *`, hidden: true },
      ],
      hints: [
        `Write a helper loop body for one half and reuse the idea for the other.`,
        `The gap is 2 * (n - i) spaces.`,
        `The lower half runs from n - 1 down to 1.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    for (int row = 1; row <= n; ++row) {
        for (int col = 0; col < row; ++col) {
            cout << '*';
        }
        for (int s = 0; s < 2 * (n - row); ++s) {
            cout << ' ';
        }
        for (int col = 0; col < row; ++col) {
            cout << '*';
        }
        cout << endl;
    }

    for (int row = n - 1; row >= 1; --row) {
        for (int col = 0; col < row; ++col) {
            cout << '*';
        }
        for (int s = 0; s < 2 * (n - row); ++s) {
            cout << ' ';
        }
        for (int col = 0; col < row; ++col) {
            cout << '*';
        }
        cout << endl;
    }

    return 0;
}
`,
        explanationEn: 'The lower half is the upper half traversed in reverse, skipping the shared middle.',
        explanationHi: 'lower half upper half ka reverse hai; shared middle skip hota.',
      },
      edgeCases: [],
      tags: ['cpp', 'patterns', 'mirror'],
    },
    {
      id: 'cpp-patterns-l3-02-hollow-rhombus',
      title: 'Hollow Rhombus',
      level: 3,
      seq: 17,
      type: 'coding',
      objective: 'Outline a slanted parallelogram.',
      concept: 'The top and bottom rows are solid; middle rows shift right and keep only their two edge stars.',
      statement: `Read n (2 or more). Print a hollow rhombus:
****
 *  *
  *  *
   ****

The first row is solid. Each later row shifts right by one space; the last row is solid and shifted.`,
      inputFormat: 'One integer.',
      outputFormat: 'n lines of the hollow rhombus.',
      constraints: '2 <= n <= 20',
      complexity: 'O(n^2)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: first row solid, middle rows edges only, last row shifted solid */`,
      examples: [
        { input: '3', output: `***
 * *
  ***`, explanation: 'The outline slants right as it descends.' },
      ],
      tests: [
        { input: '2', output: `**
 **`, hidden: false },
        { input: '3', output: `***
 * *
  ***`, hidden: true },
        { input: '4', output: `****
 *  *
  *  *
   ****`, hidden: true },
        { input: '5', output: `*****
 *   *
  *   *
   *   *
    *****`, hidden: true },
      ],
      hints: [
        `Every row after the first starts with row - 1 spaces.`,
        `Middle rows print a star, n - 2 spaces, then a star.`,
        `The final row prints n stars after the shift.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    for (int row = 1; row <= n; ++row) {
        if (row > 1) {
            for (int s = 0; s < row - 1; ++s) {
                cout << ' ';
            }
        }

        if (row == 1 || row == n) {
            for (int col = 0; col < n; ++col) {
                cout << '*';
            }
        } else {
            cout << '*';
            for (int col = 0; col < n - 2; ++col) {
                cout << ' ';
            }
            cout << '*';
        }
        cout << endl;
    }

    return 0;
}
`,
        explanationEn: 'The slant comes from the increasing left padding; the outline comes from the hollow middle.',
        explanationHi: 'slant badhti left padding se; outline hollow middle se.',
      },
      edgeCases: [],
      tags: ['cpp', 'patterns', 'hollow'],
    },
    {
      id: 'cpp-patterns-l3-03-concentric-number-square',
      title: 'Concentric Number Square',
      level: 3,
      seq: 18,
      type: 'coding',
      objective: 'Compute ring depth from four distances.',
      concept: 'A cell value is one plus the smallest distance to any edge.',
      statement: `Read n. Print an n by n grid of concentric rings, with ring 1 on the border, ring 2 inside it, and so on. Separate values with single spaces:
1 1 1 1 1
1 2 2 2 1
1 2 3 2 1
1 2 2 2 1
1 1 1 1 1`,
      inputFormat: 'One integer.',
      outputFormat: 'n lines of ring numbers.',
      constraints: '1 <= n <= 9',
      complexity: 'O(n^2)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: value = 1 + min(row, col, n-1-row, n-1-col) */`,
      examples: [
        { input: '3', output: `1 1 1
1 2 1
1 1 1`, explanation: 'The single centre cell is ring two.' },
      ],
      tests: [
        { input: '1', output: '1', hidden: false },
        { input: '3', output: `1 1 1
1 2 1
1 1 1`, hidden: true },
        { input: '4', output: `1 1 1 1
1 2 2 1
1 2 2 1
1 1 1 1`, hidden: true },
        { input: '5', output: `1 1 1 1 1
1 2 2 2 1
1 2 3 2 1
1 2 2 2 1
1 1 1 1 1`, hidden: true },
      ],
      hints: [
        `The distance to the top or bottom is row or n - 1 - row.`,
        `Take the minimum of the four edge distances.`,
        `Add one because the outer ring is numbered one.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    for (int row = 0; row < n; ++row) {
        for (int col = 0; col < n; ++col) {
            if (col > 0) {
                cout << ' ';
            }
            int top = row;
            int bottom = n - 1 - row;
            int left = col;
            int right = n - 1 - col;
            int ring = 1 + min(min(top, bottom), min(left, right));
            cout << ring;
        }
        cout << endl;
    }

    return 0;
}
`,
        explanationEn: 'Concentric rings are level sets of the distance-to-edge function.',
        explanationHi: 'concentric rings distance-to-edge function ke level sets hain.',
      },
      edgeCases: [],
      tags: ['cpp', 'patterns', 'grid'],
    },
    {
      id: 'cpp-patterns-l3-04-alphabet-diamond',
      title: 'Alphabet Diamond',
      level: 3,
      seq: 19,
      type: 'coding',
      objective: 'Mirror a letter pyramid into a diamond.',
      concept: 'The lower half repeats the upper pyramid rows in reverse order.',
      statement: `Read n. Print an alphabet diamond with 2n - 1 rows:
  A
 ABA
ABCBA
 ABA
  A`,
      inputFormat: 'One integer.',
      outputFormat: '2n - 1 lines of the diamond.',
      constraints: '1 <= n <= 26',
      complexity: 'O(n^2)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: top pyramid rows 1..n, then bottom rows n-1..1 */`,
      examples: [
        { input: '3', output: `  A
 ABA
ABCBA
 ABA
  A`, explanation: 'The widest row is printed once, in the middle.' },
      ],
      tests: [
        { input: '1', output: 'A', hidden: false },
        { input: '2', output: ` A
ABA
 A`, hidden: true },
        { input: '3', output: `  A
 ABA
ABCBA
 ABA
  A`, hidden: true },
        { input: '4', output: `   A
  ABA
 ABCBA
ABCDCBA
 ABCBA
  ABA
   A`, hidden: true },
      ],
      hints: [
        `The top half is the letter pyramid.`,
        `The bottom half starts at n - 1 and goes down to one.`,
        `Only the widest row is not repeated.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    for (int row = 1; row <= n; ++row) {
        for (int s = 0; s < n - row; ++s) {
            cout << ' ';
        }
        for (int col = 0; col < row; ++col) {
            cout << char('A' + col);
        }
        for (int col = row - 2; col >= 0; --col) {
            cout << char('A' + col);
        }
        cout << endl;
    }

    for (int row = n - 1; row >= 1; --row) {
        for (int s = 0; s < n - row; ++s) {
            cout << ' ';
        }
        for (int col = 0; col < row; ++col) {
            cout << char('A' + col);
        }
        for (int col = row - 2; col >= 0; --col) {
            cout << char('A' + col);
        }
        cout << endl;
    }

    return 0;
}
`,
        explanationEn: 'Reusing the pyramid body for both halves keeps the diamond symmetrical.',
        explanationHi: 'dono halves ke liye pyramid body reuse karne se diamond symmetrical rehta.',
      },
      edgeCases: [],
      tags: ['cpp', 'patterns', 'char'],
    },
    {
      id: 'cpp-patterns-l3-05-butterfly',
      title: 'Butterfly',
      level: 3,
      seq: 20,
      type: 'coding',
      objective: 'Print a four-quadrant mirror pattern.',
      concept: 'Each of the first n rows has i stars, a gap of 2(n-i) spaces, and i stars; the last n rows mirror that.',
      statement: `Read n. Print a butterfly with 2n rows:
*    *
**  **
******
******
**  **
*    *

The top half grows, the bottom half shrinks, and the two widest rows meet in the middle.`,
      inputFormat: 'One integer.',
      outputFormat: '2n lines of the butterfly.',
      constraints: '1 <= n <= 20',
      complexity: 'O(n^2)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: rows 1..n, then rows n..1 again */`,
      examples: [
        { input: '3', output: `*    *
**  **
******
******
**  **
*    *`, explanation: 'The two halves meet at two full rows.' },
      ],
      tests: [
        { input: '1', output: `**
**`, hidden: false },
        { input: '2', output: `*  *
****
****
*  *`, hidden: true },
        { input: '3', output: `*    *
**  **
******
******
**  **
*    *`, hidden: true },
        { input: '4', output: `*      *
**    **
***  ***
********
********
***  ***
**    **
*      *`, hidden: true },
      ],
      hints: [
        `The gap is 2 * (n - i) spaces.`,
        `The middle two rows have no gap.`,
        `The bottom half is the top half in reverse order.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    for (int row = 1; row <= n; ++row) {
        for (int col = 0; col < row; ++col) {
            cout << '*';
        }
        for (int s = 0; s < 2 * (n - row); ++s) {
            cout << ' ';
        }
        for (int col = 0; col < row; ++col) {
            cout << '*';
        }
        cout << endl;
    }

    for (int row = n; row >= 1; --row) {
        for (int col = 0; col < row; ++col) {
            cout << '*';
        }
        for (int s = 0; s < 2 * (n - row); ++s) {
            cout << ' ';
        }
        for (int col = 0; col < row; ++col) {
            cout << '*';
        }
        cout << endl;
    }

    return 0;
}
`,
        explanationEn: 'The butterfly is a bowtie whose middle row is printed twice.',
        explanationHi: 'butterfly bowtie hai jiska middle row do baar print hota.',
      },
      edgeCases: [],
      tags: ['cpp', 'patterns', 'mirror'],
    },
  ],
};
