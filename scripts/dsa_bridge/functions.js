'use strict';
/** Original DSA-bridge questions: functions and methods. */

const problems = [
  {
    slug: 'leap-year-function',
    title: 'Leap Year Predicate',
    level: 1,
    objective: 'Put a multi-condition rule inside a reusable function.',
    concept: 'A leap year is divisible by 4, except centuries, unless divisible by 400.',
    statement: 'Read a year. Use a function to decide whether it is a leap year under the Gregorian rules. Print Leap year or Not a leap year.',
    inputFormat: 'One integer year.',
    outputFormat: 'One line: Leap year or Not a leap year',
    constraints: '1 <= year <= 9999.',
    complexity: 'O(1) time, O(1) space.',
    starter: 'define isLeapYear(year), then read the year and print the result',
    examples: [
      { input: '2024', output: 'Leap year', explanation: '2024 is divisible by 4 and is not a century.' },
    ],
    tests: [
      { input: '1900', output: 'Not a leap year', hidden: false },
      { input: '2000', output: 'Leap year', hidden: false },
      { input: '2023', output: 'Not a leap year', hidden: true },
    ],
    hints: [
      'Test divisibility by 4 first, then handle the century exception.',
      'A year divisible by 400 is a leap year even when it is a century.',
    ],
    explanation: 'The function isolates the calendar rule from input and output. That makes the predicate easy to reuse and test independently.',
    hindi: '4 se divide ho aur 100 se nahi, ya 400 se divide ho to leap year.',
    tags: ['functions', 'predicate', 'maths', 'calendar'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    static boolean isLeapYear(int year) {
        return (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int year = sc.nextInt();
        System.out.println(isLeapYear(year) ? "Leap year" : "Not a leap year");
        sc.close();
    }
}`,
      python: String.raw`def is_leap_year(year):
    return (year % 4 == 0 and year % 100 != 0) or year % 400 == 0


year = int(input())
print("Leap year" if is_leap_year(year) else "Not a leap year")`,
      c: String.raw`#include <stdio.h>

int is_leap_year(int year) {
    return (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
}

int main(void) {
    int year;
    scanf("%d", &year);
    printf("%s\n", is_leap_year(year) ? "Leap year" : "Not a leap year");
    return 0;
}`,
      cpp: String.raw`#include <iostream>
using namespace std;

bool isLeapYear(int year) {
    return (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
}

int main() {
    int year;
    cin >> year;
    cout << (isLeapYear(year) ? "Leap year" : "Not a leap year") << endl;
    return 0;
}`,
    },
  },
  {
    slug: 'count-vowels-function',
    title: 'Vowel Counter Function',
    level: 1,
    objective: 'Pass a string into a function and return a count.',
    concept: 'A function can scan a string without changing it.',
    statement: 'Read one lowercase word. Use a function to count its vowels (a, e, i, o, u) and print the count.',
    inputFormat: 'One lowercase word without spaces.',
    outputFormat: 'One line: Vowels: <count>',
    constraints: '1 <= word length <= 1000; lowercase English letters only.',
    complexity: 'O(n) time, O(1) space.',
    starter: 'define countVowels(word), read the word and print its result',
    examples: [
      { input: 'education', output: 'Vowels: 5', explanation: 'e, u, a, i and o are vowels.' },
    ],
    tests: [
      { input: 'rhythm', output: 'Vowels: 0', hidden: false },
      { input: 'aeiou', output: 'Vowels: 5', hidden: false },
      { input: 'banana', output: 'Vowels: 3', hidden: true },
    ],
    hints: [
      'Check membership in the five-letter vowel set.',
      'The function should return an integer, not print directly, so it stays reusable.',
    ],
    explanation: 'The function owns the counting logic while main only handles I/O. Separating these concerns is the first step toward clean program design.',
    hindi: 'Function string lo aur count return kare; main sirf input-output sambhale.',
    tags: ['functions', 'strings', 'vowels'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    static int countVowels(String word) {
        int count = 0;
        for (int i = 0; i < word.length(); i++) {
            if ("aeiou".indexOf(word.charAt(i)) >= 0) count++;
        }
        return count;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String word = sc.next();
        System.out.println("Vowels: " + countVowels(word));
        sc.close();
    }
}`,
      python: String.raw`def count_vowels(word):
    return sum(1 for ch in word if ch in "aeiou")


word = input().strip()
print(f"Vowels: {count_vowels(word)}")`,
      c: String.raw`#include <stdio.h>
#include <string.h>

int count_vowels(const char *word) {
    int count = 0;
    for (int i = 0; word[i] != '\0'; i++) {
        char ch = word[i];
        if (ch == 'a' || ch == 'e' || ch == 'i' || ch == 'o' || ch == 'u') count++;
    }
    return count;
}

int main(void) {
    char word[1001];
    scanf("%1000s", word);
    printf("Vowels: %d\n", count_vowels(word));
    return 0;
}`,
      cpp: String.raw`#include <iostream>
#include <string>
using namespace std;

int countVowels(const string &word) {
    int count = 0;
    for (char ch : word) {
        if (ch == 'a' || ch == 'e' || ch == 'i' || ch == 'o' || ch == 'u') count++;
    }
    return count;
}

int main() {
    string word;
    cin >> word;
    cout << "Vowels: " << countVowels(word) << endl;
    return 0;
}`,
    },
  },
  {
    slug: 'safe-division-function',
    title: 'Safe Division Function',
    level: 1,
    objective: 'Guard a function against an invalid argument.',
    concept: 'A function can define a sentinel result for an impossible operation.',
    statement: 'Read two integers a and b. Use a function that returns a / b when b is not zero, and -1 when b is zero. Print the returned value.',
    inputFormat: 'Two integers separated by a space.',
    outputFormat: 'One line: Result: <value>',
    constraints: '-1000 <= a, b <= 1000.',
    complexity: 'O(1) time, O(1) space.',
    starter: 'define safeDivide(a, b) with a zero guard, then print its result',
    examples: [
      { input: '10 2', output: 'Result: 5', explanation: 'The divisor is non-zero, so normal integer division applies.' },
    ],
    tests: [
      { input: '7 0', output: 'Result: -1', hidden: false },
      { input: '-9 3', output: 'Result: -3', hidden: false },
      { input: '0 5', output: 'Result: 0', hidden: true },
    ],
    hints: [
      'Check the divisor before dividing; never divide first and catch an exception as control flow.',
      'Integer division truncates toward zero in Java, C and C++; keep the Python result consistent.',
    ],
    explanation: 'The guard belongs inside the function so every caller gets the same safe behaviour. Returning a sentinel keeps the function simple and testable.',
    hindi: 'Divide karne se pehle b == 0 check karo; zero par -1 return karo.',
    tags: ['functions', 'guards', 'division', 'edge-cases'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    static int safeDivide(int a, int b) {
        if (b == 0) return -1;
        return a / b;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt();
        int b = sc.nextInt();
        System.out.println("Result: " + safeDivide(a, b));
        sc.close();
    }
}`,
      python: String.raw`def safe_divide(a, b):
    if b == 0:
        return -1
    return int(a / b)


a, b = map(int, input().split())
print(f"Result: {safe_divide(a, b)}")`,
      c: String.raw`#include <stdio.h>

int safe_divide(int a, int b) {
    if (b == 0) return -1;
    return a / b;
}

int main(void) {
    int a, b;
    scanf("%d %d", &a, &b);
    printf("Result: %d\n", safe_divide(a, b));
    return 0;
}`,
      cpp: String.raw`#include <iostream>
using namespace std;

int safeDivide(int a, int b) {
    if (b == 0) return -1;
    return a / b;
}

int main() {
    int a, b;
    cin >> a >> b;
    cout << "Result: " << safeDivide(a, b) << endl;
    return 0;
}`,
    },
  },
  {
    slug: 'count-char-function',
    title: 'Character Frequency Function',
    level: 2,
    objective: 'Return how many times a target character occurs.',
    concept: 'A function can combine a string parameter with a scalar search key.',
    statement: 'Read a lowercase word and a target character. Use a function to count how many times the target appears and print the count.',
    inputFormat: 'Line 1: a lowercase word. Line 2: one lowercase character.',
    outputFormat: 'One line: Count: <number>',
    constraints: '1 <= word length <= 1000; both inputs are lowercase English letters.',
    complexity: 'O(n) time, O(1) space.',
    starter: 'define countChar(word, target) and call it from main',
    examples: [
      { input: 'banana\na', output: 'Count: 3', explanation: 'The letter a appears three times.' },
    ],
    tests: [
      { input: 'mississippi\ns', output: 'Count: 4', hidden: false },
      { input: 'hello\nz', output: 'Count: 0', hidden: false },
      { input: 'aaaa\na', output: 'Count: 4', hidden: true },
    ],
    hints: [
      'Compare each character with the target using equality, not substring search.',
      'A zero result is valid and must not be treated as an error.',
    ],
    explanation: 'The function scans once and returns a count. The caller decides how to print it, which keeps the function reusable.',
    hindi: 'Function word aur target char le; har match par count badhaye.',
    tags: ['functions', 'strings', 'frequency'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    static int countChar(String word, char target) {
        int count = 0;
        for (int i = 0; i < word.length(); i++) {
            if (word.charAt(i) == target) count++;
        }
        return count;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String word = sc.next();
        char target = sc.next().charAt(0);
        System.out.println("Count: " + countChar(word, target));
        sc.close();
    }
}`,
      python: String.raw`def count_char(word, target):
    return sum(1 for ch in word if ch == target)


word = input().strip()
target = input().strip()[0]
print(f"Count: {count_char(word, target)}")`,
      c: String.raw`#include <stdio.h>
#include <string.h>

int count_char(const char *word, char target) {
    int count = 0;
    for (int i = 0; word[i] != '\0'; i++) {
        if (word[i] == target) count++;
    }
    return count;
}

int main(void) {
    char word[1001], target;
    scanf("%1000s", word);
    scanf(" %c", &target);
    printf("Count: %d\n", count_char(word, target));
    return 0;
}`,
      cpp: String.raw`#include <iostream>
#include <string>
using namespace std;

int countChar(const string &word, char target) {
    int count = 0;
    for (char ch : word) {
        if (ch == target) count++;
    }
    return count;
}

int main() {
    string word;
    char target;
    cin >> word >> target;
    cout << "Count: " << countChar(word, target) << endl;
    return 0;
}`,
    },
  },
  {
    slug: 'sum-square-digits-function',
    title: 'Sum of Squared Digits',
    level: 2,
    objective: 'Extract digits inside a function and accumulate their squares.',
    concept: 'Repeated modulo and division peel off digits from right to left.',
    statement: 'Read a non-negative integer. Use a function to return the sum of the squares of its digits and print the result.',
    inputFormat: 'One integer n.',
    outputFormat: 'One line: Sum: <value>',
    constraints: '0 <= n <= 999999.',
    complexity: 'O(number of digits) time, O(1) space.',
    starter: 'define sumSquareDigits(n), then print its returned value',
    examples: [
      { input: '123', output: 'Sum: 14', explanation: '1*1 + 2*2 + 3*3 = 14.' },
    ],
    tests: [
      { input: '0', output: 'Sum: 0', hidden: false },
      { input: '999', output: 'Sum: 243', hidden: false },
      { input: '405', output: 'Sum: 41', hidden: true },
    ],
    hints: [
      'The last digit is n % 10; remove it with n / 10.',
      'Handle zero explicitly if your loop only runs while n > 0.',
    ],
    explanation: 'Digit extraction is a standard loop pattern. The function returns the accumulator so the caller stays free of algorithm details.',
    hindi: 'n % 10 se digit lo, square add karo, phir n / 10 karo.',
    tags: ['functions', 'digits', 'maths', 'accumulator'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    static int sumSquareDigits(int n) {
        int sum = 0;
        while (n > 0) {
            int digit = n % 10;
            sum += digit * digit;
            n /= 10;
        }
        return sum;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        System.out.println("Sum: " + sumSquareDigits(n));
        sc.close();
    }
}`,
      python: String.raw`def sum_square_digits(n):
    total = 0
    while n > 0:
        digit = n % 10
        total += digit * digit
        n //= 10
    return total


n = int(input())
print(f"Sum: {sum_square_digits(n)}")`,
      c: String.raw`#include <stdio.h>

int sum_square_digits(int n) {
    int sum = 0;
    while (n > 0) {
        int digit = n % 10;
        sum += digit * digit;
        n /= 10;
    }
    return sum;
}

int main(void) {
    int n;
    scanf("%d", &n);
    printf("Sum: %d\n", sum_square_digits(n));
    return 0;
}`,
      cpp: String.raw`#include <iostream>
using namespace std;

int sumSquareDigits(int n) {
    int sum = 0;
    while (n > 0) {
        int digit = n % 10;
        sum += digit * digit;
        n /= 10;
    }
    return sum;
}

int main() {
    int n;
    cin >> n;
    cout << "Sum: " << sumSquareDigits(n) << endl;
    return 0;
}`,
    },
  },
  {
    slug: 'armstrong-function',
    title: 'Armstrong Number Check',
    level: 2,
    objective: 'Use digit count and integer powers inside a predicate.',
    concept: 'An Armstrong number equals the sum of each digit raised to the number of digits.',
    statement: 'Read a non-negative integer. Use a function to decide whether it is an Armstrong number and print Armstrong or Not Armstrong.',
    inputFormat: 'One integer n.',
    outputFormat: 'One line: Armstrong or Not Armstrong',
    constraints: '0 <= n <= 99999.',
    complexity: 'O(number of digits) time, O(1) space.',
    starter: 'define isArmstrong(n) using digit count and integer powers',
    examples: [
      { input: '153', output: 'Armstrong', explanation: '153 has 3 digits and 1^3 + 5^3 + 3^3 = 153.' },
    ],
    tests: [
      { input: '9474', output: 'Armstrong', hidden: false },
      { input: '123', output: 'Not Armstrong', hidden: false },
      { input: '0', output: 'Armstrong', hidden: true },
    ],
    hints: [
      'Count digits first; every digit is raised to that same exponent.',
      'Zero has one digit, and 0^1 is 0, so zero is an Armstrong number.',
    ],
    explanation: 'The exponent depends on the whole number, so digit count must be known before the sum is evaluated. A small integer-power helper avoids floating-point rounding.',
    hindi: 'Pehle digit count lo; har digit ko usi power par raise karke sum compare karo.',
    tags: ['functions', 'digits', 'maths', 'predicate'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    static int intPower(int base, int exponent) {
        int result = 1;
        for (int i = 0; i < exponent; i++) result *= base;
        return result;
    }

    static boolean isArmstrong(int n) {
        int digits = String.valueOf(n).length();
        int sum = 0;
        int remaining = n;
        while (remaining > 0) {
            int digit = remaining % 10;
            sum += intPower(digit, digits);
            remaining /= 10;
        }
        return sum == n;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        System.out.println(isArmstrong(n) ? "Armstrong" : "Not Armstrong");
        sc.close();
    }
}`,
      python: String.raw`def is_armstrong(n):
    digits = len(str(n))
    total = 0
    remaining = n
    while remaining > 0:
        digit = remaining % 10
        total += digit ** digits
        remaining //= 10
    return total == n


n = int(input())
print("Armstrong" if is_armstrong(n) else "Not Armstrong")`,
      c: String.raw`#include <stdio.h>

int int_power(int base, int exponent) {
    int result = 1;
    for (int i = 0; i < exponent; i++) result *= base;
    return result;
}

int is_armstrong(int n) {
    int digits = 0;
    int temp = n;
    do {
        digits++;
        temp /= 10;
    } while (temp > 0);

    int sum = 0;
    temp = n;
    while (temp > 0) {
        int digit = temp % 10;
        sum += int_power(digit, digits);
        temp /= 10;
    }
    return sum == n;
}

int main(void) {
    int n;
    scanf("%d", &n);
    printf("%s\n", is_armstrong(n) ? "Armstrong" : "Not Armstrong");
    return 0;
}`,
      cpp: String.raw`#include <iostream>
using namespace std;

int intPower(int base, int exponent) {
    int result = 1;
    for (int i = 0; i < exponent; ++i) result *= base;
    return result;
}

bool isArmstrong(int n) {
    int digits = to_string(n).size();
    int sum = 0;
    int remaining = n;
    while (remaining > 0) {
        int digit = remaining % 10;
        sum += intPower(digit, digits);
        remaining /= 10;
    }
    return sum == n;
}

int main() {
    int n;
    cin >> n;
    cout << (isArmstrong(n) ? "Armstrong" : "Not Armstrong") << endl;
    return 0;
}`,
    },
  },
  {
    slug: 'decimal-to-binary-function',
    title: 'Decimal to Binary Function',
    level: 2,
    objective: 'Build a binary representation with repeated division.',
    concept: 'Repeated division by two produces bits from least significant to most significant.',
    statement: 'Read a non-negative integer. Use a function to return its binary representation as a string and print it. The value 0 must print as 0.',
    inputFormat: 'One integer n.',
    outputFormat: 'One line: Binary: <bits>',
    constraints: '0 <= n <= 1000000.',
    complexity: 'O(log n) time, O(log n) space.',
    starter: 'define toBinary(n), reverse the collected remainders and print the result',
    examples: [
      { input: '13', output: 'Binary: 1101', explanation: '13 = 8 + 4 + 1.' },
    ],
    tests: [
      { input: '0', output: 'Binary: 0', hidden: false },
      { input: '1', output: 'Binary: 1', hidden: false },
      { input: '255', output: 'Binary: 11111111', hidden: false },
      { input: '64', output: 'Binary: 1000000', hidden: true },
    ],
    hints: [
      'The remainders arrive in reverse order; reverse them before printing.',
      'Zero is a special case because a while loop would otherwise return an empty string.',
    ],
    explanation: 'The function builds the representation from least significant bit to most significant bit, then reverses it. This avoids library-specific formatting and shows the algorithm directly.',
    hindi: 'n % 2 se bit lo, n / 2 karo; remainders reverse karke print karo.',
    tags: ['functions', 'binary', 'division', 'strings'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    static String toBinary(int n) {
        if (n == 0) return "0";
        StringBuilder bits = new StringBuilder();
        while (n > 0) {
            bits.append(n % 2);
            n /= 2;
        }
        return bits.reverse().toString();
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        System.out.println("Binary: " + toBinary(n));
        sc.close();
    }
}`,
      python: String.raw`def to_binary(n):
    if n == 0:
        return "0"
    bits = []
    while n > 0:
        bits.append(str(n % 2))
        n //= 2
    return "".join(reversed(bits))


n = int(input())
print(f"Binary: {to_binary(n)}")`,
      c: String.raw`#include <stdio.h>

void to_binary(int n, char *out) {
    if (n == 0) {
        out[0] = '0';
        out[1] = '\0';
        return;
    }
    char reversed[64];
    int length = 0;
    while (n > 0) {
        reversed[length++] = (char)('0' + (n % 2));
        n /= 2;
    }
    for (int i = 0; i < length; i++) out[i] = reversed[length - 1 - i];
    out[length] = '\0';
}

int main(void) {
    int n;
    char bits[64];
    scanf("%d", &n);
    to_binary(n, bits);
    printf("Binary: %s\n", bits);
    return 0;
}`,
      cpp: String.raw`#include <algorithm>
#include <iostream>
#include <string>
using namespace std;

string toBinary(int n) {
    if (n == 0) return "0";
    string bits;
    while (n > 0) {
        bits += char('0' + (n % 2));
        n /= 2;
    }
    reverse(bits.begin(), bits.end());
    return bits;
}

int main() {
    int n;
    cin >> n;
    cout << "Binary: " << toBinary(n) << endl;
    return 0;
}`,
    },
  },
  {
    slug: 'collatz-steps-function',
    title: 'Collatz Step Counter',
    level: 3,
    objective: 'Implement a state machine inside a function.',
    concept: 'The Collatz process applies one of two rules until the value becomes one.',
    statement: 'Read a positive integer n. Use a function to count how many steps are needed to reach 1 using these rules: if the value is even, halve it; if it is odd and greater than 1, replace it with 3n + 1. Print the step count.',
    inputFormat: 'One integer n.',
    outputFormat: 'One line: Steps: <count>',
    constraints: '1 <= n <= 1000000.',
    complexity: 'O(number of Collatz steps) time, O(1) space.',
    starter: 'define collatzSteps(n) and loop until the value becomes 1',
    examples: [
      { input: '6', output: 'Steps: 8', explanation: '6 -> 3 -> 10 -> 5 -> 16 -> 8 -> 4 -> 2 -> 1 takes 8 steps.' },
    ],
    tests: [
      { input: '1', output: 'Steps: 0', hidden: false },
      { input: '2', output: 'Steps: 1', hidden: false },
      { input: '27', output: 'Steps: 111', hidden: true },
    ],
    hints: [
      'Use a 64-bit integer for the intermediate value; 3n + 1 can grow beyond the starting range.',
      'The loop condition is value != 1, so n = 1 correctly returns zero steps.',
    ],
    explanation: 'The function keeps one piece of state and applies a deterministic rule each iteration. Counting iterations is the entire algorithm.',
    hindi: 'Jab tak value 1 na ho, even par half aur odd par 3n+1 karo; har change par step++ karo.',
    tags: ['functions', 'simulation', 'loops', 'maths'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    static int collatzSteps(long n) {
        int steps = 0;
        while (n != 1) {
            if (n % 2 == 0) n /= 2;
            else n = 3 * n + 1;
            steps++;
        }
        return steps;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long n = sc.nextLong();
        System.out.println("Steps: " + collatzSteps(n));
        sc.close();
    }
}`,
      python: String.raw`def collatz_steps(n):
    steps = 0
    while n != 1:
        if n % 2 == 0:
            n //= 2
        else:
            n = 3 * n + 1
        steps += 1
    return steps


n = int(input())
print(f"Steps: {collatz_steps(n)}")`,
      c: String.raw`#include <stdio.h>

int collatz_steps(long long n) {
    int steps = 0;
    while (n != 1) {
        if (n % 2 == 0) n /= 2;
        else n = 3 * n + 1;
        steps++;
    }
    return steps;
}

int main(void) {
    long long n;
    scanf("%lld", &n);
    printf("Steps: %d\n", collatz_steps(n));
    return 0;
}`,
      cpp: String.raw`#include <iostream>
using namespace std;

int collatzSteps(long long n) {
    int steps = 0;
    while (n != 1) {
        if (n % 2 == 0) n /= 2;
        else n = 3 * n + 1;
        ++steps;
    }
    return steps;
}

int main() {
    long long n;
    cin >> n;
    cout << "Steps: " << collatzSteps(n) << endl;
    return 0;
}`,
    },
  },
  {
    slug: 'binary-search-function',
    title: 'Binary Search Function',
    level: 3,
    objective: 'Halve a sorted search space with two boundaries.',
    concept: 'Binary search compares with the middle and discards the impossible half.',
    statement: 'Read a sorted array of n integers and a target. Use a function to return the 0-based index of the target, or -1 if it is absent. Print the returned index.',
    inputFormat: 'Line 1: n. Line 2: n sorted integers. Line 3: target.',
    outputFormat: 'One line: Index: <index>',
    constraints: '1 <= n <= 1000; values are sorted in non-decreasing order.',
    complexity: 'O(log n) time, O(1) space.',
    starter: 'define binarySearch(a, target) with low and high boundaries',
    examples: [
      { input: '6\n1 3 5 7 9 11\n7', output: 'Index: 3', explanation: '7 is at zero-based index 3.' },
    ],
    tests: [
      { input: '5\n1 2 3 4 5\n1', output: 'Index: 0', hidden: false },
      { input: '5\n1 2 3 4 5\n6', output: 'Index: -1', hidden: false },
      { input: '1\n42\n42', output: 'Index: 0', hidden: true },
    ],
    hints: [
      'Use low <= high so the final candidate is checked.',
      'Update mid + 1 or mid - 1; keeping mid in the new range can loop forever.',
    ],
    explanation: 'Each comparison removes half of the remaining range. The function returns the first found index; this input has no duplicate ambiguity.',
    hindi: 'Low, high aur mid use karo; target chhota ho to high = mid-1, bada ho to low = mid+1.',
    tags: ['functions', 'binary-search', 'arrays', 'searching'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    static int binarySearch(int[] a, int target) {
        int low = 0;
        int high = a.length - 1;
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (a[mid] == target) return mid;
            if (a[mid] < target) low = mid + 1;
            else high = mid - 1;
        }
        return -1;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        int target = sc.nextInt();
        System.out.println("Index: " + binarySearch(a, target));
        sc.close();
    }
}`,
      python: String.raw`def binary_search(values, target):
    low, high = 0, len(values) - 1
    while low <= high:
        mid = (low + high) // 2
        if values[mid] == target:
            return mid
        if values[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1


n = int(input())
values = list(map(int, input().split()))
target = int(input())
print(f"Index: {binary_search(values, target)}")`,
      c: String.raw`#include <stdio.h>

int binary_search(const int *a, int n, int target) {
    int low = 0, high = n - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (a[mid] == target) return mid;
        if (a[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}

int main(void) {
    int n, a[1000], target;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    scanf("%d", &target);
    printf("Index: %d\n", binary_search(a, n, target));
    return 0;
}`,
      cpp: String.raw`#include <iostream>
#include <vector>
using namespace std;

int binarySearch(const vector<int> &a, int target) {
    int low = 0, high = (int)a.size() - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (a[mid] == target) return mid;
        if (a[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}

int main() {
    int n;
    cin >> n;
    vector<int> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    int target;
    cin >> target;
    cout << "Index: " << binarySearch(a, target) << endl;
    return 0;
}`,
    },
  },
  {
    slug: 'matrix-trace-function',
    title: 'Matrix Trace Function',
    level: 3,
    objective: 'Pass a two-dimensional structure into a function.',
    concept: 'The trace of a square matrix is the sum of its main diagonal.',
    statement: 'Read n and an n by n matrix. Use a function to compute the trace (the sum of elements where row equals column) and print it.',
    inputFormat: 'Line 1: n. Next n lines: n integers each.',
    outputFormat: 'One line: Trace: <sum>',
    constraints: '1 <= n <= 20; values between -1000 and 1000.',
    complexity: 'O(n) time after reading the matrix, O(n^2) space.',
    starter: 'define matrixTrace(matrix, n), then print its result',
    examples: [
      { input: '3\n1 2 3\n4 5 6\n7 8 9', output: 'Trace: 15', explanation: '1 + 5 + 9 = 15.' },
    ],
    tests: [
      { input: '1\n7', output: 'Trace: 7', hidden: false },
      { input: '2\n1 2\n3 4', output: 'Trace: 5', hidden: false },
      { input: '3\n-1 0 0\n0 2 0\n0 0 -3', output: 'Trace: -2', hidden: true },
    ],
    hints: [
      'Only n entries contribute, so do not sum the whole matrix.',
      'The diagonal positions are (0,0), (1,1), ..., (n-1,n-1).',
    ],
    explanation: 'The trace is a one-dimensional walk over the diagonal. Passing the matrix to a function keeps the calculation separate from parsing.',
    hindi: 'Sirf i == j wale elements add karo; poore matrix ki zaroorat nahi.',
    tags: ['functions', 'matrix', 'diagonal', '2d-arrays'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    static int matrixTrace(int[][] matrix, int n) {
        int sum = 0;
        for (int i = 0; i < n; i++) sum += matrix[i][i];
        return sum;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[][] matrix = new int[n][n];
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) matrix[i][j] = sc.nextInt();
        }
        System.out.println("Trace: " + matrixTrace(matrix, n));
        sc.close();
    }
}`,
      python: String.raw`def matrix_trace(matrix):
    return sum(matrix[i][i] for i in range(len(matrix)))


n = int(input())
matrix = [list(map(int, input().split())) for _ in range(n)]
print(f"Trace: {matrix_trace(matrix)}")`,
      c: String.raw`#include <stdio.h>

int matrix_trace(int matrix[20][20], int n) {
    int sum = 0;
    for (int i = 0; i < n; i++) sum += matrix[i][i];
    return sum;
}

int main(void) {
    int n, matrix[20][20];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) scanf("%d", &matrix[i][j]);
    }
    printf("Trace: %d\n", matrix_trace(matrix, n));
    return 0;
}`,
      cpp: String.raw`#include <iostream>
#include <vector>
using namespace std;

int matrixTrace(const vector<vector<int>> &matrix) {
    int sum = 0;
    for (size_t i = 0; i < matrix.size(); ++i) sum += matrix[i][i];
    return sum;
}

int main() {
    int n;
    cin >> n;
    vector<vector<int>> matrix(n, vector<int>(n));
    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < n; ++j) cin >> matrix[i][j];
    }
    cout << "Trace: " << matrixTrace(matrix) << endl;
    return 0;
}`,
    },
  },
];

module.exports = { problems };
