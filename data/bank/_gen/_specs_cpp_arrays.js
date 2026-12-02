'use strict';
/* cpp-arrays specs — C++ topic 8 of 14 (20 q: L1 x8, L2 x7, L3 x5).
   Duplicate check vs java/arrays (Ends, Total, Largest, Sum Evens, Backwards,
   Negative Scan, Double, Contains, Second Largest, Sorted, Reverse In Place,
   Frequency, Swap Adjacent, All Same, Rotate Right K, Dedup Sorted, Zero
   Shifter, Bubble Sort, Matrix Row Sums, Longest Equal Run) and python/lists
   (Collect Evens, First/Last, Reverse Line, Doubled Line, Even/Odd Tally,
   Min/Max Builtins, Len/Sum, Swap First/Last, Rotate One Left, Insert,
   Remove Every X, Replace, Slice, Second Largest Different, Sorted, Dedupe,
   Index Of Max, Swap Min/Max, Split Evens Odds, Mirror Pair Sums). Fresh
   C++ ARRAY tasks: averages, ranges, even-index sums, absolute sums,
   alternating sums, first-negative search, above-average counts, missing
   numbers, prefix sums, adjacent differences, palindrome checks, first peak,
   deletion with shifting, matrix diagonal sums, row maxima, sorted merging,
   Kadane, equilibrium indices, transposition and inversion counting. Code
   uses endl and fixed-size arrays sized 105/25. */

module.exports = {
  language: 'cpp',
  topic: {
    id: 'cpp-arrays',
    name: 'Arrays',
    description: 'C++ arrays: declaration, zero-based indexing, traversal, accumulation, searching, shifting, two-dimensional arrays, prefix sums, merging, Kadane and inversion counting.',
    sort_order: 8,
  },
  questions: [
    {
      id: 'cpp-arrays-l1-01-average',
      title: 'Array Average',
      level: 1,
      seq: 1,
      type: 'coding',
      objective: 'Traverse an array and compute a floating average.',
      concept: 'Sum every element, then divide by n using floating-point division.',
      statement: `Read n and then n integers. Print their average with two decimals:
Average: <value>`,
      inputFormat: 'n followed by n integers.',
      outputFormat: 'One Average: line.',
      constraints: '1 <= n <= 100; |values| <= 1000',
      complexity: 'O(n)',
      starterBody: `    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    /* TODO: sum the array; divide by n as a double */`,
      examples: [
        { input: '4 10 20 30 40', output: 'Average: 25.00', explanation: 'The total is 100 and there are four values.' },
      ],
      tests: [
        { input: '5 10 20 30 40 50', output: 'Average: 30.00', hidden: false },
        { input: '3 1 2 3', output: 'Average: 2.00', hidden: true },
        { input: '4 -5 5 1 1', output: 'Average: 0.50', hidden: true },
        { input: '1 7', output: 'Average: 7.00', hidden: true },
      ],
      hints: [
        `Use an integer sum for the whole array.`,
        `Cast the sum or n to double before dividing.`,
        `fixed with setprecision(2) controls the decimals.`,
      ],
      solution: {
        code: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    int sum = 0;
    for (int i = 0; i < n; ++i) {
        sum += a[i];
    }

    double average = static_cast<double>(sum) / n;
    cout << fixed << setprecision(2);
    cout << "Average: " << average << endl;

    return 0;
}
`,
        explanationEn: 'Integer division would drop the fractional part of the average.',
        explanationHi: 'integer division average ka fractional part gira dega.',
      },
      edgeCases: [],
      tags: ['cpp', 'arrays'],
    },
    {
      id: 'cpp-arrays-l1-02-range',
      title: 'Array Range',
      level: 1,
      seq: 2,
      type: 'coding',
      objective: 'Find a maximum and minimum in one pass.',
      concept: 'Initialize both extremes with the first element, then compare every later element.',
      statement: `Read n and then n integers. Print the difference between the largest and smallest:
Range: <value>`,
      inputFormat: 'n followed by n integers.',
      outputFormat: 'One Range: line.',
      constraints: '1 <= n <= 100; |values| <= 1000',
      complexity: 'O(n)',
      starterBody: `    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    /* TODO: max and min start at a[0]; print max - min */`,
      examples: [
        { input: '5 3 9 2 7 4', output: 'Range: 7', explanation: 'The largest is 9 and the smallest is 2.' },
      ],
      tests: [
        { input: '5 3 9 2 7 4', output: 'Range: 7', hidden: false },
        { input: '1 5', output: 'Range: 0', hidden: true },
        { input: '4 -3 -8 0 2', output: 'Range: 10', hidden: true },
        { input: '3 10 10 10', output: 'Range: 0', hidden: true },
      ],
      hints: [
        `Start both max and min at the first element.`,
        `Update max when a value is larger and min when it is smaller.`,
        `The range is max - min, not min - max.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    int largest = a[0];
    int smallest = a[0];
    for (int i = 1; i < n; ++i) {
        if (a[i] > largest) largest = a[i];
        if (a[i] < smallest) smallest = a[i];
    }

    cout << "Range: " << largest - smallest << endl;

    return 0;
}
`,
        explanationEn: 'One pass is enough because the two extremes are independent.',
        explanationHi: 'ek pass kaafi hai; dono extremes independent hain.',
      },
      edgeCases: [],
      tags: ['cpp', 'arrays'],
    },
    {
      id: 'cpp-arrays-l1-03-even-index-sum',
      title: 'Even Index Sum',
      level: 1,
      seq: 3,
      type: 'coding',
      objective: 'Step through an array by two.',
      concept: 'Index zero counts as even, so the sum includes the first, third, fifth elements.',
      statement: `Read n and then n integers. Sum the elements at even zero-based indices:
Sum: <value>`,
      inputFormat: 'n followed by n integers.',
      outputFormat: 'One Sum: line.',
      constraints: '1 <= n <= 100; |values| <= 1000',
      complexity: 'O(n)',
      starterBody: `    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    /* TODO: loop i += 2 starting at 0 */`,
      examples: [
        { input: '5 1 2 3 4 5', output: 'Sum: 9', explanation: 'One plus three plus five is nine.' },
      ],
      tests: [
        { input: '5 1 2 3 4 5', output: 'Sum: 9', hidden: false },
        { input: '1 8', output: 'Sum: 8', hidden: true },
        { input: '4 10 20 30 40', output: 'Sum: 40', hidden: true },
        { input: '6 -1 -2 -3 -4 -5 -6', output: 'Sum: -9', hidden: true },
      ],
      hints: [
        `The index condition is i % 2 == 0.`,
        `You can also increment i by two each iteration.`,
        `Do not confuse even indices with even values.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    int sum = 0;
    for (int i = 0; i < n; i += 2) {
        sum += a[i];
    }

    cout << "Sum: " << sum << endl;

    return 0;
}
`,
        explanationEn: 'The step of two is a compact way to visit every other index.',
        explanationHi: 'do ka step har doosra index visit karne ka compact tarika.',
      },
      edgeCases: [],
      tags: ['cpp', 'arrays'],
    },
    {
      id: 'cpp-arrays-l1-04-absolute-sum',
      title: 'Absolute Sum',
      level: 1,
      seq: 4,
      type: 'coding',
      objective: 'Normalise signs while accumulating.',
      concept: 'A value is made non-negative by negating it when it is below zero.',
      statement: `Read n and then n integers. Print the sum of their absolute values:
Sum: <value>`,
      inputFormat: 'n followed by n integers.',
      outputFormat: 'One Sum: line.',
      constraints: '1 <= n <= 100; |values| <= 1000',
      complexity: 'O(n)',
      starterBody: `    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    /* TODO: add a[i] when non-negative, otherwise add -a[i] */`,
      examples: [
        { input: '4 -1 2 -3 4', output: 'Sum: 10', explanation: 'The magnitudes are one, two, three and four.' },
      ],
      tests: [
        { input: '5 -1 2 -3 4 -5', output: 'Sum: 15', hidden: false },
        { input: '3 0 0 0', output: 'Sum: 0', hidden: true },
        { input: '4 -10 -20 5 5', output: 'Sum: 40', hidden: true },
        { input: '2 -7 3', output: 'Sum: 10', hidden: true },
      ],
      hints: [
        `Do not change the original array unless asked.`,
        `Use a conditional expression or an if statement.`,
        `The absolute value of zero is zero.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    int sum = 0;
    for (int i = 0; i < n; ++i) {
        if (a[i] < 0) {
            sum += -a[i];
        } else {
            sum += a[i];
        }
    }

    cout << "Sum: " << sum << endl;

    return 0;
}
`,
        explanationEn: 'Negating a negative value is the simplest way to take a magnitude.',
        explanationHi: 'negative ko negate karna magnitude nikalne ka simplest tarika.',
      },
      edgeCases: [],
      tags: ['cpp', 'arrays'],
    },
    {
      id: 'cpp-arrays-l1-05-alternating-sum',
      title: 'Alternating Array Sum',
      level: 1,
      seq: 5,
      type: 'coding',
      objective: 'Use index parity to alternate operations.',
      concept: 'Even indices are added and odd indices are subtracted, starting with addition.',
      statement: `Read n and then n integers. Compute:
a[0] - a[1] + a[2] - a[3] + ...

Print:
Sum: <value>`,
      inputFormat: 'n followed by n integers.',
      outputFormat: 'One Sum: line.',
      constraints: '1 <= n <= 100; |values| <= 1000',
      complexity: 'O(n)',
      starterBody: `    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    /* TODO: add at even indices, subtract at odd indices */`,
      examples: [
        { input: '4 10 3 5 2', output: 'Sum: 10', explanation: '10 - 3 + 5 - 2 is 10.' },
      ],
      tests: [
        { input: '4 10 3 5 2', output: 'Sum: 10', hidden: false },
        { input: '3 1 2 3', output: 'Sum: 2', hidden: true },
        { input: '5 5 5 5 5 5', output: 'Sum: 5', hidden: true },
        { input: '2 100 1', output: 'Sum: 99', hidden: true },
      ],
      hints: [
        `Test i % 2 == 0 inside the loop.`,
        `The first element is always added.`,
        `This is different from summing the even values.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    int sum = 0;
    for (int i = 0; i < n; ++i) {
        if (i % 2 == 0) {
            sum += a[i];
        } else {
            sum -= a[i];
        }
    }

    cout << "Sum: " << sum << endl;

    return 0;
}
`,
        explanationEn: 'The index parity supplies the alternating signs.',
        explanationHi: 'index parity alternating signs deti hai.',
      },
      edgeCases: [],
      tags: ['cpp', 'arrays'],
    },
    {
      id: 'cpp-arrays-l1-06-first-negative-index',
      title: 'First Negative Index',
      level: 1,
      seq: 6,
      type: 'coding',
      objective: 'Search with early exit.',
      concept: 'Scan left to right and stop at the first negative value.',
      statement: `Read n and then n integers. Print the zero-based index of the first negative value, or -1 if none exist:
Index: <value>`,
      inputFormat: 'n followed by n integers.',
      outputFormat: 'One Index: line.',
      constraints: '1 <= n <= 100; |values| <= 1000',
      complexity: 'O(n)',
      starterBody: `    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    /* TODO: print the first index with a[i] < 0; otherwise -1 */

    /* Break once you find it. */`,
      examples: [
        { input: '5 3 4 -1 6 -2', output: 'Index: 2', explanation: 'The first negative is at index two.' },
      ],
      tests: [
        { input: '5 3 4 -1 6 -2', output: 'Index: 2', hidden: false },
        { input: '3 1 2 3', output: 'Index: -1', hidden: true },
        { input: '4 -5 2 3 4', output: 'Index: 0', hidden: true },
        { input: '5 0 0 0 0 -7', output: 'Index: 4', hidden: true },
      ],
      hints: [
        `Start with an answer of -1.`,
        `Break as soon as a negative is found.`,
        `Zero is not negative.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    int index = -1;
    for (int i = 0; i < n; ++i) {
        if (a[i] < 0) {
            index = i;
            break;
        }
    }

    cout << "Index: " << index << endl;

    return 0;
}
`,
        explanationEn: 'A sentinel of -1 represents not found because no valid index is negative.',
        explanationHi: '-1 sentinel not-found batata; valid index negative nahi hota.',
      },
      edgeCases: [],
      tags: ['cpp', 'arrays', 'search'],
    },
    {
      id: 'cpp-arrays-l1-07-above-average',
      title: 'Count Above Average',
      level: 1,
      seq: 7,
      type: 'coding',
      objective: 'Make a second pass after computing a statistic.',
      concept: 'The average must be known before any element can be classified against it.',
      statement: `Read n and then n integers. Count how many values are strictly greater than their average:
Count: <value>`,
      inputFormat: 'n followed by n integers.',
      outputFormat: 'One Count: line.',
      constraints: '1 <= n <= 100; |values| <= 1000',
      complexity: 'O(n)',
      starterBody: `    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    /* TODO: first sum, compute average, then count values above it */`,
      examples: [
        { input: '5 10 20 30 40 50', output: 'Count: 2', explanation: 'The average is 30; 40 and 50 beat it.' },
      ],
      tests: [
        { input: '5 10 20 30 40 50', output: 'Count: 2', hidden: false },
        { input: '4 1 2 3 4', output: 'Count: 2', hidden: true },
        { input: '3 5 5 5', output: 'Count: 0', hidden: true },
        { input: '6 1 1 1 10 10 10', output: 'Count: 3', hidden: true },
      ],
      hints: [
        `The average needs a first pass over the whole array.`,
        `Compare each value with average, not with sum.`,
        `Strictly greater means equal values do not count.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    int sum = 0;
    for (int i = 0; i < n; ++i) {
        sum += a[i];
    }
    double average = static_cast<double>(sum) / n;

    int count = 0;
    for (int i = 0; i < n; ++i) {
        if (a[i] > average) {
            count++;
        }
    }

    cout << "Count: " << count << endl;

    return 0;
}
`,
        explanationEn: 'Two passes are the straightforward way to classify values against a derived statistic.',
        explanationHi: 'derived statistic ke against classify karne ke liye do passes straightforward hain.',
      },
      edgeCases: [],
      tags: ['cpp', 'arrays'],
    },
    {
      id: 'cpp-arrays-l1-08-missing-number',
      title: 'Missing Number',
      level: 1,
      seq: 8,
      type: 'coding',
      objective: 'Use the sum formula to find one missing value.',
      concept: 'The full range 1..n sums to n(n+1)/2; subtracting the present values leaves the missing one.',
      statement: `The numbers 1 through n should appear once each, but one is missing. Read n and then n - 1 integers. Print the missing number:
Missing: <value>`,
      inputFormat: 'n followed by n - 1 integers.',
      outputFormat: 'One Missing: line.',
      constraints: '1 <= n <= 100',
      complexity: 'O(n)',
      starterBody: `    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n - 1; ++i) {
        cin >> a[i];
    }

    /* TODO: expected sum minus actual sum */`,
      examples: [
        { input: '5 1 2 4 5', output: 'Missing: 3', explanation: 'Three is absent from the range one to five.' },
      ],
      tests: [
        { input: '5 1 2 4 5', output: 'Missing: 3', hidden: false },
        { input: '2 1', output: 'Missing: 2', hidden: true },
        { input: '6 2 3 4 5 6', output: 'Missing: 1', hidden: true },
        { input: '4 1 2 3', output: 'Missing: 4', hidden: true },
      ],
      hints: [
        `The expected sum uses n * (n + 1) / 2.`,
        `Add the n - 1 values that are actually present.`,
        `Subtract actual from expected.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n - 1; ++i) {
        cin >> a[i];
    }

    int expected = n * (n + 1) / 2;
    int actual = 0;
    for (int i = 0; i < n - 1; ++i) {
        actual += a[i];
    }

    cout << "Missing: " << expected - actual << endl;

    return 0;
}
`,
        explanationEn: 'The sum formula turns a search problem into a single subtraction.',
        explanationHi: 'sum formula search problem ko ek subtraction bana deta.',
      },
      edgeCases: [],
      tags: ['cpp', 'arrays', 'math'],
    },
    {
      id: 'cpp-arrays-l2-01-prefix-sums',
      title: 'Prefix Sums',
      level: 2,
      seq: 9,
      type: 'coding',
      objective: 'Build a running-sum array on the fly.',
      concept: 'Each prefix sum equals the previous prefix plus the current element.',
      statement: `Read n and then n integers. Print their prefix sums separated by spaces:
Prefix: 1 3 6 10

The first prefix is the first element itself.`,
      inputFormat: 'n followed by n integers.',
      outputFormat: 'One Prefix: line.',
      constraints: '1 <= n <= 100; |values| <= 1000',
      complexity: 'O(n)',
      starterBody: `    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    /* TODO: running total; print each step on the same line */`,
      examples: [
        { input: '4 1 2 3 4', output: 'Prefix: 1 3 6 10', explanation: 'Each term adds the next array value.' },
      ],
      tests: [
        { input: '4 1 2 3 4', output: 'Prefix: 1 3 6 10', hidden: false },
        { input: '1 5', output: 'Prefix: 5', hidden: true },
        { input: '3 -1 1 -1', output: 'Prefix: -1 0 -1', hidden: true },
        { input: '5 10 -5 2 0 3', output: 'Prefix: 10 5 7 7 10', hidden: true },
      ],
      hints: [
        `Keep one running sum outside the loop.`,
        `Add a[i] before printing the prefix at position i.`,
        `The output has n values, not n + 1.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    int running = 0;
    cout << "Prefix:";
    for (int i = 0; i < n; ++i) {
        running += a[i];
        cout << " " << running;
    }
    cout << endl;

    return 0;
}
`,
        explanationEn: 'Prefix sums are the building block for range-sum and equilibrium problems.',
        explanationHi: 'prefix sums range-sum aur equilibrium problems ka building block hain.',
      },
      edgeCases: [],
      tags: ['cpp', 'arrays', 'prefix'],
    },
    {
      id: 'cpp-arrays-l2-02-adjacent-differences',
      title: 'Adjacent Differences',
      level: 2,
      seq: 10,
      type: 'coding',
      objective: 'Use overlapping index pairs safely.',
      concept: 'For n elements there are n - 1 adjacent pairs, so the loop stops at n - 2.',
      statement: `Read n (2 or more) and then n integers. Print a[i+1] - a[i] for every adjacent pair, separated by spaces:
Diffs: 3 5 7`,
      inputFormat: 'n followed by n integers.',
      outputFormat: 'One Diffs: line.',
      constraints: '2 <= n <= 100; |values| <= 1000',
      complexity: 'O(n)',
      starterBody: `    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    /* TODO: loop while i + 1 < n; print a[i+1] - a[i] */`,
      examples: [
        { input: '4 1 4 9 16', output: 'Diffs: 3 5 7', explanation: 'The squares grow by consecutive odd numbers.' },
      ],
      tests: [
        { input: '4 1 4 9 16', output: 'Diffs: 3 5 7', hidden: false },
        { input: '2 10 4', output: 'Diffs: -6', hidden: true },
        { input: '5 5 5 6 6 5', output: 'Diffs: 0 1 0 -1', hidden: true },
        { input: '3 -2 0 2', output: 'Diffs: 2 2', hidden: true },
      ],
      hints: [
        `The last valid start index is n - 2.`,
        `The difference is next minus current, in that order.`,
        `Print n - 1 values, not n.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    cout << "Diffs:";
    for (int i = 0; i + 1 < n; ++i) {
        cout << " " << a[i + 1] - a[i];
    }
    cout << endl;

    return 0;
}
`,
        explanationEn: 'The condition i + 1 < n protects the look-ahead index.',
        explanationHi: 'i + 1 < n look-ahead index ko safe rakhta.',
      },
      edgeCases: [],
      tags: ['cpp', 'arrays'],
    },
    {
      id: 'cpp-arrays-l2-03-palindrome',
      title: 'Array Palindrome',
      level: 2,
      seq: 11,
      type: 'coding',
      objective: 'Compare mirrored positions with two indices.',
      concept: 'An array is a palindrome when every a[i] equals a[n - 1 - i].',
      statement: `Read n and then n integers. Print:
Result: Palindrome
or
Result: Not palindrome`,
      inputFormat: 'n followed by n integers.',
      outputFormat: 'One Result: line.',
      constraints: '1 <= n <= 100; |values| <= 1000',
      complexity: 'O(n)',
      starterBody: `    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    /* TODO: compare a[i] with a[n - 1 - i] for the first half */`,
      examples: [
        { input: '5 1 2 3 2 1', output: 'Result: Palindrome', explanation: 'The sequence reads the same backwards.' },
      ],
      tests: [
        { input: '5 1 2 3 2 1', output: 'Result: Palindrome', hidden: false },
        { input: '4 1 2 2 1', output: 'Result: Palindrome', hidden: true },
        { input: '3 1 2 1', output: 'Result: Palindrome', hidden: true },
        { input: '4 1 2 3 4', output: 'Result: Not palindrome', hidden: true },
      ],
      hints: [
        `Only the first half needs checking.`,
        `The mirror of index i is n - 1 - i.`,
        `Break on the first mismatch.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    bool palindrome = true;
    for (int i = 0; i < n / 2; ++i) {
        if (a[i] != a[n - 1 - i]) {
            palindrome = false;
            break;
        }
    }

    cout << "Result: " << (palindrome ? "Palindrome" : "Not palindrome") << endl;

    return 0;
}
`,
        explanationEn: 'The middle element of an odd-length array is its own mirror, so it needs no test.',
        explanationHi: 'odd length ka middle element apna mirror hai; test ki zaroorat nahi.',
      },
      edgeCases: [],
      tags: ['cpp', 'arrays', 'palindrome'],
    },
    {
      id: 'cpp-arrays-l2-04-first-peak',
      title: 'First Peak',
      level: 2,
      seq: 12,
      type: 'coding',
      objective: 'Compare each interior element with both neighbours.',
      concept: 'A peak is strictly greater than the element before and after it.',
      statement: `Read n and then n integers. Find the first interior peak (strictly greater than both neighbours) and print:
Peak: <value>

The array is guaranteed to contain at least one interior peak.`,
      inputFormat: 'n followed by n integers.',
      outputFormat: 'One Peak: line.',
      constraints: '3 <= n <= 100; |values| <= 1000',
      complexity: 'O(n)',
      starterBody: `    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    /* TODO: scan i = 1..n-2; compare with both neighbours */`,
      examples: [
        { input: '5 1 3 2 4 1', output: 'Peak: 3', explanation: 'The first peak is three at index one.' },
      ],
      tests: [
        { input: '5 1 3 2 4 1', output: 'Peak: 3', hidden: false },
        { input: '3 1 3 2', output: 'Peak: 3', hidden: true },
        { input: '4 1 2 1 5', output: 'Peak: 2', hidden: true },
        { input: '6 1 2 3 2 4 1', output: 'Peak: 3', hidden: true },
      ],
      hints: [
        `Skip the first and last indices.`,
        `Compare with a[i - 1] and a[i + 1].`,
        `Print the first peak found and stop.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    for (int i = 1; i < n - 1; ++i) {
        if (a[i] > a[i - 1] && a[i] > a[i + 1]) {
            cout << "Peak: " << a[i] << endl;
            break;
        }
    }

    return 0;
}
`,
        explanationEn: 'The loop bounds encode the fact that endpoints cannot be interior peaks.',
        explanationHi: 'loop bounds batate endpoints interior peaks nahi ho sakte.',
      },
      edgeCases: [],
      tags: ['cpp', 'arrays'],
    },
    {
      id: 'cpp-arrays-l2-05-delete-at-position',
      title: 'Delete At Position',
      level: 2,
      seq: 13,
      type: 'coding',
      objective: 'Remove an element by shifting the tail left.',
      concept: 'In a contiguous array, deleting index p means moving every later element one slot left.',
      statement: `Read n (2 or more), n integers, and a valid zero-based position p. Delete the element at p and print the remaining array:
Array: 10 20 40 50`,
      inputFormat: 'n, n integers, then p.',
      outputFormat: 'One Array: line.',
      constraints: '2 <= n <= 100; 0 <= p < n',
      complexity: 'O(n)',
      starterBody: `    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }
    int p;
    cin >> p;

    /* TODO: shift a[i+1] into a[i] for i >= p; reduce n */`,
      examples: [
        { input: '5 10 20 30 40 50 2', output: 'Array: 10 20 40 50', explanation: 'Removing index two leaves the other four values.' },
      ],
      tests: [
        { input: '5 10 20 30 40 50 2', output: 'Array: 10 20 40 50', hidden: false },
        { input: '3 1 2 3 0', output: 'Array: 2 3', hidden: true },
        { input: '3 1 2 3 2', output: 'Array: 1 2', hidden: true },
        { input: '4 -1 0 7 2 1', output: 'Array: -1 7 2', hidden: true },
      ],
      hints: [
        `Start the shift at p.`,
        `Copy a[i + 1] into a[i] up to the old last index.`,
        `Decrement n after shifting, then print the first n values.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }
    int p;
    cin >> p;

    for (int i = p; i < n - 1; ++i) {
        a[i] = a[i + 1];
    }
    n--;

    cout << "Array:";
    for (int i = 0; i < n; ++i) {
        cout << " " << a[i];
    }
    cout << endl;

    return 0;
}
`,
        explanationEn: 'Shifting left keeps the remaining values contiguous, which is what array deletion means.',
        explanationHi: 'left shift remaining values ko contiguous rakhta; array deletion yahi hai.',
      },
      edgeCases: [],
      tags: ['cpp', 'arrays'],
    },
    {
      id: 'cpp-arrays-l2-06-matrix-diagonal',
      title: 'Matrix Diagonal Sum',
      level: 2,
      seq: 14,
      type: 'coding',
      objective: 'Index the main diagonal of a square matrix.',
      concept: 'Main diagonal cells have equal row and column indices.',
      statement: `Read n and then n * n integers in row-major order. Print the sum of the main diagonal:
Diagonal: <value>`,
      inputFormat: 'n followed by n * n integers.',
      outputFormat: 'One Diagonal: line.',
      constraints: '1 <= n <= 20; |values| <= 1000',
      complexity: 'O(n^2)',
      starterBody: `    int n;
    cin >> n;
    int a[25][25];
    for (int row = 0; row < n; ++row) {
        for (int col = 0; col < n; ++col) {
            cin >> a[row][col];
        }
    }

    /* TODO: sum a[i][i] for i = 0..n-1 */`,
      examples: [
        { input: '2 1 2 3 4', output: 'Diagonal: 5', explanation: 'The diagonal holds one and four.' },
      ],
      tests: [
        { input: '2 1 2 3 4', output: 'Diagonal: 5', hidden: false },
        { input: '3 1 2 3 4 5 6 7 8 9', output: 'Diagonal: 15', hidden: true },
        { input: '1 7', output: 'Diagonal: 7', hidden: true },
        { input: '3 5 -1 2 3 4 -2 0 6 9', output: 'Diagonal: 18', hidden: true },
      ],
      hints: [
        `Read the matrix with nested loops first.`,
        `Only cells where row equals column belong to the diagonal.`,
        `No second matrix is needed for a sum.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int a[25][25];
    for (int row = 0; row < n; ++row) {
        for (int col = 0; col < n; ++col) {
            cin >> a[row][col];
        }
    }

    int sum = 0;
    for (int i = 0; i < n; ++i) {
        sum += a[i][i];
    }

    cout << "Diagonal: " << sum << endl;

    return 0;
}
`,
        explanationEn: 'A single index walks the main diagonal because both coordinates move together.',
        explanationHi: 'ek hi index main diagonal par chalta; dono coordinates saath badhte.',
      },
      edgeCases: [],
      tags: ['cpp', 'arrays', 'matrix'],
    },
    {
      id: 'cpp-arrays-l2-07-matrix-row-maxima',
      title: 'Matrix Row Maxima',
      level: 2,
      seq: 15,
      type: 'coding',
      objective: 'Reset an accumulator for each matrix row.',
      concept: 'Each row needs its own maximum, so the best value resets at the start of the row.',
      statement: `Read n and then n * n integers in row-major order. Print the maximum of every row separated by spaces:
Maxes: 3 4 9`,
      inputFormat: 'n followed by n * n integers.',
      outputFormat: 'One Maxes: line.',
      constraints: '1 <= n <= 20; |values| <= 1000',
      complexity: 'O(n^2)',
      starterBody: `    int n;
    cin >> n;
    int a[25][25];
    for (int row = 0; row < n; ++row) {
        for (int col = 0; col < n; ++col) {
            cin >> a[row][col];
        }
    }

    /* TODO: per row, start with a[row][0] and scan the columns */`,
      examples: [
        { input: '2 1 3 4 2', output: 'Maxes: 3 4', explanation: 'The first row peaks at three and the second at four.' },
      ],
      tests: [
        { input: '2 1 3 4 2', output: 'Maxes: 3 4', hidden: false },
        { input: '3 1 2 3 9 5 4 0 -1 7', output: 'Maxes: 3 9 7', hidden: true },
        { input: '1 8', output: 'Maxes: 8', hidden: true },
        { input: '2 5 5 5 5', output: 'Maxes: 5 5', hidden: true },
      ],
      hints: [
        `The row maximum starts at the first value of that row.`,
        `Scan the remaining columns.`,
        `Append each maximum to the output line.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int a[25][25];
    for (int row = 0; row < n; ++row) {
        for (int col = 0; col < n; ++col) {
            cin >> a[row][col];
        }
    }

    cout << "Maxes:";
    for (int row = 0; row < n; ++row) {
        int best = a[row][0];
        for (int col = 1; col < n; ++col) {
            if (a[row][col] > best) {
                best = a[row][col];
            }
        }
        cout << " " << best;
    }
    cout << endl;

    return 0;
}
`,
        explanationEn: 'Resetting best per row is what separates row maxima from a global maximum.',
        explanationHi: 'har row me best reset karna row maxima ko global maximum se alag karta.',
      },
      edgeCases: [],
      tags: ['cpp', 'arrays', 'matrix'],
    },
    {
      id: 'cpp-arrays-l3-01-merge-sorted',
      title: 'Merge Sorted Arrays',
      level: 3,
      seq: 16,
      type: 'coding',
      objective: 'Merge two sorted arrays with two indices.',
      concept: 'Compare the current heads and append the smaller one; drain whichever array remains.',
      statement: `Read n and n sorted integers, then m and m sorted integers. Merge them into one non-decreasing array and print:
Merged: 1 2 3 4 7 9`,
      inputFormat: 'n, n integers, m, m integers.',
      outputFormat: 'One Merged: line.',
      constraints: '1 <= n, m <= 100; |values| <= 1000',
      complexity: 'O(n + m)',
      starterBody: `    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }
    int m;
    cin >> m;
    int b[105];
    for (int i = 0; i < m; ++i) {
        cin >> b[i];
    }

    /* TODO: two indices; append the smaller head; then drain both tails */`,
      examples: [
        { input: '3 1 4 7 3 2 3 9', output: 'Merged: 1 2 3 4 7 9', explanation: 'The two sorted lists interleave in order.' },
      ],
      tests: [
        { input: '3 1 4 7 3 2 3 9', output: 'Merged: 1 2 3 4 7 9', hidden: false },
        { input: '2 1 2 1 3', output: 'Merged: 1 2 3', hidden: true },
        { input: '1 5 1 1', output: 'Merged: 1 5', hidden: true },
        { input: '2 -3 0 3 -5 -1 2', output: 'Merged: -5 -3 -1 0 2', hidden: true },
      ],
      hints: [
        `Keep one index per input array.`,
        `Append from a while a[i] <= b[j], otherwise from b.`,
        `After one array ends, copy the rest of the other.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }
    int m;
    cin >> m;
    int b[105];
    for (int i = 0; i < m; ++i) {
        cin >> b[i];
    }

    int i = 0;
    int j = 0;
    cout << "Merged:";
    while (i < n && j < m) {
        if (a[i] <= b[j]) {
            cout << " " << a[i];
            i++;
        } else {
            cout << " " << b[j];
            j++;
        }
    }
    while (i < n) {
        cout << " " << a[i];
        i++;
    }
    while (j < m) {
        cout << " " << b[j];
        j++;
    }
    cout << endl;

    return 0;
}
`,
        explanationEn: 'The two-pointer merge is the core of merge sort.',
        explanationHi: 'two-pointer merge hi merge sort ka core hai.',
      },
      edgeCases: [],
      tags: ['cpp', 'arrays', 'merge'],
    },
    {
      id: 'cpp-arrays-l3-02-kadane',
      title: 'Maximum Subarray Sum',
      level: 3,
      seq: 17,
      type: 'coding',
      objective: 'Track the best subarray ending at each index.',
      concept: 'Kadane keeps either the previous best ending here or a fresh start at the current value.',
      statement: `Read n and then n integers. Print the largest sum of any non-empty contiguous subarray:
MaxSum: <value>`,
      inputFormat: 'n followed by n integers.',
      outputFormat: 'One MaxSum: line.',
      constraints: '1 <= n <= 100; |values| <= 1000',
      complexity: 'O(n)',
      starterBody: `    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    /* TODO: current = max(a[i], current + a[i]); best = max(best, current) */`,
      examples: [
        { input: '8 -2 1 -3 4 -1 2 1 -5', output: 'MaxSum: 6', explanation: 'The subarray 4 -1 2 1 sums to six.' },
      ],
      tests: [
        { input: '8 -2 1 -3 4 -1 2 1 -5', output: 'MaxSum: 6', hidden: false },
        { input: '3 -5 -2 -9', output: 'MaxSum: -2', hidden: true },
        { input: '5 1 2 3 4 5', output: 'MaxSum: 15', hidden: true },
        { input: '6 -1 0 -2 0 -1 -3', output: 'MaxSum: 0', hidden: true },
      ],
      hints: [
        `The subarray must be non-empty, so best starts at a[0].`,
        `At each step, extend the previous run or restart at a[i].`,
        `Update best after current.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    int current = a[0];
    int best = a[0];
    for (int i = 1; i < n; ++i) {
        current = (a[i] > current + a[i]) ? a[i] : current + a[i];
        if (current > best) {
            best = current;
        }
    }

    cout << "MaxSum: " << best << endl;

    return 0;
}
`,
        explanationEn: 'Kadane works because any best subarray ending at i either starts at i or extends one ending at i - 1.',
        explanationHi: 'Kadane chalta kyunki best subarray ending at i ya i se shuru hota ya i-1 wale ko extend karta.',
      },
      edgeCases: [],
      tags: ['cpp', 'arrays', 'kadane'],
    },
    {
      id: 'cpp-arrays-l3-03-equilibrium-index',
      title: 'Equilibrium Index',
      level: 3,
      seq: 18,
      type: 'coding',
      objective: 'Use totals and a running left sum.',
      concept: 'At index i, the right sum is total - left - a[i]; equality gives an equilibrium.',
      statement: `Read n and then n integers. Print the first index where the sum of elements to its left equals the sum to its right:
Equilibrium: <index>

Print Equilibrium: -1 when no such index exists. Empty sums count as zero.`,
      inputFormat: 'n followed by n integers.',
      outputFormat: 'One Equilibrium: line.',
      constraints: '1 <= n <= 100; |values| <= 1000',
      complexity: 'O(n)',
      starterBody: `    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    /* TODO: total sum; running left; right = total - left - a[i] */`,
      examples: [
        { input: '5 1 3 5 2 2', output: 'Equilibrium: 2', explanation: 'One plus three balances two plus two around index two.' },
      ],
      tests: [
        { input: '5 1 3 5 2 2', output: 'Equilibrium: 2', hidden: false },
        { input: '3 1 2 3', output: 'Equilibrium: -1', hidden: true },
        { input: '1 0', output: 'Equilibrium: 0', hidden: true },
        { input: '4 2 0 0 2', output: 'Equilibrium: 1', hidden: true },
      ],
      hints: [
        `Compute the total first.`,
        `Keep left sum starting at zero.`,
        `After testing i, add a[i] to the left sum.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    int total = 0;
    for (int i = 0; i < n; ++i) {
        total += a[i];
    }

    int left = 0;
    int answer = -1;
    for (int i = 0; i < n; ++i) {
        int right = total - left - a[i];
        if (left == right) {
            answer = i;
            break;
        }
        left += a[i];
    }

    cout << "Equilibrium: " << answer << endl;

    return 0;
}
`,
        explanationEn: 'The running left sum avoids recomputing both sides for every index.',
        explanationHi: 'running left sum har index ke dono sides dobara compute karne se bachata.',
      },
      edgeCases: [],
      tags: ['cpp', 'arrays', 'prefix'],
    },
    {
      id: 'cpp-arrays-l3-04-transpose',
      title: 'Matrix Transpose',
      level: 3,
      seq: 19,
      type: 'coding',
      objective: 'Swap matrix row and column indices.',
      concept: 'The transpose puts the element from row r, column c at row c, column r.',
      statement: `Read n and then n * n integers in row-major order. Print the transpose:
Transposed:
1 4 7
2 5 8
3 6 9`,
      inputFormat: 'n followed by n * n integers.',
      outputFormat: 'A Transposed: line, then n rows.',
      constraints: '1 <= n <= 20; |values| <= 1000',
      complexity: 'O(n^2)',
      starterBody: `    int n;
    cin >> n;
    int a[25][25];
    for (int row = 0; row < n; ++row) {
        for (int col = 0; col < n; ++col) {
            cin >> a[row][col];
        }
    }

    /* TODO: print a[col][row] at output row/col */`,
      examples: [
        { input: '2 1 2 3 4', output: `Transposed:
1 3
2 4`, explanation: 'Rows become columns.' },
      ],
      tests: [
        { input: '2 1 2 3 4', output: `Transposed:
1 3
2 4`, hidden: false },
        { input: '3 1 2 3 4 5 6 7 8 9', output: `Transposed:
1 4 7
2 5 8
3 6 9`, hidden: true },
        { input: '1 5', output: `Transposed:
5`, hidden: true },
        { input: '2 -1 0 7 2', output: `Transposed:
-1 7
0 2`, hidden: true },
      ],
      hints: [
        `The output row loop iterates over original columns.`,
        `The output column loop iterates over original rows.`,
        `Separate columns with one space.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int a[25][25];
    for (int row = 0; row < n; ++row) {
        for (int col = 0; col < n; ++col) {
            cin >> a[row][col];
        }
    }

    cout << "Transposed:" << endl;
    for (int col = 0; col < n; ++col) {
        for (int row = 0; row < n; ++row) {
            if (row > 0) {
                cout << ' ';
            }
            cout << a[row][col];
        }
        cout << endl;
    }

    return 0;
}
`,
        explanationEn: 'Transposing is purely an index swap; the storage itself does not need to change.',
        explanationHi: 'transpose sirf index swap hai; storage badalne ki zaroorat nahi.',
      },
      edgeCases: [],
      tags: ['cpp', 'arrays', 'matrix'],
    },
    {
      id: 'cpp-arrays-l3-05-inversions',
      title: 'Count Inversions',
      level: 3,
      seq: 20,
      type: 'coding',
      objective: 'Count out-of-order pairs with nested loops.',
      concept: 'An inversion is a pair i < j where a[i] > a[j].',
      statement: `Read n and then n integers. Count the inversions:
Inversions: <count>

An inversion is a pair of indices i < j with a[i] > a[j].`,
      inputFormat: 'n followed by n integers.',
      outputFormat: 'One Inversions: line.',
      constraints: '1 <= n <= 100; |values| <= 1000',
      complexity: 'O(n^2)',
      starterBody: `    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    /* TODO: for each i, count j > i with a[i] > a[j] */`,
      examples: [
        { input: '4 2 1 4 3', output: 'Inversions: 2', explanation: 'The inverted pairs are (2,1) and (4,3).' },
      ],
      tests: [
        { input: '4 4 3 2 1', output: 'Inversions: 6', hidden: false },
        { input: '3 1 2 3', output: 'Inversions: 0', hidden: true },
        { input: '4 2 1 4 3', output: 'Inversions: 2', hidden: true },
        { input: '5 5 4 3 2 1', output: 'Inversions: 10', hidden: true },
      ],
      hints: [
        `Use two nested loops with j starting at i + 1.`,
        `Increment only when a[i] is strictly greater.`,
        `Equal values are not inversions.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    int inversions = 0;
    for (int i = 0; i < n; ++i) {
        for (int j = i + 1; j < n; ++j) {
            if (a[i] > a[j]) {
                inversions++;
            }
        }
    }

    cout << "Inversions: " << inversions << endl;

    return 0;
}
`,
        explanationEn: 'This quadratic count is the definition in code; merge sort can do it faster later.',
        explanationHi: 'yeh quadratic count definition ka code hai; merge sort baad me faster kar sakta.',
      },
      edgeCases: [],
      tags: ['cpp', 'arrays', 'inversions'],
    },
  ],
};
