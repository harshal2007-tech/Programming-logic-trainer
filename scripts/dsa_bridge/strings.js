'use strict';
/** Original DSA-bridge questions: strings. */

const problems = [
  {
    slug: 'count-long-words',
    title: 'Long-Word Counter',
    level: 1,
    objective: 'Split a sentence and compare each word length with a threshold.',
    concept: 'Tokenising a line turns a text problem into a simple per-word comparison.',
    statement: 'Read one line of words separated by single spaces, then read an integer k. Count how many words are longer than k characters.',
    inputFormat: 'Line 1: a sentence of lowercase words. Line 2: k.',
    outputFormat: 'One line: Long words: <count>',
    constraints: '1 <= number of words <= 100; 1 <= word length <= 50; 0 <= k <= 50.',
    complexity: 'O(total characters) time, O(number of words) space when split.',
    starter: 'read the line and k, split on spaces and count words with length > k',
    examples: [
      { input: 'the quick brown fox\n4', output: 'Long words: 2', explanation: 'quick and brown both have 5 characters.' },
    ],
    tests: [
      { input: 'a bb ccc dddd\n2', output: 'Long words: 2', hidden: false },
      { input: 'one\n5', output: 'Long words: 0', hidden: false },
      { input: 'alpha beta gamma\n0', output: 'Long words: 3', hidden: true },
    ],
    hints: [
      'Use a strict greater-than comparison, not greater-than-or-equal.',
      'The input uses single spaces, so a simple split is safe.',
    ],
    explanation: 'Each word is independent. Splitting once and comparing lengths is O(total characters) and keeps the logic easy to test.',
    hindi: 'Line ko spaces par split karo aur har word ki length k se strictly badi hone par count badhao.',
    tags: ['strings', 'split', 'counting'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String line = sc.nextLine().trim();
        int k = Integer.parseInt(sc.nextLine().trim());
        int count = 0;
        if (!line.isEmpty()) {
            for (String word : line.split(" ")) {
                if (word.length() > k) count++;
            }
        }
        System.out.println("Long words: " + count);
        sc.close();
    }
}`,
      python: String.raw`line = input().strip()
k = int(input())
words = line.split() if line else []
print(f"Long words: {sum(1 for word in words if len(word) > k)}")`,
      c: String.raw`#include <stdio.h>
#include <string.h>

int main(void) {
    char line[6000];
    int k, count = 0;
    fgets(line, sizeof(line), stdin);
    line[strcspn(line, "\r\n")] = '\0';
    scanf("%d", &k);
    char *word = strtok(line, " ");
    while (word != NULL) {
        if ((int)strlen(word) > k) count++;
        word = strtok(NULL, " ");
    }
    printf("Long words: %d\n", count);
    return 0;
}`,
      cpp: String.raw`#include <iostream>
#include <sstream>
#include <string>
using namespace std;

int main() {
    string line;
    getline(cin, line);
    int k;
    cin >> k;
    istringstream stream(line);
    string word;
    int count = 0;
    while (stream >> word) {
        if ((int)word.size() > k) count++;
    }
    cout << "Long words: " << count << endl;
    return 0;
}`,
    },
  },
  {
    slug: 'digit-sum-text',
    title: 'Digit Sum Inside Text',
    level: 1,
    objective: 'Inspect every character and add only the digits.',
    concept: 'A character digit has a numeric value equal to its code minus the code of zero.',
    statement: 'Read one line of text. Add every digit character it contains and print the total. Non-digit characters are ignored.',
    inputFormat: 'One line of text containing letters, spaces, punctuation and digits.',
    outputFormat: 'One line: Digit sum: <total>',
    constraints: 'The line has at most 500 characters; the answer fits in a 32-bit integer.',
    complexity: 'O(length of line) time, O(1) extra space.',
    starter: 'read the whole line and add each character that is a digit',
    examples: [
      { input: 'a1b2c3', output: 'Digit sum: 6', explanation: '1 + 2 + 3 = 6.' },
    ],
    tests: [
      { input: 'no digits', output: 'Digit sum: 0', hidden: false },
      { input: '999', output: 'Digit sum: 27', hidden: false },
      { input: 'Room 42, floor 7', output: 'Digit sum: 13', hidden: true },
    ],
    hints: [
      'Use isdigit in C/C++ or Character.isDigit in Java.',
      'Convert a digit character to its value by subtracting the character zero.',
    ],
    explanation: 'A single character scan is enough. Do not parse the whole line as a number because letters and spaces are mixed in.',
    hindi: 'Har character check karo; digit mile to uski numeric value total me add karo.',
    tags: ['strings', 'characters', 'digits'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String line = sc.nextLine();
        int sum = 0;
        for (int i = 0; i < line.length(); i++) {
            char ch = line.charAt(i);
            if (Character.isDigit(ch)) sum += ch - '0';
        }
        System.out.println("Digit sum: " + sum);
        sc.close();
    }
}`,
      python: String.raw`line = input()
total = 0
for ch in line:
    if ch.isdigit():
        total += int(ch)
print(f"Digit sum: {total}")`,
      c: String.raw`#include <stdio.h>
#include <ctype.h>

int main(void) {
    char line[600];
    int sum = 0;
    fgets(line, sizeof(line), stdin);
    for (int i = 0; line[i] != '\0'; i++) {
        if (isdigit((unsigned char)line[i])) sum += line[i] - '0';
    }
    printf("Digit sum: %d\n", sum);
    return 0;
}`,
      cpp: String.raw`#include <cctype>
#include <iostream>
#include <string>
using namespace std;

int main() {
    string line;
    getline(cin, line);
    int sum = 0;
    for (char ch : line) {
        if (isdigit((unsigned char)ch)) sum += ch - '0';
    }
    cout << "Digit sum: " << sum << endl;
    return 0;
}`,
    },
  },
  {
    slug: 'consonants-even-positions',
    title: 'Consonants on Even Ground',
    level: 2,
    objective: 'Combine index parity with character classification.',
    concept: 'Even positions are 0, 2, 4 and so on; consonants are letters that are not vowels.',
    statement: 'Read one lowercase word. Count the consonants that appear at 0-based even indices. Treat a, e, i, o and u as vowels.',
    inputFormat: 'One lowercase word without spaces.',
    outputFormat: 'One line: Count: <number>',
    constraints: '1 <= word length <= 100; the word contains lowercase English letters only.',
    complexity: 'O(n) time, O(1) extra space.',
    starter: 'loop with i += 2 and test whether the letter is a consonant',
    examples: [
      { input: 'banana', output: 'Count: 3', explanation: 'Indices 0, 2 and 4 hold b, n and n, all consonants.' },
    ],
    tests: [
      { input: 'apple', output: 'Count: 1', hidden: false },
      { input: 'xyz', output: 'Count: 2', hidden: false },
      { input: 'aeiou', output: 'Count: 0', hidden: true },
    ],
    hints: [
      'Positions are zero-based, so the first character is at an even index.',
      'Check the even-index condition before the consonant condition.',
    ],
    explanation: 'Two independent filters are combined: the index must be even and the character must not be a vowel. Both checks are constant time.',
    hindi: '0-based even index par hi consonant count karo; pehla character index 0 hai.',
    tags: ['strings', 'indices', 'vowels', 'counting'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    static boolean isConsonant(char ch) {
        return ch >= 'a' && ch <= 'z' && "aeiou".indexOf(ch) < 0;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String word = sc.next();
        int count = 0;
        for (int i = 0; i < word.length(); i += 2) {
            if (isConsonant(word.charAt(i))) count++;
        }
        System.out.println("Count: " + count);
        sc.close();
    }
}`,
      python: String.raw`word = input().strip()
vowels = set("aeiou")
count = sum(1 for i in range(0, len(word), 2) if word[i] not in vowels)
print(f"Count: {count}")`,
      c: String.raw`#include <stdio.h>
#include <string.h>

int main(void) {
    char word[101];
    int count = 0;
    scanf("%100s", word);
    for (int i = 0; i < (int)strlen(word); i += 2) {
        char ch = word[i];
        if (ch != 'a' && ch != 'e' && ch != 'i' && ch != 'o' && ch != 'u') count++;
    }
    printf("Count: %d\n", count);
    return 0;
}`,
      cpp: String.raw`#include <iostream>
#include <string>
using namespace std;

int main() {
    string word;
    cin >> word;
    int count = 0;
    for (int i = 0; i < (int)word.size(); i += 2) {
        char ch = word[i];
        if (ch != 'a' && ch != 'e' && ch != 'i' && ch != 'o' && ch != 'u') count++;
    }
    cout << "Count: " << count << endl;
    return 0;
}`,
    },
  },
  {
    slug: 'most-frequent-character',
    title: 'Most Frequent Letter',
    level: 2,
    objective: 'Count letters and resolve ties alphabetically.',
    concept: 'A 26-slot frequency table is enough for lowercase English letters.',
    statement: 'Read one lowercase word. Print its most frequent letter and that frequency. If several letters tie, choose the alphabetically smallest one.',
    inputFormat: 'One lowercase word without spaces.',
    outputFormat: 'One line: Most frequent: <letter> (<count>)',
    constraints: '1 <= word length <= 1000; lowercase English letters only.',
    complexity: 'O(n + 26) time, O(1) extra space.',
    starter: 'count letters in a 26-slot table, then scan from a to z',
    examples: [
      { input: 'banana', output: 'Most frequent: a (3)', explanation: 'a appears 3 times, n twice and b once.' },
    ],
    tests: [
      { input: 'aabbcc', output: 'Most frequent: a (2)', hidden: false },
      { input: 'zzxxy', output: 'Most frequent: x (2)', hidden: false },
      { input: 'q', output: 'Most frequent: q (1)', hidden: true },
    ],
    hints: [
      'Scan letters from a to z and replace the answer only on a strictly larger count.',
      'A strict comparison keeps the alphabetically smallest letter on a tie.',
    ],
    explanation: 'The frequency table removes the need for sorting. Scanning in alphabetical order gives the tie-break for free.',
    hindi: 'a se z tak scan karo; sirf strictly zyada count par answer badlo, isse tie me chhota letter rahega.',
    tags: ['strings', 'frequency', 'tie-break'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String word = sc.next();
        int[] counts = new int[26];
        for (int i = 0; i < word.length(); i++) counts[word.charAt(i) - 'a']++;
        int bestIndex = 0;
        for (int i = 1; i < 26; i++) {
            if (counts[i] > counts[bestIndex]) bestIndex = i;
        }
        char letter = (char) ('a' + bestIndex);
        System.out.println("Most frequent: " + letter + " (" + counts[bestIndex] + ")");
        sc.close();
    }
}`,
      python: String.raw`word = input().strip()
counts = [0] * 26
for ch in word:
    counts[ord(ch) - ord('a')] += 1
best = 0
for i in range(1, 26):
    if counts[i] > counts[best]:
        best = i
print(f"Most frequent: {chr(ord('a') + best)} ({counts[best]})")`,
      c: String.raw`#include <stdio.h>
#include <string.h>

int main(void) {
    char word[1001];
    int counts[26] = {0};
    scanf("%1000s", word);
    for (int i = 0; i < (int)strlen(word); i++) counts[word[i] - 'a']++;
    int best = 0;
    for (int i = 1; i < 26; i++) {
        if (counts[i] > counts[best]) best = i;
    }
    printf("Most frequent: %c (%d)\n", (char)('a' + best), counts[best]);
    return 0;
}`,
      cpp: String.raw`#include <iostream>
#include <string>
#include <vector>
using namespace std;

int main() {
    string word;
    cin >> word;
    vector<int> counts(26, 0);
    for (char ch : word) counts[ch - 'a']++;
    int best = 0;
    for (int i = 1; i < 26; ++i) {
        if (counts[i] > counts[best]) best = i;
    }
    cout << "Most frequent: " << (char)('a' + best) << " (" << counts[best] << ")" << endl;
    return 0;
}`,
    },
  },
  {
    slug: 'swap-first-last-word',
    title: 'Swap the End Words',
    level: 2,
    objective: 'Split a line, exchange the boundary words and rebuild it.',
    concept: 'A sentence can be treated as an ordered list of words.',
    statement: 'Read one line of words separated by single spaces. Print the same line with the first and last words swapped. If there is only one word, print it unchanged.',
    inputFormat: 'One line of lowercase words separated by single spaces.',
    outputFormat: 'One line containing the rebuilt sentence.',
    constraints: '1 <= number of words <= 100; 1 <= word length <= 50.',
    complexity: 'O(total characters) time, O(number of words) space.',
    starter: 'split the line into words, swap the first and last entries, then join with spaces',
    examples: [
      { input: 'one two three four', output: 'four two three one', explanation: 'The outer words trade places; the middle stays in order.' },
    ],
    tests: [
      { input: 'hello world', output: 'world hello', hidden: false },
      { input: 'single', output: 'single', hidden: false },
      { input: 'a b c', output: 'c b a', hidden: true },
    ],
    hints: [
      'Handle the one-word case before swapping to avoid swapping an element with itself.',
      'Join the words with exactly one space and no trailing space.',
    ],
    explanation: 'Splitting, swapping two entries and joining preserves the middle order. The one-word case needs no special swap because the ends are the same word.',
    hindi: 'Words me split karo, pehla aur aakhri swap karo, phir single space se join karo.',
    tags: ['strings', 'split', 'words'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String line = sc.nextLine().trim();
        String[] words = line.split(" ");
        if (words.length > 1) {
            String temp = words[0];
            words[0] = words[words.length - 1];
            words[words.length - 1] = temp;
        }
        System.out.println(String.join(" ", words));
        sc.close();
    }
}`,
      python: String.raw`words = input().strip().split()
if len(words) > 1:
    words[0], words[-1] = words[-1], words[0]
print(" ".join(words))`,
      c: String.raw`#include <stdio.h>
#include <string.h>

int main(void) {
    char line[6000];
    char words[100][51];
    int count = 0;
    fgets(line, sizeof(line), stdin);
    line[strcspn(line, "\r\n")] = '\0';
    char *token = strtok(line, " ");
    while (token != NULL && count < 100) {
        strncpy(words[count], token, 50);
        words[count][50] = '\0';
        count++;
        token = strtok(NULL, " ");
    }
    if (count > 1) {
        char temp[51];
        strcpy(temp, words[0]);
        strcpy(words[0], words[count - 1]);
        strcpy(words[count - 1], temp);
    }
    for (int i = 0; i < count; i++) {
        if (i > 0) printf(" ");
        printf("%s", words[i]);
    }
    printf("\n");
    return 0;
}`,
      cpp: String.raw`#include <iostream>
#include <sstream>
#include <string>
#include <vector>
using namespace std;

int main() {
    string line;
    getline(cin, line);
    istringstream stream(line);
    vector<string> words;
    string word;
    while (stream >> word) words.push_back(word);
    if (words.size() > 1) swap(words.front(), words.back());
    for (size_t i = 0; i < words.size(); ++i) {
        if (i > 0) cout << " ";
        cout << words[i];
    }
    cout << endl;
    return 0;
}`,
    },
  },
  {
    slug: 'reverse-only-vowels',
    title: 'Reverse Only the Vowels',
    level: 3,
    objective: 'Use two pointers while leaving consonants fixed.',
    concept: 'Opposite pointers can exchange only the positions that satisfy a predicate.',
    statement: 'Read one lowercase word. Reverse the order of its vowels while keeping every consonant in its original position. Print the resulting word.',
    inputFormat: 'One lowercase word without spaces.',
    outputFormat: 'One line containing the transformed word.',
    constraints: '1 <= word length <= 1000; lowercase English letters only.',
    complexity: 'O(n) time, O(n) space for the mutable character array.',
    starter: 'place left and right pointers, skip consonants, swap vowels',
    examples: [
      { input: 'hello', output: 'holle', explanation: 'The vowels e and o exchange places.' },
    ],
    tests: [
      { input: 'leetcode', output: 'leotcede', hidden: false },
      { input: 'aeiou', output: 'uoiea', hidden: false },
      { input: 'xyz', output: 'xyz', hidden: true },
    ],
    hints: [
      'Move the left pointer forward until it reaches a vowel, and the right pointer backward until it reaches a vowel.',
      'Stop when the pointers meet or cross.',
    ],
    explanation: 'The two-pointer pattern touches each character at most once. Consonants never move because only vowel positions are swapped.',
    hindi: 'Left aur right pointer sirf vowels par rukenge; dono vowels ko swap karke aage badho.',
    tags: ['strings', 'two-pointer', 'vowels'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    static boolean isVowel(char ch) {
        return "aeiou".indexOf(ch) >= 0;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        char[] chars = sc.next().toCharArray();
        int left = 0;
        int right = chars.length - 1;
        while (left < right) {
            while (left < right && !isVowel(chars[left])) left++;
            while (left < right && !isVowel(chars[right])) right--;
            if (left < right) {
                char temp = chars[left];
                chars[left] = chars[right];
                chars[right] = temp;
                left++;
                right--;
            }
        }
        System.out.println(new String(chars));
        sc.close();
    }
}`,
      python: String.raw`word = list(input().strip())
vowels = set("aeiou")
left, right = 0, len(word) - 1
while left < right:
    while left < right and word[left] not in vowels:
        left += 1
    while left < right and word[right] not in vowels:
        right -= 1
    if left < right:
        word[left], word[right] = word[right], word[left]
        left += 1
        right -= 1
print("".join(word))`,
      c: String.raw`#include <stdio.h>
#include <string.h>

int is_vowel(char ch) {
    return ch == 'a' || ch == 'e' || ch == 'i' || ch == 'o' || ch == 'u';
}

int main(void) {
    char word[1001];
    scanf("%1000s", word);
    int left = 0, right = (int)strlen(word) - 1;
    while (left < right) {
        while (left < right && !is_vowel(word[left])) left++;
        while (left < right && !is_vowel(word[right])) right--;
        if (left < right) {
            char temp = word[left];
            word[left] = word[right];
            word[right] = temp;
            left++;
            right--;
        }
    }
    printf("%s\n", word);
    return 0;
}`,
      cpp: String.raw`#include <iostream>
#include <string>
using namespace std;

bool isVowel(char ch) {
    return ch == 'a' || ch == 'e' || ch == 'i' || ch == 'o' || ch == 'u';
}

int main() {
    string word;
    cin >> word;
    int left = 0, right = (int)word.size() - 1;
    while (left < right) {
        while (left < right && !isVowel(word[left])) left++;
        while (left < right && !isVowel(word[right])) right--;
        if (left < right) {
            swap(word[left], word[right]);
            left++;
            right--;
        }
    }
    cout << word << endl;
    return 0;
}`,
    },
  },
  {
    slug: 'first-non-repeating',
    title: 'First Unique Letter',
    level: 3,
    objective: 'Count first, then rescan to find the earliest count of one.',
    concept: 'A frequency table plus a second scan finds the first non-repeating element.',
    statement: 'Read one lowercase word. Print the first letter that appears exactly once. If every letter repeats, print None.',
    inputFormat: 'One lowercase word without spaces.',
    outputFormat: 'One line: First unique: <letter> or First unique: None',
    constraints: '1 <= word length <= 1000; lowercase English letters only.',
    complexity: 'O(n) time, O(1) extra space.',
    starter: 'count all letters, then scan the word again for the first count equal to one',
    examples: [
      { input: 'swiss', output: 'First unique: w', explanation: 's repeats, w appears once and comes before i.' },
    ],
    tests: [
      { input: 'aabbcc', output: 'First unique: None', hidden: false },
      { input: 'leetcode', output: 'First unique: l', hidden: false },
      { input: 'z', output: 'First unique: z', hidden: true },
    ],
    hints: [
      'The first scan builds counts; the second scan preserves the original order.',
      'Do not sort the word, because sorting would change which unique letter comes first.',
    ],
    explanation: 'Frequency alone does not give the first occurrence. The second left-to-right scan is what makes the answer order-sensitive.',
    hindi: 'Pehle counts banao, phir original order me dobara scan karke count 1 wala pehla letter pakdo.',
    tags: ['strings', 'frequency', 'first-occurrence'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String word = sc.next();
        int[] counts = new int[26];
        for (int i = 0; i < word.length(); i++) counts[word.charAt(i) - 'a']++;
        String answer = "None";
        for (int i = 0; i < word.length(); i++) {
            if (counts[word.charAt(i) - 'a'] == 1) {
                answer = String.valueOf(word.charAt(i));
                break;
            }
        }
        System.out.println("First unique: " + answer);
        sc.close();
    }
}`,
      python: String.raw`word = input().strip()
counts = [0] * 26
for ch in word:
    counts[ord(ch) - ord('a')] += 1
answer = "None"
for ch in word:
    if counts[ord(ch) - ord('a')] == 1:
        answer = ch
        break
print(f"First unique: {answer}")`,
      c: String.raw`#include <stdio.h>
#include <string.h>

int main(void) {
    char word[1001];
    int counts[26] = {0};
    scanf("%1000s", word);
    for (int i = 0; i < (int)strlen(word); i++) counts[word[i] - 'a']++;
    int answer = -1;
    for (int i = 0; i < (int)strlen(word); i++) {
        if (counts[word[i] - 'a'] == 1) {
            answer = word[i];
            break;
        }
    }
    if (answer == -1) printf("First unique: None\n");
    else printf("First unique: %c\n", answer);
    return 0;
}`,
      cpp: String.raw`#include <iostream>
#include <string>
#include <vector>
using namespace std;

int main() {
    string word;
    cin >> word;
    vector<int> counts(26, 0);
    for (char ch : word) counts[ch - 'a']++;
    int answer = -1;
    for (char ch : word) {
        if (counts[ch - 'a'] == 1) {
            answer = ch;
            break;
        }
    }
    if (answer == -1) cout << "First unique: None" << endl;
    else cout << "First unique: " << (char)answer << endl;
    return 0;
}`,
    },
  },
  {
    slug: 'remove-duplicate-letters',
    title: 'Keep the First Appearance',
    level: 3,
    objective: 'Remove repeated letters while preserving first-occurrence order.',
    concept: 'A seen table lets one pass keep the first copy of each character.',
    statement: 'Read one lowercase word. Remove every repeated letter after its first appearance, keeping the remaining letters in their original order. Print the result.',
    inputFormat: 'One lowercase word without spaces.',
    outputFormat: 'One line containing the filtered word.',
    constraints: '1 <= word length <= 1000; lowercase English letters only.',
    complexity: 'O(n) time, O(1) extra space.',
    starter: 'mark letters as seen and append only the first copy',
    examples: [
      { input: 'banana', output: 'ban', explanation: 'b, a and n are kept the first time; later copies are skipped.' },
    ],
    tests: [
      { input: 'mississippi', output: 'misp', hidden: false },
      { input: 'abcabc', output: 'abc', hidden: false },
      { input: 'aaaa', output: 'a', hidden: true },
    ],
    hints: [
      'Do not sort: the required order is the original first-appearance order.',
      'A boolean table for 26 letters is enough.',
    ],
    explanation: 'The first time a letter is read it is emitted and marked. Later copies are ignored, which preserves the original order.',
    hindi: 'Pehli baar aane wale letter ko output me lo aur mark karo; baad wale skip.',
    tags: ['strings', 'hashing', 'dedup', 'order'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String word = sc.next();
        boolean[] seen = new boolean[26];
        StringBuilder result = new StringBuilder();
        for (int i = 0; i < word.length(); i++) {
            int index = word.charAt(i) - 'a';
            if (!seen[index]) {
                seen[index] = true;
                result.append(word.charAt(i));
            }
        }
        System.out.println(result.toString());
        sc.close();
    }
}`,
      python: String.raw`word = input().strip()
seen = set()
result = []
for ch in word:
    if ch not in seen:
        seen.add(ch)
        result.append(ch)
print("".join(result))`,
      c: String.raw`#include <stdio.h>
#include <string.h>

int main(void) {
    char word[1001];
    char result[1001];
    int seen[26] = {0};
    int length = 0;
    scanf("%1000s", word);
    for (int i = 0; i < (int)strlen(word); i++) {
        int index = word[i] - 'a';
        if (!seen[index]) {
            seen[index] = 1;
            result[length++] = word[i];
        }
    }
    result[length] = '\0';
    printf("%s\n", result);
    return 0;
}`,
      cpp: String.raw`#include <iostream>
#include <string>
#include <vector>
using namespace std;

int main() {
    string word;
    cin >> word;
    vector<bool> seen(26, false);
    string result;
    for (char ch : word) {
        if (!seen[ch - 'a']) {
            seen[ch - 'a'] = true;
            result += ch;
        }
    }
    cout << result << endl;
    return 0;
}`,
    },
  },
  {
    slug: 'balanced-brackets',
    title: 'Bracket Balance Check',
    level: 3,
    objective: 'Use a stack to match opening and closing brackets.',
    concept: 'The most recent unmatched opening bracket must match the next closing bracket.',
    statement: 'Read a string made only of the characters ( ) [ ] { }. Print Balanced if every opening bracket is closed by the matching type in the correct order, otherwise print Not balanced.',
    inputFormat: 'One string without spaces.',
    outputFormat: 'One line: Balanced or Not balanced',
    constraints: '1 <= string length <= 1000; only bracket characters appear.',
    complexity: 'O(n) time, O(n) space for the stack.',
    starter: 'push opening brackets; on a closing bracket, check the stack top',
    examples: [
      { input: '{[()]}', output: 'Balanced', explanation: 'Every closing bracket matches the most recent opening bracket.' },
    ],
    tests: [
      { input: '()', output: 'Balanced', hidden: false },
      { input: '(]', output: 'Not balanced', hidden: false },
      { input: '((()))', output: 'Balanced', hidden: false },
      { input: ')(', output: 'Not balanced', hidden: true },
    ],
    hints: [
      'A closing bracket with an empty stack is already invalid.',
      'At the end, the stack must be empty; otherwise some opening brackets were never closed.',
    ],
    explanation: 'A stack models nesting exactly. Each character is pushed or popped once, so the check is linear.',
    hindi: 'Opening bracket stack me push karo; closing par top se match karo; end me stack empty hona chahiye.',
    tags: ['strings', 'stack', 'brackets', 'validation'],
    sol: {
      java: String.raw`import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Scanner;

public class Main {
    static boolean matches(char open, char close) {
        return (open == '(' && close == ')')
            || (open == '[' && close == ']')
            || (open == '{' && close == '}');
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String text = sc.next();
        Deque<Character> stack = new ArrayDeque<>();
        boolean ok = true;
        for (int i = 0; i < text.length() && ok; i++) {
            char ch = text.charAt(i);
            if (ch == '(' || ch == '[' || ch == '{') {
                stack.push(ch);
            } else {
                if (stack.isEmpty() || !matches(stack.pop(), ch)) ok = false;
            }
        }
        if (!stack.isEmpty()) ok = false;
        System.out.println(ok ? "Balanced" : "Not balanced");
        sc.close();
    }
}`,
      python: String.raw`text = input().strip()
pairs = {')': '(', ']': '[', '}': '{'}
stack = []
ok = True
for ch in text:
    if ch in "([{":
        stack.append(ch)
    elif not stack or stack.pop() != pairs[ch]:
        ok = False
        break
if stack:
    ok = False
print("Balanced" if ok else "Not balanced")`,
      c: String.raw`#include <stdio.h>
#include <string.h>

int main(void) {
    char text[1001];
    char stack[1001];
    int top = 0;
    int ok = 1;
    scanf("%1000s", text);
    for (int i = 0; i < (int)strlen(text) && ok; i++) {
        char ch = text[i];
        if (ch == '(' || ch == '[' || ch == '{') {
            stack[top++] = ch;
        } else {
            if (top == 0) {
                ok = 0;
                break;
            }
            char open = stack[--top];
            if ((open == '(' && ch != ')') ||
                (open == '[' && ch != ']') ||
                (open == '{' && ch != '}')) {
                ok = 0;
            }
        }
    }
    if (top != 0) ok = 0;
    printf("%s\n", ok ? "Balanced" : "Not balanced");
    return 0;
}`,
      cpp: String.raw`#include <iostream>
#include <stack>
#include <string>
using namespace std;

bool matches(char open, char close) {
    return (open == '(' && close == ')')
        || (open == '[' && close == ']')
        || (open == '{' && close == '}');
}

int main() {
    string text;
    cin >> text;
    stack<char> st;
    bool ok = true;
    for (char ch : text) {
        if (ch == '(' || ch == '[' || ch == '{') {
            st.push(ch);
        } else {
            if (st.empty() || !matches(st.top(), ch)) {
                ok = false;
                break;
            }
            st.pop();
        }
    }
    if (!st.empty()) ok = false;
    cout << (ok ? "Balanced" : "Not balanced") << endl;
    return 0;
}`,
    },
  },
  {
    slug: 'word-frequency-order',
    title: 'Words in First-Appearance Order',
    level: 3,
    objective: 'Count words while preserving the order in which they first appear.',
    concept: 'A map alone loses order; keep a separate order list or use an insertion-ordered map.',
    statement: 'Read one line of lowercase words separated by single spaces. For every distinct word, print the word and its frequency. Use first-appearance order, one word per line.',
    inputFormat: 'One line of words separated by single spaces.',
    outputFormat: 'One line per distinct word: <word>: <count>',
    constraints: '1 <= number of words <= 100; 1 <= word length <= 50.',
    complexity: 'O(total characters) time, O(number of distinct words) space.',
    starter: 'split the line, count with a map, and remember the first-seen order',
    examples: [
      { input: 'the cat the dog the cat', output: 'the: 3\ncat: 2\ndog: 1', explanation: 'the appeared first, then cat, then dog.' },
    ],
    tests: [
      { input: 'a b a', output: 'a: 2\nb: 1', hidden: false },
      { input: 'one', output: 'one: 1', hidden: false },
      { input: 'x y z x y x', output: 'x: 3\ny: 2\nz: 1', hidden: true },
    ],
    hints: [
      'Insertion-ordered maps in Java and Python preserve first appearance automatically.',
      'In C++, keep a vector of words in encounter order and a separate count map.',
    ],
    explanation: 'The output order is not alphabetical and not by frequency. It is the order of first encounter, which is why a separate order list is needed in languages without insertion-ordered maps.',
    hindi: 'Word ka count map me rakho, par output ke liye pehli baar milne ka order yaad rakho.',
    tags: ['strings', 'frequency', 'map', 'order'],
    sol: {
      java: String.raw`import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String line = sc.nextLine().trim();
        Map<String, Integer> counts = new LinkedHashMap<>();
        if (!line.isEmpty()) {
            for (String word : line.split(" ")) {
                counts.put(word, counts.getOrDefault(word, 0) + 1);
            }
        }
        for (Map.Entry<String, Integer> entry : counts.entrySet()) {
            System.out.println(entry.getKey() + ": " + entry.getValue());
        }
        sc.close();
    }
}`,
      python: String.raw`line = input().strip()
counts = {}
if line:
    for word in line.split():
        counts[word] = counts.get(word, 0) + 1
for word, count in counts.items():
    print(f"{word}: {count}")`,
      c: String.raw`#include <stdio.h>
#include <string.h>

int main(void) {
    char line[6000];
    char words[100][51];
    int counts[100] = {0};
    int total = 0;
    fgets(line, sizeof(line), stdin);
    line[strcspn(line, "\r\n")] = '\0';
    char *token = strtok(line, " ");
    while (token != NULL && total < 100) {
        int found = -1;
        for (int i = 0; i < total; i++) {
            if (strcmp(words[i], token) == 0) {
                found = i;
                break;
            }
        }
        if (found == -1) {
            strncpy(words[total], token, 50);
            words[total][50] = '\0';
            counts[total] = 1;
            total++;
        } else {
            counts[found]++;
        }
        token = strtok(NULL, " ");
    }
    for (int i = 0; i < total; i++) {
        printf("%s: %d\n", words[i], counts[i]);
    }
    return 0;
}`,
      cpp: String.raw`#include <iostream>
#include <sstream>
#include <string>
#include <unordered_map>
#include <vector>
using namespace std;

int main() {
    string line;
    getline(cin, line);
    istringstream stream(line);
    vector<string> order;
    unordered_map<string, int> counts;
    string word;
    while (stream >> word) {
        if (counts.find(word) == counts.end()) order.push_back(word);
        counts[word]++;
    }
    for (const string &entry : order) {
        cout << entry << ": " << counts[entry] << endl;
    }
    return 0;
}`,
    },
  },
];

module.exports = { problems };
