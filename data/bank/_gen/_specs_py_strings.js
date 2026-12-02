'use strict';
/* py-strings specs — Python topic 4 of 14.
   Backtick template literals carry real newlines; no \n escape discipline.
   Never put a backtick or ${ inside content. */

module.exports = {
  language: 'python',
  topic: {
    id: 'py-strings',
    name: 'Strings',
    description: 'Python strings as sequences: middle characters, upper/lower, count(), substring membership, end-swapping via indexing, initials, joining copies, slice windows, step slices and reversal, replace(), masked text, word-order reversal, per-word capitalization, surname extraction, palindrome test, vowel counting, names to Last, First form, snake_case to camelCase, half rotation.',
    sort_order: 4,
  },
  questions: [
    {
      id: 'py-strings-l1-01-middle-char',
      title: 'Middle Character',
      level: 1,
      seq: 1,
      type: 'coding',
      objective: 'Index the exact middle of an odd-length word.',
      concept: 'len(word) // 2 lands on the middle slot when the length is odd.',
      statement: `Read a word whose length is ODD. Print:

Middle: <the middle character>

Examples: hello -> l, top -> o, a -> a.`,
      inputFormat: 'One word with odd length (1 to 15).',
      outputFormat: 'The Middle line.',
      constraints: 'Length is odd and at least 1',
      complexity: 'O(1)',
      starterBody: `word = input()
# TODO: print the character at len(word) // 2
`,
      examples: [
        { input: 'hello', output: 'Middle: l', explanation: 'Length 5, index 2 holds l.' },
      ],
      tests: [
        { input: 'hello', output: 'Middle: l', hidden: false },
        { input: 'top', output: 'Middle: o', hidden: true },
        { input: 'abcdefg', output: 'Middle: d', hidden: true },
        { input: 'z', output: 'Middle: z', hidden: true },
      ],
      hints: [
        'For a length-5 word the middle index is 5 // 2 = 2.',
        'Indices are 0-based, so index 2 of hello is the third letter.',
        'A single-letter word maps to index 0 — itself.',
      ],
      solution: {
        code: `word = input()
print(f"Middle: {word[len(word) // 2]}")`,
        explanationEn: 'Integer division by 2 folds an odd length onto its central index; the f-string prints that single character.',
        explanationHi: 'len // 2 beech ka index deta hai (zero-based); wahi char print.',
      },
      edgeCases: [],
      tags: ['strings', 'indexing'],
    },
    {
      id: 'py-strings-l1-02-upper-lower-pair',
      title: 'Upper And Lower',
      level: 1,
      seq: 2,
      type: 'coding',
      objective: 'Print one word in both cases.',
      concept: 'upper() and lower() transform letter case and leave digits alone.',
      statement: `Read a word. Print:

Upper: <all letters as capitals>
Lower: <all letters as small letters>`,
      inputFormat: 'One word (letters and digits).',
      outputFormat: 'Two labelled lines.',
      constraints: 'Length 1 to 15',
      complexity: 'O(1)',
      starterBody: `word = input()
# TODO: print the upper and lower versions
`,
      examples: [
        { input: 'Hello', output: 'Upper: HELLO\nLower: hello', explanation: 'Case functions rebuild the word from its letters.' },
      ],
      tests: [
        { input: 'Hello', output: 'Upper: HELLO\nLower: hello', hidden: false },
        { input: 'PyThOn', output: 'Upper: PYTHON\nLower: python', hidden: true },
        { input: '123ab', output: 'Upper: 123AB\nLower: 123ab', hidden: true },
        { input: 'xX', output: 'Upper: XX\nLower: xx', hidden: true },
      ],
      hints: [
        'Method calls go straight into the f-string braces.',
        'Digits are caseless: 123 stays 123 in both lines.',
        'Two prints, upper first.',
      ],
      solution: {
        code: `word = input()
print(f"Upper: {word.upper()}")
print(f"Lower: {word.lower()}")`,
        explanationEn: 'upper()/lower() return NEW strings with adjusted letter case; digits and symbols pass through unchanged.',
        explanationHi: 'upper()/lower() sirf letters badalte hain; digits waise hi.',
      },
      edgeCases: [],
      tags: ['strings', 'case'],
    },
    {
      id: 'py-strings-l1-03-count-char',
      title: 'Count The Character',
      level: 1,
      seq: 3,
      type: 'coding',
      objective: 'Count occurrences of one character inside a word.',
      concept: 'count() scans the whole string and returns how many non-overlapping copies exist.',
      statement: `Read a word on line 1 and a single character on line 2. Print:

Count: <how many times the character occurs>`,
      inputFormat: 'Line 1: word. Line 2: one character.',
      outputFormat: 'The Count line.',
      constraints: 'Word 2-15 chars; character is one symbol',
      complexity: 'O(n)',
      starterBody: `word = input()
ch = input()
# TODO: print word.count(ch)
`,
      examples: [
        { input: 'banana\na', output: 'Count: 3', explanation: 'banana holds three a letters.' },
      ],
      tests: [
        { input: 'banana\na', output: 'Count: 3', hidden: false },
        { input: 'banana\nn', output: 'Count: 2', hidden: true },
        { input: 'ab\nz', output: 'Count: 0', hidden: true },
        { input: 'Mississippi\ns', output: 'Count: 4', hidden: true },
      ],
      hints: [
        'word.count(ch) is one method call, no loops.',
        'An absent character counts as zero, not an error.',
        'Case matters: capital S would not match a lowercase s.',
      ],
      solution: {
        code: `word = input()
ch = input()
print(f"Count: {word.count(ch)}")`,
        explanationEn: 'count() walks the string once, tallying matches; zero is the natural answer for a missing character.',
        explanationHi: 'count() eg check karta hai; na mile to 0.',
      },
      edgeCases: [],
      tags: ['strings', 'count'],
    },
    {
      id: 'py-strings-l1-04-fragment-check',
      title: 'Fragment Inside',
      level: 1,
      seq: 4,
      type: 'coding',
      objective: 'Test substring membership with the in operator.',
      concept: 'The in operator answers whether one string occurs anywhere inside another.',
      statement: `Read a word on line 1 and a short fragment on line 2. Print:

Fragment: <True if the fragment occurs inside the word, else False>`,
      inputFormat: 'Line 1: word. Line 2: fragment.',
      outputFormat: 'One Fragment line.',
      constraints: 'Fragment 1-4 chars',
      complexity: 'O(n * m)',
      starterBody: `word = input()
frag = input()
# TODO: print whether frag is inside word
`,
      examples: [
        { input: 'python\nth', output: 'Fragment: True', explanation: 'th sits inside python.' },
      ],
      tests: [
        { input: 'python\nth', output: 'Fragment: True', hidden: false },
        { input: 'python\nxz', output: 'Fragment: False', hidden: true },
        { input: 'card\nar', output: 'Fragment: True', hidden: true },
        { input: 'loop\nlp', output: 'Fragment: False', hidden: true },
      ],
      hints: [
        'frag in word is the whole check.',
        'loop has lo and op as pieces but NOT lp — adjacency matters.',
        'The bool prints as True or False automatically.',
      ],
      solution: {
        code: `word = input()
frag = input()
print(f"Fragment: {frag in word}")`,
        explanationEn: 'The membership operator searches the whole target; the result is a bool that f-string prints in display form.',
        explanationHi: 'frag in word hi check hai; True/False khud chhap jaayega.',
      },
      edgeCases: [],
      tags: ['strings', 'membership'],
    },
    {
      id: 'py-strings-l1-05-ends-swapped',
      title: 'Swap The Ends',
      level: 1,
      seq: 5,
      type: 'coding',
      objective: 'Rebuild a word with its first and last characters exchanged.',
      concept: 'Indexing plus a middle slice (word[1:-1]) lets you reassemble text freely.',
      statement: `Read a word whose length is at least 2. Print:

Swapped: <the word with first and last characters exchanged>

Examples: hello -> oellh, ab -> ba, abc -> cba.`,
      inputFormat: 'One word, length 2 or more.',
      outputFormat: 'The Swapped line.',
      constraints: 'Length 2 to 20',
      complexity: 'O(1)',
      starterBody: `word = input()
# last + middle + first
# TODO: print last char, then word[1:-1], then first char
`,
      examples: [
        { input: 'hello', output: 'Swapped: oellh', explanation: 'o (last) + ell (middle) + h (first).' },
      ],
      tests: [
        { input: 'hello', output: 'Swapped: oellh', hidden: false },
        { input: 'ab', output: 'Swapped: ba', hidden: true },
        { input: 'abc', output: 'Swapped: cba', hidden: true },
        { input: 'ok', output: 'Swapped: ko', hidden: true },
      ],
      hints: [
        'word[-1] is the last char; word[0] the first; word[1:-1] everything between.',
        'Concatenate them in the order last, middle, first.',
        'For ab the middle slice is empty, so it is just ba.',
      ],
      solution: {
        code: `word = input()
swapped = word[-1] + word[1:-1] + word[0]
print(f"Swapped: {swapped}")`,
        explanationEn: 'Three indexed pieces concatenate into the exchanged version; the middle slice shrinks to empty for length-2 words.',
        explanationHi: 'Aakhri + beech + pehla — teeno jodkar naya word.',
      },
      edgeCases: [],
      tags: ['strings', 'slicing'],
    },
    {
      id: 'py-strings-l1-06-initials-pair',
      title: 'Two Initials',
      level: 1,
      seq: 6,
      type: 'coding',
      objective: 'Build initials from a two-part name.',
      concept: 'The first character of each part, capitalised, joined with dots.',
      statement: `Read two names on one line separated by ONE space (like  Ada Lovelace). Print:

Initials: <first letter of part one>.<first letter of part two>.

The dots are literal; both letters are uppercase. Example: Ada Lovelace gives  Initials: A.L.`,
      inputFormat: 'One line: two words separated by one space.',
      outputFormat: 'The Initials line.',
      constraints: 'Both parts 1-15 chars, lowercase or mixed input',
      complexity: 'O(1)',
      starterBody: `parts = input().split()
first = parts[0]
last = parts[1]
# TODO: print first letter of each part (uppercased) with dots
`,
      examples: [
        { input: 'Ada Lovelace', output: 'Initials: A.L.', explanation: 'A from Ada, L from Lovelace.' },
      ],
      tests: [
        { input: 'Ada Lovelace', output: 'Initials: A.L.', hidden: false },
        { input: 'Harshal Kumar', output: 'Initials: H.K.', hidden: true },
        { input: 'py dev', output: 'Initials: P.D.', hidden: true },
        { input: 'x y', output: 'Initials: X.Y.', hidden: true },
      ],
      hints: [
        'parts[0][0] is the first letter of the first word.',
        'upper() raises a lowercase starter like py -> P.',
        'The output pattern is letter-dot-letter-dot.',
      ],
      solution: {
        code: `parts = input().split()
first = parts[0]
last = parts[1]
print(f"Initials: {first[0].upper()}.{last[0].upper()}.")`,
        explanationEn: 'Two [0] picks with .upper() and literal dots assemble the initials line.',
        explanationHi: 'Har part ka pehla letter upper, beech me dots.',
      },
      edgeCases: [],
      tags: ['strings', 'formatting'],
    },
    {
      id: 'py-strings-l1-07-word-count-line',
      title: 'Words On One Line',
      level: 1,
      seq: 7,
      type: 'coding',
      objective: 'Count the words of a single line.',
      concept: 'split() with no arguments breaks on whitespace and lists the words.',
      statement: `Read one line containing 1 to 5 words separated by single spaces. Print:

Words: <count>`,
      inputFormat: 'One line with single-space separated words.',
      outputFormat: 'The Words line.',
      constraints: '1 to 5 words, each 1-15 chars',
      complexity: 'O(1)',
      starterBody: `parts = input().split()
# TODO: print how many words arrived
`,
      examples: [
        { input: 'hello world', output: 'Words: 2', explanation: 'Split produced two words.' },
      ],
      tests: [
        { input: 'hello world', output: 'Words: 2', hidden: false },
        { input: 'python', output: 'Words: 1', hidden: true },
        { input: 'a b c', output: 'Words: 3', hidden: true },
        { input: 'x', output: 'Words: 1', hidden: true },
      ],
      hints: [
        'len(parts) after split() is the word count.',
        'A single word still prints Words: 1.',
        'Do not loop — len is enough.',
      ],
      solution: {
        code: `parts = input().split()
print(f"Words: {len(parts)}")`,
        explanationEn: 'split() returns the word list; its length IS the word count.',
        explanationHi: 'split se list; len(parts) = kitne word.',
      },
      edgeCases: [],
      tags: ['strings', 'split'],
    },
    {
      id: 'py-strings-l1-08-join-copies',
      title: 'Dash-Joined Copies',
      level: 1,
      seq: 8,
      type: 'coding',
      objective: 'Join n copies of a word with dashes.',
      concept: 'A list of copies times n, joined with a separator string.',
      statement: `Read a word on line 1 and a count n on line 2. Print ONE line:

Joined: <the word, repeated n times, separated by ->`,
      inputFormat: 'Line 1: word. Line 2: n (0-6).',
      outputFormat: 'A single Joined line.',
      constraints: 'Word 1-10 chars; n from 0 to 6',
      complexity: 'O(n * len)',
      starterBody: `word = input()
n = int(input())
# TODO: join n copies of word with dashes and print
`,
      examples: [
        { input: 'go\n3', output: 'Joined: go-go-go', explanation: 'Three copies with dashes between them.' },
      ],
      tests: [
        { input: 'go\n3', output: 'Joined: go-go-go', hidden: false },
        { input: 'hi\n1', output: 'Joined: hi', hidden: true },
        { input: 'a\n4', output: 'Joined: a-a-a-a', hidden: true },
        { input: 'zip\n0', output: 'Joined: ', hidden: true },
      ],
      hints: [
        '[word] * n builds a list of n identical strings.',
        'join() glues list items with the separator BETWEEN items — dashes only appear inside.',
        'With n = 0 the join is empty and only the label prints.',
      ],
      solution: {
        code: `word = input()
n = int(input())
print(f"Joined: {'-'.join([word] * n)}")`,
        explanationEn: 'The f-string joins a freshly multiplied list; join puts the dash between copies, never before or after.',
        explanationHi: 'join beech beech me dash lagata hai; n = 0 par sirf label.',
      },
      edgeCases: [],
      tags: ['strings', 'join'],
    },
    {
      id: 'py-strings-l2-01-slice-window',
      title: 'Slice Window',
      level: 2,
      seq: 9,
      type: 'coding',
      objective: 'Extract an exact [start:end] window from a word.',
      concept: 'Slicing takes [start:end) with end EXCLUDED.',
      statement: `Read a word plus two indices start and end on one line (space separated, 0 <= start < end <= length). Print:

Slice: <word[start:end]>`,
      inputFormat: 'Word, start, end on one line.',
      outputFormat: 'Slice line.',
      constraints: 'Word 3-15 chars; indices within range',
      complexity: 'O(1)',
      starterBody: `parts = input().split()
word = parts[0]
start = int(parts[1])
end = int(parts[2])
# TODO: print word[start:end]
`,
      examples: [
        { input: 'python 0 3', output: 'Slice: pyt', explanation: 'Indices 0,1,2 (pyt); index 3 is excluded.' },
      ],
      tests: [
        { input: 'python 0 3', output: 'Slice: pyt', hidden: false },
        { input: 'abcdef 2 5', output: 'Slice: cde', hidden: true },
        { input: 'hello 1 4', output: 'Slice: ell', hidden: true },
        { input: 'zzz 0 3', output: 'Slice: zzz', hidden: true },
      ],
      hints: [
        'The end index itself never appears in the result.',
        'hello[1:4] gives letters at indices 1, 2, 3.',
        'Both indices are integers parsed from the same line.',
      ],
      solution: {
        code: `parts = input().split()
word = parts[0]
start = int(parts[1])
end = int(parts[2])
print(f"Slice: {word[start:end]}")`,
        explanationEn: 'The slice word[start:end] copies characters from start up to end MINUS one — the half-open convention.',
        explanationHi: 'start se end-1 tak copy; end wala char henistad (nahi aata).',
      },
      edgeCases: [],
      tags: ['strings', 'slicing'],
    },
    {
      id: 'py-strings-l2-02-step-and-back',
      title: 'Every Second, Backwards',
      level: 2,
      seq: 10,
      type: 'coding',
      objective: 'Combine a step slice with a full reversal.',
      concept: '[::2] picks every second character; [::-1] walks backwards.',
      statement: `Read one word. Print:

Backwards: <the word reversed>
Everysecond: <characters at indices 0, 2, 4 ...>

Examples: python -> Backwards nohtyp, Everysecond pto.`,
      inputFormat: 'One word (3-15 chars).',
      outputFormat: 'Two labelled lines.',
      constraints: 'Only lowercase letters',
      complexity: 'O(n)',
      starterBody: `word = input()
# TODO: print word reversed, then word[::2]
`,
      examples: [
        { input: 'python', output: 'Backwards: nohtyp\nEverysecond: pto', explanation: 'Reversed text plus even indices 0, 2, 4.' },
      ],
      tests: [
        { input: 'python', output: 'Backwards: nohtyp\nEverysecond: pto', hidden: false },
        { input: 'ab', output: 'Backwards: ba\nEverysecond: a', hidden: true },
        { input: 'hello', output: 'Backwards: olleh\nEverysecond: hlo', hidden: true },
        { input: 'racecar', output: 'Backwards: racecar\nEverysecond: rccr', hidden: true },
      ],
      hints: [
        '::-1 with empty start/end means the WHOLE string reversed.',
        '::2 means from the start, every second character.',
        'racecar reverses to itself — a palindrome bonus.',
      ],
      solution: {
        code: `word = input()
print(f"Backwards: {word[::-1]}")
print(f"Everysecond: {word[::2]}")`,
        explanationEn: 'Two slice expressions with different step values: -1 walks backwards, +2 skips alternate characters.',
        explanationHi: '[::-1] ulta chalta hai; [::2] har doosra char.',
      },
      edgeCases: [],
      tags: ['strings', 'slicing'],
    },
    {
      id: 'py-strings-l2-03-swap-char',
      title: 'Replace Every X',
      level: 2,
      seq: 11,
      type: 'coding',
      objective: 'Replace all occurrences of one character by another.',
      concept: 'replace() substitutes every occurrence at once and returns a new string.',
      statement: `Read one line with three items: a word, the character to replace, and its replacement (all separated by single spaces). The word never contains the SPACE character. Print:

Changed: <word with every occurrence of the old char swapped for the new one>`,
      inputFormat: 'One line: word old new.',
      outputFormat: 'The Changed line.',
      constraints: 'Word 2-15 chars; old char occurs 0+ times',
      complexity: 'O(n)',
      starterBody: `parts = input().split()
word, old, new = parts[0], parts[1], parts[2]
# TODO: print word.replace(old, new)
`,
      examples: [
        { input: 'banana a o', output: 'Changed: bonono', explanation: 'Every a in banana becomes o.' },
      ],
      tests: [
        { input: 'banana a o', output: 'Changed: bonono', hidden: false },
        { input: 'test s z', output: 'Changed: tezt', hidden: true },
        { input: 'aa b c', output: 'Changed: aa', hidden: true },
        { input: 'hello l x', output: 'Changed: hexxo', hidden: true },
      ],
      hints: [
        'replace(old, new) hits every occurrence in one call.',
        'When the old char is missing (aa with b), the word passes through unchanged.',
        'Only ONE line prints.',
      ],
      solution: {
        code: `parts = input().split()
word, old, new = parts[0], parts[1], parts[2]
print(f"Changed: {word.replace(old, new)}")`,
        explanationEn: 'replace() rebuilds the string with each old character swapped; a missing target changes nothing.',
        explanationHi: 'replace(old, new) sab jagah badal deta hai; na mile to waisa hi.',
      },
      edgeCases: [],
      tags: ['strings', 'replace'],
    },
    {
      id: 'py-strings-l2-04-reverse-word-order',
      title: 'Word Order Flipped',
      level: 2,
      seq: 12,
      type: 'coding',
      objective: 'Reverse the ORDER of words while keeping each word intact.',
      concept: 'split, reverse the list, then join with single spaces.',
      statement: `Read one sentence of 2 to 6 lowercase words separated by single spaces. Print:

Reversed: <same words in reverse order, single spaces between>`,
      inputFormat: 'One sentence line.',
      outputFormat: 'The Reversed line.',
      constraints: '2 to 6 words; single spaces only',
      complexity: 'O(n)',
      starterBody: `words = input().split()
# TODO: reverse the list order, join with spaces, print
`,
      examples: [
        { input: 'hello world test', output: 'Reversed: test world hello', explanation: 'The word sequence turns around; each word stays whole.' },
      ],
      tests: [
        { input: 'hello world test', output: 'Reversed: test world hello', hidden: false },
        { input: 'two words', output: 'Reversed: words two', hidden: true },
        { input: 'solo run', output: 'Reversed: run solo', hidden: true },
        { input: 'a b c d e', output: 'Reversed: e d c b a', hidden: true },
      ],
      hints: [
        'words[::-1] reverses the list of words.',
        '" ".join(...) re-glues them with one space each.',
        'Letters INSIDE each word are untouched.',
      ],
      solution: {
        code: `words = input().split()
print(f"Reversed: {' '.join(words[::-1])}")`,
        explanationEn: 'List-level slicing ([::-1]) reverses ORDER while word spellings survive the trip; join reassembles the sentence.',
        explanationHi: 'List ulTo karo, word ke andar mat chhedo; join space se.',
      },
      edgeCases: [],
      tags: ['strings', 'split', 'join'],
    },
    {
      id: 'py-strings-l2-05-count-and-mask',
      title: 'Count Then Mask',
      level: 2,
      seq: 13,
      type: 'coding',
      objective: 'Count a character and mask it out of the word.',
      concept: 'count() reports and replace() masks; two views of the same information.',
      statement: `Read a word on line 1 and a single character on line 2. Print:

Count: <occurrences of the char>
Masked: <word with every occurrence of the char replaced by ->.`,
      inputFormat: 'Line 1: word. Line 2: character.',
      outputFormat: 'Count line then Masked line.',
      constraints: 'Word 2-20 chars letters only',
      complexity: 'O(n)',
      starterBody: `word = input()
ch = input()
# TODO: print count, then masked version (replace ch with -)
`,
      examples: [
        { input: 'banana\na', output: 'Count: 3\nMasked: b-n-n-', explanation: 'Three a characters counted, then each one masked.' },
      ],
      tests: [
        { input: 'banana\na', output: 'Count: 3\nMasked: b-n-n-', hidden: false },
        { input: 'hello\nl', output: 'Count: 2\nMasked: he--o', hidden: true },
        { input: 'x\ny', output: 'Count: 0\nMasked: x', hidden: true },
        { input: 'Mississippi\ns', output: 'Count: 4\nMasked: Mi--i--ippi', hidden: true },
      ],
      hints: [
        'The dash - replaces EVERY occurrence, including doubles like ll in hello.',
        'Absent char: count 0 and an unchanged Masked line.',
        'Both lines always print.',
      ],
      solution: {
        code: `word = input()
ch = input()
print(f"Count: {word.count(ch)}")
print(f"Masked: {word.replace(ch, '-')}")`,
        explanationEn: 'count() and replace() operate on the same word and character pair; count stays numeric while the masked line substitutes dashes.',
        explanationHi: 'count se ginte, replace se mask (dash); do lines fix.',
      },
      edgeCases: [],
      tags: ['strings', 'count', 'replace'],
    },
    {
      id: 'py-strings-l2-06-capitalize-words',
      title: 'Cap Each Word',
      level: 2,
      seq: 14,
      type: 'coding',
      objective: 'Raise the first letter of every word.',
      concept: 'Per-word transformation then a space-join reproduces the sentence styled.',
      statement: `Read one sentence of 2 to 5 words, ALL LOWERCASE, single spaces. Print:

Capped: <the sentence with the first letter of every word in uppercase, the rest unchanged>`,
      inputFormat: 'One lowercase sentence line.',
      outputFormat: 'The Capped line.',
      constraints: '2-5 words, lowercase letters only',
      complexity: 'O(n)',
      starterBody: `words = input().split()
# TODO: capitalise the first letter of each word, keep the rest, join with spaces
`,
      examples: [
        { input: 'my python code', output: 'Capped: My Python Code', explanation: 'Each word starts with a capital now.' },
      ],
      tests: [
        { input: 'my python code', output: 'Capped: My Python Code', hidden: false },
        { input: 'the c lang', output: 'Capped: The C Lang', hidden: true },
        { input: 'a b', output: 'Capped: A B', hidden: true },
        { input: 'deep blue sea', output: 'Capped: Deep Blue Sea', hidden: true },
      ],
      hints: [
        'w[0].upper() + w[1:] caps the head and keeps the tail.',
        'Doing this for each word, then joining with spaces, rebuilds the line.',
        'Single-letter words cap to themselves.',
      ],
      solution: {
        code: `words = input().split()
capped = [w[0].upper() + w[1:] for w in words]
print(f"Capped: {' '.join(capped)}")`,
        explanationEn: 'A list comprehension reshapes every word; the join rebuilds the sentence in one pass.',
        explanationHi: 'Har word ka pehla akshar capital; baaki jaisa hai waisa; join se line.',
      },
      edgeCases: [],
      tags: ['strings', 'case', 'join'],
    },
    {
      id: 'py-strings-l2-07-surname-upper',
      title: 'Surname Shout',
      level: 2,
      seq: 15,
      type: 'coding',
      objective: 'Extract the last word and print it capitalised.',
      concept: 'parts[-1] is always the LAST word no matter how many exist.',
      statement: `Read a full name of exactly 2 words on one line (like  ade lovelace). Print:

Surname: <the second word, entirely uppercase>

Example: ada lovelace ->  Surname: LOVELACE`,
      inputFormat: 'One line: two words separated by one space.',
      outputFormat: 'The Surname line.',
      constraints: 'Two words, each 1-15 lowercase chars',
      complexity: 'O(1)',
      starterBody: `parts = input().split()
# TODO: print the last word in uppercase
`,
      examples: [
        { input: 'ada lovelace', output: 'Surname: LOVELACE', explanation: 'The second word shouts in caps.' },
      ],
      tests: [
        { input: 'ada lovelace', output: 'Surname: LOVELACE', hidden: false },
        { input: 'alan turing', output: 'Surname: TURING', hidden: true },
        { input: 'grace hopper', output: 'Surname: HOPPER', hidden: true },
        { input: 'k dev', output: 'Surname: DEV', hidden: true },
      ],
      hints: [
        'parts[-1] picks the last element — for two parts it is the surname.',
        'upper() raises the whole word, not just the first letter.',
        'Only one line prints.',
      ],
      solution: {
        code: `parts = input().split()
print(f"Surname: {parts[-1].upper()}")`,
        explanationEn: 'Negative indexing grabs the tail word directly, and upper() amplifies it completely.',
        explanationHi: 'parts[-1] pichhla word; upper() poora capital.',
      },
      edgeCases: [],
      tags: ['strings', 'indexing'],
    },
    {
      id: 'py-strings-l3-01-palindrome-note',
      title: 'Palindrome Note',
      level: 3,
      seq: 16,
      type: 'coding',
      objective: 'Recognise words that read the same both ways.',
      concept: 'Palindrome test compares the word with its mirror image.',
      statement: `Read one lowercase word (2-12 chars). Print:

Palindrome: <True when the word equals its reversal, else False>

Examples: racecar -> True, python -> False, madam -> True.`,
      inputFormat: 'One lowercase word.',
      outputFormat: 'The Palindrome line.',
      constraints: '2 to 12 lowercase letters',
      complexity: 'O(n)',
      starterBody: `word = input()
# TODO: compare the word with word[::-1]
`,
      examples: [
        { input: 'racecar', output: 'Palindrome: True', explanation: 'Mirror matches mirror.' },
      ],
      tests: [
        { input: 'racecar', output: 'Palindrome: True', hidden: false },
        { input: 'python', output: 'Palindrome: False', hidden: true },
        { input: 'madam', output: 'Palindrome: True', hidden: true },
        { input: 'noon', output: 'Palindrome: True', hidden: true },
      ],
      hints: [
        'word[::-1] is the mirror image of the word.',
        'word == word[::-1] is already the whole test.',
        'A single-unique-centre structure like madam still qualifies.',
      ],
      solution: {
        code: `word = input()
print(f"Palindrome: {word == word[::-1]}")`,
        explanationEn: 'The inequality-free classic: build the mirror with slicing and compare directly — the result is a clean bool.',
        explanationHi: 'word uske mirror se match: slicing ulta karke compare karo.',
      },
      edgeCases: [],
      tags: ['strings', 'slicing', 'palindrome'],
    },
    {
      id: 'py-strings-l3-02-vowel-count',
      title: 'Vowel Tally',
      level: 3,
      seq: 17,
      type: 'coding',
      objective: 'Count all vowels across a lowercase sentence including spaces.',
      concept: 'Membership of each character in the set "aeiou" accumulates across the line.',
      statement: `Read one lowercase sentence (letters and single spaces). Print:

Vowels: <total count of the characters a, e, i, o, u anywhere in the line>

Spaces are skipped automatically since they are not vowels.`,
      inputFormat: 'One lowercase sentence line.',
      outputFormat: 'The Vowels line.',
      constraints: 'Sentence up to 40 chars',
      complexity: 'O(n)',
      starterBody: `line = input()
total = 0
for ch in line:
    # TODO: if ch is one of a e i o u, bump the total
`,
      examples: [
        { input: 'hello world', output: 'Vowels: 3', explanation: 'e plus the two o letters make 3.' },
      ],
      tests: [
        { input: 'hello world', output: 'Vowels: 3', hidden: false },
        { input: 'python is fun', output: 'Vowels: 3', hidden: true },
        { input: 'aeiou', output: 'Vowels: 5', hidden: true },
        { input: 'xyz', output: 'Vowels: 0', hidden: true },
      ],
      hints: [
        'ch in "aeiou" is a one-line membership test.',
        'One counter, one loop over characters, one print after.',
        'Does the word python hide which letters count? Only o does among its letters (plus i and u in the following words).',
      ],
      solution: {
        code: `line = input()
total = 0
for ch in line:
    if ch in 'aeiou':
        total += 1
print(f"Vowels: {total}")`,
        explanationEn: 'The membership check per character keeps the logic flat; spaces simply never match, so they are skipped for free.',
        explanationHi: 'Har char ka member check; space kabhi nahi milega so khud skip.',
      },
      edgeCases: [],
      tags: ['strings', 'count'],
    },
    {
      id: 'py-strings-l3-03-last-first',
      title: 'Last, First',
      level: 3,
      seq: 18,
      type: 'coding',
      objective: 'Reformat a full name using its first and last words.',
      concept: 'parts[0] and parts[-1] survive any name length from 2 to 4 words.',
      statement: `Read a full name of 2 to 4 words on one line. Print on one line:

<lastname>, <firstname>

(the LAST word, comma, space, then the FIRST word). Example: Harshal Vijay Kumar ->  Kumar, Harshal`,
      inputFormat: 'One line, 2-4 words.',
      outputFormat: 'Single Last, First line.',
      constraints: 'Each word 1-15 letters; single spaces',
      complexity: 'O(1)',
      starterBody: `parts = input().split()
# TODO: print last word, comma, space, first word
`,
      examples: [
        { input: 'Harshal Vijay Kumar', output: 'Kumar, Harshal', explanation: 'A three-part name shrinks to its bookends.' },
      ],
      tests: [
        { input: 'Harshal Vijay Kumar', output: 'Kumar, Harshal', hidden: false },
        { input: 'Ada King', output: 'King, Ada', hidden: true },
        { input: 'Alan Mathison Turing', output: 'Turing, Alan', hidden: true },
        { input: 'Py Plate Two', output: 'Two, Py', hidden: true },
      ],
      hints: [
        'Index 0 and index -1 give the two ends regardless of middle names.',
        'The comma AND the space between are literal text.',
        'Middle words never appear in the output.',
      ],
      solution: {
        code: `parts = input().split()
print(f"{parts[-1]}, {parts[0]}")`,
        explanationEn: 'Bookend indexing covers every legal length in one expression — the middle names drop out by design.',
        explanationHi: 'Pehla aur aakhri word hi chhapna: parts[0], parts[-1].',
      },
      edgeCases: [],
      tags: ['strings', 'formatting'],
    },
    {
      id: 'py-strings-l3-04-snake-to-camel',
      title: 'Snake To Camel',
      level: 3,
      seq: 19,
      type: 'coding',
      objective: 'Convert snake_case identifiers to lowerCamelCase.',
      concept: 'Split on underscores; keep part one as-is and capitalise the heads of the rest.',
      statement: `Read one identifier in snake_case (one to four lowercase words joined by underscores). Print:

Camel: <lowerCamelCase version>

Rule: the first part stays entirely lowercase; every following part keeps its first letter uppercase and the rest unchanged. Example: py_var_name -> pyVarName`,
      inputFormat: 'One snake_case identifier (1-40 chars).',
      outputFormat: 'The Camel line.',
      constraints: '1-4 parts; all lowercase letters; underscores only between parts (never start/end)',
      complexity: 'O(n)',
      starterBody: `parts = input().split('_')
# parts[0] stays as-is; capitalise the FIRST letter of the rest
# TODO: join into camelCase and print
`,
      examples: [
        { input: 'py_var_name', output: 'Camel: pyVarName', explanation: 'py stays lowercase; var and name gain capitals.' },
      ],
      tests: [
        { input: 'py_var_name', output: 'Camel: pyVarName', hidden: false },
        { input: 'total', output: 'Camel: total', hidden: true },
        { input: 'snake_case_test', output: 'Camel: snakeCaseTest', hidden: true },
        { input: 'get_count_of_items', output: 'Camel: getCountOfItems', hidden: true },
      ],
      hints: [
        'Parts after the first get w[0].upper() + w[1:].',
        'Concatenate part one plus the transformed rest — no separators.',
        'A one-part identifier passes through unchanged.',
      ],
      solution: {
        code: `parts = input().split('_')
out = parts[0]
for p in parts[1:]:
    out += p[0].upper() + p[1:]
print(f"Camel: {out}")`,
        explanationEn: 'The head part is kept verbatim; each underscore-following part contributes a capitalised clone. Nothing else changes.',
        explanationHi: 'Pehla part jaisa hai waisa, baaki ke shuru akshar capital; sab jod do.',
      },
      edgeCases: [],
      tags: ['strings', 'naming'],
    },
    {
      id: 'py-strings-l3-05-half-rotation',
      title: 'Half Rotation',
      level: 3,
      seq: 20,
      type: 'coding',
      objective: 'Swap the two halves of an even-length word.',
      concept: 'Middle split at len//2: word[len//2:] + word[:len//2].',
      statement: `Read a word whose length is EVEN (2-12 chars). Print:

Rotated: <second half followed by first half>

Examples: abcd -> cdab, python -> honpyt.`,
      inputFormat: 'One word with even length.',
      outputFormat: 'The Rotated line.',
      constraints: '2 to 12 characters, even length',
      complexity: 'O(1)',
      starterBody: `word = input()
half = len(word) // 2
# TODO: print second half then first half
`,
      examples: [
        { input: 'abcd', output: 'Rotated: cdab', explanation: 'ab and cd exchange places.' },
      ],
      tests: [
        { input: 'abcd', output: 'Rotated: cdab', hidden: false },
        { input: 'python', output: 'Rotated: honpyt', hidden: true },
        { input: '12', output: 'Rotated: 21', hidden: true },
        { input: '1234', output: 'Rotated: 3412', hidden: true },
      ],
      hints: [
        'word[:half] is the first half; word[half:] the second.',
        'Concatenate second FIRST then first.',
        'Digits and symbols rotate like any other characters.',
      ],
      solution: {
        code: `word = input()
half = len(word) // 2
print(f"Rotated: {word[half:] + word[:half]}")`,
        explanationEn: 'The even length guarantees both halves match at len//2; the two slices swap seats in one concatenation.',
        explanationHi: 'Do half barabar hain (even); pehle pichhla half phir aage wala.',
      },
      edgeCases: [],
      tags: ['strings', 'slicing'],
    },
  ],
};
