'use strict';
/** Original DSA-bridge questions: patterns and loop control. */

const problems = [
  {
    slug: 'alternating-star-dash',
    title: 'Alternating Star-Dash Grid',
    level: 1,
    objective: 'Use row and column parity inside a nested loop.',
    concept: 'The character at (row, column) depends on (row + column) parity.',
    statement: 'Read n. Print an n by n grid. A cell is * when row + column is even and - otherwise. Rows and columns are 0-based.',
    inputFormat: 'One integer n.',
    outputFormat: 'n lines, each with n characters and no spaces.',
    constraints: '1 <= n <= 20.',
    complexity: 'O(n^2) time, O(1) extra space.',
    starter: 'loop over rows and columns; choose * or - from (row + column) % 2',
    examples: [
      { input: '3', output: '*-*\n-*-\n*-*', explanation: 'The pattern alternates in both directions.' },
    ],
    tests: [
      { input: '1', output: '*', hidden: false },
      { input: '4', output: '*-*-\n-*-*\n*-*-\n-*-*', hidden: false },
      { input: '2', output: '*-\n-*', hidden: true },
    ],
    hints: [
      'The top-left cell is (0, 0), so it must be a star.',
      'No spaces are printed between cells.',
    ],
    explanation: 'A nested loop visits every cell once. The parity test makes the diagonal bands alternate without storing a grid.',
    hindi: 'Har cell par (row + column) % 2 check karo; even par star, odd par dash.',
    tags: ['patterns', 'nested-loops', 'parity'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int row = 0; row < n; row++) {
            for (int col = 0; col < n; col++) {
                System.out.print((row + col) % 2 == 0 ? '*' : '-');
            }
            System.out.println();
        }
        sc.close();
    }
}`,
      python: String.raw`n = int(input())
for row in range(n):
    print("".join("*" if (row + col) % 2 == 0 else "-" for col in range(n)))`,
      c: String.raw`#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    for (int row = 0; row < n; row++) {
        for (int col = 0; col < n; col++) {
            putchar((row + col) % 2 == 0 ? '*' : '-');
        }
        putchar('\n');
    }
    return 0;
}`,
      cpp: String.raw`#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    for (int row = 0; row < n; ++row) {
        for (int col = 0; col < n; ++col) {
            cout << ((row + col) % 2 == 0 ? '*' : '-');
        }
        cout << endl;
    }
    return 0;
}`,
    },
  },
  {
    slug: 'consecutive-integer-pyramid',
    title: 'Consecutive Integer Pyramid',
    level: 2,
    objective: 'Carry a counter across rows of a growing triangle.',
    concept: 'A single counter outside both loops continues across row boundaries.',
    statement: 'Read n. Print n rows. Row i contains i integers separated by single spaces, using the consecutive values 1, 2, 3, ... across the whole triangle.',
    inputFormat: 'One integer n.',
    outputFormat: 'n lines with space-separated integers and no trailing spaces.',
    constraints: '1 <= n <= 20.',
    complexity: 'O(n^2) time, O(1) extra space.',
    starter: 'keep one counter, print i values on row i and increment across rows',
    examples: [
      { input: '3', output: '1\n2 3\n4 5 6', explanation: 'The counter continues from row to row.' },
    ],
    tests: [
      { input: '1', output: '1', hidden: false },
      { input: '4', output: '1\n2 3\n4 5 6\n7 8 9 10', hidden: false },
      { input: '2', output: '1\n2 3', hidden: true },
    ],
    hints: [
      'Do not reset the counter at the start of each row.',
      'Print a space before every value except the first in its row.',
    ],
    explanation: 'The outer loop controls rows and the inner loop controls how many values the row receives. The counter is shared state between them.',
    hindi: 'Counter ko row ke bahar rakho; har value print karke increment karo.',
    tags: ['patterns', 'nested-loops', 'counter'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int value = 1;
        for (int row = 1; row <= n; row++) {
            for (int col = 1; col <= row; col++) {
                if (col > 1) System.out.print(" ");
                System.out.print(value);
                value++;
            }
            System.out.println();
        }
        sc.close();
    }
}`,
      python: String.raw`n = int(input())
value = 1
for row in range(1, n + 1):
    line = []
    for _ in range(row):
        line.append(str(value))
        value += 1
    print(" ".join(line))`,
      c: String.raw`#include <stdio.h>

int main(void) {
    int n, value = 1;
    scanf("%d", &n);
    for (int row = 1; row <= n; row++) {
        for (int col = 1; col <= row; col++) {
            if (col > 1) printf(" ");
            printf("%d", value);
            value++;
        }
        printf("\n");
    }
    return 0;
}`,
      cpp: String.raw`#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int value = 1;
    for (int row = 1; row <= n; ++row) {
        for (int col = 1; col <= row; ++col) {
            if (col > 1) cout << " ";
            cout << value++;
        }
        cout << endl;
    }
    return 0;
}`,
    },
  },
  {
    slug: 'multiplication-triangle',
    title: 'Multiplication Table Triangle',
    level: 2,
    objective: 'Use the row number as a multiplier inside a nested loop.',
    concept: 'A lower-triangular table prints i products on row i.',
    statement: 'Read n. Row i must print the products i*1, i*2, ..., i*i separated by single spaces. Print n rows in total.',
    inputFormat: 'One integer n.',
    outputFormat: 'n lines of space-separated integers, no trailing spaces.',
    constraints: '1 <= n <= 20.',
    complexity: 'O(n^2) time, O(1) extra space.',
    starter: 'for row i, print i products from i*1 through i*i',
    examples: [
      { input: '3', output: '1\n2 4\n3 6 9', explanation: 'Row 3 stops at 3*3 = 9.' },
    ],
    tests: [
      { input: '1', output: '1', hidden: false },
      { input: '4', output: '1\n2 4\n3 6 9\n4 8 12 16', hidden: false },
      { input: '2', output: '1\n2 4', hidden: true },
    ],
    hints: [
      'The inner loop runs from 1 to row, not from 1 to n.',
      'The product is row * col.',
    ],
    explanation: 'This is a direct nested-loop translation of a multiplication table restricted to its lower triangle.',
    hindi: 'Row i par i values print karo: i*1 se i*i tak.',
    tags: ['patterns', 'nested-loops', 'multiplication'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int row = 1; row <= n; row++) {
            for (int col = 1; col <= row; col++) {
                if (col > 1) System.out.print(" ");
                System.out.print(row * col);
            }
            System.out.println();
        }
        sc.close();
    }
}`,
      python: String.raw`n = int(input())
for row in range(1, n + 1):
    print(" ".join(str(row * col) for col in range(1, row + 1)))`,
      c: String.raw`#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    for (int row = 1; row <= n; row++) {
        for (int col = 1; col <= row; col++) {
            if (col > 1) printf(" ");
            printf("%d", row * col);
        }
        printf("\n");
    }
    return 0;
}`,
      cpp: String.raw`#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    for (int row = 1; row <= n; ++row) {
        for (int col = 1; col <= row; ++col) {
            if (col > 1) cout << " ";
            cout << row * col;
        }
        cout << endl;
    }
    return 0;
}`,
    },
  },
  {
    slug: 'odd-number-triangle',
    title: 'Odd Sequence Triangle',
    level: 2,
    objective: 'Generate a continuous odd-number sequence across rows.',
    concept: 'Odd numbers advance by two, so the next value is current + 2.',
    statement: 'Read n. Row i contains i odd numbers separated by single spaces. Start at 1 and continue the odd sequence across the whole triangle.',
    inputFormat: 'One integer n.',
    outputFormat: 'n lines of space-separated odd integers, no trailing spaces.',
    constraints: '1 <= n <= 20.',
    complexity: 'O(n^2) time, O(1) extra space.',
    starter: 'keep one odd counter, print i values on row i and add 2 after each value',
    examples: [
      { input: '3', output: '1\n3 5\n7 9 11', explanation: 'The odd sequence continues across rows.' },
    ],
    tests: [
      { input: '1', output: '1', hidden: false },
      { input: '4', output: '1\n3 5\n7 9 11\n13 15 17 19', hidden: false },
      { input: '2', output: '1\n3 5', hidden: true },
    ],
    hints: [
      'The counter starts at 1 and increases by 2, not by 1.',
      'Do not reset the counter when a new row begins.',
    ],
    explanation: 'The same shared-counter pattern as the consecutive pyramid works here, with a step of two instead of one.',
    hindi: 'Odd counter 1 se shuru karo; har print ke baad 2 add karo.',
    tags: ['patterns', 'nested-loops', 'odd-numbers'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int odd = 1;
        for (int row = 1; row <= n; row++) {
            for (int col = 1; col <= row; col++) {
                if (col > 1) System.out.print(" ");
                System.out.print(odd);
                odd += 2;
            }
            System.out.println();
        }
        sc.close();
    }
}`,
      python: String.raw`n = int(input())
odd = 1
for row in range(1, n + 1):
    values = []
    for _ in range(row):
        values.append(str(odd))
        odd += 2
    print(" ".join(values))`,
      c: String.raw`#include <stdio.h>

int main(void) {
    int n, odd = 1;
    scanf("%d", &n);
    for (int row = 1; row <= n; row++) {
        for (int col = 1; col <= row; col++) {
            if (col > 1) printf(" ");
            printf("%d", odd);
            odd += 2;
        }
        printf("\n");
    }
    return 0;
}`,
      cpp: String.raw`#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int odd = 1;
    for (int row = 1; row <= n; ++row) {
        for (int col = 1; col <= row; ++col) {
            if (col > 1) cout << " ";
            cout << odd;
            odd += 2;
        }
        cout << endl;
    }
    return 0;
}`,
    },
  },
  {
    slug: 'right-aligned-inverted-triangle',
    title: 'Right-Aligned Inverted Triangle',
    level: 2,
    objective: 'Combine leading spaces with a shrinking star row.',
    concept: 'Row i needs i leading spaces and n - i stars.',
    statement: 'Read n. Print an inverted right triangle of stars, aligned to the right. Row i (0-based) has i leading spaces followed by n - i stars.',
    inputFormat: 'One integer n.',
    outputFormat: 'n lines of spaces and stars, with no trailing spaces.',
    constraints: '1 <= n <= 20.',
    complexity: 'O(n^2) time, O(1) extra space.',
    starter: 'for each row print the required spaces, then the remaining stars',
    examples: [
      { input: '3', output: '***\n **\n  *', explanation: 'The stars shrink while the leading gap grows.' },
    ],
    tests: [
      { input: '1', output: '*', hidden: false },
      { input: '4', output: '****\n ***\n  **\n   *', hidden: false },
      { input: '2', output: '**\n *', hidden: true },
    ],
    hints: [
      'Row 0 has no leading spaces and n stars.',
      'The last row has n-1 spaces and one star.',
    ],
    explanation: 'Two inner loops per row handle the gap and the stars. Their lengths always add up to n.',
    hindi: 'Row i par i spaces aur n-i stars print karo.',
    tags: ['patterns', 'spaces', 'stars'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int row = 0; row < n; row++) {
            for (int space = 0; space < row; space++) System.out.print(" ");
            for (int star = 0; star < n - row; star++) System.out.print("*");
            System.out.println();
        }
        sc.close();
    }
}`,
      python: String.raw`n = int(input())
for row in range(n):
    print(" " * row + "*" * (n - row))`,
      c: String.raw`#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    for (int row = 0; row < n; row++) {
        for (int space = 0; space < row; space++) putchar(' ');
        for (int star = 0; star < n - row; star++) putchar('*');
        putchar('\n');
    }
    return 0;
}`,
      cpp: String.raw`#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    for (int row = 0; row < n; ++row) {
        for (int space = 0; space < row; ++space) cout << " ";
        for (int star = 0; star < n - row; ++star) cout << "*";
        cout << endl;
    }
    return 0;
}`,
    },
  },
  {
    slug: 'hollow-square-diagonals',
    title: 'Hollow Square With Diagonals',
    level: 3,
    objective: 'Combine border and diagonal conditions in one grid.',
    concept: 'A cell is filled when it lies on the border, the main diagonal or the anti-diagonal.',
    statement: 'Read n. Print an n by n grid. Print * when a cell is on the border, on the main diagonal (row == column), or on the anti-diagonal (row + column == n - 1). Print a space otherwise.',
    inputFormat: 'One integer n.',
    outputFormat: 'n lines, each with n characters and no trailing spaces.',
    constraints: '3 <= n <= 20.',
    complexity: 'O(n^2) time, O(1) extra space.',
    starter: 'for every cell, test border OR main diagonal OR anti-diagonal',
    examples: [
      { input: '5', output: '*****\n** **\n* * *\n** **\n*****', explanation: 'The border and both diagonals are filled.' },
    ],
    tests: [
      { input: '3', output: '***\n***\n***', hidden: false },
      { input: '4', output: '****\n****\n****\n****', hidden: false },
      { input: '6', output: '******\n**  **\n* ** *\n* ** *\n**  **\n******', hidden: true },
    ],
    hints: [
      'Write one boolean expression for the three conditions.',
      'The anti-diagonal condition is row + column == n - 1.',
    ],
    explanation: 'The grid is generated directly from its geometry. No arrays are needed because each cell is decided independently.',
    hindi: 'Border ya i == j ya i + j == n - 1 par star; warna space.',
    tags: ['patterns', 'matrix', 'diagonals', 'conditions'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int row = 0; row < n; row++) {
            for (int col = 0; col < n; col++) {
                boolean border = row == 0 || row == n - 1 || col == 0 || col == n - 1;
                boolean diagonal = row == col || row + col == n - 1;
                System.out.print(border || diagonal ? '*' : ' ');
            }
            System.out.println();
        }
        sc.close();
    }
}`,
      python: String.raw`n = int(input())
for row in range(n):
    line = []
    for col in range(n):
        border = row == 0 or row == n - 1 or col == 0 or col == n - 1
        diagonal = row == col or row + col == n - 1
        line.append("*" if border or diagonal else " ")
    print("".join(line))`,
      c: String.raw`#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    for (int row = 0; row < n; row++) {
        for (int col = 0; col < n; col++) {
            int border = row == 0 || row == n - 1 || col == 0 || col == n - 1;
            int diagonal = row == col || row + col == n - 1;
            putchar(border || diagonal ? '*' : ' ');
        }
        putchar('\n');
    }
    return 0;
}`,
      cpp: String.raw`#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    for (int row = 0; row < n; ++row) {
        for (int col = 0; col < n; ++col) {
            bool border = row == 0 || row == n - 1 || col == 0 || col == n - 1;
            bool diagonal = row == col || row + col == n - 1;
            cout << (border || diagonal ? '*' : ' ');
        }
        cout << endl;
    }
    return 0;
}`,
    },
  },
  {
    slug: 'spiral-number-square',
    title: 'Spiral Number Square',
    level: 3,
    objective: 'Fill a matrix while shrinking four boundaries.',
    concept: 'A clockwise spiral is four directional passes followed by boundary shrinkage.',
    statement: 'Read n. Fill an n by n matrix with 1, 2, 3, ... in clockwise spiral order starting at the top-left cell and moving right. Print the matrix with single spaces between values.',
    inputFormat: 'One integer n.',
    outputFormat: 'n lines of n space-separated integers, no trailing spaces.',
    constraints: '1 <= n <= 6.',
    complexity: 'O(n^2) time, O(n^2) space.',
    starter: 'keep top, bottom, left and right boundaries; fill right, down, left, up and shrink',
    examples: [
      { input: '3', output: '1 2 3\n8 9 4\n7 6 5', explanation: 'The numbers travel around the outer ring and finish in the centre.' },
    ],
    tests: [
      { input: '2', output: '1 2\n4 3', hidden: false },
      { input: '4', output: '1 2 3 4\n12 13 14 5\n11 16 15 6\n10 9 8 7', hidden: false },
      { input: '1', output: '1', hidden: true },
    ],
    hints: [
      'After filling the top row, move the top boundary down.',
      'Guard the bottom row and left column passes so a single remaining row or column is not filled twice.',
    ],
    explanation: 'The four boundaries describe the unfilled rectangle. Each pass fills one side and shrinks that side, so every cell is written exactly once.',
    hindi: 'Top, bottom, left, right boundaries rakho; right, down, left, up fill karke boundaries shrink karo.',
    tags: ['patterns', 'matrix', 'spiral', 'boundaries'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[][] matrix = new int[n][n];
        int top = 0, bottom = n - 1, left = 0, right = n - 1;
        int value = 1;
        while (top <= bottom && left <= right) {
            for (int col = left; col <= right; col++) matrix[top][col] = value++;
            top++;
            for (int row = top; row <= bottom; row++) matrix[row][right] = value++;
            right--;
            if (top <= bottom) {
                for (int col = right; col >= left; col--) matrix[bottom][col] = value++;
                bottom--;
            }
            if (left <= right) {
                for (int row = bottom; row >= top; row--) matrix[row][left] = value++;
                left++;
            }
        }
        for (int row = 0; row < n; row++) {
            for (int col = 0; col < n; col++) {
                if (col > 0) System.out.print(" ");
                System.out.print(matrix[row][col]);
            }
            System.out.println();
        }
        sc.close();
    }
}`,
      python: String.raw`n = int(input())
matrix = [[0] * n for _ in range(n)]
top, bottom, left, right = 0, n - 1, 0, n - 1
value = 1
while top <= bottom and left <= right:
    for col in range(left, right + 1):
        matrix[top][col] = value
        value += 1
    top += 1
    for row in range(top, bottom + 1):
        matrix[row][right] = value
        value += 1
    right -= 1
    if top <= bottom:
        for col in range(right, left - 1, -1):
            matrix[bottom][col] = value
            value += 1
        bottom -= 1
    if left <= right:
        for row in range(bottom, top - 1, -1):
            matrix[row][left] = value
            value += 1
        left += 1
for row in matrix:
    print(" ".join(map(str, row)))`,
      c: String.raw`#include <stdio.h>

int main(void) {
    int n, matrix[6][6];
    scanf("%d", &n);
    int top = 0, bottom = n - 1, left = 0, right = n - 1;
    int value = 1;
    while (top <= bottom && left <= right) {
        for (int col = left; col <= right; col++) matrix[top][col] = value++;
        top++;
        for (int row = top; row <= bottom; row++) matrix[row][right] = value++;
        right--;
        if (top <= bottom) {
            for (int col = right; col >= left; col--) matrix[bottom][col] = value++;
            bottom--;
        }
        if (left <= right) {
            for (int row = bottom; row >= top; row--) matrix[row][left] = value++;
            left++;
        }
    }
    for (int row = 0; row < n; row++) {
        for (int col = 0; col < n; col++) {
            if (col > 0) printf(" ");
            printf("%d", matrix[row][col]);
        }
        printf("\n");
    }
    return 0;
}`,
      cpp: String.raw`#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<vector<int>> matrix(n, vector<int>(n, 0));
    int top = 0, bottom = n - 1, left = 0, right = n - 1;
    int value = 1;
    while (top <= bottom && left <= right) {
        for (int col = left; col <= right; ++col) matrix[top][col] = value++;
        ++top;
        for (int row = top; row <= bottom; ++row) matrix[row][right] = value++;
        --right;
        if (top <= bottom) {
            for (int col = right; col >= left; --col) matrix[bottom][col] = value++;
            --bottom;
        }
        if (left <= right) {
            for (int row = bottom; row >= top; --row) matrix[row][left] = value++;
            ++left;
        }
    }
    for (int row = 0; row < n; ++row) {
        for (int col = 0; col < n; ++col) {
            if (col > 0) cout << " ";
            cout << matrix[row][col];
        }
        cout << endl;
    }
    return 0;
}`,
    },
  },
  {
    slug: 'number-hourglass',
    title: 'Number Hourglass',
    level: 3,
    objective: 'Build a symmetric pattern with two mirrored halves.',
    concept: 'The top half shrinks its width while increasing indentation; the bottom half mirrors it.',
    statement: 'Read n. Print a number hourglass. For i from 1 to n, print i-1 spaces followed by the numbers 1 through n-i+1 separated by spaces. Then mirror the rows for i from n-1 down to 1.',
    inputFormat: 'One integer n.',
    outputFormat: '2n-1 lines of numbers with leading spaces and no trailing spaces.',
    constraints: '1 <= n <= 9.',
    complexity: 'O(n^2) time, O(1) extra space.',
    starter: 'write a helper for one row, then run the top and bottom halves',
    examples: [
      { input: '3', output: '1 2 3\n 1 2\n  1\n 1 2\n1 2 3', explanation: 'The middle row is the single 1.' },
    ],
    tests: [
      { input: '1', output: '1', hidden: false },
      { input: '2', output: '1 2\n 1\n1 2', hidden: false },
      { input: '4', output: '1 2 3 4\n 1 2 3\n  1 2\n   1\n  1 2\n 1 2 3\n1 2 3 4', hidden: true },
    ],
    hints: [
      'A row for width w has n-w leading spaces and numbers 1..w.',
      'The bottom half repeats the top widths in reverse, excluding the width-1 middle row.',
    ],
    explanation: 'The pattern is two triangles sharing a tip. Factoring row printing into a helper keeps the two halves symmetrical.',
    hindi: 'Top half me width n se 1 tak, bottom half me 1 se n tak; har row me n-width spaces.',
    tags: ['patterns', 'symmetry', 'nested-loops'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    static void printRow(int n, int width) {
        for (int space = 0; space < n - width; space++) System.out.print(" ");
        for (int value = 1; value <= width; value++) {
            if (value > 1) System.out.print(" ");
            System.out.print(value);
        }
        System.out.println();
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int width = n; width >= 1; width--) printRow(n, width);
        for (int width = 2; width <= n; width++) printRow(n, width);
        sc.close();
    }
}`,
      python: String.raw`def print_row(n, width):
    print(" " * (n - width) + " ".join(str(value) for value in range(1, width + 1)))


n = int(input())
for width in range(n, 0, -1):
    print_row(n, width)
for width in range(2, n + 1):
    print_row(n, width)`,
      c: String.raw`#include <stdio.h>

void print_row(int n, int width) {
    for (int space = 0; space < n - width; space++) putchar(' ');
    for (int value = 1; value <= width; value++) {
        if (value > 1) putchar(' ');
        printf("%d", value);
    }
    putchar('\n');
}

int main(void) {
    int n;
    scanf("%d", &n);
    for (int width = n; width >= 1; width--) print_row(n, width);
    for (int width = 2; width <= n; width++) print_row(n, width);
    return 0;
}`,
      cpp: String.raw`#include <iostream>
using namespace std;

void printRow(int n, int width) {
    for (int space = 0; space < n - width; ++space) cout << " ";
    for (int value = 1; value <= width; ++value) {
        if (value > 1) cout << " ";
        cout << value;
    }
    cout << endl;
}

int main() {
    int n;
    cin >> n;
    for (int width = n; width >= 1; --width) printRow(n, width);
    for (int width = 2; width <= n; ++width) printRow(n, width);
    return 0;
}`,
    },
  },
  {
    slug: 'alternating-alphabet-triangle',
    title: 'Alternating Case Alphabet Triangle',
    level: 2,
    objective: 'Carry a letter counter across rows and alternate its case.',
    concept: 'The alphabet sequence advances continuously; only the displayed case changes per row.',
    statement: 'Read n. Row i contains i letters separated by single spaces. Letters advance alphabetically across the whole triangle, starting at A. Odd-numbered rows print uppercase letters; even-numbered rows print lowercase letters.',
    inputFormat: 'One integer n.',
    outputFormat: 'n lines of space-separated letters, no trailing spaces.',
    constraints: '1 <= n <= 26 and the total number of letters does not exceed 26.',
    complexity: 'O(n^2) time, O(1) extra space.',
    starter: 'keep a letter counter; on odd rows print uppercase, on even rows lowercase',
    examples: [
      { input: '3', output: 'A\nb c\nD E F', explanation: 'The sequence advances while the case follows the row number.' },
    ],
    tests: [
      { input: '1', output: 'A', hidden: false },
      { input: '2', output: 'A\nb c', hidden: false },
      { input: '5', output: 'A\nb c\nD E F\ng h i j\nK L M N O', hidden: true },
    ],
    hints: [
      'Advance the alphabet counter even when the displayed case changes.',
      'In C, uppercase letters start at A and lowercase letters start at a.',
    ],
    explanation: 'The row parity controls case, while a separate counter controls which letter is next. Keeping those concerns separate avoids mistakes.',
    hindi: 'Letter counter continuous rakho; odd row uppercase, even row lowercase print karo.',
    tags: ['patterns', 'alphabet', 'case', 'counter'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        char letter = 'A';
        for (int row = 1; row <= n; row++) {
            for (int col = 1; col <= row; col++) {
                if (col > 1) System.out.print(" ");
                char shown = row % 2 == 1 ? letter : Character.toLowerCase(letter);
                System.out.print(shown);
                letter++;
            }
            System.out.println();
        }
        sc.close();
    }
}`,
      python: String.raw`n = int(input())
letter = ord('A')
for row in range(1, n + 1):
    values = []
    for _ in range(row):
        shown = chr(letter) if row % 2 == 1 else chr(letter).lower()
        values.append(shown)
        letter += 1
    print(" ".join(values))`,
      c: String.raw`#include <stdio.h>

int main(void) {
    int n;
    char letter = 'A';
    scanf("%d", &n);
    for (int row = 1; row <= n; row++) {
        for (int col = 1; col <= row; col++) {
            if (col > 1) putchar(' ');
            char shown = row % 2 == 1 ? letter : (char)(letter - 'A' + 'a');
            putchar(shown);
            letter++;
        }
        putchar('\n');
    }
    return 0;
}`,
      cpp: String.raw`#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    char letter = 'A';
    for (int row = 1; row <= n; ++row) {
        for (int col = 1; col <= row; ++col) {
            if (col > 1) cout << " ";
            char shown = row % 2 == 1 ? letter : (char)(letter - 'A' + 'a');
            cout << shown;
            ++letter;
        }
        cout << endl;
    }
    return 0;
}`,
    },
  },
  {
    slug: 'hollow-number-pyramid',
    title: 'Hollow Number Pyramid',
    level: 3,
    objective: 'Combine centring, hollow interior rows and a solid base.',
    concept: 'Hollow rows print only their edge values; the base closes the shape.',
    statement: 'Read n. Print a hollow number pyramid. Row 1 prints a centred 1. Each middle row i prints a centred i, then spaces, then i again. The final row prints 1 2 ... n ... 2 1 as a solid base.',
    inputFormat: 'One integer n.',
    outputFormat: 'n lines with leading spaces and numbers, no trailing spaces.',
    constraints: '1 <= n <= 9.',
    complexity: 'O(n^2) time, O(1) extra space.',
    starter: 'centre each row with n-i spaces; special-case the first and last rows',
    examples: [
      { input: '4', output: '   1\n  2 2\n 3   3\n1 2 3 4 3 2 1', explanation: 'The middle rows are hollow and the base is solid.' },
    ],
    tests: [
      { input: '1', output: '1', hidden: false },
      { input: '2', output: ' 1\n1 2 1', hidden: false },
      { input: '3', output: '  1\n 2 2\n1 2 3 2 1', hidden: true },
    ],
    hints: [
      'The first row has no inner gap; the last row has no leading spaces.',
      'Middle row i has 2*i - 3 spaces between its two copies of i.',
    ],
    explanation: 'Three row shapes are needed: the apex, the hollow middle and the solid base. Handling them separately keeps each condition clear.',
    hindi: 'Pehli row centred 1; beech ki rows me i + gap + i; aakhri row solid base.',
    tags: ['patterns', 'pyramid', 'hollow', 'conditions'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int row = 1; row <= n; row++) {
            for (int space = 0; space < n - row; space++) System.out.print(" ");
            if (row == 1) {
                System.out.print("1");
            } else if (row == n) {
                for (int value = 1; value <= n; value++) {
                    if (value > 1) System.out.print(" ");
                    System.out.print(value);
                }
                for (int value = n - 1; value >= 1; value--) System.out.print(" " + value);
            } else {
                System.out.print(row);
                for (int space = 0; space < 2 * row - 3; space++) System.out.print(" ");
                System.out.print(row);
            }
            System.out.println();
        }
        sc.close();
    }
}`,
      python: String.raw`n = int(input())
for row in range(1, n + 1):
    line = " " * (n - row)
    if row == 1:
        line += "1"
    elif row == n:
        values = [str(value) for value in range(1, n + 1)]
        values += [str(value) for value in range(n - 1, 0, -1)]
        line += " ".join(values)
    else:
        line += str(row) + " " * (2 * row - 3) + str(row)
    print(line)`,
      c: String.raw`#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    for (int row = 1; row <= n; row++) {
        for (int space = 0; space < n - row; space++) putchar(' ');
        if (row == 1) {
            printf("1");
        } else if (row == n) {
            for (int value = 1; value <= n; value++) {
                if (value > 1) putchar(' ');
                printf("%d", value);
            }
            for (int value = n - 1; value >= 1; value--) printf(" %d", value);
        } else {
            printf("%d", row);
            for (int space = 0; space < 2 * row - 3; space++) putchar(' ');
            printf("%d", row);
        }
        putchar('\n');
    }
    return 0;
}`,
      cpp: String.raw`#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    for (int row = 1; row <= n; ++row) {
        for (int space = 0; space < n - row; ++space) cout << " ";
        if (row == 1) {
            cout << "1";
        } else if (row == n) {
            for (int value = 1; value <= n; ++value) {
                if (value > 1) cout << " ";
                cout << value;
            }
            for (int value = n - 1; value >= 1; --value) cout << " " << value;
        } else {
            cout << row;
            for (int space = 0; space < 2 * row - 3; ++space) cout << " ";
            cout << row;
        }
        cout << endl;
    }
    return 0;
}`,
    },
  },
];

module.exports = { problems };
