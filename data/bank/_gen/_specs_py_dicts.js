'use strict';
/* py-dicts specs — Python topic 10 of 14.
   Backtick template literals carry real newlines; no \n escape discipline.
   Never put a backtick or ${ inside content.
   Distinct from py-strings (char/vowel counting) and py-lists (no key-value structures):
   this topic teaches dict building, lookups, get/pop, insertion order and aggregation. */

module.exports = {
  language: 'python',
  topic: {
    id: 'py-dicts',
    name: 'Dictionaries',
    description: 'Python dict operations: word-to-length maps, number tallies, presence checks, get with default, longest-word scans, per-key sums, first-appearance index maps, inverted index lookups, ranking by length, most-frequent words with tie rules, value totals, first-letter groups, pop removal, two-line merges, grade buckets, length groups, best-per-key, top-two counts and last-recorded values.',
    sort_order: 10,
  },
  questions: [
    {
      id: 'py-dicts-l1-01-word-length-map',
      title: 'Word Length Map',
      level: 1,
      seq: 1,
      type: 'coding',
      objective: 'Store a computed property per key.',
      concept: 'Each word becomes a dict key; its length is the value; insertion order preserves first appearance.',
      statement: `Read n (1-50) and then n words (no spaces inside). Build a dictionary mapping each word to its length and print one line per DISTINCT word, in order of FIRST appearance:

<word>: <length>

Example: for apple dog hi the lines are apple: 5, dog: 3, hi: 2`,
      inputFormat: 'Line 1: n. Line 2: n words.',
      outputFormat: 'One <word>: <length> line per distinct word.',
      constraints: '1 to 50 words;',
      complexity: 'O(n)',
      starterBody: `n = int(input())
words = input().split()
# TODO: dict word -> len(word); print in first-appearance order
`,
      examples: [
        { input: '3\napple dog hi', output: 'apple: 5\ndog: 3\nhi: 2', explanation: 'Each distinct word once, with its character count.' },
      ],
      tests: [
        { input: '3\napple dog hi', output: 'apple: 5\ndog: 3\nhi: 2', hidden: false },
        { input: '1\nkiwi', output: 'kiwi: 4', hidden: true },
        { input: '4\na aa aaa aa', output: 'a: 1\naa: 2\naaa: 3', hidden: true },
        { input: '2\nhello hi', output: 'hello: 5\nhi: 2', hidden: true },
      ],
      hints: [
        'A repeated word must NOT create a second line - assignments to an existing key do not move it.',
        'd[w] = len(w) builds the map as the list walks by.',
        'for w in d iterates keys in first-appearance order.',
      ],
      solution: {
        code: `n = int(input())
words = input().split()
d = {}
for w in words:
    d[w] = len(w)
for w in d:
    print(w + ': ' + str(d[w]))`,
        explanationEn: 'Assigning into the dict stores one entry per distinct key; iterating the dict reads the keys back in arrival order.',
        explanationHi: 'd[w] = len(w) se banao; dict se order me print.',
      },
      edgeCases: [],
      tags: ['dicts', 'mapping'],
    },
    {
      id: 'py-dicts-l1-02-tally-counts',
      title: 'Tally Counts',
      level: 1,
      seq: 2,
      type: 'coding',
      objective: 'Count repeated values with a dict.',
      concept: 'd[v] = d.get(v, 0) + 1 - the classic accumulator pattern turning counts into values.',
      statement: `Read n (1-100) and then n integers. Count how many times each value appears using a dictionary and print one line per distinct value, in order of first appearance:

<value>: <count>

Example: for 4 2 4 4 2 the lines are 4: 3 and 2: 2`,
      inputFormat: 'Line 1: n. Line 2: n integers.',
      outputFormat: 'One <value>: <count> line per distinct value.',
      constraints: '1 to 100 values',
      complexity: 'O(n)',
      starterBody: `n = int(input())
values = list(map(int, input().split()))
# TODO: d[v] = d.get(v, 0) + 1; print each key with its count
`,
      examples: [
        { input: '5\n4 2 4 4 2', output: '4: 3\n2: 2', explanation: '4 appears three times, 2 twice - the dict tallies on one scan.' },
      ],
      tests: [
        { input: '5\n4 2 4 4 2', output: '4: 3\n2: 2', hidden: false },
        { input: '1\n7', output: '7: 1', hidden: true },
        { input: '4\n1 2 3 1', output: '1: 2\n2: 1\n3: 1', hidden: true },
        { input: '3\n5 5 5', output: '5: 3', hidden: true },
      ],
      hints: [
        "d.get(v, 0) supplies the current count or a zero start - then add one.",
        'A plain d[v] lookup would crash on the first visit; the default argument prevents that.',
        'Print by iterating d directly - counts ride along as values.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))
d = {}
for v in values:
    d[v] = d.get(v, 0) + 1
for v in d:
    print(str(v) + ': ' + str(d[v]))`,
        explanationEn: 'The get-with-default idiom handles both the fresh-key creation and the increment in a single expression.',
        explanationHi: 'd.get(v, 0) + 1: absent key par zero se shuru, phir badhta.',
      },
      edgeCases: [],
      tags: ['dicts', 'counting'],
    },
    {
      id: 'py-dicts-l1-03-key-present-check',
      title: 'Key Present Check',
      level: 1,
      seq: 3,
      type: 'coding',
      objective: 'Ask the dict whether a key exists.',
      concept: "The in operator tests key membership without touching values.",
      statement: `Read n (1-100), then n integers, then one query integer x. Store the values as dict keys (value -> True). Print exactly one line:

In: Yes   (if x is among the stored keys)
In: No    (otherwise)

Example: for 10 20 30 with x=20 the line is In: Yes`,
      inputFormat: 'Line 1: n. Line 2: n integers. Line 3: x.',
      outputFormat: 'One line: In: Yes or In: No.',
      constraints: '1 to 100 values',
      complexity: 'O(n)',
      starterBody: `n = int(input())
values = list(map(int, input().split()))
x = int(input())
# TODO: fill a dict, then test x in d
`,
      examples: [
        { input: '3\n10 20 30\n20', output: 'In: Yes', explanation: '20 sits in the dict as a key.' },
      ],
      tests: [
        { input: '3\n10 20 30\n20', output: 'In: Yes', hidden: false },
        { input: '3\n10 20 30\n25', output: 'In: No', hidden: true },
        { input: '1\n5\n5', output: 'In: Yes', hidden: true },
        { input: '1\n5\n9', output: 'In: No', hidden: true },
      ],
      hints: [
        "d[v] = True marks presence; the VALUE here is just a flag.",
        "'x in d' checks keys only - it never raises an error.",
        'Yes and No are plain words after the In: label.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))
x = int(input())
d = {}
for v in values:
    d[v] = True
print('In: ' + ('Yes' if x in d else 'No'))`,
        explanationEn: 'Membership is a constant-time key check; the flag value is irrelevant, a dict here behaves like a fast presence set.',
        explanationHi: 'Key flag hai; x in d se Yes/No nikalta hai.',
      },
      edgeCases: [],
      tags: ['dicts', 'membership'],
    },
    {
      id: 'py-dicts-l1-04-count-specific-get',
      title: 'Count With Default',
      level: 1,
      seq: 4,
      type: 'coding',
      objective: 'Look up a count safely for an absent key.',
      concept: 'd.get(x, 0) returns the stored count or a chosen fallback when the key is missing.',
      statement: `Read n (1-100), then n integers, then one query integer x. Tally the values into a dict (value -> count). Print the count of x with a ZERO when x never appears:

Count: <c>

Example: for 1 2 1 1 3 with x=1 the line is Count: 3`,
      inputFormat: 'Line 1: n. Line 2: n integers. Line 3: x.',
      outputFormat: 'One Count: line.',
      constraints: '1 to 100 values',
      complexity: 'O(n)',
      starterBody: `n = int(input())
values = list(map(int, input().split()))
x = int(input())
# TODO: tally, then d.get(x, 0)
`,
      examples: [
        { input: '5\n1 2 1 1 3\n1', output: 'Count: 3', explanation: 'Three 1s are stored; get returns 3.' },
      ],
      tests: [
        { input: '5\n1 2 1 1 3\n1', output: 'Count: 3', hidden: false },
        { input: '5\n1 2 1 1 3\n5', output: 'Count: 0', hidden: true },
        { input: '1\n7\n7', output: 'Count: 1', hidden: true },
        { input: '2\n4 4\n3', output: 'Count: 0', hidden: true },
      ],
      hints: [
        'get(key, default) never raises - the missing key falls back to 0.',
        'The tally is the same d[v] = d.get(v, 0) + 1 loop.',
        'One line out: Count: plus the number.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))
x = int(input())
d = {}
for v in values:
    d[v] = d.get(v, 0) + 1
print('Count: ' + str(d.get(x, 0)))`,
        explanationEn: 'The same get default now has two jobs: building the tally and answering the query without a crashed lookup.',
        explanationHi: 'get(x, 0) - ke paas na ho to zero, warna count.',
      },
      edgeCases: [],
      tags: ['dicts', 'get'],
    },
    {
      id: 'py-dicts-l1-05-longest-word',
      title: 'Longest Word Scan',
      level: 1,
      seq: 5,
      type: 'coding',
      objective: 'Pick the key with the biggest value.',
      concept: 'Store len per word, then walk the dict keys and remember the first with the maximal value.',
      statement: `Read n (1-50) and then n words (no spaces). Build a dict of word -> length. Print the LONGEST word; if several words share the top length, the FIRST one encountered wins:

Longest: <word>

Example: for app banana pie the line is Longest: banana`,
      inputFormat: 'Line 1: n. Line 2: n words.',
      outputFormat: 'One Longest: line.',
      constraints: '1 to 50 words',
      complexity: 'O(n)',
      starterBody: `n = int(input())
words = input().split()
# TODO: dict word -> len; find the key with max value
`,
      examples: [
        { input: '3\napp banana pie', output: 'Longest: banana', explanation: 'banana has 6 letters, clearly the top.' },
      ],
      tests: [
        { input: '3\napp banana pie', output: 'Longest: banana', hidden: false },
        { input: '4\naa bb cc dd', output: 'Longest: aa', hidden: true },
        { input: '2\nhi hello', output: 'Longest: hello', hidden: true },
        { input: '3\nzzz abc def', output: 'Longest: zzz', hidden: true },
      ],
      hints: [
        'Track best = "" and best_len = -1; update only on strictly greater length.',
        'Iterating d gives keys in first-appearance order - the tie rule follows free.',
        'The value stored is len(w); compare VALUES not keys.',
      ],
      solution: {
        code: `n = int(input())
words = input().split()
d = {}
for w in words:
    d[w] = len(w)
best = None
best_len = -1
for w in d:
    if d[w] > best_len:
        best_len = d[w]
        best = w
print('Longest: ' + best)`,
        explanationEn: 'A strict-greater comparison over dict keys keeps the first maximizer because later equal values never replace the held one.',
        explanationHi: 'Strictly > only best w par badalta; baraber par pehla hi reht hai.',
      },
      edgeCases: [],
      tags: ['dicts', 'scan'],
    },
    {
      id: 'py-dicts-l1-06-sum-per-key',
      title: 'Sum Per Key',
      level: 1,
      seq: 6,
      type: 'coding',
      objective: 'Aggregate repeated keys by adding.',
      concept: 'Each pair line updates d[key] += value; the dict holds a running total per key.',
      statement: `Read n (1-50). Then read n lines, each a word followed by an integer (key value). Sum the integers into a dict and print one line per distinct key, in order of first appearance:

<key>: <total>

Example: for apple 5, dog 2, apple 3 the lines are apple: 8 and dog: 2`,
      inputFormat: 'Line 1: n. Then n lines: key value.',
      outputFormat: 'One <key>: <total> line per distinct key.',
      constraints: '1 to 50 key lines',
      complexity: 'O(n)',
      starterBody: `n = int(input())
d = {}
# TODO: read n pair lines, d[k] += v, print each key
`,
      examples: [
        { input: '3\napple 5\ndog 2\napple 3', output: 'apple: 8\ndog: 2', explanation: 'apple 5 then apple 3 merge into one total 8.' },
      ],
      tests: [
        { input: '3\napple 5\ndog 2\napple 3', output: 'apple: 8\ndog: 2', hidden: false },
        { input: '1\nmango 7', output: 'mango: 7', hidden: true },
        { input: '3\nkiwi 1\nkiwi 1\nkiwi 1', output: 'kiwi: 3', hidden: true },
        { input: '2\nb 2\na 1', output: 'b: 2\na: 1', hidden: true },
      ],
      hints: [
        'Read with k, v = input().split() then v = int(v).',
        'Sum updates: d[k] = d.get(k, 0) + v.',
        'New keys append at the dict tail; old keys update in place - order stays first appearance.',
      ],
      solution: {
        code: `n = int(input())
d = {}
for _ in range(n):
    k, v = input().split()
    d[k] = d.get(k, 0) + int(v)
for k in d:
    print(k + ': ' + str(d[k]))`,
        explanationEn: 'get-with-default again, but accumulating into the value; insertion order locks in the report sequence no matter where repeats appear.',
        explanationHi: 'Har pair par tottal jodo (get default ke saath); pehli baar wala order hi jagah taapa hai.',
      },
      edgeCases: [],
      tags: ['dicts', 'aggregation'],
    },
    {
      id: 'py-dicts-l1-07-first-index-map',
      title: 'First Appearance Index',
      level: 1,
      seq: 7,
      type: 'coding',
      objective: 'Record where each key first landed.',
      concept: 'Only the first arrival writes the value: d[w] = i skipped when w already present.',
      statement: `Read n (1-50) and then n words. Map each DISTINCT word to the 0-BASED index of its first appearance and print one line per distinct word, in first-appearance order:

<word>: <index>

Example: for x y z x the lines are x: 0, y: 1, z: 2 (the repeated x shows once).`,
      inputFormat: 'Line 1: n. Line 2: n words.',
      outputFormat: 'One <word>: <index> line per distinct word.',
      constraints: '1 to 50 words',
      complexity: 'O(n)',
      starterBody: `n = int(input())
words = input().split()
# TODO: record the first index of each distinct word
`,
      examples: [
        { input: '4\nx y z x', output: 'x: 0\ny: 1\nz: 2', explanation: 'Later occurrences of x are ignored - the value never moves.' },
      ],
      tests: [
        { input: '4\nx y z x', output: 'x: 0\ny: 1\nz: 2', hidden: false },
        { input: '5\na b a b a', output: 'a: 0\nb: 1', hidden: true },
        { input: '1\nhi', output: 'hi: 0', hidden: true },
        { input: '3\ndog cat dog', output: 'dog: 0\ncat: 1', hidden: true },
      ],
      hints: [
        'if w not in d: d[w] = i - the guard freezes the first index.',
        'enumerate(words, 0) supplies i automatically.',
        'Repeats must NOT overwrite the stored index.',
      ],
      solution: {
        code: `n = int(input())
words = input().split()
d = {}
for i, w in enumerate(words):
    if w not in d:
        d[w] = i
for w in d:
    print(w + ': ' + str(d[w]))`,
        explanationEn: 'Writing only on first sight turns the dict into an index registry; iteration then replays the arrival order.',
        explanationHi: 'Pehli baar par hi index save; aage ke repeats ignore.',
      },
      edgeCases: [],
      tags: ['dicts', 'indexing'],
    },
    {
      id: 'py-dicts-l1-08-pos-get-default',
      title: 'Position Or Minus One',
      level: 1,
      seq: 8,
      type: 'coding',
      objective: 'Answer a key lookup with a conventional fallback.',
      concept: 'd.get(q, -1) turns a missing key into the sentinel -1 instead of an error.',
      statement: `Read n (1-50), then n words (no spaces), then one query word q. Map each word to its first 0-based index. Print:

Pos: <i>   (the first index of q)
Pos: -1    (when q is not present)

Example: for a b c b with q=b the line is Pos: 1`,
      inputFormat: 'Line 1: n. Line 2: n words. Line 3: q.',
      outputFormat: 'One Pos: line.',
      constraints: '1 to 50 words',
      complexity: 'O(n)',
      starterBody: `n = int(input())
words = input().split()
q = input()
# TODO: first-index map, then d.get(q, -1)
`,
      examples: [
        { input: '4\na b c b\nb', output: 'Pos: 1', explanation: 'b first appears at index 1 (0-based).' },
      ],
      tests: [
        { input: '4\na b c b\nb', output: 'Pos: 1', hidden: false },
        { input: '4\na b c b\nz', output: 'Pos: -1', hidden: true },
        { input: '1\nhi\nhi', output: 'Pos: 0', hidden: true },
        { input: '2\nx y\nx', output: 'Pos: 0', hidden: true },
      ],
      hints: [
        'The map uses the same not-in guard as the first-index registry.',
        'get(q, -1) answers both branches in one call.',
        'Indices are 0-based - the very first word is Pos: 0.',
      ],
      solution: {
        code: `n = int(input())
words = input().split()
q = input()
d = {}
for i, w in enumerate(words):
    if w not in d:
        d[w] = i
print('Pos: ' + str(d.get(q, -1)))`,
        explanationEn: 'A sentinel default folds the miss case into the same expression; the branch vanishes from the code.',
        explanationHi: 'Na mile to get -1 lauta; ho to pehli jagah.',
      },
      edgeCases: [],
      tags: ['dicts', 'get'],
    },
    {
      id: 'py-dicts-l2-01-invert-index-lookup',
      title: 'Index To Word Lookup',
      level: 2,
      seq: 9,
      type: 'coding',
      objective: 'Invert the mapping: positions as keys.',
      concept: 'Building {i: word} makes positional reads O(1); the test then asks one such read.',
      statement: `Read n (1-100), then n words (no spaces). Build a dictionary mapping each 0-BASED position to its word (keys 0..n-1). Then read an index i (0 <= i < n) and print:

Word: <word>

Example: for ant bee cat with i=1 the line is Word: bee`,
      inputFormat: 'Line 1: n. Line 2: n words. Line 3: i.',
      outputFormat: 'One Word: line.',
      constraints: '1 to 100 words; 0 <= i < n',
      complexity: 'O(n)',
      starterBody: `n = int(input())
words = input().split()
i = int(input())
# TODO: dict i -> word, then print d[i]
`,
      examples: [
        { input: '3\nant bee cat\n1', output: 'Word: bee', explanation: 'Key 1 holds the second word.' },
      ],
      tests: [
        { input: '3\nant bee cat\n1', output: 'Word: bee', hidden: false },
        { input: '3\nant bee cat\n0', output: 'Word: ant', hidden: true },
        { input: '3\nant bee cat\n2', output: 'Word: cat', hidden: true },
        { input: '2\nx y\n1', output: 'Word: y', hidden: true },
      ],
      hints: [
        'The keys here are integers i, not the words themselves.',
        "d[i] = w inside a plain positional loop (or dict(enumerate(words))).",
        'Print str keys join fine - lookup with d[i] directly.',
      ],
      solution: {
        code: `n = int(input())
words = input().split()
i = int(input())
d = {}
for j, w in enumerate(words):
    d[j] = w
print('Word: ' + d[i])`,
        explanationEn: 'Flipping which side becomes the key demonstrates that dicts generalize any association, not just name-to-thing.',
        explanationHi: 'Ab index key hai aur word value; d[i] se seedha word.',
      },
      edgeCases: [],
      tags: ['dicts', 'invert'],
    },
    {
      id: 'py-dicts-l2-02-ranked-by-length',
      title: 'Ranked By Length',
      level: 2,
      seq: 10,
      type: 'coding',
      objective: 'Reorder dict keys by their values.',
      concept: 'sorted() over dict keys with a composite key: primary descending length, secondary first-appearance order.',
      statement: `Read n (1-50) and then n words (no spaces). Build a dict word -> length. Print each DISTINCT word with its length, ordered by length DESCENDING; words of equal length stay in first-appearance order:

<word>: <length>

Example: for app banana pie dog the lines are banana: 6, app: 3, pie: 3, dog: 3`,
      inputFormat: 'Line 1: n. Line 2: n words.',
      outputFormat: 'Ordered <word>: <length> lines.',
      constraints: '1 to 50 words',
      complexity: 'O(n log n)',
      starterBody: `n = int(input())
words = input().split()
d = {}
for w in words:
    d[w] = len(w)
# TODO: sort keys by (-length, first appearance) and print
`,
      examples: [
        { input: '4\napp banana pie dog', output: 'banana: 6\napp: 3\npie: 3\ndog: 3', explanation: 'banana leads; the three-length words keep arrival order.' },
      ],
      tests: [
        { input: '4\napp banana pie dog', output: 'banana: 6\napp: 3\npie: 3\ndog: 3', hidden: false },
        { input: '3\naa bb c', output: 'aa: 2\nbb: 2\nc: 1', hidden: true },
        { input: '2\nxy a', output: 'xy: 2\na: 1', hidden: true },
        { input: '1\nsolo', output: 'solo: 4', hidden: true },
      ],
      hints: [
        'Take an arrival index first: order = {w: i for i, w in enumerate(d)}.',
        'The sort key is (-len, arrival): sortkey = lambda w: (-d[w], order[w]).',
        'Iterate sorted(d, key=sortkey) and print inside the loop.',
      ],
      solution: {
        code: `n = int(input())
words = input().split()
d = {}
for w in words:
    d[w] = len(w)
order = {w: i for i, w in enumerate(d)}
for w in sorted(d, key=lambda w: (-d[w], order[w])):
    print(w + ': ' + str(d[w]))`,
        explanationEn: 'A two-part sort key realizes the dual rule: negative length for descending, arrival index for stable ties.',
        explanationHi: 'Sort key: -length + arrival index - bade pehle, baraber pehle aaye.',
      },
      edgeCases: [],
      tags: ['dicts', 'sorting'],
    },
    {
      id: 'py-dicts-l2-03-most-frequent-word',
      title: 'Most Frequent Word',
      level: 2,
      seq: 11,
      type: 'coding',
      objective: 'Report the top count key.',
      concept: 'Scan counts.items() keeping the strict maximum; insertion order breaks ties toward the earliest.',
      statement: `Read n (1-100) and then n words (no spaces). Count occurrences with a dict. Print the word with the HIGHEST count; on a tie the word that appeared FIRST in the input wins:

Top: <word>

Example: for dog cat dog bird the line is Top: dog (count 2)`,
      inputFormat: 'Line 1: n. Line 2: n words.',
      outputFormat: 'One Top: line.',
      constraints: '1 to 100 words',
      complexity: 'O(n)',
      starterBody: `n = int(input())
words = input().split()
counts = {}
for w in words:
    counts[w] = counts.get(w, 0) + 1
# TODO: pick the key with the highest count, first on ties
`,
      examples: [
        { input: '4\ndog cat dog bird', output: 'Top: dog', explanation: 'dog: 2 beats bird: 1 and cat: 1.' },
      ],
      tests: [
        { input: '4\ndog cat dog bird', output: 'Top: dog', hidden: false },
        { input: '3\na b c', output: 'Top: a', hidden: true },
        { input: '5\nb b a a c', output: 'Top: b', hidden: true },
        { input: '4\nx x x y', output: 'Top: x', hidden: true },
      ],
      hints: [
        'Use > (not >=) in the comparison - equal counts never dethrone the earlier key.',
        'counts.items() yields (word, count) pairs in insertion order.',
        'The all-1 case answers with the first word typed.',
      ],
      solution: {
        code: `n = int(input())
words = input().split()
counts = {}
for w in words:
    counts[w] = counts.get(w, 0) + 1
best = None
best_c = -1
for w, c in counts.items():
    if c > best_c:
        best_c = c
        best = w
print('Top: ' + best)`,
        explanationEn: 'The strict comparison plus insertion-order iteration implements an arbitrary but deterministic tie rule in two lines.',
        explanationHi: 'Count > hi replacement karta; baraber par pehla word jeeta.',
      },
      edgeCases: [],
      tags: ['dicts', 'aggregation'],
    },
    {
      id: 'py-dicts-l2-04-total-of-values',
      title: 'Total Of All Values',
      level: 2,
      seq: 12,
      type: 'coding',
      objective: 'Sum across the dict values.',
      concept: 'sum(d.values()) aggregates whatever each key accumulated.',
      statement: `Read n (1-50). Then read n lines, each a word followed by an integer (key value). Sum ALL the integers (across every key) and print:

Total: <t>

Example: for apple 5, dog 2, apple 3 the line is Total: 10`,
      inputFormat: 'Line 1: n. Then n lines: key value.',
      outputFormat: 'One Total: line.',
      constraints: '1 to 50 key lines',
      complexity: 'O(n)',
      starterBody: `n = int(input())
d = {}
# TODO: read pairs into the dict; answer sum(d.values())
`,
      examples: [
        { input: '3\napple 5\ndog 2\napple 3', output: 'Total: 10', explanation: 'Values 5 and 2 stack, apple adds 3 more - 10.' },
      ],
      tests: [
        { input: '3\napple 5\ndog 2\napple 3', output: 'Total: 10', hidden: false },
        { input: '1\nmango 7', output: 'Total: 7', hidden: true },
        { input: '2\nx 1\ny 2', output: 'Total: 3', hidden: true },
        { input: '2\na 0\nb 0', output: 'Total: 0', hidden: true },
      ],
      hints: [
        'Keys do not matter here - the VALUES do.',
        'sum() consumes any iterable: sum(d.values()) is the answer line.',
        'Repeated keys just pour more value into the same slot before the total read.',
      ],
      solution: {
        code: `n = int(input())
d = {}
for _ in range(n):
    k, v = input().split()
    d[k] = d.get(k, 0) + int(v)
print('Total: ' + str(sum(d.values())))`,
        explanationEn: 'Aggregation and reporting split: the dict owns the per-key merges while sum() flattens it in one call.',
        explanationHi: 'd.values() par sum(): sab totals ek line me.',
      },
      edgeCases: [],
      tags: ['dicts', 'aggregation'],
    },
    {
      id: 'py-dicts-l2-05-first-letter-groups',
      title: 'First Letter Groups',
      level: 2,
      seq: 13,
      type: 'coding',
      objective: 'Bucket by a rearrived property.',
      concept: 'The dict key is a DERIVED value (first character); each word adds one count to its letter bucket.',
      statement: `Read n (1-50) and then n words (lowercase, no spaces). Count how many words start with each first letter. Print one line per distinct letter, in order of first appearance:

<letter>: <count>

Example: for ant bee ape bat cat the lines are a: 2, b: 2, c: 1`,
      inputFormat: 'Line 1: n. Line 2: n words.',
      outputFormat: 'One <letter>: <count> line per distinct letter.',
      constraints: '1 to 50 words, lowercase',
      complexity: 'O(n)',
      starterBody: `n = int(input())
words = input().split()
# TODO: bucket by w[0], print letter: count
`,
      examples: [
        { input: '5\nant bee ape bat cat', output: 'a: 2\nb: 2\nc: 1', explanation: 'ant+ape start with a; bee+bat with b; cat alone with c.' },
      ],
      tests: [
        { input: '5\nant bee ape bat cat', output: 'a: 2\nb: 2\nc: 1', hidden: false },
        { input: '1\nkiwi', output: 'k: 1', hidden: true },
        { input: '2\ndog dove', output: 'd: 2', hidden: true },
        { input: '3\nsun sea moon', output: 's: 2\nm: 1', hidden: true },
      ],
      hints: [
        'The bucket key is w[0] - a string of length one.',
        'd[w[0]] = d.get(w[0], 0) + 1 merges by first letter.',
        'Single-letter words are valid: w[0] is the whole word.',
      ],
      solution: {
        code: `n = int(input())
words = input().split()
d = {}
for w in words:
    d[w[0]] = d.get(w[0], 0) + 1
for k in d:
    print(k + ': ' + str(d[k]))`,
        explanationEn: 'Derived keys show dicts bucketing by COMPUTED properties, not just raw tokens.',
        explanationHi: 'w[0] bucket key; get se jod jod.',
      },
      edgeCases: [],
      tags: ['dicts', 'bucketing'],
    },
    {
      id: 'py-dicts-l2-06-pop-remove-key',
      title: 'Pop A Key Out',
      level: 2,
      seq: 14,
      type: 'coding',
      objective: 'Delete a key without fear of absence.',
      concept: 'd.pop(x, None) removes when present and stays silent otherwise - no KeyError.',
      statement: `Read n (1-50), then n words (no spaces), then one query word x. Store word -> length in a dict. DELETE the x entry if it exists (pop with default) and print one line per REMAINING distinct word, in order:

<word>: <length>

Example: for apple dog hi with x=dog the lines are apple: 5 and hi: 2`,
      inputFormat: 'Line 1: n. Line 2: n words. Line 3: x.',
      outputFormat: 'Remaining <word>: <length> lines.',
      constraints: '1 to 50 words',
      complexity: 'O(n)',
      starterBody: `n = int(input())
words = input().split()
x = input()
d = {}
for w in words:
    d[w] = len(w)
# TODO: pop x safely, then print what is left
`,
      examples: [
        { input: '3\napple dog hi\ndog', output: 'apple: 5\nhi: 2', explanation: 'dog vanishes; the others keep their positions.' },
      ],
      tests: [
        { input: '3\napple dog hi\ndog', output: 'apple: 5\nhi: 2', hidden: false },
        { input: '3\na b c\nz', output: 'a: 1\nb: 1\nc: 1', hidden: true },
        { input: '2\na b\na', output: 'b: 1', hidden: true },
        { input: '3\nxx y zzz\nxx', output: 'y: 1\nzzz: 3', hidden: true },
      ],
      hints: [
        "d.pop(x, None) returns the removed value or the default - absence is fine.",
        "del d[x] would CRASH when x is absent; pop with a default does not.",
        'Iteration after the pop shows the survivors in the same arrival order.',
      ],
      solution: {
        code: `n = int(input())
words = input().split()
x = input()
d = {}
for w in words:
    d[w] = len(w)
d.pop(x, None)
for w in d:
    print(w + ': ' + str(d[w]))`,
        explanationEn: 'pop-with-default makes deletion optional-by-nature; the printout loop needs no existence check.',
        explanationHi: 'pop(x, None): hai to hata do, nahi to koi dikkat nahi.',
      },
      edgeCases: [],
      tags: ['dicts', 'removal'],
    },
    {
      id: 'py-dicts-l2-07-merge-two-lines',
      title: 'Merge Two Lines',
      level: 2,
      seq: 15,
      type: 'coding',
      objective: 'Tally across two separate inputs.',
      concept: 'One dict receives two token streams; counts merge in arrival order across both lines.',
      statement: `Read n (1-50), then n words; then m (1-50), then m more words. Count ALL words from BOTH lines with one dict (n >= 1, m >= 1) and print one line per distinct word, in order of first appearance across the two lines:

<word>: <count>

Example: for a b a then b c the lines are a: 2, b: 2, c: 1`,
      inputFormat: 'Line 1: n. Line 2: n words. Line 3: m. Line 4: m words.',
      outputFormat: 'One <word>: <count> line per distinct word.',
      constraints: '1 to 50 words in each line',
      complexity: 'O(n + m)',
      starterBody: `n = int(input())
counts = {}
for w in input().split():
    counts[w] = counts.get(w, 0) + 1
m = int(input())
# TODO: continue counting over the second line, then print
`,
      examples: [
        { input: '3\na b a\n2\nb c', output: 'a: 2\nb: 2\nc: 1', explanation: 'b connects the lines: 1 from line one, 1 from line two.' },
      ],
      tests: [
        { input: '3\na b a\n2\nb c', output: 'a: 2\nb: 2\nc: 1', hidden: false },
        { input: '1\ndog\n2\ncat dog', output: 'dog: 2\ncat: 1', hidden: true },
        { input: '3\nx y z\n3\ny z w', output: 'x: 1\ny: 2\nz: 2\nw: 1', hidden: true },
        { input: '2\np q\n2\np q', output: 'p: 2\nq: 2', hidden: true },
      ],
      hints: [
        'The SAME counts dict serves both lines - no second accumulator.',
        'Insertion order flows across the line boundary: a word first seen on line two reports after all of line one.',
        'Same get(idiom) as the single-line tally.',
      ],
      solution: {
        code: `n = int(input())
counts = {}
for w in input().split():
    counts[w] = counts.get(w, 0) + 1
m = int(input())
for w in input().split():
    counts[w] = counts.get(w, 0) + 1
for w in counts:
    print(w + ': ' + str(counts[w]))`,
        explanationEn: 'Merging streams is just feeding one accumulator twice; the dict absorbs both into a single sorted-by-history report.',
        explanationHi: 'Dono lines ek hi dict me gine; order pehli baar ka hi.',
      },
      edgeCases: [],
      tags: ['dicts', 'counting'],
    },
    {
      id: 'py-dicts-l3-01-grade-buckets',
      title: 'Grade Buckets',
      level: 3,
      seq: 16,
      type: 'coding',
      objective: 'Classify scores into named buckets.',
      concept: 'Range classification with fixed labels; only non-empty buckets print, in a FIXED order (fail, pass, top).',
      statement: `Read n (1-100) and then n integers (0-100 marks). Classify: fail = below 40, pass = 40 to 79, top = 80 and above. Count each bucket in a dict, then print ONLY the non-empty buckets in this exact order: fail, pass, top:

<name>: <count>

Example: for 82 35 45 90 79 the lines are fail: 1, pass: 2, top: 2`,
      inputFormat: 'Line 1: n. Line 2: n integers.',
      outputFormat: 'Non-empty <name>: <count> lines in fixed order.',
      constraints: '1 to 100 marks (0-100)',
      complexity: 'O(n)',
      starterBody: `n = int(input())
marks = list(map(int, input().split()))
# TODO: count fail / pass / top, print non-empty in order
`,
      examples: [
        { input: '5\n82 35 45 90 79', output: 'fail: 1\npass: 2\ntop: 2', explanation: '35 fails; 45 and 79 pass; 82 and 90 are top.' },
      ],
      tests: [
        { input: '5\n82 35 45 90 79', output: 'fail: 1\npass: 2\ntop: 2', hidden: false },
        { input: '2\n80 100', output: 'top: 2', hidden: true },
        { input: '1\n40', output: 'pass: 1', hidden: true },
        { input: '3\n39 40 80', output: 'fail: 1\npass: 1\ntop: 1', hidden: true },
      ],
      hints: [
        'Boundaries: 39 is fail, 40 is pass, 79 is pass, 80 is top.',
        'Build the count dict freely, but print in the FIXED sequence fail, pass, top.',
        'A bucket with count 0 must not print at all.',
      ],
      solution: {
        code: `n = int(input())
marks = list(map(int, input().split()))
d = {'fail': 0, 'pass': 0, 'top': 0}
for m in marks:
    if m < 40:
        d['fail'] += 1
    elif m < 80:
        d['pass'] += 1
    else:
        d['top'] += 1
for name in ('fail', 'pass', 'top'):
    if d[name] > 0:
        print(name + ': ' + str(d[name]))`,
        explanationEn: 'Classification funnels each mark into one of three predefined keys; the report loop decides visibility, not the tally.',
        explanationHi: '35 fail, 40-79 pass, 80-100 top; zero wali bucket chhupi.',
      },
      edgeCases: [],
      tags: ['dicts', 'classification'],
    },
    {
      id: 'py-dicts-l3-02-length-groups',
      title: 'Length Groups',
      level: 3,
      seq: 17,
      type: 'coding',
      objective: 'Group whole words under one key.',
      concept: 'The dict value grows into a LIST: d.setdefault(L, []).append(w) collects members per key.',
      statement: `Read n (1-50) and then n words (no spaces). Group words by their length into dict-of-lists and print one line per distinct length, in order of first appearance:

<length>: <words joined by single spaces (input order)>

Example: for a bc abc ab the lines are 1: a, 2: bc ab, 3: abc`,
      inputFormat: 'Line 1: n. Line 2: n words.',
      outputFormat: 'One <length>: <words> line per distinct length.',
      constraints: '1 to 50 words',
      complexity: 'O(n)',
      starterBody: `n = int(input())
words = input().split()
# TODO: d[len(w)] collects words; print length: joined words
`,
      examples: [
        { input: '4\na bc abc ab', output: '1: a\n2: bc ab\n3: abc', explanation: 'ab lands after bc in bucket 2, matching input order.' },
      ],
      tests: [
        { input: '4\na bc abc ab', output: '1: a\n2: bc ab\n3: abc', hidden: false },
        { input: '3\nx y z', output: '1: x y z', hidden: true },
        { input: '1\nabcd', output: '4: abcd', hidden: true },
        { input: '4\nab cd ef gh', output: '2: ab cd ef gh', hidden: true },
      ],
      hints: [
        'setdefault(len(w), []).append(w) creates the bucket on demand and appends.',
        'The value of each key is a growing LIST, printed with a space join.',
        'Keys are integers - convert to str when printing the prefix.',
      ],
      solution: {
        code: `n = int(input())
words = input().split()
d = {}
for w in words:
    d.setdefault(len(w), []).append(w)
for k in d:
    print(str(k) + ': ' + ' '.join(d[k]))`,
        explanationEn: 'Dict-of-lists extends the model from one value per key to many; setdefault merges the creation and fetch steps.',
        explanationHi: 'Har length ka bucket list; join karke ek line.',
      },
      edgeCases: [],
      tags: ['dicts', 'grouping'],
    },
    {
      id: 'py-dicts-l3-03-best-value-per-key',
      title: 'Best Value Per Key',
      level: 3,
      seq: 18,
      type: 'coding',
      objective: 'Track extremes instead of sums.',
      concept: 'Same insert-in-place pattern as per-key sums, but the merge rule is a MAX instead of an addition.',
      statement: `Read n (1-50). Then read n lines, each a word followed by an integer (key value). Record the MAXIMUM value seen for each key and print one line per distinct key, in order of first appearance:

<key>: <best>

Example: for apple 5, dog 2, apple 3 the lines are apple: 5 and dog: 2 (apple keeps 5, not 3).`,
      inputFormat: 'Line 1: n. Then n lines: key value.',
      outputFormat: 'One <key>: <best> line per distinct key.',
      constraints: '1 to 50 key lines',
      complexity: 'O(n)',
      starterBody: `n = int(input())
d = {}
# TODO: d[k] = max(d.get(k, ...), v); print each key
`,
      examples: [
        { input: '3\napple 5\ndog 2\napple 3', output: 'apple: 5\ndog: 2', explanation: 'apple 3 does not beat apple 5 - the max stays.' },
      ],
      tests: [
        { input: '3\napple 5\ndog 2\napple 3', output: 'apple: 5\ndog: 2', hidden: false },
        { input: '3\napple 2\napple 3\napple 1', output: 'apple: 3', hidden: true },
        { input: '1\nx 1', output: 'x: 1', hidden: true },
        { input: '3\na 9\nb 4\na 2', output: 'a: 9\nb: 4', hidden: true },
      ],
      hints: [
        'Different first-read handling: d.get(k, v) initializes with THAT VALUE, or compare max(d[k], v).',
        'max(existing, v) never lowers the stored value.',
        'Print in dict iteration order - first appearance.',
      ],
      solution: {
        code: `n = int(input())
d = {}
for _ in range(n):
    k, v = input().split()
    v = int(v)
    if k not in d or v > d[k]:
        d[k] = v
for k in d:
    print(k + ': ' + str(d[k]))`,
        explanationEn: 'One guard does both jobs: absent key means insert, present key allows an upgrade only on a greater value.',
        explanationHi: 'Naya key to seedha; purane par max beat kare tabhi update.',
      },
      edgeCases: [],
      tags: ['dicts', 'aggregation'],
    },
    {
      id: 'py-dicts-l3-04-top-two-counts',
      title: 'Top Two Counts',
      level: 3,
      seq: 19,
      type: 'coding',
      objective: 'Extract a ranked pair from a dict.',
      concept: 'Sort keys by (-count, arrival index) once, then report the first two - and handle the single-distinct case.',
      statement: `Read n (1-100) and then n words (no spaces). Count occurrences. Print the two words with the highest counts - Top first, then Next. Order words of equal count by their first appearance in the input. If only ONE distinct word exists, print just the Top line.

Top: <w>
Next: <w>

Example: for dog cat dog bird cat the lines are Top: dog and Next: cat (both count 2; dog appeared first).`,
      inputFormat: 'Line 1: n. Line 2: n words.',
      outputFormat: 'One Top: line, plus a Next: line when a second distinct word exists.',
      constraints: '1 to 100 words',
      complexity: 'O(n log n)',
      starterBody: `n = int(input())
counts = {}
for w in input().split():
    counts[w] = counts.get(w, 0) + 1
# TODO: rank by (-count, first appearance); print Top and maybe Next
`,
      examples: [
        { input: '5\ndog cat dog bird cat', output: 'Top: dog\nNext: cat', explanation: 'dog and cat tie at 2; dog arrived first.' },
      ],
      tests: [
        { input: '5\ndog cat dog bird cat', output: 'Top: dog\nNext: cat', hidden: false },
        { input: '3\nx x y', output: 'Top: x\nNext: y', hidden: true },
        { input: '3\nq q q', output: 'Top: q', hidden: true },
        { input: '4\na b c c', output: 'Top: c\nNext: a', hidden: true },
      ],
      hints: [
        'Arrival order rides in dict iteration: order = {w: i for i, w in enumerate(counts)}.',
        'ranked = sorted(counts, key=lambda w: (-counts[w], order[w])) puts leaders first.',
        'ranked[0] always prints; ranked[1] prints ONLY when len(ranked) >= 2.',
      ],
      solution: {
        code: `n = int(input())
counts = {}
for w in input().split():
    counts[w] = counts.get(w, 0) + 1
order = {w: i for i, w in enumerate(counts)}
ranked = sorted(counts, key=lambda w: (-counts[w], order[w]))
print('Top: ' + ranked[0])
if len(ranked) >= 2:
    print('Next: ' + ranked[1])`,
        explanationEn: 'One deterministic sort exposes the whole ranking; the output layer slices exactly what the format demands.',
        explanationHi: 'Count ke hisaab se sort; baraber par pehla; ek hi word ho to sirf Top.',
      },
      edgeCases: [],
      tags: ['dicts', 'ranking'],
    },
    {
      id: 'py-dicts-l3-05-last-mark-per-name',
      title: 'Last Mark Per Name',
      level: 3,
      seq: 20,
      type: 'coding',
      objective: 'Overwrite values while keeping key order.',
      concept: 'Repeated d[k] = v assignments replace the value but never the key position - first-appearance order survives overwrites.',
      statement: `Read n (1-50). Then read n lines, each a name followed by an integer mark. For each name print the LAST recorded mark, one line per distinct name, in order of FIRST appearance:

<name>: <last mark>

Example: for ann 90, bob 80, ann 95 the lines are ann: 95 and bob: 80 (ann first appeared before bob; its final mark is 95).`,
      inputFormat: 'Line 1: n. Then n lines: name mark.',
      outputFormat: 'One <name>: <last mark> line per distinct name.',
      constraints: '1 to 50 name lines',
      complexity: 'O(n)',
      starterBody: `n = int(input())
d = {}
# TODO: d[k] = v (plain overwrite); print each name with its final value
`,
      examples: [
        { input: '3\nann 90\nbob 80\nann 95', output: 'ann: 95\nbob: 80', explanation: 'ann: 95 teleports back to position one because dict keys never move.' },
      ],
      tests: [
        { input: '3\nann 90\nbob 80\nann 95', output: 'ann: 95\nbob: 80', hidden: false },
        { input: '1\nzoe 50', output: 'zoe: 50', hidden: true },
        { input: '2\nkim 1\nkim 2', output: 'kim: 2', hidden: true },
        { input: '4\naa 5\nbb 6\naa 7\nbb 8', output: 'aa: 7\nbb: 8', hidden: true },
      ],
      hints: [
        'No get/merge needed: plain d[k] = v overwrites only the VALUE.',
        'Key positions freeze at first insertion - later writes do not reorder anything.',
        'Print by iterating d after all writes are done.',
      ],
      solution: {
        code: `n = int(input())
d = {}
for _ in range(n):
    k, v = input().split()
    d[k] = int(v)
for k in d:
    print(k + ': ' + str(d[k]))`,
        explanationEn: 'Overwrite-on-write with frozen key order is the dict behavior most languages bolt on separately - here it is one plain assignment.',
        explanationHi: 'Aakhir ki value hi rehti; naam pehli jagah par hi prints hote.',
      },
      edgeCases: [],
      tags: ['dicts', 'ordering'],
    },
  ],
};
