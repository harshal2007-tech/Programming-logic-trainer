'use strict';
/* cpp-operators specs — C++ topic 3 of 14 (20 q: L1 x8, L2 x7, L3 x5).
   Duplicate check vs java/operators (Four Arithmetic, Counter Steps, Equal,
   Remainder Density, Priority Ladder, Int/Decimal Mix, Below Freezing, Range
   Gate, Even/Odd/Zero, Cast & Truncate, Digit Peeler, Short-Circuit Count,
   Ternary Verdict, Bit Flags & XOR, Promotion Ladder, Swap Without Temp,
   Powers of Two by Shift, Three-Digit Builder, Order the Trio, Digit Sum
   Chain) and python/operators (Precedence Four Lines, Power, Compare Words,
   Mod Two, Augment Twice, String Times Number, Bool Table, Min/Max, Floor
   Division Negatives, Short Circuit, In/Find, Chained Comparison, Mixed
   Expressions, Bitwise Trio, Five Nots, Guarded Quotient, Bit Detective, Xor
   Swap, De Morgan, Input Pitfalls). Fresh C++ OPERATOR tasks: prefix/postfix
   increments in separate copies, compound-assignment chains, XOR bit toggling,
   sign-of-remainder semantics, the a < b < c trap, the comma operator,
   fmod on doubles, div_t quotient/remainder, popcount, clearing bits, the
   value of an assignment expression, bit parity, case toggling with XOR 32,
   negative angle wrapping, the power-of-two bit trick, the & vs == precedence
   trap, bit-field extraction, 8-bit rotation, Gray code and nibble swaps. */

module.exports = {
  language: 'cpp',
  topic: {
    id: 'cpp-operators',
    name: 'Operators',
    description: 'C++ operators: arithmetic and compound assignment, prefix vs postfix increment, remainder signs, comparison chaining traps, comma expressions, fmod, div_t, bitwise AND/OR/XOR/NOT, shifts, masks, bit counting, precedence traps, rotation, Gray code and nibble swapping.',
    sort_order: 3,
  },
  questions: [
    {
      id: 'cpp-operators-l1-01-pre-post-increment',
      title: 'Pre vs Post',
      level: 1,
      seq: 1,
      type: 'coding',
      objective: 'Distinguish postfix and prefix increment.',
      concept: 'a++ yields the old value then increments; ++a increments first and yields the new value.',
      statement: `Read n. Use two separate copies and print:
Post: <a++> After: <a>
Pre: <++b> After: <b>

Example: n = 5 gives Post: 5 After: 6, then Pre: 6 After: 6.`,
      inputFormat: 'One integer.',
      outputFormat: 'Two Post/After and Pre/After lines.',
      constraints: '-1000 <= n <= 1000',
      complexity: 'O(1)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: int a = n; print a++ then a; int b = n; print ++b then b */
`,
      examples: [
        { input: '5', output: 'Post: 5 After: 6\nPre: 6 After: 6', explanation: 'Postfix reports the old value; prefix reports the new one.' },
      ],
      tests: [
        { input: '5', output: 'Post: 5 After: 6\nPre: 6 After: 6', hidden: false },
        { input: '0', output: 'Post: 0 After: 1\nPre: 1 After: 1', hidden: true },
        { input: '-2', output: 'Post: -2 After: -1\nPre: -1 After: -1', hidden: true },
        { input: '10', output: 'Post: 10 After: 11\nPre: 11 After: 11', hidden: true },
      ],
      hints: [
        'Postfix returns the value before incrementing.',
        'Use a fresh copy for the prefix half so the results are comparable.',
        'Prefix increment happens before the value is read.',
      ],
      solution: {
        code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n\n    int a = n;\n    cout << "Post: " << a++ << " After: " << a << "\\n";\n\n    int b = n;\n    cout << "Pre: " << ++b << " After: " << b << "\\n";\n\n    return 0;\n}\n',
        explanationEn: 'The difference is when the side effect happens relative to producing the value.',
        explanationHi: 'farq ye hai ki value milne se pehle ya baad increment hota.',
      },
      edgeCases: [],
      tags: ['cpp', 'operators'],
    },
    {
      id: 'cpp-operators-l1-02-compound-chain',
      title: 'Compound Chain',
      level: 1,
      seq: 2,
      type: 'coding',
      objective: 'Apply compound assignments in order.',
      concept: 'Each compound assignment updates the variable and feeds the next operation.',
      statement: `Read n. Apply these operations in order and print the final value:
n += 5; n *= 2; n -= 3; n /= 2;

Output: Result: <value>`,
      inputFormat: 'One integer.',
      outputFormat: 'One Result: line.',
      constraints: '0 <= n <= 1000',
      complexity: 'O(1)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: n += 5; n *= 2; n -= 3; n /= 2; print */
`,
      examples: [
        { input: '5', output: 'Result: 8', explanation: 'Five becomes ten, twenty, seventeen, then eight.' },
      ],
      tests: [
        { input: '5', output: 'Result: 8', hidden: false },
        { input: '0', output: 'Result: 3', hidden: true },
        { input: '10', output: 'Result: 13', hidden: true },
        { input: '7', output: 'Result: 10', hidden: true },
      ],
      hints: [
        'Compound assignment is shorthand for reading, changing and writing back.',
        'The final division is integer division.',
        'Keep the operations in the stated order.',
      ],
      solution: {
        code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n\n    n += 5;\n    n *= 2;\n    n -= 3;\n    n /= 2;\n\n    cout << "Result: " << n << "\\n";\n\n    return 0;\n}\n',
        explanationEn: 'Integer division at the end discards the remainder.',
        explanationHi: 'aakhir me integer division remainder chhod deta.',
      },
      edgeCases: [],
      tags: ['cpp', 'operators'],
    },
    {
      id: 'cpp-operators-l1-03-toggle-bit',
      title: 'Toggle A Bit',
      level: 1,
      seq: 3,
      type: 'coding',
      objective: 'Toggle one bit with XOR and a shift.',
      concept: '1 << p creates a mask with bit p set; n ^= mask flips exactly that bit.',
      statement: `Read n (0-255) and a bit position p (0-7). Toggle bit p with XOR and print the result:
Toggled: <value>`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'One Toggled: line.',
      constraints: '0 <= n <= 255; 0 <= p <= 7',
      complexity: 'O(1)',
      starterBody: `    int n, p;
    cin >> n >> p;

    /* TODO: n ^= (1 << p); print */
`,
      examples: [
        { input: '5 1', output: 'Toggled: 7', explanation: 'Bit one changes from zero to one.' },
      ],
      tests: [
        { input: '5 1', output: 'Toggled: 7', hidden: false },
        { input: '5 0', output: 'Toggled: 4', hidden: true },
        { input: '0 7', output: 'Toggled: 128', hidden: true },
        { input: '255 3', output: 'Toggled: 247', hidden: true },
      ],
      hints: [
        '1 << p puts a one at position p.',
        'XOR with one flips a bit; XOR with zero leaves it unchanged.',
        'Use n ^= mask to store the result back.',
      ],
      solution: {
        code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int n, p;\n    cin >> n >> p;\n\n    n ^= (1 << p);\n    cout << "Toggled: " << n << "\\n";\n\n    return 0;\n}\n',
        explanationEn: 'XOR is the toggle operator: it flips only the bits where the mask is one.',
        explanationHi: 'XOR toggle karta: mask ke one bits hi flip hote.',
      },
      edgeCases: [],
      tags: ['cpp', 'bitwise'],
    },
    {
      id: 'cpp-operators-l1-04-remainder-sign',
      title: 'Remainder Sign',
      level: 1,
      seq: 4,
      type: 'coding',
      objective: 'Learn the sign rule for C++ integer remainder.',
      concept: 'The result of a % b has the sign of a (the dividend), not of b.',
      statement: `Read two nonzero integers a and b. Print a % b:
Remainder: <value>

Example: -7 % 3 is -1; 7 % -3 is 1.`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'One Remainder: line.',
      constraints: '-1000 <= a, b <= 1000; b != 0',
      complexity: 'O(1)',
      starterBody: `    int a, b;
    cin >> a >> b;

    /* TODO: print a % b */
`,
      examples: [
        { input: '-7 3', output: 'Remainder: -1', explanation: 'The remainder follows the dividend sign.' },
      ],
      tests: [
        { input: '-7 3', output: 'Remainder: -1', hidden: false },
        { input: '7 -3', output: 'Remainder: 1', hidden: true },
        { input: '-7 -3', output: 'Remainder: -1', hidden: true },
        { input: '7 3', output: 'Remainder: 1', hidden: true },
      ],
      hints: [
        'Do not take the absolute values.',
        'C++ truncates the quotient toward zero.',
        'The remainder then has the dividend sign.',
      ],
      solution: {
        code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int a, b;\n    cin >> a >> b;\n\n    cout << "Remainder: " << a % b << "\\n";\n\n    return 0;\n}\n',
        explanationEn: 'This differs from Python floor modulo, where the result follows the divisor sign.',
        explanationHi: 'Python floor modulo se alag; wahan divisor sign chalta.',
      },
      edgeCases: [],
      tags: ['cpp', 'operators', 'modulo'],
    },
    {
      id: 'cpp-operators-l1-05-chained-comparison-trap',
      title: 'Chained Comparison Trap',
      level: 1,
      seq: 5,
      type: 'coding',
      objective: 'Evaluate a < b < c exactly as C++ does.',
      concept: 'Relational operators are left-associative, so a < b < c means (a < b) < c, not mathematical chaining.',
      statement: `Read a, b and c. Print the value of the expression a < b < c exactly as C++ evaluates it:
Chained: true/false

Do not rewrite it as a < b && b < c.`,
      inputFormat: 'Three integers separated by spaces.',
      outputFormat: 'One Chained: line.',
      constraints: '-1000 <= a, b, c <= 1000',
      complexity: 'O(1)',
      starterBody: `    int a, b, c;
    cin >> a >> b >> c;

    /* TODO: bool result = a < b < c; print with boolalpha */
`,
      examples: [
        { input: '1 2 3', output: 'Chained: true', explanation: 'One is less than two, and one is also less than three.' },
      ],
      tests: [
        { input: '1 2 3', output: 'Chained: true', hidden: false },
        { input: '3 2 1', output: 'Chained: true', hidden: true },
        { input: '2 3 1', output: 'Chained: false', hidden: true },
        { input: '0 5 1', output: 'Chained: false', hidden: true },
      ],
      hints: [
        'a < b produces a bool.',
        'That bool is compared with c as 0 or 1.',
        'The second comparison is (a < b) < c.',
      ],
      solution: {
        code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int a, b, c;\n    cin >> a >> b >> c;\n\n    bool result = a < b < c;\n    cout << "Chained: " << boolalpha << result << "\\n";\n\n    return 0;\n}\n',
        explanationEn: 'C++ does not chain comparisons mathematically; each comparison produces a bool that feeds the next.',
        explanationHi: 'C++ mathematical chaining nahi karta; har comparison bool deta.',
      },
      edgeCases: [],
      tags: ['cpp', 'operators', 'precedence'],
    },
    {
      id: 'cpp-operators-l1-06-comma-operator',
      title: 'Comma Operator',
      level: 1,
      seq: 6,
      type: 'coding',
      objective: 'Use the comma operator as a sequenced expression.',
      concept: 'The comma operator evaluates left to right and yields the value of its rightmost operand.',
      statement: `Read a and b. Evaluate this expression and print the results:
int result = (a += 2, b *= 3, a + b);

Output: Result: <result> A: <a> B: <b>`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'One Result/A/B line.',
      constraints: '-1000 <= a, b <= 1000',
      complexity: 'O(1)',
      starterBody: `    int a, b;
    cin >> a >> b;

    /* TODO: int result = (a += 2, b *= 3, a + b); */
`,
      examples: [
        { input: '1 2', output: 'Result: 9 A: 3 B: 6', explanation: 'Both updates run, then the sum becomes the result.' },
      ],
      tests: [
        { input: '1 2', output: 'Result: 9 A: 3 B: 6', hidden: false },
        { input: '0 0', output: 'Result: 2 A: 2 B: 0', hidden: true },
        { input: '5 -1', output: 'Result: 4 A: 7 B: -3', hidden: true },
        { input: '10 4', output: 'Result: 24 A: 12 B: 12', hidden: true },
      ],
      hints: [
        'The parentheses are required because assignment binds differently.',
        'Every comma part runs before the next.',
        'Only the last part becomes the expression value.',
      ],
      solution: {
        code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int a, b;\n    cin >> a >> b;\n\n    int result = (a += 2, b *= 3, a + b);\n\n    cout << "Result: " << result << " A: " << a << " B: " << b << "\\n";\n\n    return 0;\n}\n',
        explanationEn: 'The comma operator sequences side effects and then yields the final operand.',
        explanationHi: 'comma operator side effects ko sequence karta, phir last value deta.',
      },
      edgeCases: [],
      tags: ['cpp', 'operators', 'comma'],
    },
    {
      id: 'cpp-operators-l1-07-fmod-doubles',
      title: 'Floating Remainder',
      level: 1,
      seq: 7,
      type: 'coding',
      objective: 'Use fmod for floating-point remainders.',
      concept: 'The % operator is integer-only; fmod(a, b) computes the floating remainder with the dividend sign.',
      statement: `Read two nonzero doubles a and b. Print fmod(a, b) with two decimals:
Remainder: <value>

Example: fmod(7.5, 2) is 1.50.`,
      inputFormat: 'Two doubles separated by a space.',
      outputFormat: 'One Remainder: line.',
      constraints: '|a| <= 1000; 0 < |b| <= 1000',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
#include <cmath>
#include <iomanip>
using namespace std;

int main() {
    double a, b;
    cin >> a >> b;

    /* TODO: fixed 2 decimals; print fmod(a, b) */

    return 0;
}
`,
      examples: [
        { input: '7.5 2', output: 'Remainder: 1.50', explanation: 'Three times two fit, leaving 1.5.' },
      ],
      tests: [
        { input: '7.5 2', output: 'Remainder: 1.50', hidden: false },
        { input: '-7.5 2', output: 'Remainder: -1.50', hidden: true },
        { input: '5 2.5', output: 'Remainder: 0.00', hidden: true },
        { input: '10 3', output: 'Remainder: 1.00', hidden: true },
      ],
      hints: [
        '#include <cmath> for fmod.',
        'Using % on doubles is a compile error.',
        'fmod keeps the sign of the dividend.',
      ],
      solution: {
        code: '#include <iostream>\n#include <cmath>\n#include <iomanip>\nusing namespace std;\n\nint main() {\n    double a, b;\n    cin >> a >> b;\n\n    cout << fixed << setprecision(2);\n    cout << "Remainder: " << fmod(a, b) << "\\n";\n\n    return 0;\n}\n',
        explanationEn: 'fmod is the floating analogue of the integer remainder operator.',
        explanationHi: 'fmod floating remainder hai; % sirf integers par.',
      },
      edgeCases: [],
      tags: ['cpp', 'operators', 'floating'],
    },
    {
      id: 'cpp-operators-l1-08-div-struct',
      title: 'Div Struct',
      level: 1,
      seq: 8,
      type: 'coding',
      objective: 'Use std::div and its quotient/remainder struct.',
      concept: 'div(a, b) returns div_t containing quot and rem computed together.',
      statement: `Read two nonzero integers a and b. Use div(a, b) and print:
Quotient: <quot>
Remainder: <rem>`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'Two lines: Quotient and Remainder.',
      constraints: '-1000 <= a, b <= 1000; b != 0',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
#include <cstdlib>
using namespace std;

int main() {
    int a, b;
    cin >> a >> b;

    /* TODO: div_t r = div(a, b); print r.quot and r.rem */

    return 0;
}
`,
      examples: [
        { input: '17 5', output: 'Quotient: 3\nRemainder: 2', explanation: 'Three fives fit with two left over.' },
      ],
      tests: [
        { input: '17 5', output: 'Quotient: 3\nRemainder: 2', hidden: false },
        { input: '-17 5', output: 'Quotient: -3\nRemainder: -2', hidden: true },
        { input: '20 4', output: 'Quotient: 5\nRemainder: 0', hidden: true },
        { input: '7 3', output: 'Quotient: 2\nRemainder: 1', hidden: true },
      ],
      hints: [
        '#include <cstdlib>.',
        'div returns a div_t with members quot and rem.',
        'The quotient truncates toward zero, matching C++ division.',
      ],
      solution: {
        code: '#include <iostream>\n#include <cstdlib>\nusing namespace std;\n\nint main() {\n    int a, b;\n    cin >> a >> b;\n\n    div_t r = div(a, b);\n\n    cout << "Quotient: " << r.quot << "\\n";\n    cout << "Remainder: " << r.rem << "\\n";\n\n    return 0;\n}\n',
        explanationEn: 'div computes both values once and returns them as a struct.',
        explanationHi: 'div dono values ek saath struct me deta.',
      },
      edgeCases: [],
      tags: ['cpp', 'operators', 'stdlib'],
    },
    {
      id: 'cpp-operators-l2-01-bit-count',
      title: 'Bit Count',
      level: 2,
      seq: 9,
      type: 'coding',
      objective: 'Count set bits with shifts and masks.',
      concept: 'x & 1 tests the low bit; x >>= 1 moves the next bit into place.',
      statement: `Read n (0-255). Count its set bits without using a library popcount:
Bits: <count>`,
      inputFormat: 'One integer.',
      outputFormat: 'One Bits: line.',
      constraints: '0 <= n <= 255',
      complexity: 'O(number of bits)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: while (x > 0) count += x & 1; x >>= 1; */
`,
      examples: [
        { input: '5', output: 'Bits: 2', explanation: 'Five is 101 in binary.' },
      ],
      tests: [
        { input: '5', output: 'Bits: 2', hidden: false },
        { input: '255', output: 'Bits: 8', hidden: true },
        { input: '0', output: 'Bits: 0', hidden: true },
        { input: '128', output: 'Bits: 1', hidden: true },
      ],
      hints: [
        'Work on a copy so the original stays intact if needed.',
        'Add x & 1 before shifting.',
        'Stop when x becomes zero.',
      ],
      solution: {
        code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n\n    int x = n;\n    int count = 0;\n    while (x > 0) {\n        count += x & 1;\n        x >>= 1;\n    }\n\n    cout << "Bits: " << count << "\\n";\n\n    return 0;\n}\n',
        explanationEn: 'Shifting right by one exposes each bit in turn.',
        explanationHi: 'right shift se har bit ek ek karke saamne aata.',
      },
      edgeCases: [],
      tags: ['cpp', 'bitwise'],
    },
    {
      id: 'cpp-operators-l2-02-clear-bit',
      title: 'Clear A Bit',
      level: 2,
      seq: 10,
      type: 'coding',
      objective: 'Clear a bit using AND with an inverted mask.',
      concept: '~(1 << p) has zeros everywhere except bit p, so AND clears that bit and preserves the rest.',
      statement: `Read n (0-255) and p (0-7). Clear bit p and print:
Cleared: <value>`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'One Cleared: line.',
      constraints: '0 <= n <= 255; 0 <= p <= 7',
      complexity: 'O(1)',
      starterBody: `    int n, p;
    cin >> n >> p;

    /* TODO: n &= ~(1 << p); print */
`,
      examples: [
        { input: '7 1', output: 'Cleared: 5', explanation: 'Bit one is removed from 111, leaving 101.' },
      ],
      tests: [
        { input: '7 1', output: 'Cleared: 5', hidden: false },
        { input: '255 0', output: 'Cleared: 254', hidden: true },
        { input: '0 3', output: 'Cleared: 0', hidden: true },
        { input: '5 2', output: 'Cleared: 1', hidden: true },
      ],
      hints: [
        'AND with zero clears a bit.',
        'The complement mask is ~(1 << p).',
        'Bits outside the mask are preserved.',
      ],
      solution: {
        code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int n, p;\n    cin >> n >> p;\n\n    n &= ~(1 << p);\n    cout << "Cleared: " << n << "\\n";\n\n    return 0;\n}\n',
        explanationEn: 'AND with a zero at p and ones elsewhere removes only that bit.',
        explanationHi: 'p par zero aur baaki ones wala AND sirf wahi bit hatata.',
      },
      edgeCases: [],
      tags: ['cpp', 'bitwise'],
    },
    {
      id: 'cpp-operators-l2-03-assignment-value',
      title: 'Assignment Value',
      level: 2,
      seq: 11,
      type: 'coding',
      objective: 'See that assignment is an expression.',
      concept: 'x = b stores b and yields the assigned value, which can feed another expression.',
      statement: `Read a and b. Run:
int x = a;
int y = (x = b) + 1;

Print: X: <x> Y: <y>`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'One X/Y line.',
      constraints: '-1000 <= a, b <= 1000',
      complexity: 'O(1)',
      starterBody: `    int a, b;
    cin >> a >> b;

    /* TODO: int x = a; int y = (x = b) + 1; print */
`,
      examples: [
        { input: '3 8', output: 'X: 8 Y: 9', explanation: 'The assignment yields eight, then one is added.' },
      ],
      tests: [
        { input: '3 8', output: 'X: 8 Y: 9', hidden: false },
        { input: '5 5', output: 'X: 5 Y: 6', hidden: true },
        { input: '-2 4', output: 'X: 4 Y: 5', hidden: true },
        { input: '0 -1', output: 'X: -1 Y: 0', hidden: true },
      ],
      hints: [
        'The parentheses make the assignment result explicit.',
        'y is computed from the value just assigned.',
        'Print x after the assignment.',
      ],
      solution: {
        code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int a, b;\n    cin >> a >> b;\n\n    int x = a;\n    int y = (x = b) + 1;\n\n    cout << "X: " << x << " Y: " << y << "\\n";\n\n    return 0;\n}\n',
        explanationEn: 'Assignment returns a reference to the assigned object, which then converts to its value.',
        explanationHi: 'assignment assigned object ka reference deta; value ki tarah use hota.',
      },
      edgeCases: [],
      tags: ['cpp', 'operators'],
    },
    {
      id: 'cpp-operators-l2-04-bit-parity',
      title: 'Bit Parity',
      level: 2,
      seq: 12,
      type: 'coding',
      objective: 'Fold bits with XOR to compute parity.',
      concept: 'XOR of every bit is 1 exactly when the number of set bits is odd.',
      statement: `Read n (0-255). Print whether its set-bit count is odd or even:
Parity: odd/even`,
      inputFormat: 'One integer.',
      outputFormat: 'One Parity: line.',
      constraints: '0 <= n <= 255',
      complexity: 'O(number of bits)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: parity ^= (x & 1); x >>= 1; print odd/even */
`,
      examples: [
        { input: '5', output: 'Parity: even', explanation: 'Five has two set bits.' },
      ],
      tests: [
        { input: '5', output: 'Parity: even', hidden: false },
        { input: '7', output: 'Parity: odd', hidden: true },
        { input: '0', output: 'Parity: even', hidden: true },
        { input: '128', output: 'Parity: odd', hidden: true },
      ],
      hints: [
        'Start parity at 0.',
        'XOR each low bit into the parity variable.',
        'Shift the number right until it is zero.',
      ],
      solution: {
        code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n\n    int x = n;\n    int parity = 0;\n    while (x > 0) {\n        parity ^= (x & 1);\n        x >>= 1;\n    }\n\n    cout << "Parity: " << (parity ? "odd" : "even") << "\\n";\n\n    return 0;\n}\n',
        explanationEn: 'XOR accumulates whether an odd number of ones has been seen.',
        explanationHi: 'XOR batata ki odd number of ones mile.',
      },
      edgeCases: [],
      tags: ['cpp', 'bitwise'],
    },
    {
      id: 'cpp-operators-l2-05-case-toggle-bits',
      title: 'Case Toggle Bits',
      level: 2,
      seq: 13,
      type: 'coding',
      objective: 'Toggle ASCII letter case with XOR.',
      concept: 'Lowercase and uppercase ASCII letters differ by bit 5 (value 32), so XOR 32 toggles case.',
      statement: `Read one ASCII letter. Toggle its case using XOR with 32 and print the result.`,
      inputFormat: 'One letter.',
      outputFormat: 'One toggled letter.',
      constraints: 'A-Z or a-z',
      complexity: 'O(1)',
      starterBody: `    char c;
    cin >> c;

    /* TODO: c ^= 32; print */
`,
      examples: [
        { input: 'a', output: 'A', explanation: 'XOR 32 removes the lowercase bit.' },
      ],
      tests: [
        { input: 'a', output: 'A', hidden: false },
        { input: 'A', output: 'a', hidden: true },
        { input: 'm', output: 'M', hidden: true },
        { input: 'Z', output: 'z', hidden: true },
      ],
      hints: [
        'ASCII letters differ by 32.',
        'XOR flips exactly that bit.',
        'Assign the result back to the char before printing.',
      ],
      solution: {
        code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    char c;\n    cin >> c;\n\n    c ^= 32;\n    cout << c << "\\n";\n\n    return 0;\n}\n',
        explanationEn: 'Case toggling works because ASCII was designed so bit 5 distinguishes case.',
        explanationHi: 'ASCII me bit 5 case batata; isliye XOR toggle karta.',
      },
      edgeCases: [],
      tags: ['cpp', 'bitwise', 'char'],
    },
    {
      id: 'cpp-operators-l2-06-angle-wrap',
      title: 'Angle Wrap',
      level: 2,
      seq: 14,
      type: 'coding',
      objective: 'Normalize an angle with modulo and a negative fix-up.',
      concept: 'C++ % keeps the dividend sign, so a negative result needs one full turn added.',
      statement: `Read an angle in degrees (any integer). Normalize it into [0, 360):
Angle: <value>`,
      inputFormat: 'One integer.',
      outputFormat: 'One Angle: line.',
      constraints: '-100000 <= degrees <= 100000',
      complexity: 'O(1)',
      starterBody: `    int degrees;
    cin >> degrees;

    /* TODO: int a = degrees % 360; if (a < 0) a += 360; */
`,
      examples: [
        { input: '-10', output: 'Angle: 350', explanation: 'Ten degrees below zero is 350 degrees.' },
      ],
      tests: [
        { input: '370', output: 'Angle: 10', hidden: false },
        { input: '-10', output: 'Angle: 350', hidden: true },
        { input: '720', output: 'Angle: 0', hidden: true },
        { input: '-370', output: 'Angle: 350', hidden: true },
      ],
      hints: [
        'First take degrees % 360.',
        'Negative remainders need + 360.',
        'Values already in range stay unchanged.',
      ],
      solution: {
        code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int degrees;\n    cin >> degrees;\n\n    int a = degrees % 360;\n    if (a < 0) {\n        a += 360;\n    }\n\n    cout << "Angle: " << a << "\\n";\n\n    return 0;\n}\n',
        explanationEn: 'The fix-up is necessary because C++ remainder follows the dividend sign.',
        explanationHi: 'fix-up zaroori; C++ remainder dividend sign leta.',
      },
      edgeCases: [],
      tags: ['cpp', 'operators', 'modulo'],
    },
    {
      id: 'cpp-operators-l2-07-power-of-two',
      title: 'Power Of Two Trick',
      level: 2,
      seq: 15,
      type: 'coding',
      objective: 'Test a power of two with one AND.',
      concept: 'A positive power of two has exactly one set bit; n & (n - 1) clears it and becomes zero.',
      statement: `Read n (1-1000000000). Print whether it is a power of two:
Power: true/false`,
      inputFormat: 'One integer.',
      outputFormat: 'One Power: line.',
      constraints: '1 <= n <= 1000000000',
      complexity: 'O(1)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: bool power = (n > 0) && ((n & (n - 1)) == 0); */
`,
      examples: [
        { input: '16', output: 'Power: true', explanation: 'Sixteen is 10000 in binary.' },
      ],
      tests: [
        { input: '16', output: 'Power: true', hidden: false },
        { input: '1', output: 'Power: true', hidden: true },
        { input: '6', output: 'Power: false', hidden: true },
        { input: '1000', output: 'Power: false', hidden: true },
      ],
      hints: [
        'Subtracting one flips the lowest set bit and everything below it.',
        'AND then clears the single set bit for a power of two.',
        'The n > 0 guard excludes zero and negatives.',
      ],
      solution: {
        code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n\n    bool power = (n > 0) && ((n & (n - 1)) == 0);\n    cout << "Power: " << boolalpha << power << "\\n";\n\n    return 0;\n}\n',
        explanationEn: 'The trick works because a power of two has a single one-bit in its binary form.',
        explanationHi: 'power of two me ek hi one-bit hota; isliye trick chalta.',
      },
      edgeCases: [],
      tags: ['cpp', 'bitwise'],
    },
    {
      id: 'cpp-operators-l3-01-mask-precedence-trap',
      title: 'Mask Precedence Trap',
      level: 3,
      seq: 16,
      type: 'coding',
      objective: 'See how equality binds tighter than bitwise AND.',
      concept: '== has higher precedence than &, so a & b == c means a & (b == c).',
      statement: `Read a, b and c. Print both interpretations:
Trap: <value of a & b == c as C++ parses it>
Correct: <value of (a & b) == c>

Use boolalpha.`,
      inputFormat: 'Three integers separated by spaces.',
      outputFormat: 'One Trap/Correct line.',
      constraints: '-1000 <= a, b, c <= 1000',
      complexity: 'O(1)',
      starterBody: `    int a, b, c;
    cin >> a >> b >> c;

    /* TODO: bool trap = (a & b == c); bool correct = ((a & b) == c); */
`,
      examples: [
        { input: '3 4 4', output: 'Trap: true Correct: false', explanation: '3 & (4 == 4) is 1, while (3 & 4) == 4 is false.' },
      ],
      tests: [
        { input: '3 4 4', output: 'Trap: true Correct: false', hidden: false },
        { input: '2 2 2', output: 'Trap: false Correct: true', hidden: true },
        { input: '5 1 1', output: 'Trap: true Correct: true', hidden: true },
        { input: '4 3 3', output: 'Trap: false Correct: false', hidden: true },
      ],
      hints: [
        'Equality binds tighter than bitwise AND.',
        'The bool from b == c converts to 0 or 1.',
        'Parenthesize the mask operation to get the intended test.',
      ],
      solution: {
        code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int a, b, c;\n    cin >> a >> b >> c;\n\n    bool trap = (a & b == c);\n    bool correct = ((a & b) == c);\n\n    cout << "Trap: " << boolalpha << trap;\n    cout << " Correct: " << correct << "\\n";\n\n    return 0;\n}\n',
        explanationEn: 'This is why masks are always parenthesized before comparison.',
        explanationHi: 'isliye mask ko comparison se pehle parentheses me rakhte.',
      },
      edgeCases: [],
      tags: ['cpp', 'precedence', 'bitwise'],
    },
    {
      id: 'cpp-operators-l3-02-bit-field-extract',
      title: 'Bit Field Extract',
      level: 3,
      seq: 17,
      type: 'coding',
      objective: 'Extract a variable-width bit field.',
      concept: 'Shift the field down to bit zero, then AND with a mask of w ones.',
      statement: `Read n (0-65535), a start position p and a width w. Extract the w bits beginning at p:
Field: <value>

Use (n >> p) & ((1 << w) - 1).`,
      inputFormat: 'Three integers separated by spaces.',
      outputFormat: 'One Field: line.',
      constraints: '0 <= n <= 65535; 0 <= p <= 15; 1 <= w <= 8; p + w <= 16',
      complexity: 'O(1)',
      starterBody: `    int n, p, w;
    cin >> n >> p >> w;

    /* TODO: int mask = (1 << w) - 1; int field = (n >> p) & mask; */
`,
      examples: [
        { input: '200 4 4', output: 'Field: 12', explanation: '200 is 11001000; the top nibble is 1100.' },
      ],
      tests: [
        { input: '200 4 4', output: 'Field: 12', hidden: false },
        { input: '255 0 8', output: 'Field: 255', hidden: true },
        { input: '255 4 4', output: 'Field: 15', hidden: true },
        { input: '1024 10 1', output: 'Field: 1', hidden: true },
      ],
      hints: [
        '1 << w is a power of two; minus one gives w ones.',
        'Shift first, then mask.',
        'The mask width must match w exactly.',
      ],
      solution: {
        code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int n, p, w;\n    cin >> n >> p >> w;\n\n    int mask = (1 << w) - 1;\n    int field = (n >> p) & mask;\n\n    cout << "Field: " << field << "\\n";\n\n    return 0;\n}\n',
        explanationEn: 'Shifting and masking is the standard way to read packed fields.',
        explanationHi: 'shift aur mask packed fields padhne ka standard tarika.',
      },
      edgeCases: [],
      tags: ['cpp', 'bitwise'],
    },
    {
      id: 'cpp-operators-l3-03-rotate-byte',
      title: 'Rotate A Byte',
      level: 3,
      seq: 18,
      type: 'coding',
      objective: 'Rotate bits with shifts, OR and a mask.',
      concept: 'A left rotation moves the high bits off the top and wraps them into the low end; OR combines both parts.',
      statement: `Read n (0-255) and k (0-7). Rotate the 8-bit value left by k positions:
Rotated: <value>

Example: 128 rotated left by 1 becomes 1.`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'One Rotated: line.',
      constraints: '0 <= n <= 255; 0 <= k <= 7',
      complexity: 'O(1)',
      starterBody: `    int n, k;
    cin >> n >> k;

    /* TODO: ((n << k) | (n >> (8 - k))) & 0xFF */
`,
      examples: [
        { input: '128 1', output: 'Rotated: 1', explanation: 'The top bit wraps around to the bottom.' },
      ],
      tests: [
        { input: '128 1', output: 'Rotated: 1', hidden: false },
        { input: '1 1', output: 'Rotated: 2', hidden: true },
        { input: '5 2', output: 'Rotated: 20', hidden: true },
        { input: '240 4', output: 'Rotated: 15', hidden: true },
      ],
      hints: [
        'The left shift moves bits up.',
        'The right shift brings the wrapped bits back in.',
        'Mask with 0xFF to keep exactly eight bits.',
      ],
      solution: {
        code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int n, k;\n    cin >> n >> k;\n\n    int rotated = ((n << k) | (n >> (8 - k))) & 0xFF;\n    cout << "Rotated: " << rotated << "\\n";\n\n    return 0;\n}\n',
        explanationEn: 'The mask keeps the result inside the eight-bit rotation window.',
        explanationHi: 'mask result ko aath-bit window me rakhta.',
      },
      edgeCases: [],
      tags: ['cpp', 'bitwise', 'rotation'],
    },
    {
      id: 'cpp-operators-l3-04-gray-code',
      title: 'Gray Code',
      level: 3,
      seq: 19,
      type: 'coding',
      objective: 'Convert binary to Gray code with XOR and shift.',
      concept: 'Gray code is n ^ (n >> 1): each bit becomes the XOR of itself and the next higher bit.',
      statement: `Read n (0-255). Print its Gray code:
Gray: <value>`,
      inputFormat: 'One integer.',
      outputFormat: 'One Gray: line.',
      constraints: '0 <= n <= 255',
      complexity: 'O(1)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: int gray = n ^ (n >> 1); print */
`,
      examples: [
        { input: '7', output: 'Gray: 4', explanation: '111 becomes 100.' },
      ],
      tests: [
        { input: '0', output: 'Gray: 0', hidden: false },
        { input: '1', output: 'Gray: 1', hidden: true },
        { input: '2', output: 'Gray: 3', hidden: true },
        { input: '255', output: 'Gray: 128', hidden: true },
      ],
      hints: [
        'Shift the value right by one bit.',
        'XOR the shifted value with the original.',
        'The highest bit is unchanged because the shifted top bit is zero.',
      ],
      solution: {
        code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n\n    int gray = n ^ (n >> 1);\n    cout << "Gray: " << gray << "\\n";\n\n    return 0;\n}\n',
        explanationEn: 'Each Gray bit compares a binary bit with its higher neighbour.',
        explanationHi: 'har Gray bit apne higher neighbour se compare karta.',
      },
      edgeCases: [],
      tags: ['cpp', 'bitwise'],
    },
    {
      id: 'cpp-operators-l3-05-swap-nibbles',
      title: 'Swap Nibbles',
      level: 3,
      seq: 20,
      type: 'coding',
      objective: 'Swap the halves of a byte with masks and shifts.',
      concept: 'Mask the low and high nibbles separately, shift each into the other half, then OR them together.',
      statement: `Read n (0-255). Swap its low and high nibbles (4-bit halves) and print:
Swapped: <value>

Example: 171 (0xAB) becomes 186 (0xBA).`,
      inputFormat: 'One integer.',
      outputFormat: 'One Swapped: line.',
      constraints: '0 <= n <= 255',
      complexity: 'O(1)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: ((n & 0x0F) << 4) | ((n & 0xF0) >> 4) */
`,
      examples: [
        { input: '171', output: 'Swapped: 186', explanation: '0xAB becomes 0xBA.' },
      ],
      tests: [
        { input: '171', output: 'Swapped: 186', hidden: false },
        { input: '5', output: 'Swapped: 80', hidden: true },
        { input: '240', output: 'Swapped: 15', hidden: true },
        { input: '0', output: 'Swapped: 0', hidden: true },
      ],
      hints: [
        '0x0F selects the low four bits.',
        '0xF0 selects the high four bits.',
        'Shift the low nibble up and the high nibble down.',
      ],
      solution: {
        code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n\n    int swapped = ((n & 0x0F) << 4) | ((n & 0xF0) >> 4);\n    cout << "Swapped: " << swapped << "\\n";\n\n    return 0;\n}\n',
        explanationEn: 'Masks isolate each nibble before the shifts move them into place.',
        explanationHi: 'mask pehle nibble alag karta; shift unhe nayi jagah le jaata.',
      },
      edgeCases: [],
      tags: ['cpp', 'bitwise'],
    },
  ],
};
