'use strict';
/* cpp-loops specs — C++ topic 6 of 14 (20 q: L1 x8, L2 x7, L3 x5).
   Java/Python loop topics are split into for/while. Inventories checked:
   java/for (Count Up, Countdown, Times Table, Sum 1..N, Evens, Echo, Factorial,
   First Odds, Reverse, Find Value, Multiples Counter, Armstrong, Prime, Sum
   Squares, GCD search, Fibonacci, Power, Primes A..B, Strong, Collatz);
   java/while (Count Until Zero, First Multiple 7, Words Before Stop, Digits,
   Catch Negative, PIN Tries, Sum Crosses 50, Doubling Cap, Biggest Digit,
   Count Sevens, Spot Repeat, Positives Only, Divisions, First Long Word,
   Stream Min/Max, Odd/Even Digit Sums, Uptick, To Binary, Half-Life, Digital
   Root); python/for (Times Table, A..B, Sum, Countdown, Evens, Sum Extremes,
   Squares, First Odds, Running Totals, Descend, Multiples, Characters,
   First Over Line, Echo Odds, Product Sweep, Locate Target, Count Inside,
   Stop Negative, Sliding Window, Pairs); python/while (Shrink Two, Halving,
   Read Until OPEN, Sentinel Sum, Doubling Coins, Minus Three, Square Gate,
   Walk Until x, Add To Limit, PIN, Power, Stream Max, Collatz, Withdraw,
   Trial Division, Euclid, LCM, Reverse-Add, Hailstone Peak, Binary Build).
   Fresh C++ LOOP tasks: divisor counting, multiples of 3 or 5, harmonic
   numbers, alternating sums, Harshad digits, pronic search, multiplication by
   repeated addition, do-while input validation, perfect numbers, digit
   persistence, binary-to-decimal strings, compound interest, leap counts in
   a range, automorphic suffix checks, FizzBuzz series, prime factorization,
   happy numbers, the 3-digit Kaprekar routine, sums of first primes and
   Goldbach pairs. Code uses endl to avoid backslash escaping. */

module.exports = {
  language: 'cpp',
  topic: {
    id: 'cpp-loops',
    name: 'Loops',
    description: 'C++ iteration: for, while and do-while loops, accumulators, digit processing, nested loops, break and continue, input validation and loop-based numeric algorithms.',
    sort_order: 6,
  },
  questions: [
    {
      id: 'cpp-loops-l1-01-count-divisors',
      title: 'Count Divisors',
      level: 1,
      seq: 1,
      type: 'coding',
      objective: 'Count divisors with a for loop and modulo.',
      concept: 'Every i from 1 to n that divides n with remainder zero is a positive divisor.',
      statement: `Read a positive integer n. Count its positive divisors:
Divisors: <count>`,
      inputFormat: 'One integer.',
      outputFormat: 'One Divisors: line.',
      constraints: '1 <= n <= 1000000',
      complexity: 'O(n)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: for i = 1..n, count when n % i == 0 */`,
      examples: [
        { input: '12', output: 'Divisors: 6', explanation: 'One, two, three, four, six and twelve divide 12.' },
      ],
      tests: [
        { input: '12', output: 'Divisors: 6', hidden: false },
        { input: '1', output: 'Divisors: 1', hidden: true },
        { input: '36', output: 'Divisors: 9', hidden: true },
        { input: '97', output: 'Divisors: 2', hidden: true },
      ],
      hints: [
        `Start the counter at zero.`,
        `Test n % i == 0 for each i from 1 to n.`,
        `A prime has exactly two divisors: one and itself.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    int count = 0;
    for (int i = 1; i <= n; ++i) {
        if (n % i == 0) {
            count++;
        }
    }

    cout << "Divisors: " << count << endl;

    return 0;
}
`,
        explanationEn: 'The loop checks every candidate divisor once, which is fine for the given limit.',
        explanationHi: 'loop har candidate divisor ek baar check karta; is limit ke liye theek.',
      },
      edgeCases: [],
      tags: ['cpp', 'loops', 'for'],
    },
    {
      id: 'cpp-loops-l1-02-sum-multiples',
      title: 'Sum Of Multiples',
      level: 1,
      seq: 2,
      type: 'coding',
      objective: 'Accumulate a filtered sum.',
      concept: 'A loop visits each number below n and a compound condition filters multiples of 3 or 5.',
      statement: `Read n. Sum every positive integer below n that is divisible by 3 or by 5:
Sum: <value>

Do not include n itself.`,
      inputFormat: 'One integer.',
      outputFormat: 'One Sum: line.',
      constraints: '1 <= n <= 100000',
      complexity: 'O(n)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: loop i = 1 while i < n; add when divisible by 3 or 5 */`,
      examples: [
        { input: '10', output: 'Sum: 23', explanation: 'Three, five, six and nine add to twenty-three.' },
      ],
      tests: [
        { input: '10', output: 'Sum: 23', hidden: false },
        { input: '6', output: 'Sum: 8', hidden: true },
        { input: '15', output: 'Sum: 45', hidden: true },
        { input: '1', output: 'Sum: 0', hidden: true },
      ],
      hints: [
        `Start the total at zero.`,
        `The condition is i % 3 == 0 || i % 5 == 0.`,
        `Stop before n, not at n.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    int total = 0;
    for (int i = 1; i < n; ++i) {
        if (i % 3 == 0 || i % 5 == 0) {
            total += i;
        }
    }

    cout << "Sum: " << total << endl;

    return 0;
}
`,
        explanationEn: 'The upper bound is strict, so n is excluded even when it is a multiple.',
        explanationHi: 'upper bound strict hai; n multiple ho tab bhi include nahi hota.',
      },
      edgeCases: [],
      tags: ['cpp', 'loops', 'for'],
    },
    {
      id: 'cpp-loops-l1-03-harmonic-sum',
      title: 'Harmonic Sum',
      level: 1,
      seq: 3,
      type: 'coding',
      objective: 'Accumulate reciprocals in a double.',
      concept: 'Integer division would truncate, so one operand must be floating point.',
      statement: `Read n. Compute the harmonic sum:
1 + 1/2 + 1/3 + ... + 1/n

Print with four decimals:
Sum: <value>`,
      inputFormat: 'One integer.',
      outputFormat: 'One Sum: line.',
      constraints: '1 <= n <= 10000',
      complexity: 'O(n)',
      starterCode: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int n;
    cin >> n;

    /* TODO: accumulate 1.0 / i, print fixed four decimals */

    return 0;
}
`,
      examples: [
        { input: '3', output: 'Sum: 1.8333', explanation: 'One plus a half plus a third is 1.8333...' },
      ],
      tests: [
        { input: '1', output: 'Sum: 1.0000', hidden: false },
        { input: '2', output: 'Sum: 1.5000', hidden: true },
        { input: '3', output: 'Sum: 1.8333', hidden: true },
        { input: '4', output: 'Sum: 2.0833', hidden: true },
      ],
      hints: [
        `Use a double accumulator.`,
        `Write 1.0 / i so the division stays floating point.`,
        `fixed and setprecision(4) control the output.`,
      ],
      solution: {
        code: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int n;
    cin >> n;

    double sum = 0.0;
    for (int i = 1; i <= n; ++i) {
        sum += 1.0 / i;
    }

    cout << fixed << setprecision(4);
    cout << "Sum: " << sum << endl;

    return 0;
}
`,
        explanationEn: 'A single integer division would collapse every term after the first to zero.',
        explanationHi: 'integer division se pehle ke baad sab terms zero ho jate.',
      },
      edgeCases: [],
      tags: ['cpp', 'loops', 'floating'],
    },
    {
      id: 'cpp-loops-l1-04-alternating-sum',
      title: 'Alternating Sum',
      level: 1,
      seq: 4,
      type: 'coding',
      objective: 'Use parity to alternate signs in a loop.',
      concept: 'Odd indices add, even indices subtract, producing 1 - 2 + 3 - 4 ...',
      statement: `Read n. Compute:
1 - 2 + 3 - 4 + ... up to n

Print:
Sum: <value>`,
      inputFormat: 'One integer.',
      outputFormat: 'One Sum: line.',
      constraints: '1 <= n <= 100000',
      complexity: 'O(n)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: add odd i, subtract even i */`,
      examples: [
        { input: '3', output: 'Sum: 2', explanation: 'One minus two plus three is two.' },
      ],
      tests: [
        { input: '1', output: 'Sum: 1', hidden: false },
        { input: '2', output: 'Sum: -1', hidden: true },
        { input: '3', output: 'Sum: 2', hidden: true },
        { input: '4', output: 'Sum: -2', hidden: true },
        { input: '5', output: 'Sum: 3', hidden: true },
      ],
      hints: [
        `The sign depends on whether i is odd or even.`,
        `Add i when i % 2 == 1.`,
        `Subtract i otherwise.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    int sum = 0;
    for (int i = 1; i <= n; ++i) {
        if (i % 2 == 1) {
            sum += i;
        } else {
            sum -= i;
        }
    }

    cout << "Sum: " << sum << endl;

    return 0;
}
`,
        explanationEn: 'Parity is enough because the sign flips every single step.',
        explanationHi: 'parity kaafi hai; sign har step palat ta hai.',
      },
      edgeCases: [],
      tags: ['cpp', 'loops', 'for'],
    },
    {
      id: 'cpp-loops-l1-05-harshad-number',
      title: 'Harshad Number',
      level: 1,
      seq: 5,
      type: 'coding',
      objective: 'Extract digits with a while loop.',
      concept: 'Repeated modulo ten and division by ten visits every digit from right to left.',
      statement: `A Harshad number is divisible by the sum of its digits. Read n and print:
Result: Harshad
or
Result: Not Harshad`,
      inputFormat: 'One positive integer.',
      outputFormat: 'One Result: line.',
      constraints: '1 <= n <= 1000000000',
      complexity: 'O(number of digits)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: sum digits with % 10 and / 10; test n % digitSum */`,
      examples: [
        { input: '18', output: 'Result: Harshad', explanation: 'The digits sum to nine, and nine divides eighteen.' },
      ],
      tests: [
        { input: '18', output: 'Result: Harshad', hidden: false },
        { input: '19', output: 'Result: Not Harshad', hidden: true },
        { input: '1729', output: 'Result: Harshad', hidden: true },
        { input: '10', output: 'Result: Harshad', hidden: true },
      ],
      hints: [
        `Work on a copy so the original n stays available for the division test.`,
        `digit = x % 10; x /= 10.`,
        `Sum cannot be zero for positive input.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    int x = n;
    int digitSum = 0;
    while (x > 0) {
        digitSum += x % 10;
        x /= 10;
    }

    if (n % digitSum == 0) {
        cout << "Result: Harshad" << endl;
    } else {
        cout << "Result: Not Harshad" << endl;
    }

    return 0;
}
`,
        explanationEn: 'The digit loop is the standard template for any per-digit property.',
        explanationHi: 'digit loop per-digit properties ka standard template hai.',
      },
      edgeCases: [],
      tags: ['cpp', 'loops', 'digits'],
    },
    {
      id: 'cpp-loops-l1-06-pronic-number',
      title: 'Pronic Number',
      level: 1,
      seq: 6,
      type: 'coding',
      objective: 'Search for an integer factor pair with a while loop.',
      concept: 'A pronic number is k * (k + 1) for some non-negative integer k.',
      statement: `Read n (n >= 0). Print:
Result: Pronic
or
Result: Not pronic

A pronic number equals k * (k + 1) for some k >= 0.`,
      inputFormat: 'One integer.',
      outputFormat: 'One Result: line.',
      constraints: '0 <= n <= 1000000000',
      complexity: 'O(sqrt(n))',
      starterBody: `    int n;
    cin >> n;

    /* TODO: advance k while k*(k+1) < n, then compare */`,
      examples: [
        { input: '12', output: 'Result: Pronic', explanation: 'Three times four is twelve.' },
      ],
      tests: [
        { input: '6', output: 'Result: Pronic', hidden: false },
        { input: '12', output: 'Result: Pronic', hidden: true },
        { input: '20', output: 'Result: Pronic', hidden: true },
        { input: '7', output: 'Result: Not pronic', hidden: true },
      ],
      hints: [
        `Start k at zero.`,
        `Advance while k * (k + 1) is still less than n.`,
        `Equality after the loop means pronic.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    long long k = 0;
    while (k * (k + 1) < n) {
        ++k;
    }

    if (k * (k + 1) == n) {
        cout << "Result: Pronic" << endl;
    } else {
        cout << "Result: Not pronic" << endl;
    }

    return 0;
}
`,
        explanationEn: 'The product uses long long so the search stays safe near the upper limit.',
        explanationHi: 'product long long me hai; upper limit ke paas safe rehta.',
      },
      edgeCases: [],
      tags: ['cpp', 'loops', 'while'],
    },
    {
      id: 'cpp-loops-l1-07-repeated-addition',
      title: 'Repeated Addition',
      level: 1,
      seq: 7,
      type: 'coding',
      objective: 'Build a product with addition only.',
      concept: 'Multiplying a by b is adding a to itself b times; zero repetitions give zero.',
      statement: `Read a and b (b >= 0). Compute a * b using repeated addition, without the multiplication operator:
Product: <value>`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'One Product: line.',
      constraints: '|a| <= 1000; 0 <= b <= 1000',
      complexity: 'O(b)',
      starterBody: `    int a, b;
    cin >> a >> b;

    /* TODO: start at 0 and add a exactly b times */`,
      examples: [
        { input: '7 3', output: 'Product: 21', explanation: 'Seven added three times is twenty-one.' },
      ],
      tests: [
        { input: '7 3', output: 'Product: 21', hidden: false },
        { input: '5 0', output: 'Product: 0', hidden: true },
        { input: '-4 6', output: 'Product: -24', hidden: true },
        { input: '0 9', output: 'Product: 0', hidden: true },
      ],
      hints: [
        `Start the product at zero.`,
        `Loop b times, adding a each time.`,
        `A negative a works without any special case.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int a, b;
    cin >> a >> b;

    int product = 0;
    for (int i = 0; i < b; ++i) {
        product += a;
    }

    cout << "Product: " << product << endl;

    return 0;
}
`,
        explanationEn: 'Repeated addition is the definition multiplication grew from.',
        explanationHi: 'repeated addition wahi definition hai jisse multiplication bana.',
      },
      edgeCases: [],
      tags: ['cpp', 'loops', 'for'],
    },
    {
      id: 'cpp-loops-l1-08-validated-input',
      title: 'Validated Input',
      level: 1,
      seq: 8,
      type: 'coding',
      objective: 'Use do-while for input that must be read at least once.',
      concept: 'do-while tests its condition after the body, so the first read always happens.',
      statement: `Keep reading integers until a value in the range 1 to 100 appears. Count every value read, including the valid one:
Attempts: <count>

Use a do-while loop.`,
      inputFormat: 'One or more integers separated by spaces.',
      outputFormat: 'One Attempts: line.',
      constraints: 'The input eventually contains a value in 1-100',
      complexity: 'O(number of attempts)',
      starterBody: `    int value;
    int attempts = 0;

    /* TODO: do { read; count; } while (value < 1 || value > 100); */`,
      examples: [
        { input: '-3 0 150 42', output: 'Attempts: 4', explanation: 'Three invalid values are read before 42 succeeds.' },
      ],
      tests: [
        { input: '50', output: 'Attempts: 1', hidden: false },
        { input: '-3 0 150 42', output: 'Attempts: 4', hidden: true },
        { input: '0 1', output: 'Attempts: 2', hidden: true },
        { input: '100', output: 'Attempts: 1', hidden: true },
      ],
      hints: [
        `Read before testing, because do-while checks after the body.`,
        `Increment attempts immediately after each read.`,
        `The loop condition is value < 1 || value > 100.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int value;
    int attempts = 0;

    do {
        cin >> value;
        attempts++;
    } while (value < 1 || value > 100);

    cout << "Attempts: " << attempts << endl;

    return 0;
}
`,
        explanationEn: 'do-while is the natural fit when the first read must happen before validation.',
        explanationHi: 'pehla read validation se pehle zaroori ho to do-while natural hai.',
      },
      edgeCases: [],
      tags: ['cpp', 'loops', 'do-while'],
    },
    {
      id: 'cpp-loops-l2-01-perfect-number',
      title: 'Perfect Number',
      level: 2,
      seq: 9,
      type: 'coding',
      objective: 'Sum proper divisors and compare with the original.',
      concept: 'A perfect number equals the sum of its positive divisors excluding itself.',
      statement: `Read n. Print Perfect when n equals the sum of its proper divisors, otherwise Not perfect:
Result: <word>

Proper divisors are positive divisors smaller than n.`,
      inputFormat: 'One integer.',
      outputFormat: 'One Result: line.',
      constraints: '1 <= n <= 1000000',
      complexity: 'O(n)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: sum divisors from 1 to n/2; compare with n */`,
      examples: [
        { input: '28', output: 'Result: Perfect', explanation: 'One, two, four, seven and fourteen add to twenty-eight.' },
      ],
      tests: [
        { input: '6', output: 'Result: Perfect', hidden: false },
        { input: '28', output: 'Result: Perfect', hidden: true },
        { input: '12', output: 'Result: Not perfect', hidden: true },
        { input: '496', output: 'Result: Perfect', hidden: true },
      ],
      hints: [
        `Divisors larger than n/2 cannot divide n except n itself.`,
        `Start the sum at zero and exclude n.`,
        `One is not perfect because its only proper divisor sum is zero.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    int sum = 0;
    for (int i = 1; i <= n / 2; ++i) {
        if (n % i == 0) {
            sum += i;
        }
    }

    if (sum == n) {
        cout << "Result: Perfect" << endl;
    } else {
        cout << "Result: Not perfect" << endl;
    }

    return 0;
}
`,
        explanationEn: 'Stopping at n/2 is a safe optimisation because larger proper divisors cannot exist.',
        explanationHi: 'n/2 par rukna safe optimization hai; usse bade proper divisors nahi hote.',
      },
      edgeCases: [],
      tags: ['cpp', 'loops', 'divisors'],
    },
    {
      id: 'cpp-loops-l2-02-digit-persistence',
      title: 'Digit Persistence',
      level: 2,
      seq: 10,
      type: 'coding',
      objective: 'Nest a digit loop inside a repetition loop.',
      concept: 'Multiplicative persistence counts how many times you must multiply digits before reaching one digit.',
      statement: `Read n. Repeatedly multiply its digits until a single digit remains and count the steps:
Steps: <count>

A single-digit input needs zero steps. Multiplying the digits of zero gives zero.`,
      inputFormat: 'One integer.',
      outputFormat: 'One Steps: line.',
      constraints: '0 <= n <= 1000000000',
      complexity: 'O(steps * digits)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: while (n >= 10) multiply digits and count */`,
      examples: [
        { input: '39', output: 'Steps: 3', explanation: '39 -> 27 -> 14 -> 4.' },
      ],
      tests: [
        { input: '39', output: 'Steps: 3', hidden: false },
        { input: '77', output: 'Steps: 4', hidden: true },
        { input: '10', output: 'Steps: 1', hidden: true },
        { input: '0', output: 'Steps: 0', hidden: true },
      ],
      hints: [
        `The outer loop runs while n is at least ten.`,
        `The inner loop multiplies n % 10 into a product.`,
        `Replace n with the product after the inner loop.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    int steps = 0;
    while (n >= 10) {
        int product = 1;
        int x = n;
        while (x > 0) {
            product *= x % 10;
            x /= 10;
        }
        n = product;
        steps++;
    }

    cout << "Steps: " << steps << endl;

    return 0;
}
`,
        explanationEn: 'The nested loops separate one persistence round from the digit extraction inside it.',
        explanationHi: 'nested loops ek persistence round aur uske andar digit extraction alag karte.',
      },
      edgeCases: [],
      tags: ['cpp', 'loops', 'digits'],
    },
    {
      id: 'cpp-loops-l2-03-binary-to-decimal',
      title: 'Binary To Decimal',
      level: 2,
      seq: 11,
      type: 'coding',
      objective: 'Parse a binary string with Horner-style accumulation.',
      concept: 'Reading left to right, value = value * 2 + bit builds the decimal number.',
      statement: `Read a binary string. Convert it to decimal without using library conversion functions:
Decimal: <value>`,
      inputFormat: 'One binary string of up to 20 bits.',
      outputFormat: 'One Decimal: line.',
      constraints: '1-20 characters, each 0 or 1',
      complexity: 'O(number of bits)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string bits;
    cin >> bits;

    /* TODO: value = value * 2 + (bit - '0') for each character */

    return 0;
}
`,
      examples: [
        { input: '101', output: 'Decimal: 5', explanation: 'Four plus one is five.' },
      ],
      tests: [
        { input: '101', output: 'Decimal: 5', hidden: false },
        { input: '1111', output: 'Decimal: 15', hidden: true },
        { input: '100000', output: 'Decimal: 32', hidden: true },
        { input: '0', output: 'Decimal: 0', hidden: true },
      ],
      hints: [
        `Start the value at zero.`,
        `For every character, double the value and add the new bit.`,
        `Subtract '0' from the char to get 0 or 1.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string bits;
    cin >> bits;

    long long value = 0;
    for (size_t i = 0; i < bits.size(); ++i) {
        value = value * 2 + (bits[i] - '0');
    }

    cout << "Decimal: " << value << endl;

    return 0;
}
`,
        explanationEn: 'Horner accumulation works for any base; only the multiplier changes.',
        explanationHi: 'Horner accumulation kisi bhi base me chalta; sirf multiplier badalta.',
      },
      edgeCases: [],
      tags: ['cpp', 'loops', 'strings'],
    },
    {
      id: 'cpp-loops-l2-04-compound-interest',
      title: 'Compound Interest',
      level: 2,
      seq: 12,
      type: 'coding',
      objective: 'Accumulate growth year by year.',
      concept: 'Each year multiplies the balance by the same factor; the loop repeats that multiplication.',
      statement: `Read principal, annual rate percent and years. Compute the final amount with a loop, not pow:
Final: <value>

Print two decimals.`,
      inputFormat: 'Two doubles and an integer.',
      outputFormat: 'One Final: line.',
      constraints: '0 <= principal <= 1000000; 0 <= rate <= 100; 0 <= years <= 100',
      complexity: 'O(years)',
      starterCode: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    double principal, rate;
    int years;
    cin >> principal >> rate >> years;

    /* TODO: factor = 1 + rate / 100; multiply once per year */

    return 0;
}
`,
      examples: [
        { input: '1000 10 2', output: 'Final: 1210.00', explanation: 'A ten percent gain compounds to 1210 after two years.' },
      ],
      tests: [
        { input: '1000 10 2', output: 'Final: 1210.00', hidden: false },
        { input: '500 5 3', output: 'Final: 578.81', hidden: true },
        { input: '1000 0 5', output: 'Final: 1000.00', hidden: true },
        { input: '2000 7.5 1', output: 'Final: 2150.00', hidden: true },
      ],
      hints: [
        `The annual factor is 1 + rate / 100.`,
        `Multiply the amount by the factor once per year.`,
        `Zero years leaves the principal unchanged.`,
      ],
      solution: {
        code: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    double principal, rate;
    int years;
    cin >> principal >> rate >> years;

    double amount = principal;
    double factor = 1.0 + rate / 100.0;
    for (int i = 0; i < years; ++i) {
        amount *= factor;
    }

    cout << fixed << setprecision(2);
    cout << "Final: " << amount << endl;

    return 0;
}
`,
        explanationEn: 'A loop makes the yearly compounding explicit and avoids a power function.',
        explanationHi: 'loop yearly compounding explicit rakhta aur power function bachata.',
      },
      edgeCases: [],
      tags: ['cpp', 'loops', 'finance'],
    },
    {
      id: 'cpp-loops-l2-05-leap-years-in-range',
      title: 'Leap Years In Range',
      level: 2,
      seq: 13,
      type: 'coding',
      objective: 'Combine a loop with a compound condition.',
      concept: 'A leap year is divisible by 400, or by 4 but not by 100.',
      statement: `Read start and end years. Count the leap years in the inclusive range:
Leap years: <count>`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'One Leap years: line.',
      constraints: '1 <= start <= end <= 9999',
      complexity: 'O(end - start + 1)',
      starterBody: `    int start, end;
    cin >> start >> end;

    /* TODO: loop the range and test the leap rule */`,
      examples: [
        { input: '2000 2024', output: 'Leap years: 7', explanation: '2000, 2004, 2008, 2012, 2016, 2020 and 2024 are leap.' },
      ],
      tests: [
        { input: '2000 2024', output: 'Leap years: 7', hidden: false },
        { input: '1900 1900', output: 'Leap years: 0', hidden: true },
        { input: '1996 1996', output: 'Leap years: 1', hidden: true },
        { input: '1 4', output: 'Leap years: 1', hidden: true },
      ],
      hints: [
        `The range is inclusive at both ends.`,
        `Leap: year % 400 == 0 || (year % 4 == 0 && year % 100 != 0).`,
        `1900 is not leap because it is divisible by 100 but not 400.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int start, end;
    cin >> start >> end;

    int count = 0;
    for (int year = start; year <= end; ++year) {
        bool leap = (year % 400 == 0) || (year % 4 == 0 && year % 100 != 0);
        if (leap) {
            count++;
        }
    }

    cout << "Leap years: " << count << endl;

    return 0;
}
`,
        explanationEn: 'The century exception is the part most people forget in leap-year checks.',
        explanationHi: 'century exception hi leap-year check me sabse zyada bhoolta hai.',
      },
      edgeCases: [],
      tags: ['cpp', 'loops', 'dates'],
    },
    {
      id: 'cpp-loops-l2-06-automorphic-number',
      title: 'Automorphic Number',
      level: 2,
      seq: 14,
      type: 'coding',
      objective: 'Compare digits of a square with the original number.',
      concept: 'An automorphic number appears at the end of its own square.',
      statement: `Read n. Print Result: Automorphic when n appears at the end of n squared, otherwise Result: Not automorphic.

Example: 25 squared is 625, which ends in 25.`,
      inputFormat: 'One integer.',
      outputFormat: 'One Result: line.',
      constraints: '0 <= n <= 99999',
      complexity: 'O(number of digits)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: square as long long; compare low digits with n */`,
      examples: [
        { input: '25', output: 'Result: Automorphic', explanation: '625 ends with 25.' },
      ],
      tests: [
        { input: '5', output: 'Result: Automorphic', hidden: false },
        { input: '25', output: 'Result: Automorphic', hidden: true },
        { input: '76', output: 'Result: Automorphic', hidden: true },
        { input: '7', output: 'Result: Not automorphic', hidden: true },
      ],
      hints: [
        `Use long long for n * n to avoid overflow.`,
        `Compare square % 10 with n % 10.`,
        `Divide both by ten each round until n has no digits left.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    long long square = (long long)n * n;
    int x = n;
    bool ok = true;

    while (x > 0) {
        if (square % 10 != x % 10) {
            ok = false;
            break;
        }
        square /= 10;
        x /= 10;
    }

    if (ok) {
        cout << "Result: Automorphic" << endl;
    } else {
        cout << "Result: Not automorphic" << endl;
    }

    return 0;
}
`,
        explanationEn: 'Matching digits from the right is exactly the suffix test the definition asks for.',
        explanationHi: 'right se digits match karna hi suffix test hai.',
      },
      edgeCases: [],
      tags: ['cpp', 'loops', 'digits'],
    },
    {
      id: 'cpp-loops-l2-07-fizzbuzz-series',
      title: 'FizzBuzz Series',
      level: 2,
      seq: 15,
      type: 'coding',
      objective: 'Combine a loop with a three-way condition.',
      concept: 'Test divisibility by fifteen first so the combined case is not split into Fizz or Buzz.',
      statement: `Read n. Print the FizzBuzz series from 1 to n on one line, separated by single spaces:
Series: 1 2 Fizz 4 Buzz ...

Multiples of 3 print Fizz, multiples of 5 print Buzz, multiples of both print FizzBuzz.`,
      inputFormat: 'One integer.',
      outputFormat: 'One Series: line.',
      constraints: '1 <= n <= 100',
      complexity: 'O(n)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: loop 1..n; check 15, then 3, then 5, else the number */

    /* Print a space before every term after the first. */`,
      examples: [
        { input: '5', output: 'Series: 1 2 Fizz 4 Buzz', explanation: 'Three becomes Fizz and five becomes Buzz.' },
      ],
      tests: [
        { input: '5', output: 'Series: 1 2 Fizz 4 Buzz', hidden: false },
        { input: '1', output: 'Series: 1', hidden: true },
        { input: '3', output: 'Series: 1 2 Fizz', hidden: true },
        { input: '15', output: 'Series: 1 2 Fizz 4 Buzz Fizz 7 8 Fizz Buzz 11 Fizz 13 14 FizzBuzz', hidden: true },
      ],
      hints: [
        `Check i % 15 == 0 before the individual divisors.`,
        `Use a boolean first flag or i > 1 to control the leading space.`,
        `Print the integer when none of the conditions match.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    cout << "Series:";
    for (int i = 1; i <= n; ++i) {
        cout << " ";
        if (i % 15 == 0) {
            cout << "FizzBuzz";
        } else if (i % 3 == 0) {
            cout << "Fizz";
        } else if (i % 5 == 0) {
            cout << "Buzz";
        } else {
            cout << i;
        }
    }
    cout << endl;

    return 0;
}
`,
        explanationEn: 'Checking the combined case first is the key to a correct FizzBuzz.',
        explanationHi: 'combined case pehle check karna hi sahi FizzBuzz ka key hai.',
      },
      edgeCases: [],
      tags: ['cpp', 'loops', 'fizzbuzz'],
    },
    {
      id: 'cpp-loops-l3-01-prime-factorization',
      title: 'Prime Factorization',
      level: 3,
      seq: 16,
      type: 'coding',
      objective: 'Divide out factors until the remaining value is prime.',
      concept: 'Trial division from two removes every copy of each prime factor; the leftover above one is prime.',
      statement: `Read n (2 or more). Print its prime factors in non-decreasing order, separated by spaces:
Factors: 2 2 3 5

Repeated factors appear once per exponent, not with a power notation.`,
      inputFormat: 'One integer.',
      outputFormat: 'One Factors: line.',
      constraints: '2 <= n <= 1000000000',
      complexity: 'O(sqrt(n))',
      starterBody: `    int n;
    cin >> n;

    /* TODO: for p = 2; p*p <= x; divide out every p */

    /* Print each factor with a leading space after the label. */`,
      examples: [
        { input: '12', output: 'Factors: 2 2 3', explanation: 'Twelve is two times two times three.' },
      ],
      tests: [
        { input: '12', output: 'Factors: 2 2 3', hidden: false },
        { input: '49', output: 'Factors: 7 7', hidden: true },
        { input: '97', output: 'Factors: 97', hidden: true },
        { input: '360', output: 'Factors: 2 2 2 3 3 5', hidden: true },
      ],
      hints: [
        `Keep the changing value in a long long x.`,
        `The inner while divides out all copies of p.`,
        `If x is above one after the loop, x itself is a prime factor.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    long long x = n;
    cout << "Factors:";
    for (long long p = 2; p * p <= x; ++p) {
        while (x % p == 0) {
            cout << " " << p;
            x /= p;
        }
    }
    if (x > 1) {
        cout << " " << x;
    }
    cout << endl;

    return 0;
}
`,
        explanationEn: 'The loop bound shrinks as factors are removed, which keeps trial division efficient enough.',
        explanationHi: 'factors nikalne se loop bound chhota hota; trial division efficient rehta.',
      },
      edgeCases: [],
      tags: ['cpp', 'loops', 'primes'],
    },
    {
      id: 'cpp-loops-l3-02-happy-number',
      title: 'Happy Number',
      level: 3,
      seq: 17,
      type: 'coding',
      objective: 'Iterate a digit transformation with cycle detection.',
      concept: 'The sum-of-squared-digits process either reaches one or enters the known unhappy cycle containing four.',
      statement: `Read n. Replace it repeatedly with the sum of the squares of its digits.

Print Result: Happy if the process reaches 1, otherwise Result: Not happy. The unhappy cycle eventually reaches 4.`,
      inputFormat: 'One integer.',
      outputFormat: 'One Result: line.',
      constraints: '1 <= n <= 1000000000',
      complexity: 'O(cycle length * digits)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: while (n != 1 && n != 4) replace with digit-square sum */`,
      examples: [
        { input: '19', output: 'Result: Happy', explanation: '19 -> 82 -> 68 -> 100 -> 1.' },
      ],
      tests: [
        { input: '19', output: 'Result: Happy', hidden: false },
        { input: '7', output: 'Result: Happy', hidden: true },
        { input: '2', output: 'Result: Not happy', hidden: true },
        { input: '100', output: 'Result: Happy', hidden: true },
      ],
      hints: [
        `The transformation loops over digits with % 10 and / 10.`,
        `Stop when n is 1 or 4.`,
        `Four is the smallest member of the unhappy cycle for base ten.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    while (n != 1 && n != 4) {
        int sum = 0;
        int x = n;
        while (x > 0) {
            int digit = x % 10;
            sum += digit * digit;
            x /= 10;
        }
        n = sum;
    }

    if (n == 1) {
        cout << "Result: Happy" << endl;
    } else {
        cout << "Result: Not happy" << endl;
    }

    return 0;
}
`,
        explanationEn: 'Stopping at four avoids an infinite loop once the unhappy cycle is entered.',
        explanationHi: 'chaar par rukna unhappy cycle me infinite loop se bachata.',
      },
      edgeCases: [],
      tags: ['cpp', 'loops', 'digits'],
    },
    {
      id: 'cpp-loops-l3-03-kaprekar-steps',
      title: 'Kaprekar Steps',
      level: 3,
      seq: 18,
      type: 'coding',
      objective: 'Sort three digits and iterate a fixed-point routine.',
      concept: 'Descending digits minus ascending digits drives every three-digit number with two distinct digits to 495.',
      statement: `Read a three-digit number. Repeatedly arrange its digits descending and ascending, then subtract the smaller from the larger. Count the steps until the value is 495:
Steps: <count>

A number already equal to 495 needs zero steps. The input has at least two distinct digits.`,
      inputFormat: 'One integer.',
      outputFormat: 'One Steps: line.',
      constraints: '100 <= n <= 999; at least two distinct digits',
      complexity: 'O(steps)',
      starterCode: `#include <iostream>
#include <algorithm>
using namespace std;

int main() {
    int n;
    cin >> n;

    /* TODO: extract three digits, sort descending, subtract ascending */

    return 0;
}
`,
      examples: [
        { input: '352', output: 'Steps: 4', explanation: '352 takes four rounds to reach 495.' },
      ],
      tests: [
        { input: '495', output: 'Steps: 0', hidden: false },
        { input: '352', output: 'Steps: 4', hidden: true },
        { input: '100', output: 'Steps: 6', hidden: true },
        { input: '123', output: 'Steps: 5', hidden: true },
      ],
      hints: [
        `Extract hundreds, tens and ones with division and modulo.`,
        `Three swap comparisons sort the three digits descending.`,
        `The next value is (descending - ascending) each round.`,
      ],
      solution: {
        code: `#include <iostream>
#include <algorithm>
using namespace std;

int main() {
    int n;
    cin >> n;

    int steps = 0;
    while (n != 495) {
        int a = n / 100;
        int b = (n / 10) % 10;
        int c = n % 10;

        if (a < b) swap(a, b);
        if (b < c) swap(b, c);
        if (a < b) swap(a, b);

        int descending = a * 100 + b * 10 + c;
        int ascending = c * 100 + b * 10 + a;
        n = descending - ascending;
        steps++;
    }

    cout << "Steps: " << steps << endl;

    return 0;
}
`,
        explanationEn: 'The sort is tiny enough that three comparisons are simpler than a library call.',
        explanationHi: 'sort itna chhota hai ki teen comparisons library call se simple hain.',
      },
      edgeCases: [],
      tags: ['cpp', 'loops', 'digits'],
    },
    {
      id: 'cpp-loops-l3-04-sum-first-primes',
      title: 'Sum Of First Primes',
      level: 3,
      seq: 19,
      type: 'coding',
      objective: 'Combine a counter loop with a primality test.',
      concept: 'Test each candidate for primality with trial division, then add accepted candidates until n primes are found.',
      statement: `Read n. Sum the first n prime numbers:
Sum: <value>`,
      inputFormat: 'One integer.',
      outputFormat: 'One Sum: line.',
      constraints: '1 <= n <= 100',
      complexity: 'O(n * sqrt(candidate))',
      starterBody: `    int n;
    cin >> n;

    /* TODO: scan candidates, test each for primality, stop after n primes */`,
      examples: [
        { input: '5', output: 'Sum: 28', explanation: 'The first five primes are 2, 3, 5, 7 and 11.' },
      ],
      tests: [
        { input: '1', output: 'Sum: 2', hidden: false },
        { input: '3', output: 'Sum: 10', hidden: true },
        { input: '5', output: 'Sum: 28', hidden: true },
        { input: '10', output: 'Sum: 129', hidden: true },
      ],
      hints: [
        `Start testing candidates at two.`,
        `A candidate is prime when no divisor from two to its square root divides it.`,
        `Increment a found counter only when the candidate is prime.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    int found = 0;
    int candidate = 2;
    int sum = 0;

    while (found < n) {
        bool prime = true;
        for (int d = 2; d * d <= candidate; ++d) {
            if (candidate % d == 0) {
                prime = false;
                break;
            }
        }
        if (prime) {
            sum += candidate;
            found++;
        }
        candidate++;
    }

    cout << "Sum: " << sum << endl;

    return 0;
}
`,
        explanationEn: 'The outer count controls how many primes are accepted; the inner loop judges each candidate.',
        explanationHi: 'outer count batata kitne primes chahiye; inner loop har candidate judge karta.',
      },
      edgeCases: [],
      tags: ['cpp', 'loops', 'primes'],
    },
    {
      id: 'cpp-loops-l3-05-goldbach-pair',
      title: 'Goldbach Pair',
      level: 3,
      seq: 20,
      type: 'coding',
      objective: 'Search for a prime pair with nested loops.',
      concept: 'Try every a from two to n/2, test both a and n - a for primality, and stop at the first pair.',
      statement: `Read an even number n (4 or more). Find two primes a and b with a + b = n and a <= b. Print:
Pair: a + b

Goldbach's conjecture guarantees such a pair for every even n of this size.`,
      inputFormat: 'One even integer.',
      outputFormat: 'One Pair: line.',
      constraints: '4 <= n <= 10000; n is even',
      complexity: 'O(n * sqrt(n))',
      starterBody: `    int n;
    cin >> n;

    /* TODO: for a = 2..n/2, test a and n - a for primality */`,
      examples: [
        { input: '10', output: 'Pair: 3 + 7', explanation: 'Three plus seven is ten, and both are prime.' },
      ],
      tests: [
        { input: '4', output: 'Pair: 2 + 2', hidden: false },
        { input: '10', output: 'Pair: 3 + 7', hidden: true },
        { input: '20', output: 'Pair: 3 + 17', hidden: true },
        { input: '100', output: 'Pair: 3 + 97', hidden: true },
      ],
      hints: [
        `Only test a up to n/2 so the pair is ordered.`,
        `Use trial division for both numbers.`,
        `Print the first pair found and break out of the search.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    for (int a = 2; a <= n / 2; ++a) {
        bool aPrime = true;
        for (int d = 2; d * d <= a; ++d) {
            if (a % d == 0) {
                aPrime = false;
                break;
            }
        }
        if (!aPrime) {
            continue;
        }

        int b = n - a;
        bool bPrime = true;
        for (int d = 2; d * d <= b; ++d) {
            if (b % d == 0) {
                bPrime = false;
                break;
            }
        }

        if (bPrime) {
            cout << "Pair: " << a << " + " << b << endl;
            break;
        }
    }

    return 0;
}
`,
        explanationEn: 'continue skips non-prime a values cleanly before the second primality test.',
        explanationHi: 'continue non-prime a ko saaf skip karta; phir doosra primality test.',
      },
      edgeCases: [],
      tags: ['cpp', 'loops', 'primes'],
    },
  ],
};
