'use strict';
/* cpp-functions specs — C++ topic 10 of 14 (20 q: L1 x8, L2 x7, L3 x5).
   Duplicate check vs java/methods (First Method, Greeting, Absolute, Cube,
   Dash Line, Perimeter, Repeater, Twice Square, Sum Between, Multiples
   Window, Overloaded add, Perfect Method, Discount, Strictly Increasing,
   Clock Reducer, Euclid gcd, Manhattan, Digit Words, Total & Peak, LCM) and
   python/functions (Add, Square, Negative Check, Repeat Concatenate, Bigger,
   Sum Three, Too Long, Celsius, Average Formatter, Digit Counter, Range Sum,
   Digit Sum, Grade, Rectangle Area, Inner Shrink, Pipeline, Swapped Pair,
   Bounds Pair, Median, Stats Triple). Fresh C++ FUNCTION tasks: prototypes,
   void banner output, reference swapping, value-vs-reference demonstration,
   triangle area, clamping, smallest of three, cone volume, default power,
   overloaded describe, reference min/max, const array parameters, static
   call counters, mutating array parameters, seconds splitting by reference,
   function-pointer dispatch, array statistics via references, prime counting
   through a helper, lambda transformation and binary exponentiation. All
   starters are full programs because functions live at file scope. */

module.exports = {
  language: 'cpp',
  topic: {
    id: 'cpp-functions',
    name: 'Functions',
    description: 'C++ functions: prototypes, definitions, parameters, return values, void functions, pass-by-value versus pass-by-reference, default arguments, overloading, const array parameters, static locals, function pointers and lambdas.',
    sort_order: 10,
  },
  questions: [
    {
      id: 'cpp-functions-l1-01-prototype-sum',
      title: 'Prototype Sum',
      level: 1,
      seq: 1,
      type: 'coding',
      objective: 'Declare a function before main and define it after.',
      concept: 'A prototype tells the compiler the signature so a definition can appear later.',
      statement: `Write a function add(a, b) that returns their sum. Declare it as a prototype before main and define it after main.

Read two integers and print:
Sum: <value>`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'One Sum: line.',
      constraints: '-1000 <= a, b <= 1000',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: prototype for add here */

int main() {
    int a, b;
    cin >> a >> b;

    /* TODO: call add and print Sum: */

    return 0;
}

/* TODO: define add after main */
`,
      examples: [
        { input: '3 4', output: 'Sum: 7', explanation: 'The prototype lets main call add before seeing its body.' },
      ],
      tests: [
        { input: '3 4', output: 'Sum: 7', hidden: false },
        { input: '-2 5', output: 'Sum: 3', hidden: true },
        { input: '0 0', output: 'Sum: 0', hidden: true },
        { input: '10 -3', output: 'Sum: 7', hidden: true },
      ],
      hints: [
        `The prototype ends with a semicolon.`,
        `Call add(a, b) in main like any other function.`,
        `The definition after main must match the prototype exactly.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int add(int a, int b);

int main() {
    int a, b;
    cin >> a >> b;

    cout << "Sum: " << add(a, b) << endl;

    return 0;
}

int add(int a, int b) {
    return a + b;
}
`,
        explanationEn: 'Separating declaration and definition is common in multi-file C++ projects.',
        explanationHi: 'declaration aur definition alag rakhna multi-file C++ projects me common hai.',
      },
      edgeCases: [],
      tags: ['cpp', 'functions', 'prototype'],
    },
    {
      id: 'cpp-functions-l1-02-void-banner',
      title: 'Void Banner',
      level: 1,
      seq: 2,
      type: 'coding',
      objective: 'Write a void function that prints.',
      concept: 'A void function performs an action and returns no value.',
      statement: `Write a function banner(word) that prints:
== word ==

Read one word, call the function, and print nothing else.`,
      inputFormat: 'One word.',
      outputFormat: 'One banner line.',
      constraints: '1-30 characters',
      complexity: 'O(length)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

/* TODO: define void banner(string word) here */

int main() {
    string word;
    cin >> word;

    /* TODO: call banner */

    return 0;
}
`,
      examples: [
        { input: 'hello', output: '== hello ==', explanation: 'The function surrounds the word with equals signs.' },
      ],
      tests: [
        { input: 'hello', output: '== hello ==', hidden: false },
        { input: 'C++', output: '== C++ ==', hidden: true },
        { input: 'code', output: '== code ==', hidden: true },
        { input: 'x', output: '== x ==', hidden: true },
      ],
      hints: [
        `The return type is void.`,
        `The function takes one string parameter.`,
        `Print the banners and the word in a single output statement.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

void banner(string word) {
    cout << "== " << word << " ==" << endl;
}

int main() {
    string word;
    cin >> word;

    banner(word);

    return 0;
}
`,
        explanationEn: 'Void functions are useful when the side effect, not a value, is the point.',
        explanationHi: 'void functions tab useful hain jab side effect hi point ho, value nahi.',
      },
      edgeCases: [],
      tags: ['cpp', 'functions', 'void'],
    },
    {
      id: 'cpp-functions-l1-03-swap-references',
      title: 'Swap By Reference',
      level: 1,
      seq: 3,
      type: 'coding',
      objective: 'Swap two variables through reference parameters.',
      concept: 'Reference parameters alias the caller variables, so changes are visible outside the function.',
      statement: `Write swapValues(x, y) using int reference parameters. Read two integers, swap them through the function, and print:
A: <a> B: <b>`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'One A/B line.',
      constraints: '-1000 <= values <= 1000',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define swapValues with int& parameters */

int main() {
    int a, b;
    cin >> a >> b;

    /* TODO: call swapValues(a, b); print A: B: */

    return 0;
}
`,
      examples: [
        { input: '3 5', output: 'A: 5 B: 3', explanation: 'The function exchanges the caller values.' },
      ],
      tests: [
        { input: '3 5', output: 'A: 5 B: 3', hidden: false },
        { input: '-1 7', output: 'A: 7 B: -1', hidden: true },
        { input: '0 0', output: 'A: 0 B: 0', hidden: true },
        { input: '100 1', output: 'A: 1 B: 100', hidden: true },
      ],
      hints: [
        `Use int& for both parameters.`,
        `Store one value in a temporary before overwriting it.`,
        `Call swapValues(a, b), not swapValues(&a, &b).`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

void swapValues(int& x, int& y) {
    int temp = x;
    x = y;
    y = temp;
}

int main() {
    int a, b;
    cin >> a >> b;

    swapValues(a, b);

    cout << "A: " << a << " B: " << b << endl;

    return 0;
}
`,
        explanationEn: 'Without the ampersands the function would swap only its local copies.',
        explanationHi: 'ampersand ke bina function sirf local copies swap karta.',
      },
      edgeCases: [],
      tags: ['cpp', 'functions', 'references'],
    },
    {
      id: 'cpp-functions-l1-04-value-vs-reference',
      title: 'Value Vs Reference',
      level: 1,
      seq: 4,
      type: 'coding',
      objective: 'Compare pass-by-value with pass-by-reference.',
      concept: 'By-value parameters receive copies; reference parameters alias the original object.',
      statement: `Read n. Define:
void bumpValue(int x)  // increments its local copy
void bumpRef(int& x)   // increments the caller variable

Call bumpValue(n), print After value: <n>, then call bumpRef(n), print After reference: <n>.`,
      inputFormat: 'One integer.',
      outputFormat: 'Two After lines.',
      constraints: '-1000 <= n <= 1000',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define bumpValue and bumpRef */

int main() {
    int n;
    cin >> n;

    /* TODO: call each function and print the two lines */

    return 0;
}
`,
      examples: [
        { input: '5', output: `After value: 5
After reference: 6`, explanation: 'The by-value call changes only a copy.' },
      ],
      tests: [
        { input: '5', output: `After value: 5
After reference: 6`, hidden: false },
        { input: '0', output: `After value: 0
After reference: 1`, hidden: true },
        { input: '-2', output: `After value: -2
After reference: -1`, hidden: true },
        { input: '10', output: `After value: 10
After reference: 11`, hidden: true },
      ],
      hints: [
        `bumpValue is declared with a plain int parameter.`,
        `bumpRef uses int&.`,
        `Print n after each call to see which one changed it.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

void bumpValue(int x) {
    x++;
}

void bumpRef(int& x) {
    x++;
}

int main() {
    int n;
    cin >> n;

    bumpValue(n);
    cout << "After value: " << n << endl;

    bumpRef(n);
    cout << "After reference: " << n << endl;

    return 0;
}
`,
        explanationEn: 'The contrast is the fastest way to internalise what a reference parameter means.',
        explanationHi: 'yeh contrast reference parameter ka matlab sabse jaldi samjhata.',
      },
      edgeCases: [],
      tags: ['cpp', 'functions', 'references'],
    },
    {
      id: 'cpp-functions-l1-05-triangle-area',
      title: 'Triangle Area',
      level: 1,
      seq: 5,
      type: 'coding',
      objective: 'Return a double from a function.',
      concept: 'The area of a triangle is half the base times the height.',
      statement: `Write triangleArea(base, height) returning half the product. Read base and height and print:
Area: <value>

Use two decimals.`,
      inputFormat: 'Two doubles separated by a space.',
      outputFormat: 'One Area: line.',
      constraints: '0 <= base, height <= 1000',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
#include <iomanip>
using namespace std;

/* TODO: define double triangleArea(double base, double height) */

int main() {
    double base, height;
    cin >> base >> height;

    /* TODO: call the function; fixed two decimals */

    return 0;
}
`,
      examples: [
        { input: '10 5', output: 'Area: 25.00', explanation: 'Half of ten times five is twenty-five.' },
      ],
      tests: [
        { input: '10 5', output: 'Area: 25.00', hidden: false },
        { input: '3 4', output: 'Area: 6.00', hidden: true },
        { input: '7.5 2', output: 'Area: 7.50', hidden: true },
        { input: '1 1', output: 'Area: 0.50', hidden: true },
      ],
      hints: [
        `Return 0.5 * base * height.`,
        `The return type must be double.`,
        `Use fixed and setprecision(2) when printing.`,
      ],
      solution: {
        code: `#include <iostream>
#include <iomanip>
using namespace std;

double triangleArea(double base, double height) {
    return 0.5 * base * height;
}

int main() {
    double base, height;
    cin >> base >> height;

    cout << fixed << setprecision(2);
    cout << "Area: " << triangleArea(base, height) << endl;

    return 0;
}
`,
        explanationEn: 'Returning the value keeps the function usable in expressions and tests.',
        explanationHi: 'value return karne se function expressions aur tests me usable rehta.',
      },
      edgeCases: [],
      tags: ['cpp', 'functions'],
    },
    {
      id: 'cpp-functions-l1-06-clamp-value',
      title: 'Clamp Value',
      level: 1,
      seq: 6,
      type: 'coding',
      objective: 'Return one of three possible values.',
      concept: 'Clamping replaces a value below the minimum or above the maximum.',
      statement: `Write clampValue(value, low, high) that returns:
- low when value is below low
- high when value is above high
- value otherwise

Read value, low and high, then print:
Clamped: <value>`,
      inputFormat: 'Three integers separated by spaces.',
      outputFormat: 'One Clamped: line.',
      constraints: '-1000 <= values <= 1000; low <= high',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define int clampValue(int value, int low, int high) */

int main() {
    int value, low, high;
    cin >> value >> low >> high;

    /* TODO: call and print Clamped: */

    return 0;
}
`,
      examples: [
        { input: '15 1 10', output: 'Clamped: 10', explanation: 'Fifteen is above the maximum and becomes ten.' },
      ],
      tests: [
        { input: '15 1 10', output: 'Clamped: 10', hidden: false },
        { input: '-5 0 100', output: 'Clamped: 0', hidden: true },
        { input: '50 0 100', output: 'Clamped: 50', hidden: true },
        { input: '10 10 10', output: 'Clamped: 10', hidden: true },
      ],
      hints: [
        `Check the low bound first.`,
        `Then check the high bound.`,
        `If neither applies, return the original value.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int clampValue(int value, int low, int high) {
    if (value < low) {
        return low;
    }
    if (value > high) {
        return high;
    }
    return value;
}

int main() {
    int value, low, high;
    cin >> value >> low >> high;

    cout << "Clamped: " << clampValue(value, low, high) << endl;

    return 0;
}
`,
        explanationEn: 'Multiple early returns keep the clamping rules easy to verify.',
        explanationHi: 'multiple early returns clamping rules verify karna aasan rakhte.',
      },
      edgeCases: [],
      tags: ['cpp', 'functions'],
    },
    {
      id: 'cpp-functions-l1-07-smallest-of-three',
      title: 'Smallest Of Three',
      level: 1,
      seq: 7,
      type: 'coding',
      objective: 'Return the minimum of three parameters.',
      concept: 'Compare a running minimum against the remaining parameters.',
      statement: `Write smallest(a, b, c) returning the smallest of the three. Read three integers and print:
Smallest: <value>`,
      inputFormat: 'Three integers separated by spaces.',
      outputFormat: 'One Smallest: line.',
      constraints: '-1000 <= values <= 1000',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define int smallest(int a, int b, int c) */

int main() {
    int a, b, c;
    cin >> a >> b >> c;

    /* TODO: call and print Smallest: */

    return 0;
}
`,
      examples: [
        { input: '3 1 2', output: 'Smallest: 1', explanation: 'One is below both three and two.' },
      ],
      tests: [
        { input: '3 1 2', output: 'Smallest: 1', hidden: false },
        { input: '5 5 5', output: 'Smallest: 5', hidden: true },
        { input: '-1 -5 0', output: 'Smallest: -5', hidden: true },
        { input: '10 20 15', output: 'Smallest: 10', hidden: true },
      ],
      hints: [
        `Start with a as the current minimum.`,
        `Replace it with b when b is smaller.`,
        `Then compare c the same way.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int smallest(int a, int b, int c) {
    int answer = a;
    if (b < answer) {
        answer = b;
    }
    if (c < answer) {
        answer = c;
    }
    return answer;
}

int main() {
    int a, b, c;
    cin >> a >> b >> c;

    cout << "Smallest: " << smallest(a, b, c) << endl;

    return 0;
}
`,
        explanationEn: 'A running minimum generalises to any number of parameters.',
        explanationHi: 'running minimum kisi bhi number of parameters par chalta.',
      },
      edgeCases: [],
      tags: ['cpp', 'functions'],
    },
    {
      id: 'cpp-functions-l1-08-cone-volume',
      title: 'Cone Volume',
      level: 1,
      seq: 8,
      type: 'coding',
      objective: 'Return a computed double using a named constant.',
      concept: 'The cone volume is pi times radius squared times height divided by three.',
      statement: `Write coneVolume(radius, height) using pi = 3.14159. Read radius and height and print:
Volume: <value>

Use two decimals.`,
      inputFormat: 'Two doubles separated by a space.',
      outputFormat: 'One Volume: line.',
      constraints: '0 <= radius, height <= 1000',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
#include <iomanip>
using namespace std;

/* TODO: define double coneVolume(double radius, double height) */

int main() {
    double radius, height;
    cin >> radius >> height;

    /* TODO: call and print Volume: with two decimals */

    return 0;
}
`,
      examples: [
        { input: '3 5', output: 'Volume: 47.12', explanation: 'Pi times nine times five divided by three is about 47.12.' },
      ],
      tests: [
        { input: '3 5', output: 'Volume: 47.12', hidden: false },
        { input: '1 3', output: 'Volume: 3.14', hidden: true },
        { input: '2 6', output: 'Volume: 25.13', hidden: true },
        { input: '0 10', output: 'Volume: 0.00', hidden: true },
      ],
      hints: [
        `Use 3.14159 as a local constant.`,
        `Multiply radius by itself, not by two.`,
        `Divide the whole product by three.`,
      ],
      solution: {
        code: `#include <iostream>
#include <iomanip>
using namespace std;

double coneVolume(double radius, double height) {
    const double pi = 3.14159;
    return pi * radius * radius * height / 3.0;
}

int main() {
    double radius, height;
    cin >> radius >> height;

    cout << fixed << setprecision(2);
    cout << "Volume: " << coneVolume(radius, height) << endl;

    return 0;
}
`,
        explanationEn: 'A named constant documents the approximation used by the formula.',
        explanationHi: 'named constant formula me use hua approximation document karta.',
      },
      edgeCases: [],
      tags: ['cpp', 'functions', 'math'],
    },
    {
      id: 'cpp-functions-l2-01-default-power',
      title: 'Default Power',
      level: 2,
      seq: 9,
      type: 'coding',
      objective: 'Use a default argument when the exponent is omitted.',
      concept: 'A default argument supplies a value only when the caller omits that parameter.',
      statement: `Write power(base, exponent = 2) returning base raised to exponent using a loop.

Read base and exponent. If exponent is 0, call power(base) and use the default square. Otherwise call power(base, exponent).

Print Power: <value>`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'One Power: line.',
      constraints: '1 <= base <= 10; 0 <= exponent <= 18',
      complexity: 'O(exponent)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define long long power(int base, int exponent = 2) */

int main() {
    int base, exponent;
    cin >> base >> exponent;

    /* TODO: exponent 0 means call the default version */

    return 0;
}
`,
      examples: [
        { input: '5 0', output: 'Power: 25', explanation: 'An exponent of zero selects the default square.' },
      ],
      tests: [
        { input: '5 0', output: 'Power: 25', hidden: false },
        { input: '2 10', output: 'Power: 1024', hidden: true },
        { input: '3 4', output: 'Power: 81', hidden: true },
        { input: '7 1', output: 'Power: 7', hidden: true },
      ],
      hints: [
        `Declare the default only in the function definition here.`,
        `Multiply result by base exponent times.`,
        `An explicit exponent of one returns the base.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

long long power(int base, int exponent = 2) {
    long long result = 1;
    for (int i = 0; i < exponent; ++i) {
        result *= base;
    }
    return result;
}

int main() {
    int base, exponent;
    cin >> base >> exponent;

    long long answer;
    if (exponent == 0) {
        answer = power(base);
    } else {
        answer = power(base, exponent);
    }

    cout << "Power: " << answer << endl;

    return 0;
}
`,
        explanationEn: 'Default arguments are resolved at the call site, not by the function body.',
        explanationHi: 'default arguments call site par resolve hote, function body me nahi.',
      },
      edgeCases: [],
      tags: ['cpp', 'functions', 'defaults'],
    },
    {
      id: 'cpp-functions-l2-02-overloaded-describe',
      title: 'Overloaded Describe',
      level: 2,
      seq: 10,
      type: 'coding',
      objective: 'Overload a function on parameter type.',
      concept: 'The compiler chooses the overload from the argument type at the call site.',
      statement: `Write two overloads:
- describe(int value) prints Integer: <value>
- describe(double value) prints Decimal: <value with two decimals>

Read a kind character i or d and a value, then call the matching overload.`,
      inputFormat: 'A character i or d and a number.',
      outputFormat: 'One description line.',
      constraints: '-1000 <= value <= 1000',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
#include <iomanip>
using namespace std;

/* TODO: define void describe(int value) */

/* TODO: define void describe(double value) */

int main() {
    char kind;
    cin >> kind;

    /* TODO: read the value in the matching type and call describe */

    return 0;
}
`,
      examples: [
        { input: 'i 7', output: 'Integer: 7', explanation: 'An int argument selects the integer overload.' },
      ],
      tests: [
        { input: 'i 7', output: 'Integer: 7', hidden: false },
        { input: 'd 2.5', output: 'Decimal: 2.50', hidden: true },
        { input: 'i -4', output: 'Integer: -4', hidden: true },
        { input: 'd 7', output: 'Decimal: 7.00', hidden: true },
      ],
      hints: [
        `Both functions share the name describe.`,
        `The parameter types must differ.`,
        `Read the value as int for i and as double for d.`,
      ],
      solution: {
        code: `#include <iostream>
#include <iomanip>
using namespace std;

void describe(int value) {
    cout << "Integer: " << value << endl;
}

void describe(double value) {
    cout << fixed << setprecision(2);
    cout << "Decimal: " << value << endl;
}

int main() {
    char kind;
    cin >> kind;

    if (kind == 'i') {
        int value;
        cin >> value;
        describe(value);
    } else {
        double value;
        cin >> value;
        describe(value);
    }

    return 0;
}
`,
        explanationEn: 'Overloading lets one conceptual action carry type-appropriate implementations.',
        explanationHi: 'overloading ek conceptual action ke type-appropriate implementations deta.',
      },
      edgeCases: [],
      tags: ['cpp', 'functions', 'overloading'],
    },
    {
      id: 'cpp-functions-l2-03-minmax-references',
      title: 'MinMax By Reference',
      level: 2,
      seq: 11,
      type: 'coding',
      objective: 'Return two results through reference parameters.',
      concept: 'A void function can write multiple outputs through reference parameters.',
      statement: `Write minMax(a, b, minOut, maxOut). It stores the smaller value in minOut and the larger in maxOut.

Read two integers, call it, and print:
Min: <min> Max: <max>`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'One Min/Max line.',
      constraints: '-1000 <= values <= 1000',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define void minMax(int a, int b, int& minOut, int& maxOut) */

int main() {
    int a, b;
    cin >> a >> b;

    /* TODO: call minMax and print Min: Max: */

    return 0;
}
`,
      examples: [
        { input: '3 9', output: 'Min: 3 Max: 9', explanation: 'Both results are written through references.' },
      ],
      tests: [
        { input: '3 9', output: 'Min: 3 Max: 9', hidden: false },
        { input: '9 3', output: 'Min: 3 Max: 9', hidden: true },
        { input: '5 5', output: 'Min: 5 Max: 5', hidden: true },
        { input: '-2 -7', output: 'Min: -7 Max: -2', hidden: true },
      ],
      hints: [
        `The last two parameters are int&.`,
        `Compare a and b once.`,
        `Assign both outputs in each branch.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

void minMax(int a, int b, int& minOut, int& maxOut) {
    if (a <= b) {
        minOut = a;
        maxOut = b;
    } else {
        minOut = b;
        maxOut = a;
    }
}

int main() {
    int a, b;
    cin >> a >> b;

    int low, high;
    minMax(a, b, low, high);

    cout << "Min: " << low << " Max: " << high << endl;

    return 0;
}
`,
        explanationEn: 'Output parameters are a standard C++ alternative to returning a small struct.',
        explanationHi: 'output parameters chhota struct return karne ka standard C++ alternative hain.',
      },
      edgeCases: [],
      tags: ['cpp', 'functions', 'references'],
    },
    {
      id: 'cpp-functions-l2-04-array-sum',
      title: 'Array Sum Function',
      level: 2,
      seq: 12,
      type: 'coding',
      objective: 'Pass an array and its length to a function.',
      concept: 'An array parameter decays to a pointer, so the length must be passed separately.',
      statement: `Write arraySum(const int values[], int n) returning the total. Read n and n values, call it, and print:
Sum: <value>`,
      inputFormat: 'n followed by n integers.',
      outputFormat: 'One Sum: line.',
      constraints: '1 <= n <= 100; |values| <= 1000',
      complexity: 'O(n)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define int arraySum(const int values[], int n) */

int main() {
    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    /* TODO: call arraySum and print Sum: */

    return 0;
}
`,
      examples: [
        { input: '4 1 2 3 4', output: 'Sum: 10', explanation: 'The function adds all four values.' },
      ],
      tests: [
        { input: '5 1 2 3 4 5', output: 'Sum: 15', hidden: false },
        { input: '1 7', output: 'Sum: 7', hidden: true },
        { input: '4 -1 2 -3 4', output: 'Sum: 2', hidden: true },
        { input: '3 0 0 0', output: 'Sum: 0', hidden: true },
      ],
      hints: [
        `The parameter list needs both the array and its length.`,
        `const documents that the function does not modify the array.`,
        `Loop i from 0 to n - 1 inside the function.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int arraySum(const int values[], int n) {
    int sum = 0;
    for (int i = 0; i < n; ++i) {
        sum += values[i];
    }
    return sum;
}

int main() {
    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    cout << "Sum: " << arraySum(a, n) << endl;

    return 0;
}
`,
        explanationEn: 'C++ does not carry the array length inside the parameter, so n is explicit.',
        explanationHi: 'C++ array parameter me length nahi rakhta; isliye n explicit hai.',
      },
      edgeCases: [],
      tags: ['cpp', 'functions', 'arrays'],
    },
    {
      id: 'cpp-functions-l2-05-static-counter',
      title: 'Static Call Counter',
      level: 2,
      seq: 13,
      type: 'coding',
      objective: 'Keep state between function calls with a static local.',
      concept: 'A static local variable is initialised once and survives for the life of the program.',
      statement: `Write nextId() with a static local counter that starts at zero, increments, and returns the new value.

Read n, call nextId() n times, and print the returned ids separated by spaces:
Ids: 1 2 3`,
      inputFormat: 'One integer n.',
      outputFormat: 'One Ids: line.',
      constraints: '1 <= n <= 20',
      complexity: 'O(n)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define int nextId() with a static local counter */

int main() {
    int n;
    cin >> n;

    /* TODO: call nextId n times and print the ids */

    return 0;
}
`,
      examples: [
        { input: '3', output: 'Ids: 1 2 3', explanation: 'The static counter remembers earlier calls.' },
      ],
      tests: [
        { input: '3', output: 'Ids: 1 2 3', hidden: false },
        { input: '1', output: 'Ids: 1', hidden: true },
        { input: '5', output: 'Ids: 1 2 3 4 5', hidden: true },
        { input: '4', output: 'Ids: 1 2 3 4', hidden: true },
      ],
      hints: [
        `Write static int id = 0; inside the function.`,
        `Increment id before returning it.`,
        `The initialisation runs only once, not on every call.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int nextId() {
    static int id = 0;
    id++;
    return id;
}

int main() {
    int n;
    cin >> n;

    cout << "Ids:";
    for (int i = 0; i < n; ++i) {
        cout << " " << nextId();
    }
    cout << endl;

    return 0;
}
`,
        explanationEn: 'A static local is the simplest way to give a function private persistent state.',
        explanationHi: 'static local function ko private persistent state dene ka simplest tarika.',
      },
      edgeCases: [],
      tags: ['cpp', 'functions', 'static'],
    },
    {
      id: 'cpp-functions-l2-06-add-one-array',
      title: 'Add One To Array',
      level: 2,
      seq: 14,
      type: 'coding',
      objective: 'Mutate the caller array through a function parameter.',
      concept: 'Array parameters refer to the caller storage, so element writes are visible outside.',
      statement: `Write addOne(int values[], int n) that increments every element. Read n and n values, call it, and print:
Array: <values separated by spaces>`,
      inputFormat: 'n followed by n integers.',
      outputFormat: 'One Array: line.',
      constraints: '1 <= n <= 100; |values| <= 1000',
      complexity: 'O(n)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define void addOne(int values[], int n) */

int main() {
    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    /* TODO: call addOne; print Array: */

    return 0;
}
`,
      examples: [
        { input: '3 1 2 3', output: 'Array: 2 3 4', explanation: 'Each element increases by one.' },
      ],
      tests: [
        { input: '3 1 2 3', output: 'Array: 2 3 4', hidden: false },
        { input: '1 -1', output: 'Array: 0', hidden: true },
        { input: '4 9 0 -2 5', output: 'Array: 10 1 -1 6', hidden: true },
        { input: '2 99 100', output: 'Array: 100 101', hidden: true },
      ],
      hints: [
        `There is no const here because the function writes.`,
        `values[i]++ changes the caller element.`,
        `Print the array after the function returns.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

void addOne(int values[], int n) {
    for (int i = 0; i < n; ++i) {
        values[i]++;
    }
}

int main() {
    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    addOne(a, n);

    cout << "Array:";
    for (int i = 0; i < n; ++i) {
        cout << " " << a[i];
    }
    cout << endl;

    return 0;
}
`,
        explanationEn: 'The missing const is the signal that the function is allowed to mutate the array.',
        explanationHi: 'const ka na hona batata function array mutate kar sakta.',
      },
      edgeCases: [],
      tags: ['cpp', 'functions', 'arrays'],
    },
    {
      id: 'cpp-functions-l2-07-seconds-split',
      title: 'Seconds Split',
      level: 2,
      seq: 15,
      type: 'coding',
      objective: 'Return three values through references.',
      concept: 'Hours, minutes and seconds are computed with division and modulo from one total.',
      statement: `Write splitTime(total, hours, minutes, seconds) using reference outputs. Read total seconds and print:
Time: HH:MM:SS

Pad every field to two digits.`,
      inputFormat: 'One integer number of seconds.',
      outputFormat: 'One Time: line.',
      constraints: '0 <= total <= 86399',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
#include <iomanip>
using namespace std;

/* TODO: define void splitTime(int total, int& hours, int& minutes, int& seconds) */

int main() {
    int total;
    cin >> total;

    /* TODO: call splitTime; print with setw(2) and setfill('0') */

    return 0;
}
`,
      examples: [
        { input: '3661', output: 'Time: 01:01:01', explanation: 'One hour, one minute and one second.' },
      ],
      tests: [
        { input: '3661', output: 'Time: 01:01:01', hidden: false },
        { input: '59', output: 'Time: 00:00:59', hidden: true },
        { input: '3600', output: 'Time: 01:00:00', hidden: true },
        { input: '86399', output: 'Time: 23:59:59', hidden: true },
      ],
      hints: [
        `Hours are total / 3600.`,
        `Minutes are (total % 3600) / 60.`,
        `Seconds are total % 60.`,
      ],
      solution: {
        code: `#include <iostream>
#include <iomanip>
using namespace std;

void splitTime(int total, int& hours, int& minutes, int& seconds) {
    hours = total / 3600;
    minutes = (total % 3600) / 60;
    seconds = total % 60;
}

int main() {
    int total;
    cin >> total;

    int h, m, s;
    splitTime(total, h, m, s);

    cout << "Time: ";
    cout << setfill('0') << setw(2) << h << ":";
    cout << setfill('0') << setw(2) << m << ":";
    cout << setfill('0') << setw(2) << s << endl;

    return 0;
}
`,
        explanationEn: 'Three reference outputs avoid inventing a struct just for this conversion.',
        explanationHi: 'teen reference outputs sirf is conversion ke liye struct banane se bachate.',
      },
      edgeCases: [],
      tags: ['cpp', 'functions', 'references'],
    },
    {
      id: 'cpp-functions-l3-01-function-pointer-calculator',
      title: 'Function Pointer Calculator',
      level: 3,
      seq: 16,
      type: 'coding',
      objective: 'Select a function through a pointer at runtime.',
      concept: 'A function pointer stores the address of a function with a matching signature.',
      statement: `Read a, b and an operator character +, - or *. Use a function pointer to call the matching operation and print:
Result: <value>`,
      inputFormat: 'Two integers and an operator character.',
      outputFormat: 'One Result: line.',
      constraints: '-1000 <= a, b <= 1000',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define add, subtract and multiply */

int main() {
    int a, b;
    char op;
    cin >> a >> b >> op;

    /* TODO: choose a function pointer with switch and call it */

    return 0;
}
`,
      examples: [
        { input: '7 3 +', output: 'Result: 10', explanation: 'The plus pointer selects addition.' },
      ],
      tests: [
        { input: '7 3 +', output: 'Result: 10', hidden: false },
        { input: '7 3 -', output: 'Result: 4', hidden: true },
        { input: '7 3 *', output: 'Result: 21', hidden: true },
        { input: '-2 5 +', output: 'Result: 3', hidden: true },
        { input: '0 9 *', output: 'Result: 0', hidden: true },
      ],
      hints: [
        `All three functions share the signature int(int, int).`,
        `Declare int (*operation)(int, int) = nullptr;`,
        `Assign the address of the chosen function in each switch case.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int add(int a, int b) { return a + b; }
int subtract(int a, int b) { return a - b; }
int multiply(int a, int b) { return a * b; }

int main() {
    int a, b;
    char op;
    cin >> a >> b >> op;

    int (*operation)(int, int) = nullptr;
    switch (op) {
        case '+': operation = add; break;
        case '-': operation = subtract; break;
        case '*': operation = multiply; break;
    }

    cout << "Result: " << operation(a, b) << endl;

    return 0;
}
`,
        explanationEn: 'The call syntax through a function pointer looks exactly like a normal call.',
        explanationHi: 'function pointer se call syntax normal call jaisa hi lagta.',
      },
      edgeCases: [],
      tags: ['cpp', 'functions', 'pointers'],
    },
    {
      id: 'cpp-functions-l3-02-array-stats',
      title: 'Array Stats By Reference',
      level: 3,
      seq: 17,
      type: 'coding',
      objective: 'Compute three statistics in one function call.',
      concept: 'Pass the array by const reference-ish pointer and return min, max and average through references.',
      statement: `Write stats(const int values[], int n, int& smallest, int& largest, double& average).

Read n and n values, call stats, and print:
Min: <min> Max: <max> Avg: <average with two decimals>`,
      inputFormat: 'n followed by n integers.',
      outputFormat: 'One Min/Max/Avg line.',
      constraints: '1 <= n <= 100; |values| <= 1000',
      complexity: 'O(n)',
      starterCode: `#include <iostream>
#include <iomanip>
using namespace std;

/* TODO: define void stats(const int values[], int n, int& smallest, int& largest, double& average) */

int main() {
    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    /* TODO: call stats and print the three results */

    return 0;
}
`,
      examples: [
        { input: '5 1 2 3 4 5', output: 'Min: 1 Max: 5 Avg: 3.00', explanation: 'One pass computes all three outputs.' },
      ],
      tests: [
        { input: '5 1 2 3 4 5', output: 'Min: 1 Max: 5 Avg: 3.00', hidden: false },
        { input: '4 -5 0 5 10', output: 'Min: -5 Max: 10 Avg: 2.50', hidden: true },
        { input: '1 7', output: 'Min: 7 Max: 7 Avg: 7.00', hidden: true },
        { input: '3 2 2 2', output: 'Min: 2 Max: 2 Avg: 2.00', hidden: true },
      ],
      hints: [
        `Initialise smallest and largest with values[0].`,
        `Accumulate the sum in the same loop.`,
        `Compute average after the loop as double(sum) / n.`,
      ],
      solution: {
        code: `#include <iostream>
#include <iomanip>
using namespace std;

void stats(const int values[], int n, int& smallest, int& largest, double& average) {
    smallest = values[0];
    largest = values[0];
    int sum = 0;
    for (int i = 0; i < n; ++i) {
        if (values[i] < smallest) smallest = values[i];
        if (values[i] > largest) largest = values[i];
        sum += values[i];
    }
    average = static_cast<double>(sum) / n;
}

int main() {
    int n;
    cin >> n;
    int a[105];
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    int smallest, largest;
    double average;
    stats(a, n, smallest, largest, average);

    cout << fixed << setprecision(2);
    cout << "Min: " << smallest << " Max: " << largest;
    cout << " Avg: " << average << endl;

    return 0;
}
`,
        explanationEn: 'One traversal can fill all three outputs because the statistics are independent.',
        explanationHi: 'ek traversal teeno outputs bhar sakta; statistics independent hain.',
      },
      edgeCases: [],
      tags: ['cpp', 'functions', 'arrays'],
    },
    {
      id: 'cpp-functions-l3-03-count-primes',
      title: 'Count Primes Up To N',
      level: 3,
      seq: 18,
      type: 'coding',
      objective: 'Compose a helper function with a counting loop.',
      concept: 'isPrime judges one number; the main loop counts how many candidates pass.',
      statement: `Write bool isPrime(int n). Read an upper bound and count primes from 2 through that bound:
Primes: <count>`,
      inputFormat: 'One integer n.',
      outputFormat: 'One Primes: line.',
      constraints: '1 <= n <= 10000',
      complexity: 'O(n * sqrt(n))',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define bool isPrime(int n) */

int main() {
    int n;
    cin >> n;

    /* TODO: loop 2..n, count when isPrime is true */

    return 0;
}
`,
      examples: [
        { input: '10', output: 'Primes: 4', explanation: 'Two, three, five and seven are prime.' },
      ],
      tests: [
        { input: '10', output: 'Primes: 4', hidden: false },
        { input: '2', output: 'Primes: 1', hidden: true },
        { input: '1', output: 'Primes: 0', hidden: true },
        { input: '50', output: 'Primes: 15', hidden: true },
      ],
      hints: [
        `Numbers below two are not prime.`,
        `Trial divide only up to d * d <= candidate.`,
        `Return false at the first divisor found.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

bool isPrime(int n) {
    if (n < 2) {
        return false;
    }
    for (int d = 2; d * d <= n; ++d) {
        if (n % d == 0) {
            return false;
        }
    }
    return true;
}

int main() {
    int n;
    cin >> n;

    int count = 0;
    for (int value = 2; value <= n; ++value) {
        if (isPrime(value)) {
            count++;
        }
    }

    cout << "Primes: " << count << endl;

    return 0;
}
`,
        explanationEn: 'Separating the primality rule from the counting loop keeps both pieces testable.',
        explanationHi: 'primality rule aur counting loop alag rakhne se dono testable rehte.',
      },
      edgeCases: [],
      tags: ['cpp', 'functions', 'primes'],
    },
    {
      id: 'cpp-functions-l3-04-lambda-transform',
      title: 'Lambda Transform',
      level: 3,
      seq: 19,
      type: 'coding',
      objective: 'Define and call an inline lambda.',
      concept: 'A C++ lambda is an anonymous function object; auto stores its closure value.',
      statement: `Read n. Define a lambda that returns x * x + 1, call it with n, and print:
Result: <value>`,
      inputFormat: 'One integer.',
      outputFormat: 'One Result: line.',
      constraints: '-1000 <= n <= 1000',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    /* TODO: auto transform = [](int x) { return x * x + 1; }; */

    return 0;
}
`,
      examples: [
        { input: '3', output: 'Result: 10', explanation: 'Three squared plus one is ten.' },
      ],
      tests: [
        { input: '3', output: 'Result: 10', hidden: false },
        { input: '0', output: 'Result: 1', hidden: true },
        { input: '-2', output: 'Result: 5', hidden: true },
        { input: '10', output: 'Result: 101', hidden: true },
      ],
      hints: [
        `The lambda starts with empty square brackets.`,
        `Its parameter list and return are written like a normal function.`,
        `Call it as transform(n).`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    auto transform = [](int x) {
        return x * x + 1;
    };

    cout << "Result: " << transform(n) << endl;

    return 0;
}
`,
        explanationEn: 'Lambdas are convenient when a small function is needed only at one call site.',
        explanationHi: 'lambdas tab convenient hain jab chhota function sirf ek call site par chahiye.',
      },
      edgeCases: [],
      tags: ['cpp', 'functions', 'lambda'],
    },
    {
      id: 'cpp-functions-l3-05-fast-power',
      title: 'Fast Power',
      level: 3,
      seq: 20,
      type: 'coding',
      objective: 'Implement binary exponentiation in a function.',
      concept: 'Halving the exponent and squaring the base reduces the loop to one step per exponent bit.',
      statement: `Write fastPower(base, exponent) using binary exponentiation. Read base and exponent and print:
Power: <value>`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'One Power: line.',
      constraints: '1 <= base <= 10; 0 <= exponent <= 30',
      complexity: 'O(log exponent)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define long long fastPower(int base, int exponent) */

int main() {
    int base, exponent;
    cin >> base >> exponent;

    /* TODO: call fastPower and print Power: */

    return 0;
}
`,
      examples: [
        { input: '2 10', output: 'Power: 1024', explanation: 'Ten doublings make 1024.' },
      ],
      tests: [
        { input: '2 10', output: 'Power: 1024', hidden: false },
        { input: '3 5', output: 'Power: 243', hidden: true },
        { input: '5 0', output: 'Power: 1', hidden: true },
        { input: '2 30', output: 'Power: 1073741824', hidden: true },
      ],
      hints: [
        `Keep result at one and the base in a long long.`,
        `When the exponent is odd, multiply result by the current base.`,
        `Square the base and halve the exponent every round.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

long long fastPower(int base, int exponent) {
    long long result = 1;
    long long current = base;
    int e = exponent;

    while (e > 0) {
        if (e % 2 == 1) {
            result *= current;
        }
        current *= current;
        e /= 2;
    }

    return result;
}

int main() {
    int base, exponent;
    cin >> base >> exponent;

    cout << "Power: " << fastPower(base, exponent) << endl;

    return 0;
}
`,
        explanationEn: 'Binary exponentiation is the standard fast replacement for a linear multiply loop.',
        explanationHi: 'binary exponentiation linear multiply loop ka standard fast replacement hai.',
      },
      edgeCases: [],
      tags: ['cpp', 'functions', 'math'],
    },
  ],
};
