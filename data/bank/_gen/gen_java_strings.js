'use strict';
/* Generator for data/bank/java/strings.json — Strings. */
const fs = require('fs');
const path = require('path');
const START = "import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n";
const END = "        sc.close();\n    }\n}";
function starter(body) { return START + body + END; }
const questions = [];
function q(spec) { questions.push(spec); }

q({
  id: 'java-strings-l1-01-length', title: 'How Long Is It?', level: 1, seq: 1, type: 'coding',
  objective: 'Use length() on a String.', concept: 'Strings keep their length; str.length() returns it.',
  statement: 'Read one word and print:\nLength: <number of characters>',
  inputFormat: 'One word (1-50 letters).', outputFormat: 'The Length: line.', constraints: 'as stated', complexity: 'O(1)',
  starterCode: starter('        // word.length()\n\n'),
  examples: [{ input: 'Java', output: 'Length: 4', explanation: 'Four characters.' }],
  tests: [
    { input: 'Java', output: 'Length: 4', hidden: false },
    { input: 'a', output: 'Length: 1', hidden: true },
    { input: 'antidisestablishment', output: 'Length: 20', hidden: true }
  ],
  hints: [ 'length() counts every character including spaces if you read a line.', 'One printf or println with the label.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String word = sc.next();\n        System.out.println("Length: " + word.length());\n        sc.close();\n    }\n}',
    explanationEn: 'length() is a String method (with parentheses, unlike array length). It counts every character.',
    explanationHi: 'String ke liye length() method hai — brackets ke saath. Har character ginta hai.'
  },
  edgeCases: [], tags: ['strings', 'length']
});

q({
  id: 'java-strings-l1-02-case-mirror', title: 'Upper and Lower Mirror', level: 1, seq: 2, type: 'coding',
  objective: 'Convert a word to both cases.', concept: 'toUpperCase() and toLowerCase() return NEW strings (strings are immutable).',
  statement: 'Read one word. Print two lines:\nUpper: <ALL CAPS>\nLower: <all lower>',
  inputFormat: 'One word.', outputFormat: 'Two lines with the conversions.', constraints: '1-30 letters', complexity: 'O(n)',
  starterCode: starter('        // toUpperCase() and toLowerCase()\n\n'),
  examples: [{ input: 'Java', output: 'Upper: JAVA\nLower: java', explanation: 'Same word, two casings.' }],
  tests: [
    { input: 'Java', output: 'Upper: JAVA\nLower: java', hidden: false },
    { input: 'Hello World'.replace(' ', ''), output: 'Upper: HELLOWORLD\nLower: helloworld', hidden: true },
    { input: 'JAVA', output: 'Upper: JAVA\nLower: java', hidden: true }
  ],
  hints: [ 'The methods return a new string — store it or print directly.', 'The original string never changes (immutability).' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String word = sc.next();\n        System.out.println("Upper: " + word.toUpperCase());\n        System.out.println("Lower: " + word.toLowerCase());\n        sc.close();\n    }\n}',
    explanationEn: 'toUpperCase()/toLowerCase() build and return new String objects; the original stays untouched — that is what immutability means.',
    explanationHi: 'toUpperCase/toLowerCase nayi string banate hain; purani change nahi hoti (immutable).'
  },
  edgeCases: [], tags: ['strings', 'case']
});

q({
  id: 'java-strings-l1-03-middle-char', title: 'Middle Character', level: 1, seq: 3, type: 'coding',
  objective: 'Index to the centre of an odd-length word.', concept: 'For odd length n, the middle index is n/2 (integer division).',
  statement: 'Read one ODD-length word and print its middle character.\nPosition: for length 5, index 2 (0-based).',
  inputFormat: 'One word with an odd length (1-99).', outputFormat: 'One character.', constraints: 'odd length', complexity: 'O(1)',
  starterCode: starter('        // charAt(len / 2)\n\n'),
  examples: [{ input: 'learn', output: 'a', explanation: 'length 5, index 2 -> a.' }],
  tests: [
    { input: 'learn', output: 'a', hidden: false },
    { input: 'abc', output: 'b', hidden: true },
    { input: 'x', output: 'x', hidden: true }
  ],
  hints: [ '5/2 in int math is 2 — exactly the center index.', 'charAt(2) pulls the third character.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String word = sc.next();\n        System.out.println(word.charAt(word.length() / 2));\n        sc.close();\n    }\n}',
    explanationEn: 'length()/2 on odd lengths lands exactly on the middle character (integer division discards .5).',
    explanationHi: 'Odd length par length/2 hi middle index hai (5/2=2).'
  },
  edgeCases: [], tags: ['strings', 'charat']
});

q({
  id: 'java-strings-l1-04-vowel-hunt', title: 'Does It Have a Vowel?', level: 1, seq: 4, type: 'coding',
  objective: 'Search characters with a loop and flags.', concept: 'Scan each char against a,e,i,o,u — set a boolean when found.',
  statement: 'Read one lowercase word. Print  Yes  if it contains any of a e i o u, otherwise  No .',
  inputFormat: 'One lowercase word.', outputFormat: 'Yes or No.', constraints: '1-40 letters', complexity: 'O(n)',
  starterCode: starter('        // loop over chars, flag aeiou\n\n'),
  examples: [{ input: 'dog', output: 'Yes', explanation: 'Contains o.' }],
  tests: [
    { input: 'dog', output: 'Yes', hidden: false },
    { input: 'rhythm'.replace('h', 'n'), output: 'No', hidden: true },
    { input: 'sky', output: 'No', hidden: true },
    { input: 'apple', output: 'Yes', hidden: true }
  ],
  hints: [ 'charAt(i) inside a for loop letters one at a time.', 'A boolean found = false flipped to true is the standard search pattern.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String word = sc.next();\n        boolean found = false;\n        for (int i = 0; i < word.length(); i++) {\n            char c = word.charAt(i);\n            if (c == \'a\' || c == \'e\' || c == \'i\' || c == \'o\' || c == \'u\') {\n                found = true;\n                break;\n            }\n        }\n        System.out.println(found ? "Yes" : "No");\n        sc.close();\n    }\n}',
    explanationEn: 'The classic scan-with-flag: check each character against the five vowels, break early on the first hit.',
    explanationHi: 'Har char ko aeiou se compare; milte hi break — flag pattern.'
  },
  edgeCases: [], tags: ['strings', 'search']
});

q({
  id: 'java-strings-l1-05-count-a', title: 'Count the Letter', level: 1, seq: 5, type: 'coding',
  objective: 'Tally occurrences of one character.', concept: 'Accumulator + charAt over a loop.',
  statement: 'Read one lowercase word and a target letter (single lowercase char, e.g. from stdin as separate line). Print:\nCount: <how many times the letter appears>',
  inputFormat: 'Line 1: word. Line 2: one character.', outputFormat: 'The Count: line.', constraints: '1-50 letters', complexity: 'O(n)',
  starterCode: starter('        // read word and target char; loop count\n\n'),
  examples: [{ input: 'banana\na', output: 'Count: 3', explanation: 'a appears three times.' }],
  tests: [
    { input: 'banana\na', output: 'Count: 3', hidden: false },
    { input: 'banana\nz', output: 'Count: 0', hidden: true },
    { input: 'aaaa\na', output: 'Count: 4', hidden: true }
  ],
  hints: [ 'Read the letter with sc.next() (a 1-char string), take .charAt(0).', 'count++ when chars match.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String word = sc.next();\n        char target = sc.next().charAt(0);\n        int count = 0;\n        for (int i = 0; i < word.length(); i++) {\n            if (word.charAt(i) == target) count++;\n        }\n        System.out.println("Count: " + count);\n        sc.close();\n    }\n}',
    explanationEn: 'next().charAt(0) reads a single character token; the loop counts matches.',
    explanationHi: 'next().charAt(0) se single char; loop me count++ match par.'
  },
  edgeCases: [], tags: ['strings', 'counting']
});

q({
  id: 'java-strings-l1-06-alphabetical', title: 'Which Comes First?', level: 1, seq: 6, type: 'coding',
  objective: 'Compare two strings lexicographically.', concept: 'compareTo() < 0 means the first string comes first in dictionary order.',
  statement: 'Read two lowercase words on one line. Print  First  if the FIRST word comes earlier alphabetically, otherwise  Second . (Different words only.)',
  inputFormat: 'Two words separated by space.', outputFormat: 'First or Second.', constraints: '1-30 letters each; distinct words', complexity: 'O(n)',
  starterCode: starter('        // w1.compareTo(w2) < 0 ?\n\n'),
  examples: [{ input: 'apple banana', output: 'First', explanation: 'apple < banana.' }],
  tests: [
    { input: 'apple banana', output: 'First', hidden: false },
    { input: 'banana apple', output: 'Second', hidden: true },
    { input: 'car cart', output: 'First', hidden: true }
  ],
  hints: [ 'compareTo returns negative when the first string is smaller.', 'car vs cart: the shorter is a prefix and comes first.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String w1 = sc.next();\n        String w2 = sc.next();\n        System.out.println(w1.compareTo(w2) < 0 ? "First" : "Second");\n        sc.close();\n    }\n}',
    explanationEn: 'compareTo compares character codes positionally; a negative result means w1 sorts earlier (like a < b).',
    explanationHi: 'compareTo dictionary order deta hai; negative = pehla pehle.'
  },
  edgeCases: [], tags: ['strings', 'compareto']
});

q({
  id: 'java-strings-l1-07-reverse-word', title: 'Mirror the Word', level: 1, seq: 7, type: 'coding',
  objective: 'Build a reversed string manually.', concept: 'Walk the word from the end backwards, appending into a StringBuilder (or a String accumulator).',
  statement: 'Read one word and print it reversed.',
  inputFormat: 'One word (1-60 letters).', outputFormat: 'The reversed word.', constraints: 'as stated', complexity: 'O(n)',
  starterCode: starter('        // for (i = len-1 ... 0) append char\n\n'),
  examples: [{ input: 'logic', output: 'cigol', explanation: 'Last char first.' }],
  tests: [
    { input: 'logic', output: 'cigol', hidden: false },
    { input: 'a', output: 'a', hidden: true },
    { input: 'abcba', output: 'abcba', hidden: true }
  ],
  hints: [ 'Loop i from length-1 down to 0, appending charAt(i).', 'StringBuilder.append() is efficient for building in a loop.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String word = sc.next();\n        StringBuilder rev = new StringBuilder();\n        for (int i = word.length() - 1; i >= 0; i--) {\n            rev.append(word.charAt(i));\n        }\n        System.out.println(rev.toString());\n        sc.close();\n    }\n}',
    explanationEn: 'Reading the word backwards and appending each character rebuilds it reversed; StringBuilder avoids making a new String per append.',
    explanationHi: 'Ulta loop chalakar StringBuilder me jodo — reverse ban jata hai.'
  },
  edgeCases: [], tags: ['strings', 'reverse']
});

q({
  id: 'java-strings-l1-08-palindrome', title: 'Palindrome Detector', level: 1, seq: 8, type: 'coding',
  objective: 'Check symmetry with two pointers.', concept: 'Compare char i with char len-1-i for all i < len/2.',
  statement: 'Read one lowercase word. Print  Palindrome  when it reads the same forwards and backwards, otherwise  Not .',
  inputFormat: 'One word.', outputFormat: 'Palindrome or Not.', constraints: '1-60 letters', complexity: 'O(n)',
  starterCode: starter('        // compare pairs from both ends\n\n'),
  examples: [{ input: 'level', output: 'Palindrome', explanation: 'l-e-v-e-l symmetric.' }],
  tests: [
    { input: 'level', output: 'Palindrome', hidden: false },
    { input: 'java', output: 'Not', hidden: true },
    { input: 'a', output: 'Palindrome', hidden: true }
  ],
  hints: [ 'Only half the length needs checking: i < word.length() / 2.', 'Mismatch means you can stop early with "Not".' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String word = sc.next();\n        int n = word.length();\n        boolean ok = true;\n        for (int i = 0; i < n / 2; i++) {\n            if (word.charAt(i) != word.charAt(n - 1 - i)) {\n                ok = false;\n                break;\n            }\n        }\n        System.out.println(ok ? "Palindrome" : "Not");\n        sc.close();\n    }\n}',
    explanationEn: 'Two indices walk towards the centre; any mismatch rejects the mirror property at once.',
    explanationHi: 'Dono taraf se compare; koi mismatch to Not. Half loop hi kaafi hai.'
  },
  edgeCases: [], tags: ['strings', 'palindrome', 'two-pointers']
});

q({
  id: 'java-strings-l2-01-vowel-consonant-count', title: 'Vowels & Consonants Split', level: 2, seq: 9, type: 'coding',
  objective: 'Classify every letter and tally two groups.', concept: 'Five vowels in a condition; every other letter is a consonant.',
  statement: 'Read one lowercase word. Print two lines:\nVowels: <count of a,e,i,o,u>\nConsonants: <the remaining letters>',
  inputFormat: 'One lowercase word.', outputFormat: 'Two labelled counts.', constraints: '1-100 letters', complexity: 'O(n)',
  starterCode: starter('        // two counters, if/else per char\n\n'),
  examples: [{ input: 'education', output: 'Vowels: 5\nConsonants: 4', explanation: 'e,u,a,i,o vowels; d,c,t,n consonants.' }],
  tests: [
    { input: 'education', output: 'Vowels: 5\nConsonants: 4', hidden: false },
    { input: 'bcdf', output: 'Vowels: 0\nConsonants: 4', hidden: true },
    { input: 'aeiou', output: 'Vowels: 5\nConsonants: 0', hidden: true }
  ],
  hints: [ 'One if for vowels, else for consonants — no third category (input is letters only).', 'Two independent counters.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String word = sc.next();\n        int vowels = 0, consonants = 0;\n        for (int i = 0; i < word.length(); i++) {\n            char c = word.charAt(i);\n            if (c == \'a\' || c == \'e\' || c == \'i\' || c == \'o\' || c == \'u\') vowels++;\n            else consonants++;\n        }\n        System.out.println("Vowels: " + vowels);\n        System.out.println("Consonants: " + consonants);\n        sc.close();\n    }\n}',
    explanationEn: 'Each letter falls in exactly one bucket; the else ensures the total always adds to the length.',
    explanationHi: 'Har letter do bucket me se ek me; total == length hamesha.'
  },
  edgeCases: [], tags: ['strings', 'counting', 'classification']
});

q({
  id: 'java-strings-l2-02-case-toggle', title: 'Case Flipper', level: 2, seq: 10, type: 'coding',
  objective: 'Rewrite a word toggling every letter\u2019s case.', concept: 'Character.isUpperCase test + (char)(c + 32)/ (c - 32) flip via xor trick.',
  statement: 'Read one word containing letters only. Print it with the case of every letter flipped (lower becomes UPPER and vice versa). Digits/others pass through unchanged.',
  inputFormat: 'One word (letters, may include digits).', outputFormat: 'The flipped word.', constraints: '1-80 chars', complexity: 'O(n)',
  starterCode: starter('        // toggle case per char, build result\n\n'),
  examples: [{ input: 'Java5', output: 'jAVA5', explanation: 'J->j, a->A ... digits untouched.' }],
  tests: [
    { input: 'Java5', output: 'jAVA5', hidden: false },
    { input: 'ABC', output: 'abc', hidden: true },
    { input: 'a1B2', output: 'A1b2', hidden: true }
  ],
  hints: [ 'For a char c: if it is between a-z subtract 32 to get uppercase; if between A-Z add 32.', 'Append into a StringBuilder and print at the end.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String word = sc.next();\n        StringBuilder out = new StringBuilder();\n        for (int i = 0; i < word.length(); i++) {\n            char c = word.charAt(i);\n            if (c >= \'a\' && c <= \'z\') out.append((char) (c - 32));\n            else if (c >= \'A\' && c <= \'Z\') out.append((char) (c + 32));\n            else out.append(c);\n        }\n        System.out.println(out.toString());\n        sc.close();\n    }\n}',
    explanationEn: 'ASCII arithmetic flips case: lower letters sit 32 above their uppercase twins. Non-letters fall through unchanged.',
    explanationHi: 'ASCII: chhote-bade me 32 ka gap; add/subtract 32 se flip; digits as it is.'
  },
  edgeCases: [], tags: ['strings', 'ascii', 'transform']
});

q({
  id: 'java-strings-l2-03-substring-found', title: 'Hidden Word', level: 2, seq: 11, type: 'coding',
  objective: 'Search with indexOf.', concept: 'indexOf returns -1 when absent; otherwise the start index.',
  statement: 'Read a sentence (one line) and a word (next line, lowercase both). Print  Found  when the word appears inside the sentence, else  Not found .',
  inputFormat: 'Line 1: sentence. Line 2: word.', outputFormat: 'Found or Not found.', constraints: 'sentence <= 200 chars', complexity: 'O(n*m)',
  starterCode: starter('        // sentence.indexOf(word) != -1\n\n'),
  examples: [{ input: 'practice every day\nevery', output: 'Found', explanation: '"every" lives inside the sentence.' }],
  tests: [
    { input: 'practice every day\nevery', output: 'Found', hidden: false },
    { input: 'stay strong\nweak', output: 'Not found', hidden: true },
    { input: 'aaa\naa', output: 'Found', hidden: true }
  ],
  hints: [ 'Next the line with nextLine(), the word with next() — order matters.', 'indexOf != -1 is the found test.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String sentence = sc.nextLine();\n        String word = sc.next();\n        System.out.println(sentence.indexOf(word) != -1 ? "Found" : "Not found");\n        sc.close();\n    }\n}',
    explanationEn: 'indexOf scans for the substring; -1 is the agreed "absent" value.',
    explanationHi: 'indexOf substring dhoondta hai; -1 ka matlab nahi mila.'
  },
  edgeCases: [], tags: ['strings', 'indexof', 'search']
});

q({
  id: 'java-strings-l2-04-words-reversed', title: 'Words Reversed', level: 2, seq: 12, type: 'coding',
  objective: 'Reprint words in reverse order.', concept: 'split on spaces gets words; then join from the end.',
  statement: 'Read one line of 2-8 single-space words. Print the words in reverse order on one line (single spaces).',
  inputFormat: 'One line, 2-8 words.', outputFormat: 'One line reversed.', constraints: 'each word <= 20 chars', complexity: 'O(n)',
  starterCode: starter('        // split(" "), print backwards\n\n'),
  examples: [{ input: 'one two three', output: 'three two one', explanation: 'Order reversed only.' }],
  tests: [
    { input: 'one two three', output: 'three two one', hidden: false },
    { input: 'a b', output: 'b a', hidden: true },
    { input: 'hello java world', output: 'world java hello', hidden: true }
  ],
  hints: [ 'words = line.split(" "); last index is words.length - 1.', 'Join with a single space between words.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String[] words = sc.nextLine().split(" ");\n        StringBuilder out = new StringBuilder();\n        for (int i = words.length - 1; i >= 0; i--) {\n            out.append(words[i]);\n            if (i > 0) out.append(" ");\n        }\n        System.out.println(out.toString());\n        sc.close();\n    }\n}',
    explanationEn: 'split(" ") yields tokens; the backwards walk reassembles in reverse with controlled single spacing.',
    explanationHi: 'split(" ") se words; ulta chalakar single space ke saath jodo.'
  },
  edgeCases: [], tags: ['strings', 'split', 'reverse']
});

q({
  id: 'java-strings-l2-05-char-frequency', title: 'Letter Ledger', level: 2, seq: 13, type: 'coding',
  objective: 'Report every distinct character with its count, in order of first appearance.', concept: '26-array frequency for lowercase letters; seen-order output by scanning the original word again.',
  statement: 'Read one lowercase word (letters a-z only). Print one line per distinct letter in FIRST-APPEARANCE order:\n<char>: <count>\ne.g. banana -> b:1 a:3 n:2',
  inputFormat: 'One lowercase word.', outputFormat: 'Lines of <char>: <count> in first-appearance order.', constraints: '1-100 letters', complexity: 'O(n + 26)',
  starterCode: starter('        // int[26] freq; then second scan for order\n\n'),
  examples: [{ input: 'banana', output: 'b:1\na:3\nn:2', explanation: 'First-seen order preserved.' }],
  tests: [
    { input: 'banana', output: 'b:1\na:3\nn:2', hidden: false },
    { input: 'abc', output: 'a:1\nb:1\nc:1', hidden: true },
    { input: 'aaaa', output: 'a:4', hidden: true }
  ],
  hints: [ 'First pass: freq[c - \'a\']++ for every character.', 'Second pass walking the word again prints each first-seen letter once (skip already-printed). boolean[26] printed flag helps.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String word = sc.next();\n        int[] freq = new int[26];\n        for (int i = 0; i < word.length(); i++) {\n            freq[word.charAt(i) - \'a\']++;\n        }\n        boolean[] printed = new boolean[26];\n        for (int i = 0; i < word.length(); i++) {\n            int idx = word.charAt(i) - \'a\';\n            if (!printed[idx]) {\n                printed[idx] = true;\n                char c = (char) (\'a\' + idx);\n                System.out.println(c + ":" + freq[idx]);\n            }\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'Two clean passes: count everything, then walk the original word to emit letters in the order they first appeared — the printed[] guard stops repeats.',
    explanationHi: 'Pehle sab count; phir word dobara chalakar pehli-baar wale order me print; boolean[] se repeat roko.'
  },
  edgeCases: [], tags: ['strings', 'frequency', 'first-appearance']
});

q({
  id: 'java-strings-l2-06-title-case', title: 'Title Case Line', level: 2, seq: 14, type: 'coding',
  objective: 'Capitalise the first letter of every word.', concept: 'Split, uppercase first char of each token, rejoin.',
  statement: 'Read one line of lowercase words separated by single spaces. Print the same line with every word\u2019s first letter capitalised.',
  inputFormat: 'One line, lowercase words, single spaces.', outputFormat: 'Title-cased line.', constraints: '2-10 words, each 1-20 chars', complexity: 'O(n)',
  starterCode: starter('        // split, upper first char, rebuild\n\n'),
  examples: [{ input: 'java is powerful', output: 'Java Is Powerful', explanation: 'Each word capitalised.' }],
  tests: [
    { input: 'java is powerful', output: 'Java Is Powerful', hidden: false },
    { input: 'go go go', output: 'Go Go Go', hidden: true },
    { input: 'a b', output: 'A B', hidden: true }
  ],
  hints: [ 'For each word: Character.toUpperCase(word.charAt(0)) + word.substring(1).', 'Rebuild with single spaces (mind the separator placement).' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String[] words = sc.nextLine().split(" ");\n        StringBuilder out = new StringBuilder();\n        for (int i = 0; i < words.length; i++) {\n            out.append(Character.toUpperCase(words[i].charAt(0))).append(words[i].substring(1));\n            if (i < words.length - 1) out.append(" ");\n        }\n        System.out.println(out.toString());\n        sc.close();\n    }\n}',
    explanationEn: 'Split-transform-rejoin is the standard pipeline for per-word text fixes.',
    explanationHi: 'Split karo, har word ka pehla akshar bada karo, single space se jodo.'
  },
  edgeCases: [], tags: ['strings', 'title-case', 'split']
});

q({
  id: 'java-strings-l2-07-anagram', title: 'Anagram Judge', level: 2, seq: 15, type: 'coding',
  objective: 'Detect anagrams via letter counts.', concept: 'Two words are anagrams when their 26-slot frequency arrays match.',
  statement: 'Read two lowercase words (one per line, equal length). Print  Anagram  when one rearranges into the other, else  Not .',
  inputFormat: 'Two lines, one word each.', outputFormat: 'Anagram or Not.', constraints: '1-50 letters each, equal lengths', complexity: 'O(n)',
  starterCode: starter('        // freq[26] both words, compare arrays\n\n'),
  examples: [{ input: 'listen\nsilent', output: 'Anagram', explanation: 'Same letters, same counts.' }],
  tests: [
    { input: 'listen\nsilent', output: 'Anagram', hidden: false },
    { input: 'java\nvasi', output: 'Not', hidden: true },
    { input: 'abc\nabc', output: 'Anagram', hidden: true }
  ],
  hints: [ 'Increment for word 1, decrement for word 2 — all-zero at the end means anagram.', 'Arrays.equals(gA, gB) also works after counting both.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String w1 = sc.next();\n        String w2 = sc.next();\n        if (w1.length() != w2.length()) {\n            System.out.println("Not");\n        } else {\n            int[] freq = new int[26];\n            for (int i = 0; i < w1.length(); i++) freq[w1.charAt(i) - \'a\']++;\n            for (int i = 0; i < w2.length(); i++) freq[w2.charAt(i) - \'a\']--;\n            boolean ok = true;\n            for (int f : freq) if (f != 0) ok = false;\n            System.out.println(ok ? "Anagram" : "Not");\n        }\n        sc.close();\n    }\n}',
    explanationEn: '+1/-1 counting makes every matched letter cancel; any leftover means imbalance.',
    explanationHi: 'Ek word pe count++, dusre pe count--; sab zero = anagram.'
  },
  edgeCases: [], tags: ['strings', 'anagram', 'frequency']
});

q({
  id: 'java-strings-l3-01-strip-vowels', title: 'Consonant Filter', level: 3, seq: 16, type: 'coding',
  objective: 'Filter characters while building output.', concept: 'Copy only non-vowel letters into the result.',
  statement: 'Read one lowercase line (letters and spaces). Remove every vowel (aeiou) and print the rest exactly (spaces kept).',
  inputFormat: 'One line.', outputFormat: 'The vowel-free line.', constraints: '1-150 chars', complexity: 'O(n)',
  starterCode: starter('        // append only non-vowels; spaces pass\n\n'),
  examples: [{ input: 'java practice pads', output: 'jv prctc pds', explanation: 'All vowels removed, spacing intact.' }],
  tests: [
    { input: 'java practice pads', output: 'jv prctc pds', hidden: false },
    { input: 'aeiou', output: '', hidden: true },
    { input: 'xyz', output: 'xyz', hidden: true }
  ],
  hints: [ 'isVowel helper condition on each char; spaces simply append.', 'Empty output is valid — print nothing when everything is a vowel.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String line = sc.nextLine();\n        StringBuilder out = new StringBuilder();\n        for (int i = 0; i < line.length(); i++) {\n            char c = line.charAt(i);\n            if (c != \'a\' && c != \'e\' && c != \'i\' && c != \'o\' && c != \'u\') out.append(c);\n        }\n        System.out.println(out.toString());\n        sc.close();\n    }\n}',
    explanationEn: 'Copy-filter: only characters failing the vowel test reach the builder; whitespace is just another non-vowel.',
    explanationHi: 'Vowel skip karo, baaki sab (spaces samet) jodo.'
  },
  edgeCases: [], tags: ['strings', 'filter', 'builder']
});

q({
  id: 'java-strings-l3-02-longest-word', title: 'Longest Word Hunt', level: 3, seq: 17, type: 'coding',
  objective: 'Track the best candidate while scanning tokens.', concept: 'Single pass comparing each word\u2019s length against the current champion.',
  statement: 'Read one line of 2-10 single-space words. Print the LONGEST word; if several tie, print the FIRST longest.',
  inputFormat: 'One line of words.', outputFormat: 'One word.', constraints: 'each word 1-25 chars', complexity: 'O(n)',
  starterCode: starter('        // track best + bestLen in one pass\n\n'),
  examples: [{ input: 'code logic power', output: 'logic', explanation: 'Tie 5,5 -> keep first: logic (power comes later).' }],
  tests: [
    { input: 'code logic power', output: 'logic', hidden: false },
    { input: 'aa bb cc ddd', output: 'ddd', hidden: true },
    { input: 'one', output: 'one', hidden: true }
  ],
  hints: [ 'Strict > comparison keeps the FIRST of equal-length rivals.', 'Update champion only when strictly longer.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String[] words = sc.nextLine().split(" ");\n        String best = "";\n        for (String w : words) {\n            if (w.length() > best.length()) best = w;\n        }\n        System.out.println(best);\n        sc.close();\n    }\n}',
    explanationEn: 'Strictly-greater keeps the earliest of ties — the champion is replaced only by a strict improvement.',
    explanationHi: 'Strict > se pehla tie-survivor hi champion rehta hai.'
  },
  edgeCases: [], tags: ['strings', 'max-tracking']
});

q({
  id: 'java-strings-l3-03-run-length', title: 'Run-Length Squeeze', level: 3, seq: 18, type: 'coding',
  objective: 'Compress repetitions.', concept: 'aaabb -> a3b2: count runs as you walk the word.',
  statement: 'Read one lowercase word (1-200 letters). Print its run-length encoding: for each run of identical letters, letter followed by its run count, concatenated (e.g. aaabbc -> a3b2c1). Single letters still print count 1.',
  inputFormat: 'One word.', outputFormat: 'One compressed string.', constraints: 'as stated', complexity: 'O(n)',
  starterCode: starter('        // walk; count run; flush letter+count\n\n'),
  examples: [{ input: 'aaabbc', output: 'a3b2c1', explanation: 'Runs of 3,2,1.' }],
  tests: [
    { input: 'aaabbc', output: 'a3b2c1', hidden: false },
    { input: 'abcd', output: 'a1b1c1d1', hidden: true },
    { input: 'z', output: 'z1', hidden: true }
  ],
  hints: [ 'When the char changes (or string ends), append char + count and reset count.', 'Remember to flush the FINAL run after the loop.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String w = sc.next();\n        StringBuilder out = new StringBuilder();\n        int run = 1;\n        for (int i = 1; i < w.length(); i++) {\n            if (w.charAt(i) == w.charAt(i - 1)) {\n                run++;\n            } else {\n                out.append(w.charAt(i - 1)).append(run);\n                run = 1;\n            }\n        }\n        out.append(w.charAt(w.length() - 1)).append(run);\n        System.out.println(out.toString());\n        sc.close();\n    }\n}',
    explanationEn: 'Compare neighbours: sameness grows the run; a change flushes char+count. The loop must end with one final flush (classic off-by-one trap).',
    explanationHi: 'Aage-wala char same? count badhao; alag? letter+count flush karo. Loop ke baad LAST run flush karna mat bhoolo.'
  },
  edgeCases: [], tags: ['strings', 'run-length', 'encoding']
});

q({
  id: 'java-strings-l3-04-word-inner-reverse', title: 'Flip Every Word In Place', level: 3, seq: 19, type: 'coding',
  objective: 'Reverse each word but keep order.', concept: 'Split, reverse each token, join with spaces.',
  statement: 'Read one line of 1-8 single-space words. Print the same word ORDER but every word reversed ("abc def" -> "cba fed").',
  inputFormat: 'One line of words.', outputFormat: 'One line.', constraints: 'each word 1-15 letters', complexity: 'O(n)',
  starterCode: starter('        // split; reverse each token; join\n\n'),
  examples: [{ input: 'abc def', output: 'cba fed', explanation: 'Per-word reversal, order unchanged.' }],
  tests: [
    { input: 'abc def', output: 'cba fed', hidden: false },
    { input: 'hello world', output: 'olleh dlrow', hidden: true },
    { input: 'single', output: 'elgnis', hidden: true }
  ],
  hints: [ 'Reuse the reverse-word build; apply per token.', 'Print with single spaces exactly between results.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String[] words = sc.nextLine().split(" ");\n        StringBuilder out = new StringBuilder();\n        for (int i = 0; i < words.length; i++) {\n            String w = words[i];\n            for (int j = w.length() - 1; j >= 0; j--) out.append(w.charAt(j));\n            if (i < words.length - 1) out.append(" ");\n        }\n        System.out.println(out.toString());\n        sc.close();\n    }\n}',
    explanationEn: 'Two loops with different jobs: outer over tokens preserving order, inner over characters reversing each.',
    explanationHi: 'Bahar loop words par (order same), andar loop har word ko ulta.'
  },
  edgeCases: [], tags: ['strings', 'reverse', 'split']
});

q({
  id: 'java-strings-l3-05-cipher-shift', title: 'Caesar Shift +3', level: 3, seq: 20, type: 'coding',
  objective: 'Map every letter forward by 3 with wraparound.', concept: '(c - \'a\' + 3) % 26 + \'a\' — the classic modular cipher.',
  statement: 'Read one lowercase word (letters only). Print it with every letter shifted 3 positions forward, wrapping: xyz -> abc.',
  inputFormat: 'One word.', outputFormat: 'The shifted word.', constraints: '1-100 letters', complexity: 'O(n)',
  starterCode: starter('        // letter index math with %26\n\n'),
  examples: [{ input: 'abc', output: 'def', explanation: 'a->d, b->e, c->f.' }],
  tests: [
    { input: 'abc', output: 'def', hidden: false },
    { input: 'xyz', output: 'abc', hidden: true },
    { input: 'zap', output: 'cds', hidden: true }
  ],
  hints: [ 'Convert to 0-25 index: c - \'a\'.', 'Add 3, wrap with % 26, convert back with + \'a\'.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String word = sc.next();\n        StringBuilder out = new StringBuilder();\n        for (int i = 0; i < word.length(); i++) {\n            char c = word.charAt(i);\n            out.append((char) ((c - \'a\' + 3) % 26 + \'a\'));\n        }\n        System.out.println(out.toString());\n        sc.close();\n    }\n}',
    explanationEn: 'Index-math normalises letters to 0-25, shift wraps with modulo, and char arithmetic returns to letter space.',
    explanationHi: 'Index me convert (c-\'a\'), +3, %26 wrap, wapas letter.'
  },
  edgeCases: [], tags: ['strings', 'cipher', 'modulo']
});

/* ---------- emit ---------- */
const data = {
  language: 'java',
  topic: { id: 'java-strings', name: 'Strings', description: 'Indexing, comparison, searching, building and transforming text with String, StringBuilder, split and char arithmetic.', sort_order: 4 },
  questions
};
const out = path.join(__dirname, '..', 'java', 'strings.json');
fs.writeFileSync(out, JSON.stringify(data, null, 1));
const counts = {};
questions.forEach((x) => { counts[x.level] = (counts[x.level] || 0) + 1; });
console.log('WROTE', out, '| questions:', questions.length, '| by level:', JSON.stringify(counts));