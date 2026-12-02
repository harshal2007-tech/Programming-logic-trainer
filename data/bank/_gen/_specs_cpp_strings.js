'use strict';
/* cpp-strings specs — C++ topic 9 of 14 (20 q: L1 x8, L2 x7, L3 x5).
   Duplicate check vs java/strings (Length, Upper/Lower Mirror, Middle,
   Vowel Presence, Count Letter, Which Comes First, Mirror Word, Palindrome,
   Vowel/Consonant Split, Case Flipper, Hidden Word, Words Reversed, Letter
   Ledger, Title Case, Anagram, Consonant Filter, Longest Word, Run-Length
   Squeeze, Flip Every Word, Caesar +3) and python/strings (Middle,
   Upper/Lower, Count Character, Fragment Inside, Swap Ends, Initials, Words
   On One Line, Dash-Joined Copies, Slice Window, Every Second Backwards,
   Replace Every X, Word Order Flipped, Count Then Mask, Cap Each Word,
   Surname Shout, Palindrome Note, Vowel Tally, Last/First, Snake To Camel,
   Half Rotation). Fresh C++ STRING tasks: greeting concatenation, front/back,
   counting upper/lower, counting digits, removing spaces, swapping adjacent
   characters, pluralisation, first-letter capitalisation, substring
   occurrence counting, all positions of a character, email masking, acronym
   building with stringstream, alternating case, isogram checks, longest
   common prefix, run-length decoding, camel-to-snake conversion, identifier
   validation, CSV integer parsing and pangram checks. Code uses endl. */

module.exports = {
  language: 'cpp',
  topic: {
    id: 'cpp-strings',
    name: 'Strings',
    description: 'C++ std::string work: size and indexing, front/back, concatenation, substr, find, character classification, case conversion, stringstream tokenising, parsing with stoi and building transformed strings.',
    sort_order: 9,
  },
  questions: [
    {
      id: 'cpp-strings-l1-01-greeting',
      title: 'Greeting Builder',
      level: 1,
      seq: 1,
      type: 'coding',
      objective: 'Concatenate two string inputs.',
      concept: 'std::string supports + for concatenation and can be printed directly.',
      statement: `Read a first name and a last name. Print:
Hello, <first> <last>!`,
      inputFormat: 'Two words separated by a space.',
      outputFormat: 'One greeting line.',
      constraints: '1-20 letters per name',
      complexity: 'O(length)',
      starterBody: `    string first, last;
    cin >> first >> last;

    /* TODO: print Hello, first last! */`,
      examples: [
        { input: 'Ada Lovelace', output: 'Hello, Ada Lovelace!', explanation: 'The names are joined with a space.' },
      ],
      tests: [
        { input: 'Ada Lovelace', output: 'Hello, Ada Lovelace!', hidden: false },
        { input: 'Alan Turing', output: 'Hello, Alan Turing!', hidden: true },
        { input: 'Grace Hopper', output: 'Hello, Grace Hopper!', hidden: true },
        { input: 'Linus Torvalds', output: 'Hello, Linus Torvalds!', hidden: true },
      ],
      hints: [
        `Build the message with + between the parts.`,
        `Remember the comma after Hello and the exclamation mark at the end.`,
        `Print the whole result once with endl.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string first, last;
    cin >> first >> last;

    cout << "Hello, " << first << " " << last << "!" << endl;

    return 0;
}
`,
        explanationEn: 'Stream insertion can join several strings and literals without an intermediate variable.',
        explanationHi: 'stream insertion kai strings aur literals ko bina intermediate variable join karta.',
      },
      edgeCases: [],
      tags: ['cpp', 'strings'],
    },
    {
      id: 'cpp-strings-l1-02-first-last-char',
      title: 'First And Last Character',
      level: 1,
      seq: 2,
      type: 'coding',
      objective: 'Access the ends of a string.',
      concept: 'front() and back() read the first and last characters safely.',
      statement: `Read one word. Print its first and last characters:
First: <char> Last: <char>`,
      inputFormat: 'One word.',
      outputFormat: 'One First/Last line.',
      constraints: '1-50 characters',
      complexity: 'O(1)',
      starterBody: `    string word;
    cin >> word;

    /* TODO: print word.front() and word.back() */`,
      examples: [
        { input: 'hello', output: 'First: h Last: o', explanation: 'The word starts at h and ends at o.' },
      ],
      tests: [
        { input: 'hello', output: 'First: h Last: o', hidden: false },
        { input: 'A', output: 'First: A Last: A', hidden: true },
        { input: 'code', output: 'First: c Last: e', hidden: true },
        { input: 'xyz', output: 'First: x Last: z', hidden: true },
      ],
      hints: [
        `word[0] also works, but front() states the intent.`,
        `back() is the last character, at index size() - 1.`,
        `A one-character word has the same first and last character.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string word;
    cin >> word;

    cout << "First: " << word.front() << " Last: " << word.back() << endl;

    return 0;
}
`,
        explanationEn: 'front and back are clearer than repeating size() arithmetic.',
        explanationHi: 'front aur back size() arithmetic repeat karne se saaf hain.',
      },
      edgeCases: [],
      tags: ['cpp', 'strings'],
    },
    {
      id: 'cpp-strings-l1-03-case-count',
      title: 'Upper And Lower Count',
      level: 1,
      seq: 3,
      type: 'coding',
      objective: 'Classify characters with cctype.',
      concept: 'isupper and islower test case without manual ASCII ranges.',
      statement: `Read one word. Count uppercase and lowercase letters:
Upper: <count> Lower: <count>`,
      inputFormat: 'One word of letters.',
      outputFormat: 'One Upper/Lower line.',
      constraints: '1-50 letters',
      complexity: 'O(length)',
      starterCode: `#include <iostream>
#include <string>
#include <cctype>
using namespace std;

int main() {
    string word;
    cin >> word;

    /* TODO: count isupper and islower characters */

    return 0;
}
`,
      examples: [
        { input: 'Hello', output: 'Upper: 1 Lower: 4', explanation: 'Only the H is uppercase.' },
      ],
      tests: [
        { input: 'Hello', output: 'Upper: 1 Lower: 4', hidden: false },
        { input: 'ABC', output: 'Upper: 3 Lower: 0', hidden: true },
        { input: 'abc', output: 'Upper: 0 Lower: 3', hidden: true },
        { input: 'MiXeD', output: 'Upper: 3 Lower: 2', hidden: true },
      ],
      hints: [
        `Include cctype for isupper and islower.`,
        `Loop over every character.`,
        `Use two separate counters.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
#include <cctype>
using namespace std;

int main() {
    string word;
    cin >> word;

    int upper = 0;
    int lower = 0;
    for (size_t i = 0; i < word.size(); ++i) {
        if (isupper(word[i])) {
            upper++;
        } else if (islower(word[i])) {
            lower++;
        }
    }

    cout << "Upper: " << upper << " Lower: " << lower << endl;

    return 0;
}
`,
        explanationEn: 'The cctype predicates keep the code readable and portable.',
        explanationHi: 'cctype predicates code ko readable aur portable rakhte.',
      },
      edgeCases: [],
      tags: ['cpp', 'strings', 'chars'],
    },
    {
      id: 'cpp-strings-l1-04-digit-count',
      title: 'Digit Count',
      level: 1,
      seq: 4,
      type: 'coding',
      objective: 'Count digits inside a string.',
      concept: 'isdigit identifies characters between zero and nine.',
      statement: `Read one word that may contain letters and digits. Count the digit characters:
Digits: <count>`,
      inputFormat: 'One word.',
      outputFormat: 'One Digits: line.',
      constraints: '1-50 characters',
      complexity: 'O(length)',
      starterCode: `#include <iostream>
#include <string>
#include <cctype>
using namespace std;

int main() {
    string text;
    cin >> text;

    /* TODO: count characters where isdigit is true */

    return 0;
}
`,
      examples: [
        { input: 'abc123', output: 'Digits: 3', explanation: 'The last three characters are digits.' },
      ],
      tests: [
        { input: 'abc123', output: 'Digits: 3', hidden: false },
        { input: '2026', output: 'Digits: 4', hidden: true },
        { input: 'hello', output: 'Digits: 0', hidden: true },
        { input: 'a1b2c3d4', output: 'Digits: 4', hidden: true },
      ],
      hints: [
        `isdigit returns a nonzero value for 0-9.`,
        `Count only characters, not numeric values.`,
        `A string with no digits prints zero.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
#include <cctype>
using namespace std;

int main() {
    string text;
    cin >> text;

    int count = 0;
    for (size_t i = 0; i < text.size(); ++i) {
        if (isdigit(text[i])) {
            count++;
        }
    }

    cout << "Digits: " << count << endl;

    return 0;
}
`,
        explanationEn: 'Digit characters are still characters; cctype is the right tool.',
        explanationHi: 'digit characters bhi characters hain; cctype sahi tool hai.',
      },
      edgeCases: [],
      tags: ['cpp', 'strings', 'chars'],
    },
    {
      id: 'cpp-strings-l1-05-remove-spaces',
      title: 'Remove Spaces',
      level: 1,
      seq: 5,
      type: 'coding',
      objective: 'Filter characters while preserving order.',
      concept: 'Build a new string containing every character except spaces.',
      statement: `Read one full line. Remove every space and print:
Result: <text>`,
      inputFormat: 'One line of text.',
      outputFormat: 'One Result: line.',
      constraints: '1-100 characters',
      complexity: 'O(length)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string line;
    getline(cin, line);

    /* TODO: append every character that is not a space */

    return 0;
}
`,
      examples: [
        { input: 'a b c', output: 'Result: abc', explanation: 'The spaces are dropped and the letters close up.' },
      ],
      tests: [
        { input: 'a b c', output: 'Result: abc', hidden: false },
        { input: ' hello world ', output: 'Result: helloworld', hidden: true },
        { input: 'no-spaces', output: 'Result: no-spaces', hidden: true },
        { input: '  a  b  ', output: 'Result: ab', hidden: true },
      ],
      hints: [
        `Use getline so spaces are actually read.`,
        `Compare each character with a space literal.`,
        `Append kept characters to a new string.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string line;
    getline(cin, line);

    string result;
    for (size_t i = 0; i < line.size(); ++i) {
        if (line[i] != ' ') {
            result += line[i];
        }
    }

    cout << "Result: " << result << endl;

    return 0;
}
`,
        explanationEn: 'Filtering into a new string is simpler than erasing from the original while iterating.',
        explanationHi: 'nayi string me filter karna original se erase karne se simple hai.',
      },
      edgeCases: [],
      tags: ['cpp', 'strings', 'getline'],
    },
    {
      id: 'cpp-strings-l1-06-swap-adjacent',
      title: 'Swap Adjacent Pairs',
      level: 1,
      seq: 6,
      type: 'coding',
      objective: 'Swap neighbouring characters in place.',
      concept: 'Advance by two and exchange positions i and i + 1.',
      statement: `Read one word. Swap each adjacent pair of characters (0 with 1, 2 with 3, and so on). If the length is odd, the final character stays in place:
Result: <word>`,
      inputFormat: 'One word.',
      outputFormat: 'One Result: line.',
      constraints: '1-50 characters',
      complexity: 'O(length)',
      starterCode: `#include <iostream>
#include <string>
#include <algorithm>
using namespace std;

int main() {
    string word;
    cin >> word;

    /* TODO: loop i += 2 while i + 1 < size; swap word[i] and word[i+1] */

    return 0;
}
`,
      examples: [
        { input: 'abcdef', output: 'Result: badcfe', explanation: 'Each pair is exchanged.' },
      ],
      tests: [
        { input: 'abcdef', output: 'Result: badcfe', hidden: false },
        { input: 'hello', output: 'Result: ehllo', hidden: true },
        { input: 'abc', output: 'Result: bac', hidden: true },
        { input: 'a', output: 'Result: a', hidden: true },
      ],
      hints: [
        `Step the loop by two.`,
        `Only swap when i + 1 is still in range.`,
        `std::swap exchanges the two characters.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
#include <algorithm>
using namespace std;

int main() {
    string word;
    cin >> word;

    for (size_t i = 0; i + 1 < word.size(); i += 2) {
        swap(word[i], word[i + 1]);
    }

    cout << "Result: " << word << endl;

    return 0;
}
`,
        explanationEn: 'The loop condition protects the odd-length tail automatically.',
        explanationHi: 'loop condition odd-length tail ko automatically protect karti.',
      },
      edgeCases: [],
      tags: ['cpp', 'strings'],
    },
    {
      id: 'cpp-strings-l1-07-pluralize',
      title: 'Pluralize',
      level: 1,
      seq: 7,
      type: 'coding',
      objective: 'Apply suffix rules with substr and back.',
      concept: 'English plurals need es after s/x/z/ch/sh, ies after consonant-y, and s otherwise.',
      statement: `Read one lowercase noun. Print its plural:
Plural: <word>

Rules:
- words ending in s, x, z, ch or sh add es
- words ending in a consonant plus y replace y with ies
- words ending in a vowel plus y just add s
- everything else adds s`,
      inputFormat: 'One lowercase word.',
      outputFormat: 'One Plural: line.',
      constraints: '1-30 lowercase letters',
      complexity: 'O(length)',
      starterBody: `    string word;
    cin >> word;

    /* TODO: inspect the ending and build the plural */`,
      examples: [
        { input: 'city', output: 'Plural: cities', explanation: 'A consonant before y becomes ies.' },
      ],
      tests: [
        { input: 'cat', output: 'Plural: cats', hidden: false },
        { input: 'bus', output: 'Plural: buses', hidden: true },
        { input: 'box', output: 'Plural: boxes', hidden: true },
        { input: 'city', output: 'Plural: cities', hidden: true },
        { input: 'toy', output: 'Plural: toys', hidden: true },
        { input: 'church', output: 'Plural: churches', hidden: true },
      ],
      hints: [
        `Check the two-character endings ch and sh with substr.`,
        `For y, inspect the character before it.`,
        `Vowels are a, e, i, o and u.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string word;
    cin >> word;

    string plural;
    string ending = word.size() >= 2 ? word.substr(word.size() - 2) : "";

    if (ending == "ch" || ending == "sh") {
        plural = word + "es";
    } else if (word.back() == 'y' && word.size() >= 2) {
        char before = word[word.size() - 2];
        bool vowel = (before == 'a' || before == 'e' || before == 'i' || before == 'o' || before == 'u');
        if (vowel) {
            plural = word + "s";
        } else {
            plural = word.substr(0, word.size() - 1) + "ies";
        }
    } else if (word.back() == 's' || word.back() == 'x' || word.back() == 'z') {
        plural = word + "es";
    } else {
        plural = word + "s";
    }

    cout << "Plural: " << plural << endl;

    return 0;
}
`,
        explanationEn: 'The two-character endings must be checked before the single-character ones.',
        explanationHi: 'do-character endings single-character se pehle check karne padte.',
      },
      edgeCases: [],
      tags: ['cpp', 'strings'],
    },
    {
      id: 'cpp-strings-l1-08-capitalize-first',
      title: 'Capitalize First',
      level: 1,
      seq: 8,
      type: 'coding',
      objective: 'Modify just the first character of a line.',
      concept: 'A lowercase letter becomes uppercase by subtracting 32 from its ASCII code.',
      statement: `Read one full line. Capitalize only its first character and leave the rest unchanged:
Result: <line>

If the first character is not a lowercase letter, leave it alone.`,
      inputFormat: 'One line of text.',
      outputFormat: 'One Result: line.',
      constraints: '1-100 characters',
      complexity: 'O(length)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string line;
    getline(cin, line);

    /* TODO: if the first char is a-z, subtract 32 */

    return 0;
}
`,
      examples: [
        { input: 'hello world', output: 'Result: Hello world', explanation: 'Only the h is capitalised.' },
      ],
      tests: [
        { input: 'hello world', output: 'Result: Hello world', hidden: false },
        { input: 'java is fun', output: 'Result: Java is fun', hidden: true },
        { input: 'a', output: 'Result: A', hidden: true },
        { input: '123abc', output: 'Result: 123abc', hidden: true },
      ],
      hints: [
        `Check line[0] before changing it.`,
        `Lowercase letters are between a and z.`,
        `Only the first index is touched.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string line;
    getline(cin, line);

    if (!line.empty() && line[0] >= 'a' && line[0] <= 'z') {
        line[0] = char(line[0] - 32);
    }

    cout << "Result: " << line << endl;

    return 0;
}
`,
        explanationEn: 'Restricting the change to index zero is why the rest of the sentence stays intact.',
        explanationHi: 'sirf index zero badalne se baaki sentence intact rehta.',
      },
      edgeCases: [],
      tags: ['cpp', 'strings', 'getline'],
    },
    {
      id: 'cpp-strings-l2-01-substring-count',
      title: 'Substring Occurrences',
      level: 2,
      seq: 9,
      type: 'coding',
      objective: 'Count non-overlapping matches with find.',
      concept: 'After a match, advance the search position by the pattern length to avoid overlap.',
      statement: `Read a text word and a pattern (two words). Count the non-overlapping occurrences of the pattern:
Count: <value>`,
      inputFormat: 'Two words separated by a space.',
      outputFormat: 'One Count: line.',
      constraints: '1 <= pattern length <= text length <= 100',
      complexity: 'O(text * pattern)',
      starterBody: `    string text, pattern;
    cin >> text >> pattern;

    /* TODO: find from pos; on match count++ and pos += pattern.size() */`,
      examples: [
        { input: 'aaaa aa', output: 'Count: 2', explanation: 'Two non-overlapping pairs fit in four letters.' },
      ],
      tests: [
        { input: 'aaaa aa', output: 'Count: 2', hidden: false },
        { input: 'banana ana', output: 'Count: 1', hidden: true },
        { input: 'hello l', output: 'Count: 2', hidden: true },
        { input: 'abcabcabc abc', output: 'Count: 3', hidden: true },
      ],
      hints: [
        `text.find(pattern, pos) returns npos when there is no match.`,
        `After a match, move pos past the whole pattern.`,
        `Do not advance by one or banana/ana would count twice.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string text, pattern;
    cin >> text >> pattern;

    int count = 0;
    size_t pos = 0;
    while ((pos = text.find(pattern, pos)) != string::npos) {
        count++;
        pos += pattern.size();
    }

    cout << "Count: " << count << endl;

    return 0;
}
`,
        explanationEn: 'Advancing by the pattern size is the definition of non-overlapping counting.',
        explanationHi: 'pattern size se aage badhna hi non-overlapping counting hai.',
      },
      edgeCases: [],
      tags: ['cpp', 'strings', 'find'],
    },
    {
      id: 'cpp-strings-l2-02-character-positions',
      title: 'Character Positions',
      level: 2,
      seq: 10,
      type: 'coding',
      objective: 'Report every index where a character occurs.',
      concept: 'A linear scan collects positions in increasing order without any sorting.',
      statement: `Read a word and a character. Print every zero-based position of that character separated by spaces:
Positions: 1 3 5

Print Positions: None when it never appears.`,
      inputFormat: 'A word and a character separated by a space.',
      outputFormat: 'One Positions: line.',
      constraints: '1 <= word length <= 100',
      complexity: 'O(length)',
      starterBody: `    string word;
    char target;
    cin >> word >> target;

    /* TODO: scan indices; print matches; track whether any were found */`,
      examples: [
        { input: 'banana a', output: 'Positions: 1 3 5', explanation: 'The letter a appears at three indices.' },
      ],
      tests: [
        { input: 'banana a', output: 'Positions: 1 3 5', hidden: false },
        { input: 'hello z', output: 'Positions: None', hidden: true },
        { input: 'aaa a', output: 'Positions: 0 1 2', hidden: true },
        { input: 'abc b', output: 'Positions: 1', hidden: true },
      ],
      hints: [
        `Use a boolean found flag.`,
        `Index i is a match when word[i] == target.`,
        `Print a space before every position except the first.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string word;
    char target;
    cin >> word >> target;

    bool found = false;
    cout << "Positions:";
    for (size_t i = 0; i < word.size(); ++i) {
        if (word[i] == target) {
            cout << " " << i;
            found = true;
        }
    }
    if (!found) {
        cout << " None";
    }
    cout << endl;

    return 0;
}
`,
        explanationEn: 'Collecting during a left-to-right scan keeps positions naturally sorted.',
        explanationHi: 'left-to-right scan me collect karne se positions naturally sorted rehti.',
      },
      edgeCases: [],
      tags: ['cpp', 'strings', 'find'],
    },
    {
      id: 'cpp-strings-l2-03-mask-email',
      title: 'Mask Email',
      level: 2,
      seq: 11,
      type: 'coding',
      objective: 'Use find and substr to split a string.',
      concept: 'Everything before @ is the local part; everything from @ onward is preserved.',
      statement: `Read an email address. Keep the first two characters of the local part, replace every remaining local character with a star, and keep the domain:
Masked: al***@example.com

If the local part is shorter than two characters, keep it as it is.`,
      inputFormat: 'One email address without spaces.',
      outputFormat: 'One Masked: line.',
      constraints: '1-100 characters; contains exactly one @',
      complexity: 'O(length)',
      starterBody: `    string email;
    cin >> email;

    /* TODO: split at '@'; mask local characters after the first two */`,
      examples: [
        { input: 'alice@example.com', output: 'Masked: al***@example.com', explanation: 'Three letters are hidden after al.' },
      ],
      tests: [
        { input: 'alice@example.com', output: 'Masked: al***@example.com', hidden: false },
        { input: 'bob@x.com', output: 'Masked: bo*@x.com', hidden: true },
        { input: 'a@b.com', output: 'Masked: a@b.com', hidden: true },
        { input: 'longname@site.org', output: 'Masked: lo******@site.org', hidden: true },
      ],
      hints: [
        `Find the @ position with email.find('@').`,
        `The domain part includes the @.`,
        `Build the stars with string(count, '*').`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string email;
    cin >> email;

    size_t at = email.find('@');
    string local = email.substr(0, at);
    string domain = email.substr(at);

    size_t keep = local.size() > 2 ? 2 : local.size();
    string masked = local.substr(0, keep);
    if (local.size() > keep) {
        masked += string(local.size() - keep, '*');
    }

    cout << "Masked: " << masked << domain << endl;

    return 0;
}
`,
        explanationEn: 'Splitting once at @ avoids fragile character-by-character parsing.',
        explanationHi: '@ par ek split fragile character-by-character parsing se bachata.',
      },
      edgeCases: [],
      tags: ['cpp', 'strings', 'substr'],
    },
    {
      id: 'cpp-strings-l2-04-acronym',
      title: 'Acronym Builder',
      level: 2,
      seq: 12,
      type: 'coding',
      objective: 'Tokenise a line with stringstream.',
      concept: 'stringstream extracts whitespace-separated words; the first letter of each forms the acronym.',
      statement: `Read one full line of words. Build an acronym from the first letter of each word and print it in uppercase:
Acronym: PNG`,
      inputFormat: 'One line of words.',
      outputFormat: 'One Acronym: line.',
      constraints: '1-10 words; letters only',
      complexity: 'O(length)',
      starterCode: `#include <iostream>
#include <string>
#include <sstream>
#include <cctype>
using namespace std;

int main() {
    string line;
    getline(cin, line);

    /* TODO: stringstream >> word; append toupper(word[0]) */

    return 0;
}
`,
      examples: [
        { input: 'portable network graphics', output: 'Acronym: PNG', explanation: 'The initials spell PNG.' },
      ],
      tests: [
        { input: 'portable network graphics', output: 'Acronym: PNG', hidden: false },
        { input: 'application programming interface', output: 'Acronym: API', hidden: true },
        { input: 'hello', output: 'Acronym: H', hidden: true },
        { input: 'as soon as possible', output: 'Acronym: ASAP', hidden: true },
      ],
      hints: [
        `getline reads the whole line including spaces.`,
        `stringstream turns the line into word-by-word extraction.`,
        `toupper converts the first letter before appending.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
#include <sstream>
#include <cctype>
using namespace std;

int main() {
    string line;
    getline(cin, line);

    string acronym;
    stringstream ss(line);
    string word;
    while (ss >> word) {
        acronym += char(toupper(word[0]));
    }

    cout << "Acronym: " << acronym << endl;

    return 0;
}
`,
        explanationEn: 'stringstream is the standard C++ way to split on whitespace without manual index work.',
        explanationHi: 'stringstream whitespace split ka standard C++ tarika hai; manual index nahi.',
      },
      edgeCases: [],
      tags: ['cpp', 'strings', 'stringstream'],
    },
    {
      id: 'cpp-strings-l2-05-alternating-case',
      title: 'Alternating Case',
      level: 2,
      seq: 13,
      type: 'coding',
      objective: 'Transform case using index parity.',
      concept: 'Even indices become uppercase and odd indices become lowercase.',
      statement: `Read one word. Make characters at even zero-based indices uppercase and characters at odd indices lowercase:
Result: <word>`,
      inputFormat: 'One word of letters.',
      outputFormat: 'One Result: line.',
      constraints: '1-50 letters',
      complexity: 'O(length)',
      starterCode: `#include <iostream>
#include <string>
#include <cctype>
using namespace std;

int main() {
    string word;
    cin >> word;

    /* TODO: even index -> toupper; odd index -> tolower */

    return 0;
}
`,
      examples: [
        { input: 'hello', output: 'Result: HeLlO', explanation: 'Uppercase letters land on indices zero, two and four.' },
      ],
      tests: [
        { input: 'hello', output: 'Result: HeLlO', hidden: false },
        { input: 'abcdef', output: 'Result: AbCdEf', hidden: true },
        { input: 'ABC', output: 'Result: AbC', hidden: true },
        { input: 'a', output: 'Result: A', hidden: true },
      ],
      hints: [
        `Use i % 2 to choose the conversion.`,
        `toupper and tolower return int, so cast back to char.`,
        `Assign the converted character back into the string.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
#include <cctype>
using namespace std;

int main() {
    string word;
    cin >> word;

    for (size_t i = 0; i < word.size(); ++i) {
        if (i % 2 == 0) {
            word[i] = char(toupper(word[i]));
        } else {
            word[i] = char(tolower(word[i]));
        }
    }

    cout << "Result: " << word << endl;

    return 0;
}
`,
        explanationEn: 'Index parity gives the alternation without any extra state variable.',
        explanationHi: 'index parity alternation deti hai; extra state variable nahi.',
      },
      edgeCases: [],
      tags: ['cpp', 'strings', 'chars'],
    },
    {
      id: 'cpp-strings-l2-06-isogram',
      title: 'Isogram Check',
      level: 2,
      seq: 14,
      type: 'coding',
      objective: 'Detect repeated letters with a seen table.',
      concept: 'An isogram has no repeated letters, so a boolean table of 26 slots is enough.',
      statement: `Read one lowercase word. Print:
Result: Isogram
or
Result: Not isogram

An isogram contains no repeated letters.`,
      inputFormat: 'One lowercase word.',
      outputFormat: 'One Result: line.',
      constraints: '1-50 lowercase letters',
      complexity: 'O(length)',
      starterBody: `    string word;
    cin >> word;

    /* TODO: bool seen[26]; mark word[i] - 'a'; reject repeats */`,
      examples: [
        { input: 'lumberjacks', output: 'Result: Isogram', explanation: 'Every letter appears at most once.' },
      ],
      tests: [
        { input: 'lumberjacks', output: 'Result: Isogram', hidden: false },
        { input: 'hello', output: 'Result: Not isogram', hidden: true },
        { input: 'abc', output: 'Result: Isogram', hidden: true },
        { input: 'aabc', output: 'Result: Not isogram', hidden: true },
      ],
      hints: [
        `Map a letter to an index with word[i] - 'a'.`,
        `If the slot is already true, the word is not an isogram.`,
        `Stop at the first repeat.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string word;
    cin >> word;

    bool seen[26] = {false};
    bool isogram = true;
    for (size_t i = 0; i < word.size(); ++i) {
        int index = word[i] - 'a';
        if (seen[index]) {
            isogram = false;
            break;
        }
        seen[index] = true;
    }

    cout << "Result: " << (isogram ? "Isogram" : "Not isogram") << endl;

    return 0;
}
`,
        explanationEn: 'A fixed 26-slot table is both fast and small for lowercase letters.',
        explanationHi: 'lowercase letters ke liye 26-slot table fast aur chhoti hai.',
      },
      edgeCases: [],
      tags: ['cpp', 'strings'],
    },
    {
      id: 'cpp-strings-l2-07-common-prefix',
      title: 'Longest Common Prefix',
      level: 2,
      seq: 15,
      type: 'coding',
      objective: 'Compare two strings until they diverge.',
      concept: 'Only indices below both lengths can match, so the loop bound is the shorter length.',
      statement: `Read two words. Print their longest common prefix:
Prefix: <prefix>

Print Prefix: None when they share no starting character.`,
      inputFormat: 'Two words separated by a space.',
      outputFormat: 'One Prefix: line.',
      constraints: '1-50 characters each',
      complexity: 'O(min lengths)',
      starterBody: `    string a, b;
    cin >> a >> b;

    /* TODO: compare while i is below both sizes and characters match */`,
      examples: [
        { input: 'flower flow', output: 'Prefix: flow', explanation: 'Flow is the shared beginning.' },
      ],
      tests: [
        { input: 'flower flow', output: 'Prefix: flow', hidden: false },
        { input: 'abc xyz', output: 'Prefix: None', hidden: true },
        { input: 'interview internet', output: 'Prefix: inter', hidden: true },
        { input: 'a a', output: 'Prefix: a', hidden: true },
      ],
      hints: [
        `Find the shorter length first.`,
        `Stop at the first mismatching character.`,
        `Use substr(0, i) to take the matched part.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string a, b;
    cin >> a >> b;

    size_t limit = a.size() < b.size() ? a.size() : b.size();
    size_t i = 0;
    while (i < limit && a[i] == b[i]) {
        i++;
    }

    if (i == 0) {
        cout << "Prefix: None" << endl;
    } else {
        cout << "Prefix: " << a.substr(0, i) << endl;
    }

    return 0;
}
`,
        explanationEn: 'The first mismatch is exactly where the common prefix ends.',
        explanationHi: 'pehla mismatch hi common prefix ka end hai.',
      },
      edgeCases: [],
      tags: ['cpp', 'strings', 'substr'],
    },
    {
      id: 'cpp-strings-l3-01-rle-decode',
      title: 'Run-Length Decode',
      level: 3,
      seq: 16,
      type: 'coding',
      objective: 'Parse count-letter pairs into repeated output.',
      concept: 'Accumulate consecutive digits into a count, then emit that many copies of the following letter.',
      statement: `Read a run-length encoded string of count-letter pairs, such as 3a2b1c. Expand it:
Result: aaabbc

Counts can have more than one digit.`,
      inputFormat: 'One encoded string of digits and lowercase letters.',
      outputFormat: 'One Result: line.',
      constraints: '1-100 characters; counts between 1 and 99',
      complexity: 'O(expanded length)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string encoded;
    cin >> encoded;

    /* TODO: accumulate digits; on a letter append count copies */

    return 0;
}
`,
      examples: [
        { input: '3a2b1c', output: 'Result: aaabbc', explanation: 'Three a, two b, one c.' },
      ],
      tests: [
        { input: '3a2b1c', output: 'Result: aaabbc', hidden: false },
        { input: '1z', output: 'Result: z', hidden: true },
        { input: '10a', output: 'Result: aaaaaaaaaa', hidden: true },
        { input: '2a3b2c', output: 'Result: aabbbcc', hidden: true },
      ],
      hints: [
        `Keep the current count in an integer starting at zero.`,
        `For a digit, count = count * 10 + (ch - '0').`,
        `For a letter, append string(count, ch) and reset count.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string encoded;
    cin >> encoded;

    string result;
    int count = 0;
    for (size_t i = 0; i < encoded.size(); ++i) {
        char ch = encoded[i];
        if (ch >= '0' && ch <= '9') {
            count = count * 10 + (ch - '0');
        } else {
            result += string(count, ch);
            count = 0;
        }
    }

    cout << "Result: " << result << endl;

    return 0;
}
`,
        explanationEn: 'The digit accumulator is what allows counts like ten to span two characters.',
        explanationHi: 'digit accumulator hi das jaisi counts ko do characters me handle karta.',
      },
      edgeCases: [],
      tags: ['cpp', 'strings', 'parsing'],
    },
    {
      id: 'cpp-strings-l3-02-camel-to-snake',
      title: 'Camel To Snake',
      level: 3,
      seq: 17,
      type: 'coding',
      objective: 'Insert separators before uppercase letters.',
      concept: 'Each uppercase letter marks a word boundary in lowerCamelCase.',
      statement: `Read a lowerCamelCase word. Convert it to snake_case:
Result: my_variable_name

Insert an underscore before every uppercase letter and lowercase it.`,
      inputFormat: 'One lowerCamelCase word.',
      outputFormat: 'One Result: line.',
      constraints: '1-50 letters; starts lowercase; uppercase letters are single',
      complexity: 'O(length)',
      starterCode: `#include <iostream>
#include <string>
#include <cctype>
using namespace std;

int main() {
    string word;
    cin >> word;

    /* TODO: append '_' and the lowercased char for uppercase letters */

    return 0;
}
`,
      examples: [
        { input: 'camelCase', output: 'Result: camel_case', explanation: 'The C starts a new word.' },
      ],
      tests: [
        { input: 'camelCase', output: 'Result: camel_case', hidden: false },
        { input: 'myVariableName', output: 'Result: my_variable_name', hidden: true },
        { input: 'hello', output: 'Result: hello', hidden: true },
        { input: 'aB', output: 'Result: a_b', hidden: true },
      ],
      hints: [
        `Check isupper for each character.`,
        `Uppercase letters become an underscore plus tolower(ch).`,
        `Lowercase letters are appended unchanged.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
#include <cctype>
using namespace std;

int main() {
    string word;
    cin >> word;

    string result;
    for (size_t i = 0; i < word.size(); ++i) {
        char ch = word[i];
        if (isupper(ch)) {
            result += '_';
            result += char(tolower(ch));
        } else {
            result += ch;
        }
    }

    cout << "Result: " << result << endl;

    return 0;
}
`,
        explanationEn: 'Word boundaries in camel case are exactly the uppercase characters.',
        explanationHi: 'camel case me word boundaries uppercase characters hi hain.',
      },
      edgeCases: [],
      tags: ['cpp', 'strings', 'chars'],
    },
    {
      id: 'cpp-strings-l3-03-identifier-validation',
      title: 'Identifier Validation',
      level: 3,
      seq: 18,
      type: 'coding',
      objective: 'Check character classes position by position.',
      concept: 'The first character must be a letter or underscore; later ones may also be digits.',
      statement: `Read one word. Print whether it is a valid C++ identifier:
Result: Valid
or
Result: Invalid

Rules: the first character is a letter or underscore; every later character is a letter, digit or underscore.`,
      inputFormat: 'One word without spaces.',
      outputFormat: 'One Result: line.',
      constraints: '1-50 characters',
      complexity: 'O(length)',
      starterCode: `#include <iostream>
#include <string>
#include <cctype>
using namespace std;

int main() {
    string word;
    cin >> word;

    /* TODO: validate the first character, then the rest */

    return 0;
}
`,
      examples: [
        { input: 'myVar', output: 'Result: Valid', explanation: 'It starts with a letter and uses only identifier characters.' },
      ],
      tests: [
        { input: 'myVar', output: 'Result: Valid', hidden: false },
        { input: '_temp1', output: 'Result: Valid', hidden: true },
        { input: '1abc', output: 'Result: Invalid', hidden: true },
        { input: 'my-var', output: 'Result: Invalid', hidden: true },
        { input: 'hello', output: 'Result: Valid', hidden: true },
      ],
      hints: [
        `isalpha and isdigit come from cctype.`,
        `The underscore is a valid identifier character everywhere.`,
        `Reject immediately on the first invalid character.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
#include <cctype>
using namespace std;

int main() {
    string word;
    cin >> word;

    bool valid = true;
    for (size_t i = 0; i < word.size(); ++i) {
        char ch = word[i];
        bool first = (i == 0);
        bool ok = isalpha(ch) || ch == '_';
        if (!first) {
            ok = ok || isdigit(ch);
        }
        if (!ok) {
            valid = false;
            break;
        }
    }

    cout << "Result: " << (valid ? "Valid" : "Invalid") << endl;

    return 0;
}
`,
        explanationEn: 'The extra digit rule applies only after the first character.',
        explanationHi: 'extra digit rule sirf pehle character ke baad lagta.',
      },
      edgeCases: [],
      tags: ['cpp', 'strings', 'validation'],
    },
    {
      id: 'cpp-strings-l3-04-csv-sum',
      title: 'CSV Integer Sum',
      level: 3,
      seq: 19,
      type: 'coding',
      objective: 'Tokenise comma-separated values and parse integers.',
      concept: 'getline with a delimiter splits the line; stoi converts each token.',
      statement: `Read one line of comma-separated integers, which may be negative. Print their sum:
Sum: <value>`,
      inputFormat: 'One line such as 1,-2,3.',
      outputFormat: 'One Sum: line.',
      constraints: '1-20 values; |values| <= 10000',
      complexity: 'O(line length)',
      starterCode: `#include <iostream>
#include <string>
#include <sstream>
using namespace std;

int main() {
    string line;
    getline(cin, line);

    /* TODO: stringstream + getline(ss, token, ','); stoi each token */

    return 0;
}
`,
      examples: [
        { input: '1,2,3', output: 'Sum: 6', explanation: 'Three comma-separated values add to six.' },
      ],
      tests: [
        { input: '1,2,3', output: 'Sum: 6', hidden: false },
        { input: '10,-5,2', output: 'Sum: 7', hidden: true },
        { input: '7', output: 'Sum: 7', hidden: true },
        { input: '-1,-2,-3', output: 'Sum: -6', hidden: true },
      ],
      hints: [
        `Create a stringstream from the line.`,
        `getline(ss, token, ',') yields one token at a time.`,
        `stoi handles an optional minus sign.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
#include <sstream>
using namespace std;

int main() {
    string line;
    getline(cin, line);

    int sum = 0;
    stringstream ss(line);
    string token;
    while (getline(ss, token, ',')) {
        sum += stoi(token);
    }

    cout << "Sum: " << sum << endl;

    return 0;
}
`,
        explanationEn: 'Delimiter-aware getline is much safer than splitting by hand.',
        explanationHi: 'delimiter-aware getline manually split karne se kaafi safe hai.',
      },
      edgeCases: [],
      tags: ['cpp', 'strings', 'parsing'],
    },
    {
      id: 'cpp-strings-l3-05-pangram',
      title: 'Pangram Check',
      level: 3,
      seq: 20,
      type: 'coding',
      objective: 'Track letter coverage across a sentence.',
      concept: 'A pangram uses all 26 letters; a boolean table records which ones have appeared.',
      statement: `Read one full line. Print whether it contains every letter of the alphabet at least once, ignoring case:
Result: Pangram
or
Result: Not pangram`,
      inputFormat: 'One line of text.',
      outputFormat: 'One Result: line.',
      constraints: '1-200 characters',
      complexity: 'O(length)',
      starterCode: `#include <iostream>
#include <string>
#include <cctype>
using namespace std;

int main() {
    string line;
    getline(cin, line);

    /* TODO: mark seen[tolower(ch) - 'a'] for letters; then require all 26 */

    return 0;
}
`,
      examples: [
        { input: 'the quick brown fox jumps over the lazy dog', output: 'Result: Pangram', explanation: 'The sentence uses every letter at least once.' },
      ],
      tests: [
        { input: 'the quick brown fox jumps over the lazy dog', output: 'Result: Pangram', hidden: false },
        { input: 'hello world', output: 'Result: Not pangram', hidden: true },
        { input: 'abcdefghijklmnopqrstuvwxyz', output: 'Result: Pangram', hidden: true },
        { input: 'The five boxing wizards jump quickly', output: 'Result: Pangram', hidden: true },
      ],
      hints: [
        `Ignore non-letters and case.`,
        `The index for a letter is tolower(ch) - 'a'.`,
        `After the scan, all 26 slots must be true.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
#include <cctype>
using namespace std;

int main() {
    string line;
    getline(cin, line);

    bool seen[26] = {false};
    for (size_t i = 0; i < line.size(); ++i) {
        char ch = line[i];
        if (isalpha(ch)) {
            seen[tolower(ch) - 'a'] = true;
        }
    }

    bool pangram = true;
    for (int i = 0; i < 26; ++i) {
        if (!seen[i]) {
            pangram = false;
            break;
        }
    }

    cout << "Result: " << (pangram ? "Pangram" : "Not pangram") << endl;

    return 0;
}
`,
        explanationEn: 'The second loop turns 26 independent flags into one yes/no answer.',
        explanationHi: 'doosra loop 26 flags ko ek yes/no answer banata.',
      },
      edgeCases: [],
      tags: ['cpp', 'strings', 'frequency'],
    },
  ],
};
