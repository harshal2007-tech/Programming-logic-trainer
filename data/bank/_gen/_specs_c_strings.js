'use strict';
/* c-strings specs — C topic 10 of 12 (20 q: L1 x8, L2 x7, L3 x5).
   Duplicate check vs java/strings (How Long, Upper/Lower Mirror, Middle
   Character, Has Vowel, Count the Letter, Which Comes First, Mirror the
   Word, Palindrome, Vowels/Consonants Split, Case Flipper, Hidden Word,
   Words Reversed, Letter Ledger, Title Case, Anagram, Consonant Filter,
   Longest Word, Run-Length, Flip Every Word, Caesar) and python/strings
   (Middle Character, Upper And Lower, Count The Character, Fragment Inside,
   Swap The Ends, Two Initials, Words On One Line, Dash-Joined Copies, Slice
   Window, Every Second Backwards, Replace Every X, Word Order Flipped, Count
   Then Mask, Cap Each Word, Surname Shout, Palindrome Note, Vowel Tally,
   Last First, Snake To Camel, Half Rotation). This deck teaches C STRING
   MECHANICS with fresh tasks: first/last characters, the null terminator
   value, capitalizing only the first letter, fgets full-line input, space
   counting and removal, strcmp equality, length comparison, strcpy/strcat,
   ctype.h category counting, word counting, first/all positions with char
   search, squeezing spaces, case-insensitive equality, acronyms, a 256-slot
   seen table, ordered deduplication, strstr pattern counting, longest common
   prefix with %.*s and rotation checks on a doubled string. */

module.exports = {
  language: 'c',
  topic: {
    id: 'c-strings',
    name: 'Strings & Character Arrays',
    description: 'C strings from the ground up: nul termination, strlen and indexing, fgets line input, manual capitalization, space counting and removal, strcmp equality, strcpy and strcat, ctype.h character classes, word counting, character search positions, running-space squeezing, case-insensitive comparison, acronyms, uniqueness tables, ordered deduplication, strstr occurrence counting, longest common prefix printing and rotation detection.',
    sort_order: 10,
  },
  questions: [
    {
      id: 'c-strings-l1-01-first-last-char',
      title: 'First And Last Char',
      level: 1,
      seq: 1,
      type: 'coding',
      objective: 'Index the ends of a C string.',
      concept: 'The first character is s[0]; the last is s[strlen(s) - 1], not s[len].',
      statement: `Read one word. Print its first and last characters:
First: <char> Last: <char>

Example: apple prints First: a Last: e.`,
      inputFormat: 'One word.',
      outputFormat: 'One First/Last line.',
      constraints: '1-63 letters',
      complexity: 'O(n)',
      starterBody: '    char w[64];\n    scanf("%63s", w);\n\n    /* TODO: use strlen to find the last index */\n',
      examples: [
        { input: 'apple', output: 'First: a Last: e', explanation: 'The last index is length minus one.' },
      ],
      tests: [
        { input: 'apple', output: 'First: a Last: e', hidden: false },
        { input: 'z', output: 'First: z Last: z', hidden: true },
        { input: 'hello', output: 'First: h Last: o', hidden: true },
        { input: 'ab', output: 'First: a Last: b', hidden: true },
      ],
      hints: [
        '#include <string.h> for strlen.',
        'The last character lives at index len - 1.',
        'A one-character word has the same first and last letter.',
      ],
      solution: {
        code: '#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    char w[64];\n    scanf("%63s", w);\n\n    int len = (int)strlen(w);\n    printf("First: %c Last: %c\\n", w[0], w[len - 1]);\n\n    return 0;\n}\n',
        explanationEn: 'Strings are arrays: indexing is O(1), but finding the end costs a scan.',
        explanationHi: 'string array hai; pehla seedha, aakhri ke liye length.',
      },
      edgeCases: [],
      tags: ['strings', 'indexing'],
    },
    {
      id: 'c-strings-l1-02-null-code',
      title: 'Null Code',
      level: 1,
      seq: 2,
      type: 'coding',
      objective: 'Inspect the string terminator directly.',
      concept: 'Every C string ends with a nul byte; its ASCII value is 0 and it is not counted in the length.',
      statement: `Read one word. Print its length and the integer code of the character stored just after the last letter.

Output: Len: <n> Code: <code>

Example: apple prints Len: 5 Code: 0.`,
      inputFormat: 'One word.',
      outputFormat: 'One Len/Code line.',
      constraints: '1-63 letters',
      complexity: 'O(n)',
      starterBody: '    char w[64];\n    scanf("%63s", w);\n\n    /* TODO: len = strlen; w[len] is the terminator */\n',
      examples: [
        { input: 'apple', output: 'Len: 5 Code: 0', explanation: 'The terminator sits at index five.' },
      ],
      tests: [
        { input: 'apple', output: 'Len: 5 Code: 0', hidden: false },
        { input: 'a', output: 'Len: 1 Code: 0', hidden: true },
        { input: 'hello', output: 'Len: 5 Code: 0', hidden: true },
        { input: 'abcdef', output: 'Len: 6 Code: 0', hidden: true },
      ],
      hints: [
        'strlen counts characters BEFORE the terminator.',
        'w[len] is the nul byte, printed with %d as 0.',
        'Do not confuse the character zero with the digit zero.',
      ],
      solution: {
        code: '#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    char w[64];\n    scanf("%63s", w);\n\n    int len = (int)strlen(w);\n    printf("Len: %d Code: %d\\n", len, (int)w[len]);\n\n    return 0;\n}\n',
        explanationEn: 'The nul byte is the sentinel that makes every string function know where to stop.',
        explanationHi: 'nul byte hi rukne ka ishara; length isse pehle tak.',
      },
      edgeCases: [],
      tags: ['strings', 'terminator'],
    },
    {
      id: 'c-strings-l1-03-capitalize-first',
      title: 'Capitalize First',
      level: 1,
      seq: 3,
      type: 'coding',
      objective: 'Modify one character in a mutable array.',
      concept: 'Lowercase letters differ from uppercase by 32; only the first character is adjusted.',
      statement: `Read one lowercase word. Capitalize ONLY the first letter and print the result.

Example: apple prints Apple; z prints Z; hello prints Hello.`,
      inputFormat: 'One lowercase word.',
      outputFormat: 'One line.',
      constraints: '1-63 letters a-z',
      complexity: 'O(n)',
      starterBody: '    char w[64];\n    scanf("%63s", w);\n\n    /* TODO: if w[0] is lowercase, subtract 32 */\n',
      examples: [
        { input: 'apple', output: 'Apple', explanation: 'Only the first letter changes.' },
      ],
      tests: [
        { input: 'apple', output: 'Apple', hidden: false },
        { input: 'z', output: 'Z', hidden: true },
        { input: 'hello', output: 'Hello', hidden: true },
        { input: 'banana', output: 'Banana', hidden: true },
      ],
      hints: [
        'The gap between a and A is 32 in ASCII.',
        'Guard the change: only lowercase letters need adjusting.',
        'Print the modified array with %s.',
      ],
      solution: {
        code: '#include <stdio.h>\n\nint main(void) {\n    char w[64];\n    scanf("%63s", w);\n\n    if (w[0] >= \'a\' && w[0] <= \'z\') {\n        w[0] = (char)(w[0] - 32);\n    }\n\n    printf("%s\\n", w);\n\n    return 0;\n}\n',
        explanationEn: 'Char arrays are mutable; w[0] = ... edits the stored string in place.',
        explanationHi: 'char array badal sakta; w[0] seedha edit.',
      },
      edgeCases: [],
      tags: ['strings', 'chars'],
    },
    {
      id: 'c-strings-l1-04-count-spaces',
      title: 'Count Spaces',
      level: 1,
      seq: 4,
      type: 'coding',
      objective: 'Read a whole line with fgets.',
      concept: 'scanf %s stops at whitespace; fgets keeps spaces, so line analysis needs fgets.',
      statement: `Read one full line of text (it may contain spaces). Count how many space characters it has.

Output: Spaces: <count>

Example: hello world -> Spaces: 1; a b c -> Spaces: 2.`,
      inputFormat: 'One line of text.',
      outputFormat: 'One Spaces: line.',
      constraints: '0-120 characters, no tabs',
      complexity: 'O(n)',
      starterBody: '    char line[128];\n    fgets(line, sizeof(line), stdin);\n\n    /* TODO: strip the newline, count \' \' characters */\n',
      examples: [
        { input: 'hello world', output: 'Spaces: 1', explanation: 'One space separates the words.' },
      ],
      tests: [
        { input: 'hello world', output: 'Spaces: 1', hidden: false },
        { input: 'a b c', output: 'Spaces: 2', hidden: true },
        { input: 'nospaces', output: 'Spaces: 0', hidden: true },
        { input: '  two  ', output: 'Spaces: 4', hidden: true },
      ],
      hints: [
        'fgets stores the newline if it fits; strip it before counting.',
        'Compare each character to the space literal.',
        'Leading and trailing spaces count too.',
      ],
      solution: {
        code: '#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    char line[128];\n    fgets(line, sizeof(line), stdin);\n\n    int len = (int)strlen(line);\n    if (len > 0 && line[len - 1] == \'\\n\') {\n        line[len - 1] = 0;\n    }\n\n    int count = 0;\n    for (int i = 0; line[i] != 0; i++) {\n        if (line[i] == \' \') count++;\n    }\n\n    printf("Spaces: %d\\n", count);\n\n    return 0;\n}\n',
        explanationEn: 'Line input and token input are different tools; fgets is the one that keeps spaces.',
        explanationHi: 'poori line ke liye fgets; spaces bache rehte.',
      },
      edgeCases: [],
      tags: ['strings', 'fgets'],
    },
    {
      id: 'c-strings-l1-05-remove-spaces',
      title: 'Remove Spaces',
      level: 1,
      seq: 5,
      type: 'coding',
      objective: 'Filter characters into an output string.',
      concept: 'Copy every non-space character forward; the result is a shorter valid string.',
      statement: `Read one full line of text. Print it with all space characters removed.

Example: hello world -> helloworld; a b c -> abc.`,
      inputFormat: 'One line of text.',
      outputFormat: 'One line with no spaces.',
      constraints: '0-120 characters, no tabs',
      complexity: 'O(n)',
      starterBody: '    char line[128];\n    fgets(line, sizeof(line), stdin);\n\n    /* TODO: print only characters that are not spaces */\n',
      examples: [
        { input: 'hello world', output: 'helloworld', explanation: 'The two words join directly.' },
      ],
      tests: [
        { input: 'hello world', output: 'helloworld', hidden: false },
        { input: 'a b c', output: 'abc', hidden: true },
        { input: 'nospaces', output: 'nospaces', hidden: true },
        { input: '  x  ', output: 'x', hidden: true },
      ],
      hints: [
        'You do not need a second array: print as you scan.',
        'Skip the space literal and print everything else.',
        'The newline at the end is printed once after the scan.',
      ],
      solution: {
        code: '#include <stdio.h>\n\nint main(void) {\n    char line[128];\n    fgets(line, sizeof(line), stdin);\n\n    for (int i = 0; line[i] != 0; i++) {\n        if (line[i] != \' \' && line[i] != \'\\n\') {\n            printf("%c", line[i]);\n        }\n    }\n    printf("\\n");\n\n    return 0;\n}\n',
        explanationEn: 'A filter is a scan plus a conditional print; no intermediate storage required.',
        explanationHi: 'space chhod do, baaki chhaap do.',
      },
      edgeCases: [],
      tags: ['strings', 'filter'],
    },
    {
      id: 'c-strings-l1-06-same-word',
      title: 'Same Word',
      level: 1,
      seq: 6,
      type: 'coding',
      objective: 'Compare strings with strcmp.',
      concept: '== compares addresses in C; strcmp returns 0 only when the contents match exactly.',
      statement: `Read two words. Print Same when they are exactly equal, otherwise Different.

Example: cat cat -> Same; cat Cat -> Different.`,
      inputFormat: 'Two words separated by a space.',
      outputFormat: 'One word: Same or Different.',
      constraints: '1-63 letters each',
      complexity: 'O(n)',
      starterBody: '    char a[64], b[64];\n    scanf("%63s %63s", a, b);\n\n    /* TODO: strcmp(a, b) == 0 means equal */\n',
      examples: [
        { input: 'cat cat', output: 'Same', explanation: 'Identical contents.' },
      ],
      tests: [
        { input: 'cat cat', output: 'Same', hidden: false },
        { input: 'cat Cat', output: 'Different', hidden: true },
        { input: 'a b', output: 'Different', hidden: true },
        { input: 'hello hello', output: 'Same', hidden: true },
      ],
      hints: [
        'Include <string.h>.',
        'strcmp returns zero for equality, not one.',
        'Comparison is case-sensitive.',
      ],
      solution: {
        code: '#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    char a[64], b[64];\n    scanf("%63s %63s", a, b);\n\n    if (strcmp(a, b) == 0) {\n        printf("Same\\n");\n    } else {\n        printf("Different\\n");\n    }\n\n    return 0;\n}\n',
        explanationEn: 'C strings are arrays, so content equality needs strcmp rather than ==.',
        explanationHi: 'array ka == address compare karta; content ke liye strcmp.',
      },
      edgeCases: [],
      tags: ['strings', 'strcmp'],
    },
    {
      id: 'c-strings-l1-07-longer-word',
      title: 'Longer Word',
      level: 1,
      seq: 7,
      type: 'coding',
      objective: 'Compare string lengths.',
      concept: 'strlen gives each length; compare the numbers and print the winning word.',
      statement: `Read two words. Print the longer one, or Same length when they tie.

Output: Longer: <word>   or   Same length

Example: apple pie -> Longer: apple; cat dog -> Same length.`,
      inputFormat: 'Two words separated by a space.',
      outputFormat: 'One line.',
      constraints: '1-63 letters each',
      complexity: 'O(n)',
      starterBody: '    char a[64], b[64];\n    scanf("%63s %63s", a, b);\n\n    /* TODO: compare strlen(a) and strlen(b) */\n',
      examples: [
        { input: 'apple pie', output: 'Longer: apple', explanation: 'Five letters beat three.' },
      ],
      tests: [
        { input: 'apple pie', output: 'Longer: apple', hidden: false },
        { input: 'cat dog', output: 'Same length', hidden: true },
        { input: 'a abc', output: 'Longer: abc', hidden: true },
        { input: 'hello world', output: 'Same length', hidden: true },
      ],
      hints: [
        'Store both lengths so you do not call strlen repeatedly.',
        'Use if / else if / else for the three cases.',
        'Equal lengths print Same length, not a word.',
      ],
      solution: {
        code: '#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    char a[64], b[64];\n    scanf("%63s %63s", a, b);\n\n    int la = (int)strlen(a);\n    int lb = (int)strlen(b);\n\n    if (la > lb) {\n        printf("Longer: %s\\n", a);\n    } else if (lb > la) {\n        printf("Longer: %s\\n", b);\n    } else {\n        printf("Same length\\n");\n    }\n\n    return 0;\n}\n',
        explanationEn: 'Lengths are numbers; comparing them is cheaper than comparing characters.',
        explanationHi: 'lambai number hai; number compare karo.',
      },
      edgeCases: [],
      tags: ['strings', 'strlen'],
    },
    {
      id: 'c-strings-l1-08-copy-append',
      title: 'Copy And Append',
      level: 1,
      seq: 8,
      type: 'coding',
      objective: 'Use strcpy and strcat into a buffer.',
      concept: 'strcpy copies the source including its terminator; strcat then appends from the destination terminator.',
      statement: `Read one word. Copy it into a larger buffer, append an exclamation mark, and print:
Copy: <result>

Example: apple prints Copy: apple!`,
      inputFormat: 'One word.',
      outputFormat: 'One Copy: line.',
      constraints: '1-63 letters; buffer can hold 127',
      complexity: 'O(n)',
      starterBody: '    char w[64];\n    char buf[128];\n    scanf("%63s", w);\n\n    /* TODO: strcpy then strcat */\n',
      examples: [
        { input: 'apple', output: 'Copy: apple!', explanation: 'The copy gains one character.' },
      ],
      tests: [
        { input: 'apple', output: 'Copy: apple!', hidden: false },
        { input: 'a', output: 'Copy: a!', hidden: true },
        { input: 'hello', output: 'Copy: hello!', hidden: true },
        { input: 'z', output: 'Copy: z!', hidden: true },
      ],
      hints: [
        'The destination must already have room for source plus terminator.',
        'strcpy(buf, w) makes buf an independent copy.',
        'strcat(buf, "!") appends at buf\'s current end.',
      ],
      solution: {
        code: '#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    char w[64];\n    char buf[128];\n    scanf("%63s", w);\n\n    strcpy(buf, w);\n    strcat(buf, "!");\n\n    printf("Copy: %s\\n", buf);\n\n    return 0;\n}\n',
        explanationEn: 'Copy functions manage the terminator for you; that is why the buffer must be large enough.',
        explanationHi: 'strcpy terminator bhi copy karta; buffer bada rakho.',
      },
      edgeCases: [],
      tags: ['strings', 'strcpy'],
    },
    {
      id: 'c-strings-l2-01-character-census',
      title: 'Character Census',
      level: 2,
      seq: 9,
      type: 'coding',
      objective: 'Classify characters with ctype.h.',
      concept: 'isupper, islower and isdigit classify characters without hard-coding ranges.',
      statement: `Read one full line. Count uppercase letters, lowercase letters and digits (ignore spaces and punctuation).

Output: Upper: <u> Lower: <l> Digits: <d>

Example: Hello World 123 -> Upper: 2 Lower: 8 Digits: 3.`,
      inputFormat: 'One line of text.',
      outputFormat: 'One Upper/Lower/Digits line.',
      constraints: '0-120 characters',
      complexity: 'O(n)',
      starterBody: '    char line[128];\n    fgets(line, sizeof(line), stdin);\n\n    /* TODO: ctype.h classification counters */\n',
      examples: [
        { input: 'Hello World 123', output: 'Upper: 2 Lower: 8 Digits: 3', explanation: 'Two capitals, eight lowercase letters, three digits.' },
      ],
      tests: [
        { input: 'Hello World 123', output: 'Upper: 2 Lower: 8 Digits: 3', hidden: false },
        { input: 'abc', output: 'Upper: 0 Lower: 3 Digits: 0', hidden: true },
        { input: 'ABC123', output: 'Upper: 3 Lower: 0 Digits: 3', hidden: true },
        { input: 'a1B2', output: 'Upper: 1 Lower: 1 Digits: 2', hidden: true },
      ],
      hints: [
        '#include <ctype.h> for the classifiers.',
        'ctype functions take an int; cast the char.',
        'Spaces and punctuation are counted by none of the three.',
      ],
      solution: {
        code: '#include <stdio.h>\n#include <ctype.h>\n\nint main(void) {\n    char line[128];\n    fgets(line, sizeof(line), stdin);\n\n    int upper = 0, lower = 0, digits = 0;\n    for (int i = 0; line[i] != 0; i++) {\n        unsigned char c = (unsigned char)line[i];\n        if (isupper(c)) upper++;\n        else if (islower(c)) lower++;\n        else if (isdigit(c)) digits++;\n    }\n\n    printf("Upper: %d Lower: %d Digits: %d\\n", upper, lower, digits);\n\n    return 0;\n}\n',
        explanationEn: 'Category functions beat hand-written ranges: they express intent and handle locale rules.',
        explanationHi: 'ctype se seedha category; ranges likhne ki zaroorat nahi.',
      },
      edgeCases: [],
      tags: ['strings', 'ctype'],
    },
    {
      id: 'c-strings-l2-02-word-count',
      title: 'Word Count',
      level: 2,
      seq: 10,
      type: 'coding',
      objective: 'Count words by counting separators.',
      concept: 'With single spaces and no leading/trailing spaces, words equal spaces plus one.',
      statement: `Read one full line of words separated by single spaces (no leading or trailing spaces). Count the words.

Output: Words: <count>

Example: hello world -> Words: 2.`,
      inputFormat: 'One line of text.',
      outputFormat: 'One Words: line.',
      constraints: '1-120 characters; single spaces; no leading/trailing spaces',
      complexity: 'O(n)',
      starterBody: '    char line[128];\n    fgets(line, sizeof(line), stdin);\n\n    /* TODO: count spaces, then add one */\n',
      examples: [
        { input: 'hello world', output: 'Words: 2', explanation: 'One space means two words.' },
      ],
      tests: [
        { input: 'hello world', output: 'Words: 2', hidden: false },
        { input: 'one', output: 'Words: 1', hidden: true },
        { input: 'a b c d', output: 'Words: 4', hidden: true },
        { input: 'the quick brown fox', output: 'Words: 4', hidden: true },
      ],
      hints: [
        'Initialize the count at 1 because a non-empty line has at least one word.',
        'Every space starts a new word under these constraints.',
        'Strip the newline first so it cannot be mistaken for data.',
      ],
      solution: {
        code: '#include <stdio.h>\n\nint main(void) {\n    char line[128];\n    fgets(line, sizeof(line), stdin);\n\n    int words = 1;\n    for (int i = 0; line[i] != 0; i++) {\n        if (line[i] == \' \') words++;\n    }\n\n    printf("Words: %d\\n", words);\n\n    return 0;\n}\n',
        explanationEn: 'Counting separators is simpler than counting word starts while the format is this strict.',
        explanationHi: 'space gino aur ek jod do; simple format ka fayda.',
      },
      edgeCases: [],
      tags: ['strings', 'words'],
    },
    {
      id: 'c-strings-l2-03-find-char',
      title: 'Find Char',
      level: 2,
      seq: 11,
      type: 'coding',
      objective: 'Locate the first occurrence of a character.',
      concept: 'Scan until the character matches or the terminator is reached; report the index or -1.',
      statement: `Read a word and a target character. Print the index of the first occurrence, or -1 if absent.

Output: Index: <i>

Example: banana a -> Index: 1; banana z -> Index: -1.`,
      inputFormat: 'A word and a character separated by a space.',
      outputFormat: 'One Index: line.',
      constraints: '1-63 letters; any character',
      complexity: 'O(n)',
      starterBody: '    char w[64], target;\n    scanf("%63s %c", w, &target);\n\n    /* TODO: scan for the first match */\n',
      examples: [
        { input: 'banana a', output: 'Index: 1', explanation: 'The first a is at index one.' },
      ],
      tests: [
        { input: 'banana a', output: 'Index: 1', hidden: false },
        { input: 'banana z', output: 'Index: -1', hidden: true },
        { input: 'a a', output: 'Index: 0', hidden: true },
        { input: 'hello l', output: 'Index: 2', hidden: true },
      ],
      hints: [
        'Start the answer at -1 and break when you find a match.',
        'The loop should stop at the nul terminator even if the character is absent.',
        'Index zero is a valid answer, so -1 is the only absent marker.',
      ],
      solution: {
        code: '#include <stdio.h>\n\nint main(void) {\n    char w[64], target;\n    scanf("%63s %c", w, &target);\n\n    int index = -1;\n    for (int i = 0; w[i] != 0; i++) {\n        if (w[i] == target) {\n            index = i;\n            break;\n        }\n    }\n\n    printf("Index: %d\\n", index);\n\n    return 0;\n}\n',
        explanationEn: 'A sentinel-based scan is the manual version of strchr.',
        explanationHi: 'strchr ka manual roop: mila to index, warna -1.',
      },
      edgeCases: [],
      tags: ['strings', 'search'],
    },
    {
      id: 'c-strings-l2-04-all-positions',
      title: 'All Positions',
      level: 2,
      seq: 12,
      type: 'coding',
      objective: 'Collect every matching position.',
      concept: 'The scan never breaks; each match appends its index, and a count guards the spaces.',
      statement: `Read a word and a target character. Print every index where it appears, separated by single spaces. If it never appears, print None.

Example: banana a -> 1 3 5; banana z -> None.`,
      inputFormat: 'A word and a character separated by a space.',
      outputFormat: 'One line of indexes, or None.',
      constraints: '1-63 letters; any character',
      complexity: 'O(n)',
      starterBody: '    char w[64], target;\n    scanf("%63s %c", w, &target);\n\n    /* TODO: print all matching indexes, None if empty */\n',
      examples: [
        { input: 'banana a', output: '1 3 5', explanation: 'Three a characters.' },
      ],
      tests: [
        { input: 'banana a', output: '1 3 5', hidden: false },
        { input: 'banana z', output: 'None', hidden: true },
        { input: 'aaa a', output: '0 1 2', hidden: true },
        { input: 'abc b', output: '1', hidden: true },
      ],
      hints: [
        'Use a counter to know whether this is the first printed index.',
        'Do not break on a match - keep scanning.',
        'After the loop, print None only when the counter is still zero.',
      ],
      solution: {
        code: '#include <stdio.h>\n\nint main(void) {\n    char w[64], target;\n    scanf("%63s %c", w, &target);\n\n    int found = 0;\n    for (int i = 0; w[i] != 0; i++) {\n        if (w[i] == target) {\n            if (found > 0) printf(" ");\n            printf("%d", i);\n            found++;\n        }\n    }\n\n    if (found == 0) {\n        printf("None");\n    }\n    printf("\\n");\n\n    return 0;\n}\n',
        explanationEn: 'Separator logic needs the count, which also answers the None question.',
        explanationHi: 'space ke liye count; None ka jawab bhi wahin se.',
      },
      edgeCases: [],
      tags: ['strings', 'search'],
    },
    {
      id: 'c-strings-l2-05-squeeze-spaces',
      title: 'Squeeze Spaces',
      level: 2,
      seq: 13,
      type: 'coding',
      objective: 'Collapse repeated spaces in one pass.',
      concept: 'Keep a space only when the previous emitted character is not a space.',
      statement: `Read one full line with words separated by ONE OR MORE spaces (no leading/trailing spaces). Print it with every run of spaces collapsed to a single space.

Example: a  b   c -> a b c; hello  world -> hello world.`,
      inputFormat: 'One line of text.',
      outputFormat: 'One line with single spaces.',
      constraints: '1-120 characters; no leading/trailing spaces',
      complexity: 'O(n)',
      starterBody: '    char line[128];\n    fgets(line, sizeof(line), stdin);\n\n    /* TODO: emit a space only when the previous emitted char was not a space */\n',
      examples: [
        { input: 'a  b   c', output: 'a b c', explanation: 'Each run becomes one space.' },
      ],
      tests: [
        { input: 'a  b   c', output: 'a b c', hidden: false },
        { input: 'hello  world', output: 'hello world', hidden: true },
        { input: 'one', output: 'one', hidden: true },
        { input: 'a b', output: 'a b', hidden: true },
      ],
      hints: [
        'Build the output in a second array and track its length.',
        'Skip a space when the previous kept character is also a space.',
        'Terminate the output array with a zero before printing.',
      ],
      solution: {
        code: '#include <stdio.h>\n\nint main(void) {\n    char line[128];\n    char out[128];\n    fgets(line, sizeof(line), stdin);\n\n    int j = 0;\n    for (int i = 0; line[i] != 0; i++) {\n        if (line[i] == \'\\n\') continue;\n        if (line[i] == \' \' && j > 0 && out[j - 1] == \' \') continue;\n        out[j] = line[i];\n        j++;\n    }\n    out[j] = 0;\n\n    printf("%s\\n", out);\n\n    return 0;\n}\n',
        explanationEn: 'Output-position j can differ from input-position i; that gap is the whole filter.',
        explanationHi: 'i padhta, j likhta; gap hi filtering.',
      },
      edgeCases: [],
      tags: ['strings', 'in-place'],
    },
    {
      id: 'c-strings-l2-06-ci-equal',
      title: 'Case Blind Equal',
      level: 2,
      seq: 14,
      type: 'coding',
      objective: 'Compare strings ignoring letter case.',
      concept: 'Lowercase both characters before comparing; the strings must also have equal lengths.',
      statement: `Read two words. Print Same when they match ignoring case, otherwise Different.

Example: Hello hello -> Same; abc ABD -> Different.`,
      inputFormat: 'Two words separated by a space.',
      outputFormat: 'One word: Same or Different.',
      constraints: '1-63 letters each',
      complexity: 'O(n)',
      starterBody: '    char a[64], b[64];\n    scanf("%63s %63s", a, b);\n\n    /* TODO: compare lengths, then lowercase characters pairwise */\n',
      examples: [
        { input: 'Hello hello', output: 'Same', explanation: 'Only the case differs.' },
      ],
      tests: [
        { input: 'Hello hello', output: 'Same', hidden: false },
        { input: 'abc ABD', output: 'Different', hidden: true },
        { input: 'CAT cat', output: 'Same', hidden: true },
        { input: 'a b', output: 'Different', hidden: true },
      ],
      hints: [
        'First check that the lengths are equal.',
        'Use tolower from ctype.h on each pair.',
        'A mismatch at any position decides Different immediately.',
      ],
      solution: {
        code: '#include <stdio.h>\n#include <string.h>\n#include <ctype.h>\n\nint main(void) {\n    char a[64], b[64];\n    scanf("%63s %63s", a, b);\n\n    int same = 1;\n    if (strlen(a) != strlen(b)) {\n        same = 0;\n    } else {\n        for (int i = 0; a[i] != 0; i++) {\n            if (tolower((unsigned char)a[i]) != tolower((unsigned char)b[i])) {\n                same = 0;\n                break;\n            }\n        }\n    }\n\n    if (same) {\n        printf("Same\\n");\n    } else {\n        printf("Different\\n");\n    }\n\n    return 0;\n}\n',
        explanationEn: 'Case-insensitive equality is pairwise normalized comparison.',
        explanationHi: 'dono ko lowercase karke tulna; case ka asar nahi.',
      },
      edgeCases: [],
      tags: ['strings', 'compare'],
    },
    {
      id: 'c-strings-l2-07-acronym',
      title: 'Acronym',
      level: 2,
      seq: 15,
      type: 'coding',
      objective: 'Extract word initials from a line.',
      concept: 'A character starts a word at index 0 or after a space; uppercase it for the acronym.',
      statement: `Read one full line of lowercase words separated by single spaces. Print the acronym: the uppercase first letter of every word, no separators.

Example: portable network graphics -> PNG.`,
      inputFormat: 'One line of text.',
      outputFormat: 'One uppercase acronym.',
      constraints: '1-120 characters; lowercase words, single spaces',
      complexity: 'O(n)',
      starterBody: '    char line[128];\n    fgets(line, sizeof(line), stdin);\n\n    /* TODO: emit an uppercase letter at index 0 and after each space */\n',
      examples: [
        { input: 'portable network graphics', output: 'PNG', explanation: 'Three initials.' },
      ],
      tests: [
        { input: 'portable network graphics', output: 'PNG', hidden: false },
        { input: 'world health organization', output: 'WHO', hidden: true },
        { input: 'hello', output: 'H', hidden: true },
        { input: 'a b c', output: 'ABC', hidden: true },
      ],
      hints: [
        'The first character is always a word start.',
        'After a space, the next character is a word start.',
        'Subtract 32 to uppercase a lowercase letter.',
      ],
      solution: {
        code: '#include <stdio.h>\n\nint main(void) {\n    char line[128];\n    fgets(line, sizeof(line), stdin);\n\n    for (int i = 0; line[i] != 0; i++) {\n        if (i == 0 || line[i - 1] == \' \') {\n            char c = line[i];\n            if (c >= \'a\' && c <= \'z\') {\n                c = (char)(c - 32);\n            }\n            printf("%c", c);\n        }\n    }\n    printf("\\n");\n\n    return 0;\n}\n',
        explanationEn: 'Word starts are a local rule: current character plus the previous one.',
        explanationHi: 'shabd ki shuruaat pichle akshar se pata chalti.',
      },
      edgeCases: [],
      tags: ['strings', 'words'],
    },
    {
      id: 'c-strings-l3-01-all-unique',
      title: 'All Unique',
      level: 3,
      seq: 16,
      type: 'coding',
      objective: 'Detect repeats with a visibility table.',
      concept: 'A 256-slot table records which byte values have appeared; a second sighting means a repeat.',
      statement: `Read one word. Decide whether all its characters are distinct (case-sensitive).

Output: AllUnique or Repeated

Example: abc -> AllUnique; aba -> Repeated; Aa -> AllUnique.`,
      inputFormat: 'One word.',
      outputFormat: 'One word: AllUnique or Repeated.',
      constraints: '1-63 printable characters',
      complexity: 'O(n)',
      starterBody: '    char w[64];\n    scanf("%63s", w);\n\n    /* TODO: int seen[256] = {0}; mark and check */\n',
      examples: [
        { input: 'abc', output: 'AllUnique', explanation: 'Three different characters.' },
      ],
      tests: [
        { input: 'abc', output: 'AllUnique', hidden: false },
        { input: 'aba', output: 'Repeated', hidden: true },
        { input: 'a', output: 'AllUnique', hidden: true },
        { input: 'Aa', output: 'AllUnique', hidden: true },
      ],
      hints: [
        'Index the table by the character value cast to unsigned char.',
        'Check before marking: an already-set slot is a repeat.',
        'Case matters, so A and a occupy different slots.',
      ],
      solution: {
        code: '#include <stdio.h>\n\nint main(void) {\n    char w[64];\n    scanf("%63s", w);\n\n    int seen[256] = {0};\n    int unique = 1;\n    for (int i = 0; w[i] != 0; i++) {\n        unsigned char c = (unsigned char)w[i];\n        if (seen[c]) {\n            unique = 0;\n            break;\n        }\n        seen[c] = 1;\n    }\n\n    if (unique) {\n        printf("AllUnique\\n");\n    } else {\n        printf("Repeated\\n");\n    }\n\n    return 0;\n}\n',
        explanationEn: 'Using the character as an array index turns membership into a constant-time lookup.',
        explanationHi: 'char ko index banao; dhoondhna turant.',
      },
      edgeCases: [],
      tags: ['strings', 'hashing'],
    },
    {
      id: 'c-strings-l3-02-unique-letters',
      title: 'Unique Letters',
      level: 3,
      seq: 17,
      type: 'coding',
      objective: 'Remove repeats while keeping first order.',
      concept: 'Emit a character only the first time its slot is seen; the output preserves first-appearance order.',
      statement: `Read one word. Remove repeated characters, keeping only the FIRST occurrence of each, and print the result.

Example: banana -> ban; hello -> helo; abcabc -> abc.`,
      inputFormat: 'One word.',
      outputFormat: 'One line.',
      constraints: '1-63 printable characters',
      complexity: 'O(n)',
      starterBody: '    char w[64];\n    scanf("%63s", w);\n\n    /* TODO: seen[256]; print only first sightings */\n',
      examples: [
        { input: 'banana', output: 'ban', explanation: 'The later a and n are dropped.' },
      ],
      tests: [
        { input: 'banana', output: 'ban', hidden: false },
        { input: 'hello', output: 'helo', hidden: true },
        { input: 'abcabc', output: 'abc', hidden: true },
        { input: 'a', output: 'a', hidden: true },
      ],
      hints: [
        'The order of first appearances is exactly the order of output.',
        'Mark a character after printing it the first time.',
        'No second pass is needed.',
      ],
      solution: {
        code: '#include <stdio.h>\n\nint main(void) {\n    char w[64];\n    scanf("%63s", w);\n\n    int seen[256] = {0};\n    for (int i = 0; w[i] != 0; i++) {\n        unsigned char c = (unsigned char)w[i];\n        if (!seen[c]) {\n            seen[c] = 1;\n            printf("%c", w[i]);\n        }\n    }\n    printf("\\n");\n\n    return 0;\n}\n',
        explanationEn: 'Ordered deduplication is filtering by first sighting, not sorting.',
        explanationHi: 'pehli baar wala rakho; order waisa hi.',
      },
      edgeCases: [],
      tags: ['strings', 'dedupe'],
    },
    {
      id: 'c-strings-l3-03-pattern-count',
      title: 'Pattern Count',
      level: 3,
      seq: 18,
      type: 'coding',
      objective: 'Count non-overlapping substring matches.',
      concept: 'strstr finds the next occurrence; advancing by the pattern length makes matches non-overlapping.',
      statement: `Read two words: text and pattern. Count how many NON-OVERLAPPING occurrences of pattern appear in text.

Output: Count: <n>

Example: aaaa aa -> Count: 2; banana an -> Count: 2.`,
      inputFormat: 'Two words separated by a space.',
      outputFormat: 'One Count: line.',
      constraints: '1-63 characters each',
      complexity: 'O(n) average with strstr',
      starterBody: '    char text[64], pat[64];\n    scanf("%63s %63s", text, pat);\n\n    /* TODO: loop with strstr, advance by pattern length */\n',
      examples: [
        { input: 'aaaa aa', output: 'Count: 2', explanation: 'The two halves do not share characters.' },
      ],
      tests: [
        { input: 'aaaa aa', output: 'Count: 2', hidden: false },
        { input: 'banana an', output: 'Count: 2', hidden: true },
        { input: 'hello ll', output: 'Count: 1', hidden: true },
        { input: 'abc xyz', output: 'Count: 0', hidden: true },
      ],
      hints: [
        'strstr returns a pointer to the match or NULL.',
        'Advance the search pointer by the pattern length, not by one.',
        'That advance is what prevents overlapping matches.',
      ],
      solution: {
        code: '#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    char text[64], pat[64];\n    scanf("%63s %63s", text, pat);\n\n    int count = 0;\n    int plen = (int)strlen(pat);\n    char *p = text;\n    while ((p = strstr(p, pat)) != NULL) {\n        count++;\n        p += plen;\n    }\n\n    printf("Count: %d\\n", count);\n\n    return 0;\n}\n',
        explanationEn: 'Pointer arithmetic on the haystack is how repeated searches stay linear.',
        explanationHi: 'pointer ko pattern jitna aage badhao; overlapping nahi.',
      },
      edgeCases: [],
      tags: ['strings', 'strstr'],
    },
    {
      id: 'c-strings-l3-04-common-prefix',
      title: 'Common Prefix',
      level: 3,
      seq: 19,
      type: 'coding',
      objective: 'Scan two strings in lockstep.',
      concept: 'Advance while both characters exist and match; print exactly that many characters with %.*s.',
      statement: `Read two words. Print their longest common prefix, or None when they start with different characters.

Output: Prefix: <prefix>   or   Prefix: None

Example: flower flow -> Prefix: flow; abc xyz -> Prefix: None.`,
      inputFormat: 'Two words separated by a space.',
      outputFormat: 'One Prefix: line.',
      constraints: '1-63 letters each',
      complexity: 'O(min lengths)',
      starterBody: '    char a[64], b[64];\n    scanf("%63s %63s", a, b);\n\n    /* TODO: count matching prefix, print with %.*s */\n',
      examples: [
        { input: 'flower flow', output: 'Prefix: flow', explanation: 'The first four letters agree.' },
      ],
      tests: [
        { input: 'flower flow', output: 'Prefix: flow', hidden: false },
        { input: 'apple apricot', output: 'Prefix: ap', hidden: true },
        { input: 'abc xyz', output: 'Prefix: None', hidden: true },
        { input: 'same same', output: 'Prefix: same', hidden: true },
      ],
      hints: [
        'The loop continues while a[i] and b[i] are non-zero and equal.',
        'The final i is the prefix length.',
        'printf("%.*s", i, a) prints only the first i characters.',
      ],
      solution: {
        code: '#include <stdio.h>\n\nint main(void) {\n    char a[64], b[64];\n    scanf("%63s %63s", a, b);\n\n    int i = 0;\n    while (a[i] != 0 && b[i] != 0 && a[i] == b[i]) {\n        i++;\n    }\n\n    if (i == 0) {\n        printf("Prefix: None\\n");\n    } else {\n        printf("Prefix: %.*s\\n", i, a);\n    }\n\n    return 0;\n}\n',
        explanationEn: 'Precision in printf doubles as a substring printer when you know the length.',
        explanationHi: 'length pata hai to %.*s se prefix chhaap do.',
      },
      edgeCases: [],
      tags: ['strings', 'prefix'],
    },
    {
      id: 'c-strings-l3-05-rotation-check',
      title: 'Rotation Check',
      level: 3,
      seq: 20,
      type: 'coding',
      objective: 'Use a doubled string to test rotations.',
      concept: 'For equal-length strings, b is a rotation of a exactly when b appears inside a + a.',
      statement: `Read two words of equal length. Decide whether the second is a rotation of the first.

Output: Yes or No

Example: abc bca -> Yes; abc cab -> Yes; abc acb -> No.`,
      inputFormat: 'Two words separated by a space.',
      outputFormat: 'One word: Yes or No.',
      constraints: '1-63 letters; equal lengths',
      complexity: 'O(n) average',
      starterBody: '    char a[64], b[64];\n    scanf("%63s %63s", a, b);\n\n    /* TODO: build a+a in a buffer, then strstr for b */\n',
      examples: [
        { input: 'abc bca', output: 'Yes', explanation: 'Moving the first letter to the end gives bca.' },
      ],
      tests: [
        { input: 'abc bca', output: 'Yes', hidden: false },
        { input: 'abc cab', output: 'Yes', hidden: true },
        { input: 'abc acb', output: 'No', hidden: true },
        { input: 'a a', output: 'Yes', hidden: true },
      ],
      hints: [
        'Double the first word with strcpy and strcat into a buffer of at least 2*len+1.',
        'A rotation of a always appears in a+a at an offset of at most len.',
        'When the lengths differ the answer is automatically No, but inputs here are equal.',
      ],
      solution: {
        code: '#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    char a[64], b[64];\n    char doubled[160];\n    scanf("%63s %63s", a, b);\n\n    if (strlen(a) != strlen(b)) {\n        printf("No\\n");\n        return 0;\n    }\n\n    strcpy(doubled, a);\n    strcat(doubled, a);\n\n    if (strstr(doubled, b) != NULL) {\n        printf("Yes\\n");\n    } else {\n        printf("No\\n");\n    }\n\n    return 0;\n}\n',
        explanationEn: 'Doubling converts rotation into substring search, reusing a library primitive.',
        explanationHi: 'double karne se rotation substring ban jaata; strstr se jaanch.',
      },
      edgeCases: [],
      tags: ['strings', 'rotation'],
    },
  ],
};
