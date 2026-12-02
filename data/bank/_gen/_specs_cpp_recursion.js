'use strict';
/* cpp-recursion specs — C++ topic 11 of 14 (20 q: L1 x8, L2 x7, L3 x5).
   Duplicate check vs java/recursion (Recursive Sum, Factorial, Countdown,
   Power, Sum Squares, Fibonacci, Digit Product, Count Up, GCD, Array Sum,
   Odd Digits, Membership, Maximum, Even Digits, Call Depth, Reverse, Hanoi,
   Binary, Palindrome, Climbing Stairs) and python/recursion (Letters Down,
   Even Total, Digit Count, Odd Stack Sum, Echo Lines, Prefix Ladder, Multiply
   By Adding, Alternating List Sum, Digit Hunt, List Product, Power Of Two,
   List Flip, Digital Root, Binary Search, Binomial, Happy Chase, Paren
   Balance, Recursive Merge, Ackermann Mini, Largest Power Of Two). Fresh C++
   RECURSION tasks: string length, uppercase count, zero digits, maximum
   digit, even-index array sum, negative count, floor log2, character
   occurrences, zero removal, character replacement, first occurrence, sorted
   check, recursive primality, Collatz steps, set-bit count, base conversion,
   grid path counting, array GCD, Josephus and recursive substring counting.
   All starters are full programs because the recursive helpers live at file
   scope. */

module.exports = {
  language: 'cpp',
  topic: {
    id: 'cpp-recursion',
    name: 'Recursion',
    description: 'C++ recursion: base cases, recursive calls, shrinking inputs, recursion over strings and arrays, divide-and-conquer style counting, Euclid, Collatz, base conversion, grid paths and Josephus.',
    sort_order: 11,
  },
  questions: [
    {
      id: 'cpp-recursion-l1-01-string-length',
      title: 'Recursive String Length',
      level: 1,
      seq: 1,
      type: 'coding',
      objective: 'Write a recursive string length function.',
      concept: 'An empty string has length zero; otherwise the length is one plus the length of the rest.',
      statement: `Write lengthOf(s) recursively without using s.size(). Read one word and print:
Length: <value>`,
      inputFormat: 'One word.',
      outputFormat: 'One Length: line.',
      constraints: '1-30 characters',
      complexity: 'O(n) calls',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

/* TODO: define int lengthOf(const string& s) recursively */

int main() {
    string word;
    cin >> word;

    /* TODO: call lengthOf and print Length: */

    return 0;
}
`,
      examples: [
        { input: 'hello', output: 'Length: 5', explanation: 'Each call removes one character.' },
      ],
      tests: [
        { input: 'hello', output: 'Length: 5', hidden: false },
        { input: 'a', output: 'Length: 1', hidden: true },
        { input: 'abcdef', output: 'Length: 6', hidden: true },
        { input: 'recursion', output: 'Length: 9', hidden: true },
      ],
      hints: [
        `The base case is the empty string.`,
        `Recurse on s.substr(1).`,
        `Add one for the character removed at this level.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

int lengthOf(const string& s) {
    if (s.empty()) {
        return 0;
    }
    return 1 + lengthOf(s.substr(1));
}

int main() {
    string word;
    cin >> word;

    cout << "Length: " << lengthOf(word) << endl;

    return 0;
}
`,
        explanationEn: 'Each recursive call shortens the string by one until the base case is reached.',
        explanationHi: 'har recursive call string ko ek se chhota karti; base case tak.',
      },
      edgeCases: [],
      tags: ['cpp', 'recursion', 'strings'],
    },
    {
      id: 'cpp-recursion-l1-02-uppercase-count',
      title: 'Recursive Uppercase Count',
      level: 1,
      seq: 2,
      type: 'coding',
      objective: 'Combine a character test with a recursive call.',
      concept: 'At each index, add one when the character is uppercase and recurse on the next index.',
      statement: `Write countUpper(s, i) recursively. Read one word and print the number of uppercase letters:
Upper: <count>`,
      inputFormat: 'One word of letters.',
      outputFormat: 'One Upper: line.',
      constraints: '1-50 letters',
      complexity: 'O(n) calls',
      starterCode: `#include <iostream>
#include <string>
#include <cctype>
using namespace std;

/* TODO: define int countUpper(const string& s, int i) */

int main() {
    string word;
    cin >> word;

    /* TODO: call countUpper(word, 0) and print Upper: */

    return 0;
}
`,
      examples: [
        { input: 'Hello', output: 'Upper: 1', explanation: 'Only H is uppercase.' },
      ],
      tests: [
        { input: 'Hello', output: 'Upper: 1', hidden: false },
        { input: 'ABC', output: 'Upper: 3', hidden: true },
        { input: 'abc', output: 'Upper: 0', hidden: true },
        { input: 'MiXeD', output: 'Upper: 3', hidden: true },
      ],
      hints: [
        `The base case is i == s.size().`,
        `isupper(s[i]) is either zero or nonzero.`,
        `Recurse with i + 1.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
#include <cctype>
using namespace std;

int countUpper(const string& s, int i) {
    if (i == static_cast<int>(s.size())) {
        return 0;
    }
    int here = isupper(s[i]) ? 1 : 0;
    return here + countUpper(s, i + 1);
}

int main() {
    string word;
    cin >> word;

    cout << "Upper: " << countUpper(word, 0) << endl;

    return 0;
}
`,
        explanationEn: 'The index parameter replaces substring copying and keeps the recursion cheap.',
        explanationHi: 'index parameter substring copy bachata aur recursion sasti rakhta.',
      },
      edgeCases: [],
      tags: ['cpp', 'recursion', 'strings'],
    },
    {
      id: 'cpp-recursion-l1-03-count-zeros',
      title: 'Recursive Zero Count',
      level: 1,
      seq: 3,
      type: 'coding',
      objective: 'Recurse on the remaining digits of a number.',
      concept: 'The last digit is n % 10 and the remaining number is n / 10.',
      statement: `Write countZeros(n) recursively. Read a non-negative integer and print how many of its digits are zero:
Zeros: <count>

The number 0 itself has one zero digit.`,
      inputFormat: 'One integer.',
      outputFormat: 'One Zeros: line.',
      constraints: '0 <= n <= 1000000000',
      complexity: 'O(digits) calls',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define int countZeros(int n) recursively */

int main() {
    int n;
    cin >> n;

    /* TODO: call countZeros and print Zeros: */

    return 0;
}
`,
      examples: [
        { input: '10203', output: 'Zeros: 2', explanation: 'The zero digits are the second and fourth digits.' },
      ],
      tests: [
        { input: '10203', output: 'Zeros: 2', hidden: false },
        { input: '0', output: 'Zeros: 1', hidden: true },
        { input: '111', output: 'Zeros: 0', hidden: true },
        { input: '1000', output: 'Zeros: 3', hidden: true },
      ],
      hints: [
        `Handle zero as a special base case.`,
        `For a positive single digit, no zero is counted.`,
        `Add one when n % 10 is zero, then recurse on n / 10.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int countZeros(int n) {
    if (n == 0) {
        return 1;
    }
    if (n < 10) {
        return 0;
    }
    int here = (n % 10 == 0) ? 1 : 0;
    return here + countZeros(n / 10);
}

int main() {
    int n;
    cin >> n;

    cout << "Zeros: " << countZeros(n) << endl;

    return 0;
}
`,
        explanationEn: 'Zero needs its own base case because it has a single zero digit.',
        explanationHi: 'zero ka apna base case chahiye kyunki usme ek zero digit hai.',
      },
      edgeCases: [],
      tags: ['cpp', 'recursion', 'digits'],
    },
    {
      id: 'cpp-recursion-l1-04-max-digit',
      title: 'Recursive Max Digit',
      level: 1,
      seq: 4,
      type: 'coding',
      objective: 'Return the best value from recursive subproblems.',
      concept: 'The maximum digit is the larger of the last digit and the maximum of the remaining number.',
      statement: `Write maxDigit(n) recursively. Read a positive integer and print its largest digit:
MaxDigit: <value>`,
      inputFormat: 'One positive integer.',
      outputFormat: 'One MaxDigit: line.',
      constraints: '1 <= n <= 1000000000',
      complexity: 'O(digits) calls',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define int maxDigit(int n) recursively */

int main() {
    int n;
    cin >> n;

    /* TODO: call maxDigit and print MaxDigit: */

    return 0;
}
`,
      examples: [
        { input: '583', output: 'MaxDigit: 8', explanation: 'Eight is the largest of five, eight and three.' },
      ],
      tests: [
        { input: '583', output: 'MaxDigit: 8', hidden: false },
        { input: '7', output: 'MaxDigit: 7', hidden: true },
        { input: '909', output: 'MaxDigit: 9', hidden: true },
        { input: '1234', output: 'MaxDigit: 4', hidden: true },
      ],
      hints: [
        `A single digit is its own maximum.`,
        `Recurse on n / 10 for the rest.`,
        `Compare n % 10 with the recursive result.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int maxDigit(int n) {
    if (n < 10) {
        return n;
    }
    int rest = maxDigit(n / 10);
    int last = n % 10;
    return last > rest ? last : rest;
}

int main() {
    int n;
    cin >> n;

    cout << "MaxDigit: " << maxDigit(n) << endl;

    return 0;
}
`,
        explanationEn: 'The recursive result is a genuine subproblem answer, not an accumulator.',
        explanationHi: 'recursive result asli subproblem answer hai, accumulator nahi.',
      },
      edgeCases: [],
      tags: ['cpp', 'recursion', 'digits'],
    },
    {
      id: 'cpp-recursion-l1-05-even-index-sum',
      title: 'Recursive Even Index Sum',
      level: 1,
      seq: 5,
      type: 'coding',
      objective: 'Recurse over an array with a step of two.',
      concept: 'Adding a[i] and recursing on i + 2 visits every even index exactly once.',
      statement: `Write evenSum(a, n, i) recursively. Read n and n integers, then print the sum of elements at even zero-based indices:
Sum: <value>`,
      inputFormat: 'n followed by n integers.',
      outputFormat: 'One Sum: line.',
      constraints: '1 <= n <= 100; |values| <= 1000',
      complexity: 'O(n) calls',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define int evenSum(const int a[], int n, int i) */

int main() {
    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    /* TODO: call evenSum(a, n, 0) and print Sum: */

    return 0;
}
`,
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
        `The base case is i >= n.`,
        `Include a[i], then recurse on i + 2.`,
        `The step of two encodes the even-index rule.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int evenSum(const int a[], int n, int i) {
    if (i >= n) {
        return 0;
    }
    return a[i] + evenSum(a, n, i + 2);
}

int main() {
    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    cout << "Sum: " << evenSum(a, n, 0) << endl;

    return 0;
}
`,
        explanationEn: 'The recursion step and the loop step are the same idea: move by two.',
        explanationHi: 'recursion step aur loop step same idea hain: do se aage badho.',
      },
      edgeCases: [],
      tags: ['cpp', 'recursion', 'arrays'],
    },
    {
      id: 'cpp-recursion-l1-06-count-negatives',
      title: 'Recursive Negative Count',
      level: 1,
      seq: 6,
      type: 'coding',
      objective: 'Shrink an array from the end recursively.',
      concept: 'The count for n elements is the count for n - 1 plus one when the last element is negative.',
      statement: `Write countNegatives(a, n) recursively. Read n and n integers, then print how many are negative:
Negatives: <count>`,
      inputFormat: 'n followed by n integers.',
      outputFormat: 'One Negatives: line.',
      constraints: '1 <= n <= 100; |values| <= 1000',
      complexity: 'O(n) calls',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define int countNegatives(const int a[], int n) */

int main() {
    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    /* TODO: call countNegatives and print Negatives: */

    return 0;
}
`,
      examples: [
        { input: '5 3 -1 0 -4 2', output: 'Negatives: 2', explanation: 'Minus one and minus four are negative.' },
      ],
      tests: [
        { input: '5 3 -1 0 -4 2', output: 'Negatives: 2', hidden: false },
        { input: '3 1 2 3', output: 'Negatives: 0', hidden: true },
        { input: '2 -1 -2', output: 'Negatives: 2', hidden: true },
        { input: '4 0 0 0 0', output: 'Negatives: 0', hidden: true },
      ],
      hints: [
        `The base case is n == 0.`,
        `Look at a[n - 1].`,
        `Add one when that value is below zero.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int countNegatives(const int a[], int n) {
    if (n == 0) {
        return 0;
    }
    int here = (a[n - 1] < 0) ? 1 : 0;
    return here + countNegatives(a, n - 1);
}

int main() {
    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    cout << "Negatives: " << countNegatives(a, n) << endl;

    return 0;
}
`,
        explanationEn: 'Shrinking from the end avoids passing an extra start index.',
        explanationHi: 'end se shrink karne se extra start index pass nahi karna padta.',
      },
      edgeCases: [],
      tags: ['cpp', 'recursion', 'arrays'],
    },
    {
      id: 'cpp-recursion-l1-07-integer-log2',
      title: 'Integer Log Base 2',
      level: 1,
      seq: 7,
      type: 'coding',
      objective: 'Count how many times a number can be halved.',
      concept: 'Floor log2(n) is the number of halvings needed to reach one.',
      statement: `Write log2Floor(n) recursively. Read a positive integer and print its floor base-two logarithm:
Log2: <value>`,
      inputFormat: 'One positive integer.',
      outputFormat: 'One Log2: line.',
      constraints: '1 <= n <= 1000000000',
      complexity: 'O(log n) calls',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define int log2Floor(int n) recursively */

int main() {
    int n;
    cin >> n;

    /* TODO: call log2Floor and print Log2: */

    return 0;
}
`,
      examples: [
        { input: '10', output: 'Log2: 3', explanation: 'Two cubed is eight and two to the fourth is sixteen.' },
      ],
      tests: [
        { input: '1', output: 'Log2: 0', hidden: false },
        { input: '2', output: 'Log2: 1', hidden: true },
        { input: '10', output: 'Log2: 3', hidden: true },
        { input: '1024', output: 'Log2: 10', hidden: true },
      ],
      hints: [
        `One is the base case.`,
        `For n >= 2, add one and halve n.`,
        `Integer division performs the floor automatically.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int log2Floor(int n) {
    if (n < 2) {
        return 0;
    }
    return 1 + log2Floor(n / 2);
}

int main() {
    int n;
    cin >> n;

    cout << "Log2: " << log2Floor(n) << endl;

    return 0;
}
`,
        explanationEn: 'Halving repeatedly is the recursive version of the bit length minus one.',
        explanationHi: 'baar baar halving bit length minus one ka recursive version hai.',
      },
      edgeCases: [],
      tags: ['cpp', 'recursion', 'math'],
    },
    {
      id: 'cpp-recursion-l1-08-char-occurrences',
      title: 'Recursive Character Occurrences',
      level: 1,
      seq: 8,
      type: 'coding',
      objective: 'Count matches while recursing through a string.',
      concept: 'At each index, compare the character with the target and add the recursive count.',
      statement: `Write countChar(s, target, i) recursively. Read a word and a character, then print:
Count: <occurrences>`,
      inputFormat: 'A word and a character separated by a space.',
      outputFormat: 'One Count: line.',
      constraints: '1 <= word length <= 50',
      complexity: 'O(n) calls',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

/* TODO: define int countChar(const string& s, char target, int i) */

int main() {
    string word;
    char target;
    cin >> word >> target;

    /* TODO: call countChar(word, target, 0) and print Count: */

    return 0;
}
`,
      examples: [
        { input: 'banana a', output: 'Count: 3', explanation: 'The letter a appears three times.' },
      ],
      tests: [
        { input: 'banana a', output: 'Count: 3', hidden: false },
        { input: 'hello l', output: 'Count: 2', hidden: true },
        { input: 'abc z', output: 'Count: 0', hidden: true },
        { input: 'aaa a', output: 'Count: 3', hidden: true },
      ],
      hints: [
        `The base case is i == s.size().`,
        `Add one when s[i] equals the target.`,
        `Recurse with i + 1.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

int countChar(const string& s, char target, int i) {
    if (i == static_cast<int>(s.size())) {
        return 0;
    }
    int here = (s[i] == target) ? 1 : 0;
    return here + countChar(s, target, i + 1);
}

int main() {
    string word;
    char target;
    cin >> word >> target;

    cout << "Count: " << countChar(word, target, 0) << endl;

    return 0;
}
`,
        explanationEn: 'This is the recursive counterpart of a linear scan.',
        explanationHi: 'yeh linear scan ka recursive counterpart hai.',
      },
      edgeCases: [],
      tags: ['cpp', 'recursion', 'strings'],
    },
    {
      id: 'cpp-recursion-l2-01-remove-zeros',
      title: 'Remove Zeros Recursively',
      level: 2,
      seq: 9,
      type: 'coding',
      objective: 'Build a number from recursive partial results.',
      concept: 'Remove zeros from the prefix, then append the last non-zero digit with multiply and add.',
      statement: `Write removeZeros(n) recursively. Read a non-negative integer and print it with all zero digits removed:
Result: <value>`,
      inputFormat: 'One integer.',
      outputFormat: 'One Result: line.',
      constraints: '0 <= n <= 1000000000',
      complexity: 'O(digits) calls',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define int removeZeros(int n) recursively */

int main() {
    int n;
    cin >> n;

    /* TODO: call removeZeros and print Result: */

    return 0;
}
`,
      examples: [
        { input: '10203', output: 'Result: 123', explanation: 'Both zero digits disappear.' },
      ],
      tests: [
        { input: '10203', output: 'Result: 123', hidden: false },
        { input: '1000', output: 'Result: 1', hidden: true },
        { input: '123', output: 'Result: 123', hidden: true },
        { input: '0', output: 'Result: 0', hidden: true },
      ],
      hints: [
        `Recurse on n / 10 first.`,
        `If the last digit is zero, return the recursive result unchanged.`,
        `Otherwise append the digit with rest * 10 + digit.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int removeZeros(int n) {
    if (n == 0) {
        return 0;
    }
    if (n < 10) {
        return n;
    }
    int rest = removeZeros(n / 10);
    int last = n % 10;
    if (last == 0) {
        return rest;
    }
    return rest * 10 + last;
}

int main() {
    int n;
    cin >> n;

    cout << "Result: " << removeZeros(n) << endl;

    return 0;
}
`,
        explanationEn: 'The prefix result must be complete before the last digit can be appended.',
        explanationHi: 'last digit append karne se pehle prefix result complete hona chahiye.',
      },
      edgeCases: [],
      tags: ['cpp', 'recursion', 'digits'],
    },
    {
      id: 'cpp-recursion-l2-02-replace-character',
      title: 'Recursive Character Replace',
      level: 2,
      seq: 10,
      type: 'coding',
      objective: 'Rebuild a string recursively.',
      concept: 'Transform the first character, then concatenate the transformed rest.',
      statement: `Write replaceChar(s, from, to, i) recursively. Read a word, the character to replace and the replacement, then print:
Result: <word>`,
      inputFormat: 'A word and two characters separated by spaces.',
      outputFormat: 'One Result: line.',
      constraints: '1 <= word length <= 50',
      complexity: 'O(n^2) due to string copies',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

/* TODO: define string replaceChar(const string& s, char from, char to, int i) */

int main() {
    string word;
    char from, to;
    cin >> word >> from >> to;

    /* TODO: call replaceChar and print Result: */

    return 0;
}
`,
      examples: [
        { input: 'banana a o', output: 'Result: bonono', explanation: 'Every a becomes o.' },
      ],
      tests: [
        { input: 'banana a o', output: 'Result: bonono', hidden: false },
        { input: 'hello l x', output: 'Result: hexxo', hidden: true },
        { input: 'abc z q', output: 'Result: abc', hidden: true },
        { input: 'aaa a b', output: 'Result: bbb', hidden: true },
      ],
      hints: [
        `The base case returns an empty string.`,
        `Choose the replacement character for the current position.`,
        `Concatenate it with the result of the rest.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

string replaceChar(const string& s, char from, char to, int i) {
    if (i == static_cast<int>(s.size())) {
        return "";
    }
    char current = (s[i] == from) ? to : s[i];
    return string(1, current) + replaceChar(s, from, to, i + 1);
}

int main() {
    string word;
    char from, to;
    cin >> word >> from >> to;

    cout << "Result: " << replaceChar(word, from, to, 0) << endl;

    return 0;
}
`,
        explanationEn: 'Building from the front mirrors how the original string is read.',
        explanationHi: 'front se build karna original string ke reading order jaisa hai.',
      },
      edgeCases: [],
      tags: ['cpp', 'recursion', 'strings'],
    },
    {
      id: 'cpp-recursion-l2-03-first-occurrence',
      title: 'Recursive First Occurrence',
      level: 2,
      seq: 11,
      type: 'coding',
      objective: 'Return an index from a recursive search.',
      concept: 'Return the current index on a match, otherwise delegate to the next index; -1 means absent.',
      statement: `Write firstIndex(s, target, i) recursively. Read a word and a character, then print:
Index: <value>

Print Index: -1 when the character is absent.`,
      inputFormat: 'A word and a character separated by a space.',
      outputFormat: 'One Index: line.',
      constraints: '1 <= word length <= 50',
      complexity: 'O(n) calls',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

/* TODO: define int firstIndex(const string& s, char target, int i) */

int main() {
    string word;
    char target;
    cin >> word >> target;

    /* TODO: call firstIndex(word, target, 0) and print Index: */

    return 0;
}
`,
      examples: [
        { input: 'banana a', output: 'Index: 1', explanation: 'The first a is at index one.' },
      ],
      tests: [
        { input: 'banana a', output: 'Index: 1', hidden: false },
        { input: 'hello z', output: 'Index: -1', hidden: true },
        { input: 'abc c', output: 'Index: 2', hidden: true },
        { input: 'aaa a', output: 'Index: 0', hidden: true },
      ],
      hints: [
        `The base case is running past the end.`,
        `Return i immediately when s[i] matches.`,
        `Otherwise return firstIndex(s, target, i + 1).`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

int firstIndex(const string& s, char target, int i) {
    if (i == static_cast<int>(s.size())) {
        return -1;
    }
    if (s[i] == target) {
        return i;
    }
    return firstIndex(s, target, i + 1);
}

int main() {
    string word;
    char target;
    cin >> word >> target;

    cout << "Index: " << firstIndex(word, target, 0) << endl;

    return 0;
}
`,
        explanationEn: 'Returning the index directly avoids carrying an accumulator through every call.',
        explanationHi: 'index directly return karne se har call me accumulator nahi le jana padta.',
      },
      edgeCases: [],
      tags: ['cpp', 'recursion', 'strings'],
    },
    {
      id: 'cpp-recursion-l2-04-sorted-check',
      title: 'Recursive Sorted Check',
      level: 2,
      seq: 12,
      type: 'coding',
      objective: 'Check an ordered property recursively.',
      concept: 'An array is sorted when its last pair is ordered and the prefix is also sorted.',
      statement: `Write isSorted(a, n) recursively. Read n and n integers, then print:
Result: Sorted
or
Result: Not sorted

Equal neighbours are allowed.`,
      inputFormat: 'n followed by n integers.',
      outputFormat: 'One Result: line.',
      constraints: '1 <= n <= 100; |values| <= 1000',
      complexity: 'O(n) calls',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define bool isSorted(const int a[], int n) recursively */

int main() {
    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    /* TODO: call isSorted and print Result: */

    return 0;
}
`,
      examples: [
        { input: '5 1 2 2 3 5', output: 'Result: Sorted', explanation: 'The sequence never decreases.' },
      ],
      tests: [
        { input: '5 1 2 2 3 5', output: 'Result: Sorted', hidden: false },
        { input: '4 1 3 2 4', output: 'Result: Not sorted', hidden: true },
        { input: '1 7', output: 'Result: Sorted', hidden: true },
        { input: '3 5 5 5', output: 'Result: Sorted', hidden: true },
      ],
      hints: [
        `Arrays of zero or one element are sorted.`,
        `Check a[n - 2] <= a[n - 1] for the last pair.`,
        `Then recurse on the first n - 1 elements.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

bool isSorted(const int a[], int n) {
    if (n <= 1) {
        return true;
    }
    if (a[n - 2] > a[n - 1]) {
        return false;
    }
    return isSorted(a, n - 1);
}

int main() {
    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    cout << "Result: " << (isSorted(a, n) ? "Sorted" : "Not sorted") << endl;

    return 0;
}
`,
        explanationEn: 'The last-pair check is enough because the prefix is handled recursively.',
        explanationHi: 'last-pair check kaafi hai kyunki prefix recursion handle karta.',
      },
      edgeCases: [],
      tags: ['cpp', 'recursion', 'arrays'],
    },
    {
      id: 'cpp-recursion-l2-05-prime',
      title: 'Recursive Primality',
      level: 2,
      seq: 13,
      type: 'coding',
      objective: 'Recurse over possible divisors.',
      concept: 'A number is prime when no divisor from two up to its square root divides it.',
      statement: `Write isPrime(n) using a recursive helper that tests divisors. Read n and print:
Result: Prime
or
Result: Not prime`,
      inputFormat: 'One integer.',
      outputFormat: 'One Result: line.',
      constraints: '1 <= n <= 100000',
      complexity: 'O(sqrt(n)) calls',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define a recursive primality helper and isPrime */

int main() {
    int n;
    cin >> n;

    /* TODO: call isPrime and print Result: */

    return 0;
}
`,
      examples: [
        { input: '7', output: 'Result: Prime', explanation: 'No divisor from two upward divides seven.' },
      ],
      tests: [
        { input: '7', output: 'Result: Prime', hidden: false },
        { input: '9', output: 'Result: Not prime', hidden: true },
        { input: '2', output: 'Result: Prime', hidden: true },
        { input: '1', output: 'Result: Not prime', hidden: true },
        { input: '97', output: 'Result: Prime', hidden: true },
      ],
      hints: [
        `Numbers below two are not prime.`,
        `Test divisors d while d * d <= n.`,
        `If n % d == 0 return false; otherwise recurse on d + 1.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

bool isPrimeFrom(int n, int d) {
    if (d * d > n) {
        return true;
    }
    if (n % d == 0) {
        return false;
    }
    return isPrimeFrom(n, d + 1);
}

bool isPrime(int n) {
    if (n < 2) {
        return false;
    }
    return isPrimeFrom(n, 2);
}

int main() {
    int n;
    cin >> n;

    cout << "Result: " << (isPrime(n) ? "Prime" : "Not prime") << endl;

    return 0;
}
`,
        explanationEn: 'The helper carries the divisor state that the public function hides.',
        explanationHi: 'helper wo divisor state rakhta jo public function chhupata.',
      },
      edgeCases: [],
      tags: ['cpp', 'recursion', 'primes'],
    },
    {
      id: 'cpp-recursion-l2-06-collatz-steps',
      title: 'Recursive Collatz Steps',
      level: 2,
      seq: 14,
      type: 'coding',
      objective: 'Recurse on a changing integer state.',
      concept: 'Each Collatz step is one call; even numbers halve and odd numbers become 3n + 1.',
      statement: `Write collatzSteps(n) recursively. Read n and print how many steps it takes to reach 1:
Steps: <count>`,
      inputFormat: 'One positive integer.',
      outputFormat: 'One Steps: line.',
      constraints: '1 <= n <= 1000000',
      complexity: 'O(steps) calls',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define int collatzSteps(long long n) recursively */

int main() {
    int n;
    cin >> n;

    /* TODO: call collatzSteps and print Steps: */

    return 0;
}
`,
      examples: [
        { input: '6', output: 'Steps: 8', explanation: 'Six needs eight steps to reach one.' },
      ],
      tests: [
        { input: '1', output: 'Steps: 0', hidden: false },
        { input: '6', output: 'Steps: 8', hidden: true },
        { input: '27', output: 'Steps: 111', hidden: true },
        { input: '2', output: 'Steps: 1', hidden: true },
      ],
      hints: [
        `One is the base case and needs zero steps.`,
        `For even n, recurse on n / 2.`,
        `For odd n, recurse on 3 * n + 1.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int collatzSteps(long long n) {
    if (n == 1) {
        return 0;
    }
    if (n % 2 == 0) {
        return 1 + collatzSteps(n / 2);
    }
    return 1 + collatzSteps(3 * n + 1);
}

int main() {
    int n;
    cin >> n;

    cout << "Steps: " << collatzSteps(n) << endl;

    return 0;
}
`,
        explanationEn: 'A long long parameter keeps the intermediate 3n + 1 values safe.',
        explanationHi: 'long long parameter intermediate 3n + 1 values ko safe rakhta.',
      },
      edgeCases: [],
      tags: ['cpp', 'recursion', 'collatz'],
    },
    {
      id: 'cpp-recursion-l2-07-count-set-bits',
      title: 'Recursive Set Bit Count',
      level: 2,
      seq: 15,
      type: 'coding',
      objective: 'Recurse on a right-shifted integer.',
      concept: 'The lowest bit is n & 1; the rest of the number is n >> 1.',
      statement: `Write countBits(n) recursively. Read a non-negative integer and print how many of its binary digits are one:
Bits: <count>`,
      inputFormat: 'One non-negative integer.',
      outputFormat: 'One Bits: line.',
      constraints: '0 <= n <= 1000000000',
      complexity: 'O(number of bits) calls',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define int countBits(int n) recursively */

int main() {
    int n;
    cin >> n;

    /* TODO: call countBits and print Bits: */

    return 0;
}
`,
      examples: [
        { input: '5', output: 'Bits: 2', explanation: 'Five is 101 in binary, with two one bits.' },
      ],
      tests: [
        { input: '0', output: 'Bits: 0', hidden: false },
        { input: '5', output: 'Bits: 2', hidden: true },
        { input: '7', output: 'Bits: 3', hidden: true },
        { input: '1024', output: 'Bits: 1', hidden: true },
        { input: '255', output: 'Bits: 8', hidden: true },
      ],
      hints: [
        `Zero is the base case.`,
        `n & 1 is the lowest bit.`,
        `Recurse on n >> 1.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int countBits(int n) {
    if (n == 0) {
        return 0;
    }
    return (n & 1) + countBits(n >> 1);
}

int main() {
    int n;
    cin >> n;

    cout << "Bits: " << countBits(n) << endl;

    return 0;
}
`,
        explanationEn: 'Right shifting removes the bit already counted, so the recursion terminates.',
        explanationHi: 'right shift counted bit hata deta; isliye recursion terminate hoti.',
      },
      edgeCases: [],
      tags: ['cpp', 'recursion', 'bits'],
    },
    {
      id: 'cpp-recursion-l3-01-base-conversion',
      title: 'Recursive Base Conversion',
      level: 3,
      seq: 16,
      type: 'coding',
      objective: 'Print digits in order using recursion as a stack.',
      concept: 'Recurse on the quotient first so the most significant digit prints before the remainder.',
      statement: `Read n and a base from 2 to 16. Print n in that base using 0-9 and A-F:
Result: <digits>`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'One Result: line.',
      constraints: '0 <= n <= 1000000000; 2 <= base <= 16',
      complexity: 'O(log base n) calls',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define void printBase(int n, int base) recursively */

int main() {
    int n, base;
    cin >> n >> base;

    /* TODO: print Result: and call printBase */

    return 0;
}
`,
      examples: [
        { input: '10 2', output: 'Result: 1010', explanation: 'Ten is 1010 in binary.' },
      ],
      tests: [
        { input: '10 2', output: 'Result: 1010', hidden: false },
        { input: '255 16', output: 'Result: FF', hidden: true },
        { input: '0 2', output: 'Result: 0', hidden: true },
        { input: '100 8', output: 'Result: 144', hidden: true },
        { input: '31 16', output: 'Result: 1F', hidden: true },
      ],
      hints: [
        `The digit table is "0123456789ABCDEF".`,
        `Recurse on n / base before printing n % base.`,
        `Zero must still print one digit.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

void printBase(int n, int base) {
    const char* digits = "0123456789ABCDEF";
    if (n >= base) {
        printBase(n / base, base);
    }
    cout << digits[n % base];
}

int main() {
    int n, base;
    cin >> n >> base;

    cout << "Result: ";
    printBase(n, base);
    cout << endl;

    return 0;
}
`,
        explanationEn: 'The call stack reverses the remainder order, which is exactly what positional output needs.',
        explanationHi: 'call stack remainder order ulta karta; positional output ko yahi chahiye.',
      },
      edgeCases: [],
      tags: ['cpp', 'recursion', 'numbers'],
    },
    {
      id: 'cpp-recursion-l3-02-grid-paths',
      title: 'Grid Paths',
      level: 3,
      seq: 17,
      type: 'coding',
      objective: 'Explore a two-branch recursive search space.',
      concept: 'From a cell, the number of paths is the sum of paths after moving right and after moving down.',
      statement: `Read rows and columns. Count the paths from the top-left cell to the bottom-right cell when only right and down moves are allowed:
Paths: <count>`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'One Paths: line.',
      constraints: '1 <= rows, columns <= 10',
      complexity: 'O(binomial paths) calls',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define int paths(int row, int col, int rows, int cols) recursively */

int main() {
    int rows, cols;
    cin >> rows >> cols;

    /* TODO: call paths(0, 0, rows, cols) and print Paths: */

    return 0;
}
`,
      examples: [
        { input: '3 3', output: 'Paths: 6', explanation: 'A three by three grid has six monotone paths.' },
      ],
      tests: [
        { input: '1 1', output: 'Paths: 1', hidden: false },
        { input: '2 2', output: 'Paths: 2', hidden: true },
        { input: '3 3', output: 'Paths: 6', hidden: true },
        { input: '2 3', output: 'Paths: 3', hidden: true },
        { input: '3 4', output: 'Paths: 10', hidden: true },
      ],
      hints: [
        `Reaching the last row or last column leaves exactly one path.`,
        `Otherwise sum the path counts after moving right and down.`,
        `The two recursive calls represent the two possible moves.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int paths(int row, int col, int rows, int cols) {
    if (row == rows - 1 || col == cols - 1) {
        return 1;
    }
    return paths(row + 1, col, rows, cols) + paths(row, col + 1, rows, cols);
}

int main() {
    int rows, cols;
    cin >> rows >> cols;

    cout << "Paths: " << paths(0, 0, rows, cols) << endl;

    return 0;
}
`,
        explanationEn: 'The recursion is a depth-first count of a binary decision tree where each node chooses right or down.',
        explanationHi: 'recursion binary decision tree ka depth-first count hai; har node right ya down chunta.',
      },
      edgeCases: [],
      tags: ['cpp', 'recursion', 'grid'],
    },
    {
      id: 'cpp-recursion-l3-03-array-gcd',
      title: 'GCD Of Array',
      level: 3,
      seq: 18,
      type: 'coding',
      objective: 'Combine a recursive GCD with an array fold.',
      concept: 'GCD is associative, so folding gcd over the array gives the GCD of all values.',
      statement: `Read n and n positive integers. Print the GCD of all of them:
GCD: <value>`,
      inputFormat: 'n followed by n integers.',
      outputFormat: 'One GCD: line.',
      constraints: '1 <= n <= 100; 1 <= values <= 1000000',
      complexity: 'O(n log max)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define int gcd(int a, int b) recursively */

int main() {
    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    /* TODO: fold gcd over the array and print GCD: */

    return 0;
}
`,
      examples: [
        { input: '3 12 18 24', output: 'GCD: 6', explanation: 'Six divides all three values.' },
      ],
      tests: [
        { input: '3 12 18 24', output: 'GCD: 6', hidden: false },
        { input: '2 5 7', output: 'GCD: 1', hidden: true },
        { input: '4 100 40 60 20', output: 'GCD: 20', hidden: true },
        { input: '1 9', output: 'GCD: 9', hidden: true },
      ],
      hints: [
        `Euclid: gcd(a, 0) = a; otherwise gcd(b, a % b).`,
        `Start the running result with the first value.`,
        `Combine it with each later value.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int gcd(int a, int b) {
    if (b == 0) {
        return a;
    }
    return gcd(b, a % b);
}

int main() {
    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    int result = a[0];
    for (int i = 1; i < n; ++i) {
        result = gcd(result, a[i]);
    }

    cout << "GCD: " << result << endl;

    return 0;
}
`,
        explanationEn: 'Folding with an associative operation is a standard way to extend a pairwise function.',
        explanationHi: 'associative operation ke saath fold karna pairwise function extend karne ka standard tarika.',
      },
      edgeCases: [],
      tags: ['cpp', 'recursion', 'gcd'],
    },
    {
      id: 'cpp-recursion-l3-04-josephus',
      title: 'Josephus Survivor',
      level: 3,
      seq: 19,
      type: 'coding',
      objective: 'Implement a classic recursive recurrence.',
      concept: 'The survivor for n people is the survivor for n - 1 shifted by k positions modulo n.',
      statement: `Read n and k. People stand in a circle and every k-th person is removed until one remains. Print the one-based position of the survivor:
Survivor: <value>

Use the recurrence josephus(1) = 0 and josephus(n) = (josephus(n - 1) + k) % n.`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'One Survivor: line.',
      constraints: '1 <= n <= 1000; 1 <= k <= 1000',
      complexity: 'O(n) calls',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define int josephus(int n, int k) recursively */

int main() {
    int n, k;
    cin >> n >> k;

    /* TODO: print one-based survivor */

    return 0;
}
`,
      examples: [
        { input: '5 2', output: 'Survivor: 3', explanation: 'With five people and every second removed, position three survives.' },
      ],
      tests: [
        { input: '5 2', output: 'Survivor: 3', hidden: false },
        { input: '7 3', output: 'Survivor: 4', hidden: true },
        { input: '1 5', output: 'Survivor: 1', hidden: true },
        { input: '6 2', output: 'Survivor: 5', hidden: true },
      ],
      hints: [
        `The recurrence works with zero-based positions internally.`,
        `The base case with one person returns zero.`,
        `Add one only when printing the result.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int josephus(int n, int k) {
    if (n == 1) {
        return 0;
    }
    return (josephus(n - 1, k) + k) % n;
}

int main() {
    int n, k;
    cin >> n >> k;

    cout << "Survivor: " << josephus(n, k) + 1 << endl;

    return 0;
}
`,
        explanationEn: 'The recursion solves a smaller circle and shifts the answer back into the larger one.',
        explanationHi: 'recursion chhota circle solve karke answer bade circle me shift karti.',
      },
      edgeCases: [],
      tags: ['cpp', 'recursion', 'josephus'],
    },
    {
      id: 'cpp-recursion-l3-05-substring-count',
      title: 'Recursive Substring Count',
      level: 3,
      seq: 20,
      type: 'coding',
      objective: 'Recurse on a string search position.',
      concept: 'After a non-overlapping match, the next search starts past the whole pattern.',
      statement: `Read a text word and a pattern. Count the non-overlapping occurrences recursively:
Count: <value>`,
      inputFormat: 'Two words separated by a space.',
      outputFormat: 'One Count: line.',
      constraints: '1 <= pattern length <= text length <= 100',
      complexity: 'O(matches * text)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

/* TODO: define int countSub(const string& text, const string& pattern, int pos) recursively */

int main() {
    string text, pattern;
    cin >> text >> pattern;

    /* TODO: call countSub and print Count: */

    return 0;
}
`,
      examples: [
        { input: 'aaaa aa', output: 'Count: 2', explanation: 'Two non-overlapping pairs fit in four letters.' },
      ],
      tests: [
        { input: 'aaaa aa', output: 'Count: 2', hidden: false },
        { input: 'banana ana', output: 'Count: 1', hidden: true },
        { input: 'abcabcabc abc', output: 'Count: 3', hidden: true },
        { input: 'hello l', output: 'Count: 2', hidden: true },
      ],
      hints: [
        `Use text.find(pattern, pos).`,
        `The base case is string::npos.`,
        `Recurse from found + pattern.size().`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

int countSub(const string& text, const string& pattern, int pos) {
    int found = static_cast<int>(text.find(pattern, pos));
    if (found == static_cast<int>(string::npos)) {
        return 0;
    }
    return 1 + countSub(text, pattern, found + static_cast<int>(pattern.size()));
}

int main() {
    string text, pattern;
    cin >> text >> pattern;

    cout << "Count: " << countSub(text, pattern, 0) << endl;

    return 0;
}
`,
        explanationEn: 'Passing the next search position as a parameter makes the recursion tail-like.',
        explanationHi: 'next search position parameter me pass karne se recursion tail-like banti.',
      },
      edgeCases: [],
      tags: ['cpp', 'recursion', 'strings'],
    },
  ],
};
