'use strict';
/* py-io specs — Python topic 2 of 14.
   Backtick template literals carry real newlines; no \n escape discipline.
   Never put a backtick or ${ inside content. */

module.exports = {
  language: 'python',
  topic: {
    id: 'py-io',
    name: 'Input & Output',
    description: 'Reading lines with input(), one value vs many, mixed-type parts, comma/tab parsing, printing with f-strings, sep, strip and alignment (ljust/rjust), line streams with counts and markers.',
    sort_order: 2,
  },
  questions: [
    {
      id: 'py-io-l1-01-hello-name',
      title: 'Hello, Name',
      level: 1,
      seq: 1,
      type: 'coding',
      objective: 'Echo a read line inside a greeting.',
      concept: 'input() returns the whole line without the trailing newline.',
      statement: `Read a name (one word) and print:

Hello, <name>!`,
      inputFormat: 'One word on one line.',
      outputFormat: 'The greeting line.',
      constraints: 'Name length 1 to 20',
      complexity: 'O(1)',
      starterBody: `name = input()
# TODO: print Hello, <name>!
`,
      examples: [
        { input: 'Harshal', output: 'Hello, Harshal!', explanation: 'The whole line is stored, then wrapped in the greeting.' },
      ],
      tests: [
        { input: 'Harshal', output: 'Hello, Harshal!', hidden: false },
        { input: 'Amit', output: 'Hello, Amit!', hidden: true },
        { input: 'World', output: 'Hello, World!', hidden: true },
        { input: 'Riya', output: 'Hello, Riya!', hidden: true },
      ],
      hints: [
        'input() has no argument here — the console line is the input.',
        'The exclamation mark is part of the text, not a Python symbol.',
        'f"Hello, {name}!" inserts the name at the middle.',
      ],
      solution: {
        code: `name = input()
print(f"Hello, {name}!")`,
        explanationEn: 'One read, one write. The line arrives as text and is placed verbatim inside the greeting template.',
        explanationHi: 'Ek line padho aur f-string me ghusao — bas itna hi kaam.',
      },
      edgeCases: [],
      tags: ['io', 'strings'],
    },
    {
      id: 'py-io-l1-02-full-name-line',
      title: 'Full Name From Two Lines',
      level: 1,
      seq: 2,
      type: 'coding',
      objective: 'Read two separate lines and join them with one space.',
      concept: 'Two input() calls consume two lines; + glues strings and a space must be added manually.',
      statement: `Read a first name on line 1 and a last name on line 2. Print:

Full name: <first> <last>`,
      inputFormat: 'Two lines, one name word each.',
      outputFormat: 'The Full name line.',
      constraints: 'Each name 1 to 15 letters, no spaces',
      complexity: 'O(1)',
      starterBody: `first = input()
# TODO: read last, then print the joined line
`,
      examples: [
        { input: 'Ada\nLovelace', output: 'Full name: Ada Lovelace', explanation: 'Join with ONE space between the names.' },
      ],
      tests: [
        { input: 'Ada\nLovelace', output: 'Full name: Ada Lovelace', hidden: false },
        { input: 'Harshal\nK', output: 'Full name: Harshal K', hidden: true },
        { input: 'Ravi\nKumar', output: 'Full name: Ravi Kumar', hidden: true },
        { input: 'X\nY', output: 'Full name: X Y', hidden: true },
      ],
      hints: [
        'Only read two lines; there is no upper/lower change.',
        'first + " " + last makes the joined name.',
        'The label and the colon sit before the two names.',
      ],
      solution: {
        code: `first = input()
last = input()
print(f"Full name: {first} {last}")`,
        explanationEn: 'Each line goes into its own variable; the f-string places them in one line with a single separating space.',
        explanationHi: 'Do line, do variable; beech me ek space, aage label.',
      },
      edgeCases: [],
      tags: ['io', 'strings'],
    },
    {
      id: 'py-io-l1-03-three-line-sum',
      title: 'Sum Of Three Lines',
      level: 1,
      seq: 3,
      type: 'coding',
      objective: 'Read an integer from each of three separate lines and add them.',
      concept: 'input() returning text is why EACH value needs its own int() conversion.',
      statement: `Read three integers, each on its own line. Print:

Sum: <their total>`,
      inputFormat: 'Three lines, one integer each.',
      outputFormat: 'The Sum line.',
      constraints: 'Each value -100000 to 100000',
      complexity: 'O(1)',
      starterBody: `a = int(input())
# TODO: read b and c the same way, then print the sum
`,
      examples: [
        { input: '1\n2\n3', output: 'Sum: 6', explanation: '1 + 2 + 3 = 6.' },
      ],
      tests: [
        { input: '1\n2\n3', output: 'Sum: 6', hidden: false },
        { input: '10\n-4\n2', output: 'Sum: 8', hidden: true },
        { input: '0\n0\n0', output: 'Sum: 0', hidden: true },
        { input: '100\n200\n300', output: 'Sum: 600', hidden: true },
      ],
      hints: [
        'Three separate input() calls, each wrapped in int().',
        'Negative numbers convert the same way.',
        'One print after all three reads.',
      ],
      solution: {
        code: `a = int(input())
b = int(input())
c = int(input())
print(f"Sum: {a + b + c}")`,
        explanationEn: 'input() gives text, so each line must be converted before adding. Three reads, then a single formatted print.',
        explanationHi: 'Har line alag read; int() ke bina jod nahi sakta. Andar sabse pehle badlo, phir Sum chhapo.',
      },
      edgeCases: [],
      tags: ['io', 'numbers'],
    },
    {
      id: 'py-io-l1-04-said-in-quotes',
      title: 'Say It In Quotes',
      level: 1,
      seq: 4,
      type: 'coding',
      objective: 'Print a value wrapped in double quotes.',
      concept: 'To output a quote character, wrap the f-string in single quotes (or escape them).',
      statement: `Read one word and print it surrounded by double quotes:

You said: "<word>"

Example: if the word is Python, the line is  You said: "Python"`,
      inputFormat: 'One word.',
      outputFormat: 'The quoted sentence.',
      constraints: 'Word length 1 to 20, letters only',
      complexity: 'O(1)',
      starterBody: `word = input()
# TODO: print You said: "<word>"
`,
      examples: [
        { input: 'Python', output: 'You said: "Python"', explanation: 'The quotes are part of the printed text.' },
      ],
      tests: [
        { input: 'Python', output: 'You said: "Python"', hidden: false },
        { input: 'Java', output: 'You said: "Java"', hidden: true },
        { input: 'hi', output: 'You said: "hi"', hidden: true },
        { input: 'Logic', output: 'You said: "Logic"', hidden: true },
      ],
      hints: [
        'An f-string written with single quotes can contain double quotes freely.',
        'The quotes are literal characters, one on each side.',
        'The word itself appears unchanged inside them.',
      ],
      solution: {
        code: `word = input()
print(f'You said: "{word}"')`,
        explanationEn: 'Because the f-string uses single quotes, the two double quotes inside it print exactly as typed — no escape needed.',
        explanationHi: 'f-string ke bahar single quote, andar double quotes sirf text hai — chhap jaate hain.',
      },
      edgeCases: [],
      tags: ['io', 'strings'],
    },
    {
      id: 'py-io-l1-05-strip-ends',
      title: 'Clean The Line',
      level: 1,
      seq: 5,
      type: 'coding',
      objective: 'Remove accidental spaces from the ends of an input line.',
      concept: 'strip() removes whitespace at BOTH ends only; spaces inside the line are kept.',
      statement: `Read one line that may have stray spaces before or after the text. Print:

Clean: <the line with leading and trailing spaces removed>

Only the spaces at the very start and very end are removed; spaces between words inside the line are kept exactly as they are.`,
      inputFormat: 'One line (at least one non-space character).',
      outputFormat: 'The Clean line.',
      constraints: 'Line length up to 60 before cleaning',
      complexity: 'O(n)',
      starterBody: `line = input()
# TODO: remove the leading/trailing spaces, then print the Clean line
`,
      examples: [
        { input: ' hi ', output: 'Clean: hi', explanation: 'One stray space on each side disappears; the middle stays untouched.' },
      ],
      tests: [
        { input: ' hi ', output: 'Clean: hi', hidden: false },
        { input: 'A  ', output: 'Clean: A', hidden: true },
        { input: '  x  ', output: 'Clean: x', hidden: true },
        { input: ' a b  c ', output: 'Clean: a b  c', hidden: true },
      ],
      hints: [
        'Python has a built-in method that trims both ends at once.',
        'The double space BETWEEN b and c in the last test must survive — strip() never touches the middle.',
        'Test 4 expected output is  Clean: a b  c  with the internal spacing intact.',
      ],
      solution: {
        code: `line = input()
print(f"Clean: {line.strip()}")`,
        explanationEn: 'strip() walks inward from both ends while it sees spaces, then stops — that is why interior spaces remain.',
        explanationHi: 'strip() dono side ke bahar wale space khata hai; bheetar ke HWsp chhod deta hai.',
      },
      edgeCases: [],
      tags: ['io', 'strings', 'strip'],
    },
    {
      id: 'py-io-l1-06-numbered-lines',
      title: 'Number Every Line',
      level: 1,
      seq: 6,
      type: 'coding',
      objective: 'Read a count of lines and echo them with 1-based numbers.',
      concept: 'A loop counter lines up with input lines; print the counter next to the text.',
      statement: `Read n, then n further lines. Print each line prefixed by its 1-based position and : For example with n = 2 and lines aa then bb:

1: aa
2: bb

With n = 0 print nothing at all.`,
      inputFormat: 'Line 1: n. Then n lines of text (up to 20 characters).',
      outputFormat: 'One numbered line per input line.',
      constraints: 'n from 0 to 20',
      complexity: 'O(n)',
      starterBody: `n = int(input())
for i in range(n):
    line = input()
    # TODO: print line number i (starting at 1), colon, then line
`,
      examples: [
        { input: '2\naa\nbb', output: '1: aa\n2: bb', explanation: 'Line 1 gets number 1, line 2 gets number 2.' },
      ],
      tests: [
        { input: '2\naa\nbb', output: '1: aa\n2: bb', hidden: false },
        { input: '1\nonly', output: '1: only', hidden: true },
        { input: '3\nx\ny\nz', output: '1: x\n2: y\n3: z', hidden: true },
        { input: '0', output: '', hidden: true },
      ],
      hints: [
        'range(n) gives 0..n-1 — add 1 for the printed number.',
        'Read each line INSIDE the loop.',
        'With n = 0 the loop body never executes.',
      ],
      solution: {
        code: `n = int(input())
for i in range(n):
    line = input()
    print(f"{i + 1}: {line}")`,
        explanationEn: 'The counter i starts at 0, so the printed number is i + 1, giving exactly the 1..n sequence.',
        explanationHi: 'i zero se chalta hai, chhapna i+1 se — 1..n ready. n = 0 par kuch bhi nahi.',
      },
      edgeCases: [{ name: 'no lines', input: '0', output: '' }],
      tags: ['io', 'loops'],
    },
    {
      id: 'py-io-l1-07-and-between',
      title: 'X and Y',
      level: 1,
      seq: 7,
      type: 'coding',
      objective: 'Print several values on one line with separators.',
      concept: 'print(a, "and", b) puts a single space between every argument.',
      statement: `Read two integers a and b on one line (space separated). Print ONE line:

<a> and <b>

Example: 5 and 7`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'One line with  and  between the numbers.',
      constraints: '-1000 to 1000',
      complexity: 'O(1)',
      starterBody: `a, b = map(int, input().split())
# TODO: print a and b with the word "and" between them
`,
      examples: [
        { input: '5 7', output: '5 and 7', explanation: 'The word and separates the two values with spaces.' },
      ],
      tests: [
        { input: '5 7', output: '5 and 7', hidden: false },
        { input: '-3 9', output: '-3 and 9', hidden: true },
        { input: '0 0', output: '0 and 0', hidden: true },
        { input: '100 200', output: '100 and 200', hidden: true },
      ],
      hints: [
        'print() separates its arguments with single spaces automatically.',
        'The word and is just text in the middle.',
        'Both numbers keep their exact values (negatives included).',
      ],
      solution: {
        code: `a, b = map(int, input().split())
print(a, "and", b)`,
        explanationEn: 'print(a, "and", b) prints each argument in order with one space before and after the word — no f-string gymnastics required.',
        explanationHi: 'print apne arguments ke beech ek space automatic deta hai: 5 and 7.',
      },
      edgeCases: [],
      tags: ['io', 'print'],
    },
    {
      id: 'py-io-l1-08-split-and-reorder',
      title: 'Swap Words In Line',
      level: 1,
      seq: 8,
      type: 'coding',
      objective: 'Split a line into two words and print them in reverse order.',
      concept: 'split() without arguments splits on the space; parts can be printed in any order.',
      statement: `Read two words on one line separated by a single space. Print:

Swapped: <second word> <first word>

Example: Hello World becomes  Swapped: World Hello`,
      inputFormat: 'One line with two words separated by one space.',
      outputFormat: 'The Swapped line.',
      constraints: 'Word lengths 1 to 15',
      complexity: 'O(1)',
      starterBody: `parts = input().split()
# parts[0] is the first word, parts[1] is the second
# TODO: print them in reverse order after the Swapped label
`,
      examples: [
        { input: 'Hello World', output: 'Swapped: World Hello', explanation: 'The split pieces print back-to-front.' },
      ],
      tests: [
        { input: 'Hello World', output: 'Swapped: World Hello', hidden: false },
        { input: 'one two', output: 'Swapped: two one', hidden: true },
        { input: 'x y', output: 'Swapped: y x', hidden: true },
        { input: 'Alpha Bravo', output: 'Swapped: Bravo Alpha', hidden: true },
      ],
      hints: [
        'split() turns "Hello World" into the pair [Hello, World].',
        'Indexing starts at 0 for the first word.',
        'Print one line: label, second word, then first word.',
      ],
      solution: {
        code: `parts = input().split()
print(f"Swapped: {parts[1]} {parts[0]}")`,
        explanationEn: 'The list holds both words; the f-string simply reads them back in reverse index order.',
        explanationHi: 'split ke baad list me dono; pehle [1] chhapao phir [0].',
      },
      edgeCases: [],
      tags: ['io', 'strings', 'split'],
    },
    {
      id: 'py-io-l2-01-comma-three-sum',
      title: 'Comma List Sum',
      level: 2,
      seq: 9,
      type: 'coding',
      objective: 'Parse values separated by commas instead of spaces.',
      concept: 'split(",") splits on any given character; whitespace padding then needs clean-up.',
      statement: `Read three integers on one line separated by commas, like 1,2,3. There are no spaces around the commas. Print:

Total: <sum of the three>`,
      inputFormat: 'Three integers separated by commas, no spaces.',
      outputFormat: 'The Total line.',
      constraints: 'Each value -1000 to 1000',
      complexity: 'O(1)',
      starterBody: `parts = input().split(',')
# TODO: convert all three parts to integers and print the total
`,
      examples: [
        { input: '1,2,3', output: 'Total: 6', explanation: 'The comma pieces convert and add to 6.' },
      ],
      tests: [
        { input: '1,2,3', output: 'Total: 6', hidden: false },
        { input: '10,-4,2', output: 'Total: 8', hidden: true },
        { input: '0,0,0', output: 'Total: 0', hidden: true },
        { input: '100,200,300', output: 'Total: 600', hidden: true },
      ],
      hints: [
        'split(",") is like split() but cuts at commas specifically.',
        'Each comma piece is text; int() converts piece by piece.',
        'Do NOT call split() without an argument — spaces are not the separator here.',
      ],
      solution: {
        code: `parts = input().split(',')
total = int(parts[0]) + int(parts[1]) + int(parts[2])
print(f"Total: {total}")`,
        explanationEn: 'The same parse-convert-print pipeline as space-separated input, with the split character changed to a comma.',
        explanationHi: 'split(",") comma pe todta hai; har part int() se, phir jod.',
      },
      edgeCases: [],
      tags: ['io', 'split'],
    },
    {
      id: 'py-io-l2-02-key-value-parse',
      title: 'Key Equals Value',
      level: 2,
      seq: 10,
      type: 'coding',
      objective: 'Take a config-style line apart on the = character.',
      concept: 'split("=") returns the key and the value as two strings, whichever names they are.',
      statement: `Read one line of the form <key>=<value> where key is a short word and value is the text after the single = character. Print:

Key: <key>
Value: <value>

Example: for  name=Harshal  the lines are  Key: name  and  Value: Harshal`,
      inputFormat: 'One line with <word>=<text>; no spaces around =.',
      outputFormat: 'Key line and Value line.',
      constraints: 'Key 1-8 letters; value up to 20 characters, no = inside',
      complexity: 'O(1)',
      starterBody: `parts = input().split('=')
# TODO: print the key line and the value line
`,
      examples: [
        { input: 'name=Harshal', output: 'Key: name\nValue: Harshal', explanation: 'Left of = is the key, right of it is the value.' },
      ],
      tests: [
        { input: 'name=Harshal', output: 'Key: name\nValue: Harshal', hidden: false },
        { input: 'score=90', output: 'Key: score\nValue: 90', hidden: true },
        { input: 'city=Pune', output: 'Key: city\nValue: Pune', hidden: true },
        { input: 'flag=on', output: 'Key: flag\nValue: on', hidden: true },
      ],
      hints: [
        'The = sign acts as exactly one split point.',
        'The value stays TEXT — do not convert it.',
        'Print two labelled lines, Key first.',
      ],
      solution: {
        code: `parts = input().split('=')
print(f"Key: {parts[0]}")
print(f"Value: {parts[1]}")`,
        explanationEn: 'Splitting on = yields at most two pieces for this format; index 0 is the key and index 1 the untouched value string.',
        explanationHi: '= pe split; aage key, peeche value — dono string hi rahenge.',
      },
      edgeCases: [],
      tags: ['io', 'split', 'parsing'],
    },
    {
      id: 'py-io-l2-03-stream-total-avg',
      title: 'Count, Total, Average',
      level: 2,
      seq: 11,
      type: 'coding',
      objective: 'Read a header count, then values on one line, and report three statistics.',
      concept: 'The first input() call reads the header; the second reads the whole list line and maps ints in one go.',
      statement: `Read n on line 1, then n integers on line 2 (space separated). Print THREE lines:

Total: <sum of the n values>
Count: <n>
Avg: <sum / n, printed with exactly 2 decimal places>`,
      inputFormat: 'Line 1: n. Line 2: n integers separated by spaces.',
      outputFormat: 'Total, Count and Avg lines.',
      constraints: 'n from 1 to 20; values -1000 to 1000 (test totals divide evenly enough for 2-decimal safety)',
      complexity: 'O(n)',
      starterBody: `n = int(input())
values = map(int, input().split())
# TODO: total = sum(...); print Total, Count and Avg with :.2f
`,
      examples: [
        { input: '4\n1 2 3 4', output: 'Total: 10\nCount: 4\nAvg: 2.50', explanation: 'Sum 10, count 4, 10/4 = 2.5 printed as 2.50.' },
      ],
      tests: [
        { input: '4\n1 2 3 4', output: 'Total: 10\nCount: 4\nAvg: 2.50', hidden: false },
        { input: '3\n5 5 2', output: 'Total: 12\nCount: 3\nAvg: 4.00', hidden: true },
        { input: '2\n-6 10', output: 'Total: 4\nCount: 2\nAvg: 2.00', hidden: true },
        { input: '5\n0 0 0 0 0', output: 'Total: 0\nCount: 5\nAvg: 0.00', hidden: true },
      ],
      hints: [
        'sum() adds every integer of the mapped list in one call.',
        'Count is just n from line 1.',
        'The average spec :.2f makes 4 print as 4.00.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))
total = sum(values)
print(f"Total: {total}")
print(f"Count: {n}")
print(f"Avg: {total / n:.2f}")`,
        explanationEn: 'The header and list line are two DIFFERENT input reads. sum() plus integer division by a float n gives the average; :.2f fixes the display precision.',
        explanationHi: 'Header alag, list line alag. sum() jodta hai, Avg ke liye :.2f — 2.50 jaisa output.',
      },
      edgeCases: [],
      tags: ['io', 'numbers', 'formatting'],
    },
    {
      id: 'py-io-l2-04-tab-columns',
      title: 'Tab-Separated Columns',
      level: 2,
      seq: 12,
      type: 'coding',
      objective: 'Parse a line containing tab characters and print its parts on separate lines.',
      concept: 'Python string escapes work in source, and split("\\t") cuts on the real tab character.',
      statement: `Read one line whose three words are separated by TAB characters (Unicode 9). Print each word on its own line, keeping order.

Example: input x<TAB>y<TAB>z (with real tabs) prints three lines x, y, z.`,
      inputFormat: 'One line with three tab-separated words.',
      outputFormat: 'Three lines, one word each.',
      constraints: 'Word lengths 1 to 12; exactly two tabs per line',
      complexity: 'O(1)',
      starterBody: `parts = input().split('\t')
# TODO: print each part on its own line
`,
      examples: [
        { input: 'x\ty\tz', output: 'x\ny\nz', explanation: 'Cuts at the two tabs; three words on three lines.' },
      ],
      tests: [
        { input: 'x\ty\tz', output: 'x\ny\nz', hidden: false },
        { input: 'aa\tbb\tcc', output: 'aa\nbb\ncc', hidden: true },
        { input: '1\t22\t333', output: '1\n22\n333', hidden: true },
        { input: 'go\tstop\twait', output: 'go\nstop\nwait', hidden: true },
      ],
      hints: [
        'In source code the tab is written as the escape \\t.',
        'split("\\t") is the character twin of split(\",\").',
        'Three parts means three print calls (or a short loop).',
      ],
      solution: {
        code: `parts = input().split('\t')
for part in parts:
    print(part)`,
        explanationEn: 'One split produces all three words; a for loop prints each list element on its own line in stored order.',
        explanationHi: 'split("\\t") tab pe katta hai; loop har word ki line chhap deta hai.',
      },
      edgeCases: [],
      tags: ['io', 'split', 'tabs'],
    },
    {
      id: 'py-io-l2-05-block-markers',
      title: 'Wrapped Block',
      level: 2,
      seq: 13,
      type: 'coding',
      objective: 'Echo n lines with fixed markers before and after.',
      concept: 'Fixed header and footer prints frame the loop output; n = 0 still prints both markers.',
      statement: `Read n, then n further lines. Print:

START
<each of the n lines, in order>
END

One START line always comes first and one END line always comes last, even when n is 0.`,
      inputFormat: 'Line 1: n. Then n text lines (up to 20 characters).',
      outputFormat: 'START, the n lines, then END.',
      constraints: 'n from 0 to 15',
      complexity: 'O(n)',
      starterBody: `n = int(input())
# TODO: print START, loop over the n lines echoing each, then print END
`,
      examples: [
        { input: '2\nx\ny', output: 'START\nx\ny\nEND', explanation: 'Markers frame the two echoed lines.' },
      ],
      tests: [
        { input: '2\nx\ny', output: 'START\nx\ny\nEND', hidden: false },
        { input: '1\nMid', output: 'START\nMid\nEND', hidden: true },
        { input: '0', output: 'START\nEND', hidden: true },
        { input: '3\ntop\n\nrace', output: 'START\ntop\n\nrace\nEND', hidden: true },
      ],
      hints: [
        'Print START before the loop and END after it.',
        'An empty line input still echoes as an empty line (test 4 has one).',
        'With n = 0 the block contains no body lines.',
      ],
      solution: {
        code: `n = int(input())
print("START")
for _ in range(n):
    print(input())
print("END")`,
        explanationEn: 'print(input()) reads a line and immediately echoes it — handy when no transformation is needed. An empty line echoes as empty; the markers are unconditional.',
        explanationHi: 'Pehle START, beech me loop ki lines, aakhir me END. n = 0 bhi sahi: sirf START aur END.',
      },
      edgeCases: [{ name: 'empty body echoes empty line', input: '2\nx\n\n', output: 'START\nx\n\nEND' }],
      tags: ['io', 'loops'],
    },
    {
      id: 'py-io-l2-06-reverse-echo',
      title: 'Lines In Reverse Order',
      level: 2,
      seq: 14,
      type: 'coding',
      objective: 'Collect n input lines and print them back-to-front.',
      concept: 'A list stores everything first; a reverse range (or reversed()) walks it the other way.',
      statement: `Read n, then n further lines. Print the SAME lines in reverse order (last read comes out first).

With n = 3 and lines a, b, c the output is:

c
b
a`,
      inputFormat: 'Line 1: n. Then n text lines.',
      outputFormat: 'The lines reversed.',
      constraints: 'n from 1 to 20; lines up to 20 characters',
      complexity: 'O(n)',
      starterBody: `n = int(input())
lines = []
for _ in range(n):
    lines.append(input())
# TODO: print the lines from last to first
`,
      examples: [
        { input: '3\na\nb\nc', output: 'c\nb\na', explanation: 'The last line arrives first on the way out.' },
      ],
      tests: [
        { input: '3\na\nb\nc', output: 'c\nb\na', hidden: false },
        { input: '1\nsolo', output: 'solo', hidden: true },
        { input: '4\nw\nx\ny\nz', output: 'z\ny\nx\nw', hidden: true },
        { input: '2\ntuna\nTUNA', output: 'TUNA\ntuna', hidden: true },
      ],
      hints: [
        'Collecting first and printing after is the classic two-phase pattern.',
        'range(n - 1, -1, -1) counts down, or use reversed(lines).',
        'Upper and lower case letters are different characters (case sensitivity test).',
      ],
      solution: {
        code: `n = int(input())
lines = []
for _ in range(n):
    lines.append(input())
for line in reversed(lines):
    print(line)`,
        explanationEn: 'Phase one gathers every line into a list, phase two prints the list contents from the last element to the first with the reversed() helper.',
        explanationHi: 'Collection phir reversed se back-to-front. reversed() list ko ulta chalata hai.',
      },
      edgeCases: [],
      tags: ['io', 'loops', 'lists'],
    },
    {
      id: 'py-io-l2-07-db-line-report',
      title: 'Database Line Report',
      level: 2,
      seq: 15,
      type: 'coding',
      objective: 'Parse a comma-separated record and print a three-field report.',
      concept: 'A record line splits into fields; each field gets its own labelled output line.',
      statement: `Read one record line of the form  id,name,score  where id is a plain integer string, name has no commas, and score is a decimal number string. Print:

ID: <id field>
Name: <name field>
Score: <score field>

All three fields print EXACTLY as they appear in the input (no type conversion).`,
      inputFormat: 'One line: id,name,score with exactly two commas.',
      outputFormat: 'Three labelled lines.',
      constraints: 'id up to 9 digits; name 1-16 chars; score a plain decimal string',
      complexity: 'O(1)',
      starterBody: `parts = input().split(',')
# TODO: print the three labelled lines
`,
      examples: [
        { input: '7,Harshal,90', output: 'ID: 7\nName: Harshal\nScore: 90', explanation: 'Split on commas, print each field with its label.' },
      ],
      tests: [
        { input: '7,Harshal,90', output: 'ID: 7\nName: Harshal\nScore: 90', hidden: false },
        { input: '1,A B,80', output: 'ID: 1\nName: A B\nScore: 80', hidden: true },
        { input: '42,Zed,75.5', output: 'ID: 42\nName: Zed\nScore: 75.5', hidden: true },
        { input: '0,Zero,0.0', output: 'ID: 0\nName: Zero\nScore: 0.0', hidden: true },
      ],
      hints: [
        'Two commas create exactly three fields.',
        'Names may contain spaces (A B) but never commas.',
        'Score can look like 75.5 — printing it unchanged is the safest and the required behaviour.',
      ],
      solution: {
        code: `parts = input().split(',')
print(f"ID: {parts[0]}")
print(f"Name: {parts[1]}")
print(f"Score: {parts[2]}")`,
        explanationEn: 'Untouched pass-through: after the comma split nothing needs conversion, because the report shows the raw field text under labels.',
        explanationHi: 'Fields ko waise hi chhap do — 75.5 bhi waisa hi; conversion ki zarurat nahi.',
      },
      edgeCases: [],
      tags: ['io', 'split', 'parsing'],
    },
    {
      id: 'py-io-l3-01-records-max',
      title: 'Highest Scorer',
      level: 3,
      seq: 16,
      type: 'coding',
      objective: 'Read records, track the maximum score while streaming, then report it.',
      concept: 'Update-on-the-fly max tracking avoids a second pass: best_name changes only on strictly bigger scores.',
      statement: `Read n, then n lines each of the form  name=score  (name has no spaces or = and score is an integer). For each record print:

<name>: <score>

After all records print:

Max: <name of the record with the highest score>

On ties the EARLIEST record wins.`,
      inputFormat: 'Line 1: n. Then n lines name=score.',
      outputFormat: 'One line per record, then the Max line.',
      constraints: 'n from 1 to 20; scores -1000 to 1000; names 1-10 chars',
      complexity: 'O(n)',
      starterBody: `n = int(input())
best_name = None
best_score = None
for _ in range(n):
    parts = input().split('=')
    name = parts[0]
    score = int(parts[1])
    # TODO: print the record line, then compare and remember the best
`,
      examples: [
        { input: '3\nA=5\nB=9\nC=4', output: 'A: 5\nB: 9\nC: 4\nMax: B', explanation: 'B holds the strictly highest score.' },
      ],
      tests: [
        { input: '3\nA=5\nB=9\nC=4', output: 'A: 5\nB: 9\nC: 4\nMax: B', hidden: false },
        { input: '3\nA=9\nB=9\nC=2', output: 'A: 9\nB: 9\nC: 2\nMax: A', hidden: true },
        { input: '1\nX=3', output: 'X: 3\nMax: X', hidden: true },
        { input: '2\nP=1\nQ=5', output: 'P: 1\nQ: 5\nMax: Q', hidden: true },
      ],
      hints: [
        'Two tests share the top score — keep the FIRST one: use strict > when comparing.',
        'best_score starting as None lets the very first record initialise cleanly.',
        'The record line prints for every input no matter what the comparison shows.',
      ],
      solution: {
        code: `n = int(input())
best_name = None
best_score = None
for _ in range(n):
    parts = input().split('=')
    name = parts[0]
    score = int(parts[1])
    print(f"{name}: {score}")
    if best_score is None or score > best_score:
        best_score = score
        best_name = name
print(f"Max: {best_name}")`,
        explanationEn: 'Each record echoes, then updates the best only when strictly greater — so the earliest of equal scores keeps the Max title. Trace B: 9 replaces 5; later 9 from A-tie style inputs never replaces because 9 > 9 is false.',
        explanationHi: 'Har record print, phir sirf BADE score par best badalta hai; barabar par pehla jeetta hai (strict >).',
      },
      edgeCases: [{ name: 'tie keeps earliest', input: '3\nA=9\nB=9\nC=2', output: 'A: 9\nB: 9\nC: 2\nMax: A' }],
      tags: ['io', 'parsing', 'max'],
    },
    {
      id: 'py-io-l3-02-tag-plain-report',
      title: 'Tags vs Plain Lines',
      level: 3,
      seq: 17,
      type: 'coding',
      objective: 'Classify every input line by a prefix and report both classes.',
      concept: 'startswith() checks a prefix; two counters accumulate from streamed lines.',
      statement: `Read n, then n further lines. A line counts as a TAG if it starts with # (including a line that is just #). Otherwise it is PLAIN. Print at the end:

Tags: <number of tag lines>
Plain: <number of plain lines>`,
      inputFormat: 'Line 1: n. Then n lines (each 1-20 characters).',
      outputFormat: 'Tags line then Plain line.',
      constraints: 'n from 1 to 15',
      complexity: 'O(n)',
      starterBody: `n = int(input())
tags = 0
plain = 0
for _ in range(n):
    line = input()
    # TODO: classify by the # prefix and count it
`,
      examples: [
        { input: '4\n#a\nb\n#c\nd', output: 'Tags: 2\nPlain: 2', explanation: 'Two # lines and two plain lines.' },
      ],
      tests: [
        { input: '4\n#a\nb\n#c\nd', output: 'Tags: 2\nPlain: 2', hidden: false },
        { input: '2\nxx\nyy', output: 'Tags: 0\nPlain: 2', hidden: true },
        { input: '1\n#', output: 'Tags: 1\nPlain: 0', hidden: true },
        { input: '3\n#x\n#y\nzz', output: 'Tags: 2\nPlain: 1', hidden: true },
      ],
      hints: [
        'line.startswith("#") is true even for the bare # line.',
        'Two counters, one if/else per line.',
        'The report comes AFTER the loop, counts only.',
      ],
      solution: {
        code: `n = int(input())
tags = 0
plain = 0
for _ in range(n):
    line = input()
    if line.startswith('#'):
        tags += 1
    else:
        plain += 1
print(f"Tags: {tags}")
print(f"Plain: {plain}")`,
        explanationEn: 'Every line gets one classification branch, bumping exactly one counter; startswith() makes the bare-# case free.',
        explanationHi: '# se shuru hota hai to TAG warna PLAIN; dono counter ligne loop me badhte hain.',
      },
      edgeCases: [],
      tags: ['io', 'classification'],
    },
    {
      id: 'py-io-l3-03-message-protocol',
      title: 'Message Protocol Uppercase',
      level: 3,
      seq: 18,
      type: 'coding',
      objective: 'Apply a numbered protocol prefix and case transformation per line.',
      concept: '1-based protocol numbering plus upper(); empty lines and unchanged-case inputs are valid.',
      statement: `Read n, then n further lines. For each line print, using 1-based numbering:

MSG-<i>: <the line in UPPERCASE>

Lines may contain spaces and become uppercase wholesale. With n = 0 print nothing.`,
      inputFormat: 'Line 1: n. Then n lines of text.',
      outputFormat: 'One protocol line per input line.',
      constraints: 'n from 0 to 10; lines up to 30 chars',
      complexity: 'O(n)',
      starterBody: `n = int(input())
# TODO: print MSG-<i>: <uppercased line> for each line
`,
      examples: [
        { input: '2\nhello world\nBYE', output: 'MSG-1: HELLO WORLD\nMSG-2: BYE', explanation: 'Line 1 letters raise to caps; BYE is already uppercase.' },
      ],
      tests: [
        { input: '2\nhello world\nBYE', output: 'MSG-1: HELLO WORLD\nMSG-2: BYE', hidden: false },
        { input: '1\nx', output: 'MSG-1: X', hidden: true },
        { input: '3\na\nB\nc d', output: 'MSG-1: A\nMSG-2: B\nMSG-3: C D', hidden: true },
        { input: '0', output: '', hidden: true },
      ],
      hints: [
        'upper() leaves already-uppercase text unchanged (BYE stays BYE).',
        'The prefix number starts at 1 like the earlier numbered-lines question.',
        'Internal spaces are preserved inside the uppercased text.',
      ],
      solution: {
        code: `n = int(input())
for i in range(n):
    line = input()
    print(f"MSG-{i + 1}: {line.upper()}")`,
        explanationEn: 'The loop pairs the counter with each read; the f-string embeds i + 1 in the prefix and upper() rebuilds the text in capital letters.',
        explanationHi: 'Count + line ek saath; upper() sabko bade akshar me badal deta hai.',
      },
      edgeCases: [],
      tags: ['io', 'strings', 'loops'],
    },
    {
      id: 'py-io-l3-04-alignment-report',
      title: 'Aligned Columns',
      level: 3,
      seq: 19,
      type: 'coding',
      objective: 'Produce fixed-width columns with ljust and rjust.',
      concept: 'ljust pads names to a fixed width on the left column, rjust pads numbers right-aligned in the second column.',
      statement: `Read three record lines, each of the form  name=number  where name is 1-12 characters (no spaces) and number is an integer (may be negative). Print one line per record in EXACTLY this layout, which you must fill using ljust(12) for the name and rjust(5) for the number with NOTHING between or after them:

<name padded to 12 chars><number padded to width 5>

Example: for Hi=7 the printed line is  Hi          7  (Hi plus ten spaces from ljust, then the number 7 right-aligned in width 5, meaning four spaces before the 7).`,
      inputFormat: 'Three lines name=number.',
      outputFormat: 'Three aligned lines.',
      constraints: 'number fits in 5 characters (not wider); names 1-12 chars',
      complexity: 'O(1)',
      starterBody: `for _ in range(3):
    parts = input().split('=')
    name = parts[0]
    number = parts[1]
    # TODO: print name.ljust(12) + number.rjust(5)
`,
      examples: [
        { input: 'Hi=7\nEverything=12345\nab=100', output: 'Hi              7\nEverything  12345\nab            100', explanation: 'Column 1 is exactly 12 wide (then the gap runs into the number padding), column 2 is exactly 5 wide.' },
      ],
      tests: [
        { input: 'Hi=7\nEverything=12345\nab=100', output: 'Hi              7\nEverything  12345\nab            100', hidden: false },
        { input: 'Water_Melon=55\nx=-4\nabc=9', output: 'Water_Melon    55\nx              -4\nabc             9', hidden: true },
        { input: 'Two=77\nOk=10000\nz=1', output: 'Two            77\nOk          10000\nz               1', hidden: true },
        { input: 'ab=-10\ncd=12\nefgh=321', output: 'ab            -10\ncd             12\nefgh          321', hidden: true },
      ],
      hints: [
        'ljust(12) adds trailing spaces so the name becomes 12 characters wide.',
        'rjust(5) counts the MINUS sign as a character when padding negative numbers.',
        'Confirm the byte counts: Hi + 10 pad + 4 pad + 7 = the 17-character example line.',
      ],
      solution: {
        code: `for _ in range(3):
    parts = input().split('=')
    name = parts[0]
    number = parts[1]
    print(name.ljust(12) + number.rjust(5))`,
        explanationEn: 'ljust extends the name to a fixed 12-character field; rjust right-aligns the number text into a 5-character field, giving stable columns like a printed table.',
        explanationHi: 'ljust naam ko 12 char ka gata charan banata, rjust number ko 5 ka. Column taiyaar.',
      },
      edgeCases: [],
      tags: ['io', 'formatting', 'alignment'],
    },
    {
      id: 'py-io-l3-05-mail-domains',
      title: 'Mail Domains',
      level: 3,
      seq: 20,
      type: 'coding',
      objective: 'Extract the domain part of email addresses read line by line.',
      concept: 'split("@") takes the text after the single @ as a lowercase-safe string field.',
      statement: `Read n, then n lines, each a simple email address local@domain where local has no @ and domain ends the line. For each address print:

Domain: <the part after the @>`,
      inputFormat: 'Line 1: n. Then n email lines.',
      outputFormat: 'One Domain line per email.',
      constraints: 'n from 1 to 15; exactly one @ per line; domains 2-20 chars (letters, digits, dots)',
      complexity: 'O(n)',
      starterBody: `n = int(input())
for _ in range(n):
    line = input()
    # TODO: print the domain (text after @)
`,
      examples: [
        { input: '2\nstudent@college.edu\ninfo@trains.io', output: 'Domain: college.edu\nDomain: trains.io', explanation: 'Everything after the single @ is the domain.' },
      ],
      tests: [
        { input: '2\nstudent@college.edu\ninfo@trains.io', output: 'Domain: college.edu\nDomain: trains.io', hidden: false },
        { input: '1\na@b.co', output: 'Domain: b.co', hidden: true },
        { input: '3\nx1@d.in\ny@shop1.com\nz@deep.sub.net', output: 'Domain: d.in\nDomain: shop1.com\nDomain: deep.sub.net', hidden: true },
        { input: '2\nmain@XYZ.org\nroot@LocalHost.in', output: 'Domain: XYZ.org\nDomain: LocalHost.in', hidden: true },
      ],
      hints: [
        'Exactly one @ exists per line, so split("@") gives exactly two pieces.',
        'The local part is thrown away; index 1 keeps the domain.',
        'Dots inside the domain stay untouched — slicing is not needed.',
      ],
      solution: {
        code: `n = int(input())
for _ in range(n):
    line = input()
    domain = line.split('@')[1]
    print(f"Domain: {domain}")`,
        explanationEn: 'The protocol guarantees one @, so the second split piece IS the domain; it is printed unchanged with the Domain label.',
        explanationHi: '@ ke baad ka hissa hi domain hai; split se mila, label ke saath chhap diya.',
      },
      edgeCases: [],
      tags: ['io', 'parsing'],
    },
  ],
};
