'use strict';
/** Original DSA-bridge questions: recursion. */

const problems = [
  {
    slug: 'recursive-count-vowels',
    title: 'Recursive Vowel Count',
    level: 2,
    objective: 'Replace a string loop with a shrinking recursive call.',
    concept: 'A recursive scan handles one character and delegates the rest.',
    statement: 'Read one lowercase word. Use recursion to count its vowels and print the count.',
    inputFormat: 'One lowercase word without spaces.',
    outputFormat: 'One line: Vowels: <count>',
    constraints: '1 <= word length <= 1000; lowercase English letters only.',
    complexity: 'O(n) time, O(n) call-stack depth.',
    starter: 'define countVowels(word, index) and recurse on index + 1',
    examples: [
      { input: 'education', output: 'Vowels: 5', explanation: 'e, u, a, i and o are vowels.' },
    ],
    tests: [
      { input: 'rhythm', output: 'Vowels: 0', hidden: false },
      { input: 'banana', output: 'Vowels: 3', hidden: false },
      { input: 'aeiou', output: 'Vowels: 5', hidden: true },
    ],
    hints: [
      'The base case is index == word.length().',
      'The current character contributes 1 or 0, and the rest comes from the recursive call.',
    ],
    explanation: 'The recursion state is just the current index. Each call handles one character, so the total work is linear.',
    hindi: 'Base case index == length; current char vowel ho to 1 + recursive call.',
    tags: ['recursion', 'strings', 'vowels'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    static int countVowels(String word, int index) {
        if (index == word.length()) return 0;
        int current = "aeiou".indexOf(word.charAt(index)) >= 0 ? 1 : 0;
        return current + countVowels(word, index + 1);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String word = sc.next();
        System.out.println("Vowels: " + countVowels(word, 0));
        sc.close();
    }
}`,
      python: String.raw`def count_vowels(word, index):
    if index == len(word):
        return 0
    current = 1 if word[index] in "aeiou" else 0
    return current + count_vowels(word, index + 1)


word = input().strip()
print(f"Vowels: {count_vowels(word, 0)}")`,
      c: String.raw`#include <stdio.h>
#include <string.h>

int count_vowels(const char *word, int index) {
    if (word[index] == '\0') return 0;
    char ch = word[index];
    int current = (ch == 'a' || ch == 'e' || ch == 'i' || ch == 'o' || ch == 'u') ? 1 : 0;
    return current + count_vowels(word, index + 1);
}

int main(void) {
    char word[1001];
    scanf("%1000s", word);
    printf("Vowels: %d\n", count_vowels(word, 0));
    return 0;
}`,
      cpp: String.raw`#include <iostream>
#include <string>
using namespace std;

int countVowels(const string &word, int index) {
    if (index == (int)word.size()) return 0;
    char ch = word[index];
    int current = (ch == 'a' || ch == 'e' || ch == 'i' || ch == 'o' || ch == 'u') ? 1 : 0;
    return current + countVowels(word, index + 1);
}

int main() {
    string word;
    cin >> word;
    cout << "Vowels: " << countVowels(word, 0) << endl;
    return 0;
}`,
    },
  },
  {
    slug: 'recursive-reverse-integer',
    title: 'Recursive Integer Reversal',
    level: 2,
    objective: 'Build a reversed number through an accumulator parameter.',
    concept: 'An accumulator carries the partial answer into the next recursive call.',
    statement: 'Read a non-negative integer. Use recursion to reverse its digits and print the reversed value. Leading zeros disappear naturally.',
    inputFormat: 'One integer n.',
    outputFormat: 'One line: Reversed: <value>',
    constraints: '0 <= n <= 1000000.',
    complexity: 'O(number of digits) time, O(number of digits) call-stack depth.',
    starter: 'define reverse(n, acc) and move one digit into acc per call',
    examples: [
      { input: '12345', output: 'Reversed: 54321', explanation: 'The digits are emitted from right to left.' },
    ],
    tests: [
      { input: '0', output: 'Reversed: 0', hidden: false },
      { input: '1000', output: 'Reversed: 1', hidden: false },
      { input: '907', output: 'Reversed: 709', hidden: true },
    ],
    hints: [
      'The accumulator starts at 0.',
      'The next accumulator is acc * 10 + (n % 10), and the next n is n / 10.',
    ],
    explanation: 'The accumulator removes the need to return and unwind a string. Each call shifts the previous digits left and appends the new last digit.',
    hindi: 'Har call me acc = acc * 10 + n % 10, aur n = n / 10; n == 0 base case.',
    tags: ['recursion', 'digits', 'accumulator'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    static int reverse(int n, int acc) {
        if (n == 0) return acc;
        return reverse(n / 10, acc * 10 + n % 10);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        System.out.println("Reversed: " + reverse(n, 0));
        sc.close();
    }
}`,
      python: String.raw`def reverse_number(n, acc):
    if n == 0:
        return acc
    return reverse_number(n // 10, acc * 10 + n % 10)


n = int(input())
print(f"Reversed: {reverse_number(n, 0)}")`,
      c: String.raw`#include <stdio.h>

int reverse_number(int n, int acc) {
    if (n == 0) return acc;
    return reverse_number(n / 10, acc * 10 + n % 10);
}

int main(void) {
    int n;
    scanf("%d", &n);
    printf("Reversed: %d\n", reverse_number(n, 0));
    return 0;
}`,
      cpp: String.raw`#include <iostream>
using namespace std;

int reverseNumber(int n, int acc) {
    if (n == 0) return acc;
    return reverseNumber(n / 10, acc * 10 + n % 10);
}

int main() {
    int n;
    cin >> n;
    cout << "Reversed: " << reverseNumber(n, 0) << endl;
    return 0;
}`,
    },
  },
  {
    slug: 'recursive-target-count',
    title: 'Recursive Target Count',
    level: 2,
    objective: 'Recurse through an array and accumulate matches.',
    concept: 'Array recursion advances an index until the array is exhausted.',
    statement: 'Read n integers and a target. Use recursion to count how many array elements equal the target.',
    inputFormat: 'Line 1: n. Line 2: n integers. Line 3: target.',
    outputFormat: 'One line: Count: <number>',
    constraints: '1 <= n <= 100; values between -1000 and 1000.',
    complexity: 'O(n) time, O(n) call-stack depth.',
    starter: 'define countTarget(a, index, target) with index == n as the base case',
    examples: [
      { input: '6\n1 2 1 3 1 4\n1', output: 'Count: 3', explanation: 'The value 1 occurs at three positions.' },
    ],
    tests: [
      { input: '5\n5 5 5 5 5\n5', output: 'Count: 5', hidden: false },
      { input: '4\n1 2 3 4\n9', output: 'Count: 0', hidden: false },
      { input: '1\n7\n7', output: 'Count: 1', hidden: true },
    ],
    hints: [
      'The base case returns 0 when index reaches n.',
      'The current match contributes 1, then add the recursive result for index + 1.',
    ],
    explanation: 'The array is not copied. The call chain carries only the index, so the extra space is the recursion stack.',
    hindi: 'Index n par pahunchne par 0; match par 1 + recursive call.',
    tags: ['recursion', 'arrays', 'counting'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    static int countTarget(int[] a, int index, int target) {
        if (index == a.length) return 0;
        int current = a[index] == target ? 1 : 0;
        return current + countTarget(a, index + 1, target);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        int target = sc.nextInt();
        System.out.println("Count: " + countTarget(a, 0, target));
        sc.close();
    }
}`,
      python: String.raw`def count_target(values, index, target):
    if index == len(values):
        return 0
    current = 1 if values[index] == target else 0
    return current + count_target(values, index + 1, target)


n = int(input())
values = list(map(int, input().split()))
target = int(input())
print(f"Count: {count_target(values, 0, target)}")`,
      c: String.raw`#include <stdio.h>

int count_target(const int *a, int n, int index, int target) {
    if (index == n) return 0;
    int current = a[index] == target ? 1 : 0;
    return current + count_target(a, n, index + 1, target);
}

int main(void) {
    int n, a[100], target;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    scanf("%d", &target);
    printf("Count: %d\n", count_target(a, n, 0, target));
    return 0;
}`,
      cpp: String.raw`#include <iostream>
#include <vector>
using namespace std;

int countTarget(const vector<int> &a, int index, int target) {
    if (index == (int)a.size()) return 0;
    int current = a[index] == target ? 1 : 0;
    return current + countTarget(a, index + 1, target);
}

int main() {
    int n;
    cin >> n;
    vector<int> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    int target;
    cin >> target;
    cout << "Count: " << countTarget(a, 0, target) << endl;
    return 0;
}`,
    },
  },
  {
    slug: 'recursive-positive-sum',
    title: 'Recursive Positive Sum',
    level: 2,
    objective: 'Filter values while unwinding an array recursion.',
    concept: 'Each recursive frame decides whether its element contributes.',
    statement: 'Read n integers. Use recursion to add only the positive values and print the sum.',
    inputFormat: 'Line 1: n. Line 2: n integers.',
    outputFormat: 'One line: Sum: <value>',
    constraints: '1 <= n <= 100; values between -1000 and 1000.',
    complexity: 'O(n) time, O(n) call-stack depth.',
    starter: 'define positiveSum(a, index); add a[index] only when it is greater than zero',
    examples: [
      { input: '5\n-1 2 -3 4 0', output: 'Sum: 6', explanation: 'Only 2 and 4 are positive.' },
    ],
    tests: [
      { input: '4\n-1 -2 -3 -4', output: 'Sum: 0', hidden: false },
      { input: '3\n1 2 3', output: 'Sum: 6', hidden: false },
      { input: '6\n5 -5 5 -5 5 -5', output: 'Sum: 15', hidden: true },
    ],
    hints: [
      'Zero is neither positive nor negative, so it contributes nothing.',
      'The base case is index == n and returns 0.',
    ],
    explanation: 'The recursive frame adds either the current value or zero. This is a compact filter-and-sum pattern.',
    hindi: 'Sirf value > 0 par add karo; zero aur negative skip.',
    tags: ['recursion', 'arrays', 'filtering', 'sum'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    static int positiveSum(int[] a, int index) {
        if (index == a.length) return 0;
        int current = a[index] > 0 ? a[index] : 0;
        return current + positiveSum(a, index + 1);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        System.out.println("Sum: " + positiveSum(a, 0));
        sc.close();
    }
}`,
      python: String.raw`def positive_sum(values, index):
    if index == len(values):
        return 0
    current = values[index] if values[index] > 0 else 0
    return current + positive_sum(values, index + 1)


n = int(input())
values = list(map(int, input().split()))
print(f"Sum: {positive_sum(values, 0)}")`,
      c: String.raw`#include <stdio.h>

int positive_sum(const int *a, int n, int index) {
    if (index == n) return 0;
    int current = a[index] > 0 ? a[index] : 0;
    return current + positive_sum(a, n, index + 1);
}

int main(void) {
    int n, a[100];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    printf("Sum: %d\n", positive_sum(a, n, 0));
    return 0;
}`,
      cpp: String.raw`#include <iostream>
#include <vector>
using namespace std;

int positiveSum(const vector<int> &a, int index) {
    if (index == (int)a.size()) return 0;
    int current = a[index] > 0 ? a[index] : 0;
    return current + positiveSum(a, index + 1);
}

int main() {
    int n;
    cin >> n;
    vector<int> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    cout << "Sum: " << positiveSum(a, 0) << endl;
    return 0;
}`,
    },
  },
  {
    slug: 'recursive-consonant-count',
    title: 'Recursive Consonant Count',
    level: 2,
    objective: 'Classify characters across recursive string frames.',
    concept: 'A string recursion can count a category without creating substrings.',
    statement: 'Read one lowercase word. Use recursion to count its consonants. Treat a, e, i, o and u as vowels; every other letter is a consonant.',
    inputFormat: 'One lowercase word without spaces.',
    outputFormat: 'One line: Consonants: <count>',
    constraints: '1 <= word length <= 1000; lowercase English letters only.',
    complexity: 'O(n) time, O(n) call-stack depth.',
    starter: 'define countConsonants(word, index) and test one letter per call',
    examples: [
      { input: 'banana', output: 'Consonants: 3', explanation: 'b and the two n letters are consonants.' },
    ],
    tests: [
      { input: 'apple', output: 'Consonants: 3', hidden: false },
      { input: 'rhythm', output: 'Consonants: 6', hidden: false },
      { input: 'aeiou', output: 'Consonants: 0', hidden: true },
    ],
    hints: [
      'Consonants are the complement of the five vowels for this lowercase input.',
      'The letter y is a consonant in this exercise.',
    ],
    explanation: 'The index-based recursion avoids substring allocation. Each frame classifies exactly one character.',
    hindi: 'Har frame ek character check kare; vowel nahi hai to 1 + recursive call.',
    tags: ['recursion', 'strings', 'consonants'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    static int countConsonants(String word, int index) {
        if (index == word.length()) return 0;
        int current = "aeiou".indexOf(word.charAt(index)) < 0 ? 1 : 0;
        return current + countConsonants(word, index + 1);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String word = sc.next();
        System.out.println("Consonants: " + countConsonants(word, 0));
        sc.close();
    }
}`,
      python: String.raw`def count_consonants(word, index):
    if index == len(word):
        return 0
    current = 1 if word[index] not in "aeiou" else 0
    return current + count_consonants(word, index + 1)


word = input().strip()
print(f"Consonants: {count_consonants(word, 0)}")`,
      c: String.raw`#include <stdio.h>

int count_consonants(const char *word, int index) {
    if (word[index] == '\0') return 0;
    char ch = word[index];
    int current = (ch == 'a' || ch == 'e' || ch == 'i' || ch == 'o' || ch == 'u') ? 0 : 1;
    return current + count_consonants(word, index + 1);
}

int main(void) {
    char word[1001];
    scanf("%1000s", word);
    printf("Consonants: %d\n", count_consonants(word, 0));
    return 0;
}`,
      cpp: String.raw`#include <iostream>
#include <string>
using namespace std;

int countConsonants(const string &word, int index) {
    if (index == (int)word.size()) return 0;
    char ch = word[index];
    int current = (ch == 'a' || ch == 'e' || ch == 'i' || ch == 'o' || ch == 'u') ? 0 : 1;
    return current + countConsonants(word, index + 1);
}

int main() {
    string word;
    cin >> word;
    cout << "Consonants: " << countConsonants(word, 0) << endl;
    return 0;
}`,
    },
  },
  {
    slug: 'recursive-big-digit-count',
    title: 'Digits Above Five',
    level: 2,
    objective: 'Combine digit extraction with a recursive count.',
    concept: 'Each call peels the last digit and delegates the remaining number.',
    statement: 'Read a non-negative integer. Use recursion to count how many of its digits are greater than 5. Print the count.',
    inputFormat: 'One integer n.',
    outputFormat: 'One line: Count: <number>',
    constraints: '0 <= n <= 999999999.',
    complexity: 'O(number of digits) time, O(number of digits) call-stack depth.',
    starter: 'define countBigDigits(n); test n % 10 and recurse on n / 10',
    examples: [
      { input: '123456789', output: 'Count: 4', explanation: 'The digits 6, 7, 8 and 9 are greater than five.' },
    ],
    tests: [
      { input: '0', output: 'Count: 0', hidden: false },
      { input: '555', output: 'Count: 0', hidden: false },
      { input: '98765', output: 'Count: 4', hidden: true },
    ],
    hints: [
      'Zero is the base case and contributes no digits.',
      'The current digit is n % 10; the remaining number is n / 10.',
    ],
    explanation: 'The recursion reduces the number by one digit each call. No string conversion is needed.',
    hindi: 'n == 0 base case; n % 10 > 5 par 1 + recursive call on n / 10.',
    tags: ['recursion', 'digits', 'counting'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    static int countBigDigits(int n) {
        if (n == 0) return 0;
        int current = n % 10 > 5 ? 1 : 0;
        return current + countBigDigits(n / 10);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        System.out.println("Count: " + countBigDigits(n));
        sc.close();
    }
}`,
      python: String.raw`def count_big_digits(n):
    if n == 0:
        return 0
    current = 1 if n % 10 > 5 else 0
    return current + count_big_digits(n // 10)


n = int(input())
print(f"Count: {count_big_digits(n)}")`,
      c: String.raw`#include <stdio.h>

int count_big_digits(int n) {
    if (n == 0) return 0;
    int current = n % 10 > 5 ? 1 : 0;
    return current + count_big_digits(n / 10);
}

int main(void) {
    int n;
    scanf("%d", &n);
    printf("Count: %d\n", count_big_digits(n));
    return 0;
}`,
      cpp: String.raw`#include <iostream>
using namespace std;

int countBigDigits(int n) {
    if (n == 0) return 0;
    int current = n % 10 > 5 ? 1 : 0;
    return current + countBigDigits(n / 10);
}

int main() {
    int n;
    cin >> n;
    cout << "Count: " << countBigDigits(n) << endl;
    return 0;
}`,
    },
  },
  {
    slug: 'recursive-lcm',
    title: 'LCM Through Recursive GCD',
    level: 3,
    objective: 'Build one recursive function on top of another.',
    concept: 'LCM(a, b) = a / GCD(a, b) * b; GCD is naturally recursive.',
    statement: 'Read two positive integers a and b. Use a recursive GCD function and compute their least common multiple. Print the LCM.',
    inputFormat: 'Two integers separated by a space.',
    outputFormat: 'One line: LCM: <value>',
    constraints: '1 <= a, b <= 1000.',
    complexity: 'O(log min(a, b)) time, O(log min(a, b)) call-stack depth.',
    starter: 'define recursive gcd(a, b), then lcm = a / gcd(a, b) * b',
    examples: [
      { input: '12 18', output: 'LCM: 36', explanation: 'GCD(12, 18) = 6, so LCM = 12 / 6 * 18 = 36.' },
    ],
    tests: [
      { input: '5 7', output: 'LCM: 35', hidden: false },
      { input: '6 6', output: 'LCM: 6', hidden: false },
      { input: '21 6', output: 'LCM: 42', hidden: true },
    ],
    hints: [
      'Divide before multiplying to reduce the chance of overflow.',
      'Euclid: gcd(a, b) = gcd(b, a % b), with gcd(a, 0) = a.',
    ],
    explanation: 'The recursive GCD supplies the shared factor, and the LCM formula combines the two numbers without enumerating multiples.',
    hindi: 'Recursive gcd banao; lcm = a / gcd * b. Pehle divide karo overflow se bachne ke liye.',
    tags: ['recursion', 'gcd', 'lcm', 'maths'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    static int gcd(int a, int b) {
        if (b == 0) return a;
        return gcd(b, a % b);
    }

    static int lcm(int a, int b) {
        return a / gcd(a, b) * b;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt();
        int b = sc.nextInt();
        System.out.println("LCM: " + lcm(a, b));
        sc.close();
    }
}`,
      python: String.raw`def gcd(a, b):
    if b == 0:
        return a
    return gcd(b, a % b)


def lcm(a, b):
    return a // gcd(a, b) * b


a, b = map(int, input().split())
print(f"LCM: {lcm(a, b)}")`,
      c: String.raw`#include <stdio.h>

int gcd(int a, int b) {
    if (b == 0) return a;
    return gcd(b, a % b);
}

int lcm(int a, int b) {
    return a / gcd(a, b) * b;
}

int main(void) {
    int a, b;
    scanf("%d %d", &a, &b);
    printf("LCM: %d\n", lcm(a, b));
    return 0;
}`,
      cpp: String.raw`#include <iostream>
using namespace std;

int gcd(int a, int b) {
    if (b == 0) return a;
    return gcd(b, a % b);
}

int lcm(int a, int b) {
    return a / gcd(a, b) * b;
}

int main() {
    int a, b;
    cin >> a >> b;
    cout << "LCM: " << lcm(a, b) << endl;
    return 0;
}`,
    },
  },
  {
    slug: 'recursive-binary-strings',
    title: 'All Binary Strings Recursively',
    level: 3,
    objective: 'Generate every combination with a recursive decision tree.',
    concept: 'Each position branches into two choices: 0 or 1.',
    statement: 'Read n. Use recursion to print every binary string of length n in lexicographic order, one string per line.',
    inputFormat: 'One integer n.',
    outputFormat: '2^n lines, each containing one binary string.',
    constraints: '1 <= n <= 8.',
    complexity: 'O(n * 2^n) time, O(n) call-stack depth.',
    starter: 'define generate(prefix, n); append 0 then 1, printing at length n',
    examples: [
      { input: '2', output: '00\n01\n10\n11', explanation: 'The first choice 0 is fully expanded before the first choice 1.' },
    ],
    tests: [
      { input: '1', output: '0\n1', hidden: false },
      { input: '3', output: '000\n001\n010\n011\n100\n101\n110\n111', hidden: false },
      { input: '4', output: '0000\n0001\n0010\n0011\n0100\n0101\n0110\n0111\n1000\n1001\n1010\n1011\n1100\n1101\n1110\n1111', hidden: true },
    ],
    hints: [
      'Explore the 0 branch before the 1 branch to get lexicographic order.',
      'The base case prints when the prefix length equals n.',
    ],
    explanation: 'The recursion builds a binary decision tree. The order of the two recursive calls determines the output order.',
    hindi: 'Pehle 0 wali branch explore karo, phir 1 wali; length n par print karo.',
    tags: ['recursion', 'backtracking', 'binary', 'generation'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    static void generate(int n, String prefix) {
        if (prefix.length() == n) {
            System.out.println(prefix);
            return;
        }
        generate(n, prefix + "0");
        generate(n, prefix + "1");
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        generate(n, "");
        sc.close();
    }
}`,
      python: String.raw`def generate(n, prefix):
    if len(prefix) == n:
        print(prefix)
        return
    generate(n, prefix + "0")
    generate(n, prefix + "1")


n = int(input())
generate(n, "")`,
      c: String.raw`#include <stdio.h>

void generate(int n, int position, char *buffer) {
    if (position == n) {
        buffer[n] = '\0';
        printf("%s\n", buffer);
        return;
    }
    buffer[position] = '0';
    generate(n, position + 1, buffer);
    buffer[position] = '1';
    generate(n, position + 1, buffer);
}

int main(void) {
    int n;
    char buffer[10];
    scanf("%d", &n);
    generate(n, 0, buffer);
    return 0;
}`,
      cpp: String.raw`#include <iostream>
#include <string>
using namespace std;

void generate(int n, string prefix) {
    if ((int)prefix.size() == n) {
        cout << prefix << endl;
        return;
    }
    generate(n, prefix + "0");
    generate(n, prefix + "1");
}

int main() {
    int n;
    cin >> n;
    generate(n, "");
    return 0;
}`,
    },
  },
  {
    slug: 'recursive-remove-duplicates',
    title: 'Recursive Consecutive Cleanup',
    level: 3,
    objective: 'Skip repeated adjacent characters while unwinding recursion.',
    concept: 'A recursive string builder can compare the current character with its predecessor.',
    statement: 'Read one lowercase word. Use recursion to remove consecutive duplicate letters, keeping one copy of each run, and print the result. Compare each character only with the immediately previous character.',
    inputFormat: 'One lowercase word without spaces.',
    outputFormat: 'One line containing the cleaned word.',
    constraints: '1 <= word length <= 1000; lowercase English letters only.',
    complexity: 'O(n) time, O(n) call-stack depth plus the output.',
    starter: 'define removeDup(word, index); skip a character when it equals word[index-1]',
    examples: [
      { input: 'aabbccdda', output: 'abcda', explanation: 'Each run contributes one letter: a, b, c, d, a.' },
    ],
    tests: [
      { input: 'aaabbb', output: 'ab', hidden: false },
      { input: 'abc', output: 'abc', hidden: false },
      { input: 'aabbaa', output: 'aba', hidden: true },
    ],
    hints: [
      'The first character has no previous character and is always kept.',
      'Do not compare with the last kept character from a different run; compare with the immediate predecessor.',
    ],
    explanation: 'The recursion processes one character per frame. Equal adjacent characters are skipped, which leaves one representative per run.',
    hindi: 'Index 0 hamesha rakho; baad me agar current == previous to skip, warna keep.',
    tags: ['recursion', 'strings', 'runs', 'dedup'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    static String removeDup(String word, int index) {
        if (index == word.length()) return "";
        if (index > 0 && word.charAt(index) == word.charAt(index - 1)) {
            return removeDup(word, index + 1);
        }
        return word.charAt(index) + removeDup(word, index + 1);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String word = sc.next();
        System.out.println(removeDup(word, 0));
        sc.close();
    }
}`,
      python: String.raw`def remove_dup(word, index):
    if index == len(word):
        return ""
    if index > 0 and word[index] == word[index - 1]:
        return remove_dup(word, index + 1)
    return word[index] + remove_dup(word, index + 1)


word = input().strip()
print(remove_dup(word, 0))`,
      c: String.raw`#include <stdio.h>

void remove_dup(const char *word, int index, char *out, int *length) {
    if (word[index] == '\0') return;
    if (index == 0 || word[index] != word[index - 1]) {
        out[*length] = word[index];
        (*length)++;
    }
    remove_dup(word, index + 1, out, length);
}

int main(void) {
    char word[1001];
    char out[1001];
    int length = 0;
    scanf("%1000s", word);
    remove_dup(word, 0, out, &length);
    out[length] = '\0';
    printf("%s\n", out);
    return 0;
}`,
      cpp: String.raw`#include <iostream>
#include <string>
using namespace std;

void removeDup(const string &word, int index, string &out) {
    if (index == (int)word.size()) return;
    if (index == 0 || word[index] != word[index - 1]) out += word[index];
    removeDup(word, index + 1, out);
}

int main() {
    string word;
    cin >> word;
    string out;
    removeDup(word, 0, out);
    cout << out << endl;
    return 0;
}`,
    },
  },
  {
    slug: 'recursive-word-count',
    title: 'Recursive Word Count',
    level: 3,
    objective: 'Count words by recursing over characters and tracking word state.',
    concept: 'A word starts when a non-space follows a space or the beginning.',
    statement: 'Read one line of lowercase words separated by single spaces. Use recursion to count the words and print the count.',
    inputFormat: 'One line of words separated by single spaces.',
    outputFormat: 'One line: Words: <count>',
    constraints: '1 <= number of words <= 100; 1 <= word length <= 50.',
    complexity: 'O(n) time, O(n) call-stack depth.',
    starter: 'define countWords(text, index, insideWord) and recurse character by character',
    examples: [
      { input: 'the quick brown fox', output: 'Words: 4', explanation: 'Each new non-space run starts one word.' },
    ],
    tests: [
      { input: 'one', output: 'Words: 1', hidden: false },
      { input: 'a b c d e', output: 'Words: 5', hidden: false },
      { input: 'hello world', output: 'Words: 2', hidden: true },
    ],
    hints: [
      'A space ends the current word and sets insideWord to false.',
      'A non-space while outside a word starts exactly one new word.',
    ],
    explanation: 'The recursive state has two parts: the index and whether the previous character was inside a word. That state prevents counting every letter as a word.',
    hindi: 'Space par insideWord false; non-space par agar pehle word ke andar nahi the to count++ aur insideWord true.',
    tags: ['recursion', 'strings', 'words', 'state'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    static int countWords(String text, int index, boolean insideWord) {
        if (index == text.length()) return 0;
        if (text.charAt(index) == ' ') {
            return countWords(text, index + 1, false);
        }
        if (!insideWord) {
            return 1 + countWords(text, index + 1, true);
        }
        return countWords(text, index + 1, true);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String line = sc.nextLine().trim();
        System.out.println("Words: " + countWords(line, 0, false));
        sc.close();
    }
}`,
      python: String.raw`def count_words(text, index, inside_word):
    if index == len(text):
        return 0
    if text[index] == " ":
        return count_words(text, index + 1, False)
    if not inside_word:
        return 1 + count_words(text, index + 1, True)
    return count_words(text, index + 1, True)


line = input().strip()
print(f"Words: {count_words(line, 0, False)}")`,
      c: String.raw`#include <stdio.h>
#include <string.h>

int count_words(const char *text, int index, int inside_word) {
    if (text[index] == '\0') return 0;
    if (text[index] == ' ') return count_words(text, index + 1, 0);
    if (!inside_word) return 1 + count_words(text, index + 1, 1);
    return count_words(text, index + 1, 1);
}

int main(void) {
    char line[6000];
    fgets(line, sizeof(line), stdin);
    line[strcspn(line, "\r\n")] = '\0';
    printf("Words: %d\n", count_words(line, 0, 0));
    return 0;
}`,
      cpp: String.raw`#include <iostream>
#include <string>
using namespace std;

int countWords(const string &text, int index, bool insideWord) {
    if (index == (int)text.size()) return 0;
    if (text[index] == ' ') return countWords(text, index + 1, false);
    if (!insideWord) return 1 + countWords(text, index + 1, true);
    return countWords(text, index + 1, true);
}

int main() {
    string line;
    getline(cin, line);
    cout << "Words: " << countWords(line, 0, false) << endl;
    return 0;
}`,
    },
  },
];

module.exports = { problems };
