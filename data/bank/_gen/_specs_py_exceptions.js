'use strict';
/* py-exceptions specs — Python topic 13 of 14.
   Backtick template literals carry real newlines; no \n escape discipline.
   Never put a backtick or ${ inside content.
   Python-specific error handling: ValueError on int()/float() and unpacking, KeyError on
   dict access, ZeroDivisionError, try/else/finally ordering, multi-type except chains,
   raised errors from functions. Formats deliberately differ from java-exceptions. */

module.exports = {
  language: 'python',
  topic: {
    id: 'py-exceptions',
    name: 'Exceptions',
    description: 'Python exception handling: guarded int and float parsing, div-mod and remainder guards that survive zero, IndexError on short lists, KeyError on dict lookup, try/else/finally control flow, multi-type except chains, function-raised errors, two-token chains with stepped failures, indexed skip reports, per-token verdicts, unpack-count traps, fault tallies and exception-driven early stops.',
    sort_order: 13,
  },
  questions: [
    {
      id: 'py-exceptions-l1-01-safe-square-parse',
      title: 'Guarded Square',
      level: 1,
      seq: 1,
      type: 'coding',
      objective: 'Parse defensively, then compute.',
      concept: 'int() raises ValueError on anything unparsable; the except block takes the bad path and skips the math.',
      statement: `Read one line and treat it as an integer. If the conversion to int succeeds, print the square: Square: <v*v>. If int() raises ValueError (the text is NOT an integer - digits only, no dots or letters), print: Bad:

Example: 6 gives Square: 36; the text abc gives Bad:`,
      inputFormat: 'One line.',
      outputFormat: 'Either Square: or Bad:.',
      constraints: 'Line 1-10 chars; int in tests fits normal range',
      complexity: 'O(1)',
      starterBody: `text = input()\n# TODO: try int(text) and print Square: <v*v>; on ValueError print Bad:\n`,
      examples: [
        { input: '6', output: 'Square: 36', explanation: 'The parse succeeds, the multiply follows.' },
      ],
      tests: [
        { input: '6', output: 'Square: 36', hidden: false },
        { input: 'abc', output: 'Bad:', hidden: true },
        { input: '-3', output: 'Square: 9', hidden: true },
        { input: '7.5', output: 'Bad:', hidden: true },
      ],
      hints: [
        'The try block contains BOTH lines: the parse and the print of the square.',
        'Dotted strings like 7.5 are NOT valid for int() - ValueError fires.',
        'Negative integers parse fine: -3 squares to 9.',
      ],
      solution: {
        code: `text = input()
try:
    v = int(text)
    print('Square: ' + str(v * v))
except ValueError:
    print('Bad:')`,
        explanationEn: 'One try block can cover parse plus dependent work; if the parse dies, neither line of the dependency runs.',
        explanationHi: 'int() clear nahi to ValueError; tab Bad:.',
      },
      edgeCases: [],
      tags: ['exceptions', 'parsing'],
    },
    {
      id: 'py-exceptions-l1-02-div-rem-guard',
      title: 'Div And Rem Guard',
      level: 1,
      seq: 2,
      type: 'coding',
      objective: 'Compute both // and % behind one guard.',
      concept: 'ZeroDivisionError aborts BOTH derived values; the else-style clean path prints the pair.',
      statement: `Read two integers a and b on one line. Print the floor-quotient and remainder together as ONE line:

Quot: <a//b> Rem: <a%b>

If b is ZERO print instead: Div0:

Example: 9 4 gives Quot: 2 Rem: 1`,
      inputFormat: 'One line: a and b.',
      outputFormat: 'One Quot-and-Rem line, or Div0:.',
      constraints: 'Any integers; b may be 0',
      complexity: 'O(1)',
      starterBody: `a, b = map(int, input().split())\n# TODO: try the pair computation; on ZeroDivisionError print Div0:\n`,
      examples: [
        { input: '9 4', output: 'Quot: 2 Rem: 1', explanation: 'Nine over four: two whole parts and one left over.' },
      ],
      tests: [
        { input: '9 4', output: 'Quot: 2 Rem: 1', hidden: false },
        { input: '5 0', output: 'Div0:', hidden: true },
        { input: '6 3', output: 'Quot: 2 Rem: 0', hidden: true },
        { input: '-7 2', output: 'Quot: -4 Rem: 1', hidden: true },
      ],
      hints: [
        'Both // and % raise the same way when b == 0.',
        'Compute q and r FIRST, print only when alive.',
        'Negatives floor toward minus infinity: -7 // 2 is -4 with remainder 1.',
      ],
      solution: {
        code: `a, b = map(int, input().split())
try:
    q = a // b
    r = a % b
except ZeroDivisionError:
    print('Div0:')
else:
    print('Quot: ' + str(q) + ' Rem: ' + str(r))`,
        explanationEn: 'The pair travels together: either both numbers exist or the guard reports the div-zero alone.',
        explanationHi: 'b zero par hi Div0; warna Quot aur Rem ek line.',
      },
      edgeCases: [],
      tags: ['exceptions', 'arithmetic'],
    },
    {
      id: 'py-exceptions-l1-03-list-index-guard',
      title: 'List Index Guard',
      level: 1,
      seq: 3,
      type: 'coding',
      objective: 'Reach into a list without dying on range.',
      concept: 'Indexing past the end raises IndexError; the guard swaps it for a printed note.',
      statement: `Read n (1-20), then n integers, then ONE index i (i >= 0). Print the value at index i: Got: <v>. If i is beyond the list, print: Out:

Example: list 10 20 30 with i=1 gives Got: 20`,
      inputFormat: 'Line 1: n. Line 2: n integers. Line 3: i.',
      outputFormat: 'One Got: or Out: line.',
      constraints: '1 to 20 values; i >= 0',
      complexity: 'O(n)',
      starterBody: `n = int(input())\nvalues = list(map(int, input().split()))\ni = int(input())\n# TODO: try values[i]; on IndexError print Out:\n`,
      examples: [
        { input: '3\n10 20 30\n1', output: 'Got: 20', explanation: 'Index 1 sits safely inside.' },
      ],
      tests: [
        { input: '3\n10 20 30\n1', output: 'Got: 20', hidden: false },
        { input: '3\n10 20 30\n5', output: 'Out:', hidden: true },
        { input: '3\n10 20 30\n0', output: 'Got: 10', hidden: true },
        { input: '1\n42\n0', output: 'Got: 42', hidden: true },
      ],
      hints: [
        'The whole lookup lives in the try: values[i].',
        'Zero is always a valid index whenever the list is non-empty.',
        'The exception - NOT a length if-check - carries the missing-range message.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))
i = int(input())
try:
    print('Got: ' + str(values[i]))
except IndexError:
    print('Out:')`,
        explanationEn: 'EAFP in action: attempt the access, handle the IndexError if the list refuses.',
        explanationHi: 'values[i] upar try; bahar gaya to Out:.',
      },
      edgeCases: [],
      tags: ['exceptions', 'lists'],
    },
    {
      id: 'py-exceptions-l1-04-key-guard',
      title: 'Dict Key Guard',
      level: 1,
      seq: 4,
      type: 'coding',
      objective: 'Read a dict without a guarantee the key exists.',
      concept: 'Missing dict keys raise KeyError - the guard turns it into a Miss.',
      statement: `Read n (1-20), then n words, then one query word q. Build a dict word -> its length. Print the stored length for q: Len: <k>. If q was never stored, print: Miss:

Example: words apple dog hi, query dog gives Len: 3`,
      inputFormat: 'Line 1: n. Line 2: n words. Line 3: q.',
      outputFormat: 'One Len: or Miss: line.',
      constraints: '1 to 20 words (no spaces)',
      complexity: 'O(n)',
      starterBody: `n = int(input())\nwords = input().split()\nd = {}\n# TODO: build d[w] = len(w)\nq = input()\n# TODO: try d[q]; on KeyError print Miss:\n`,
      examples: [
        { input: '3\napple dog hi\ndog', output: 'Len: 3', explanation: 'dog is a stored key; the value is 3.' },
      ],
      tests: [
        { input: '3\napple dog hi\ndog', output: 'Len: 3', hidden: false },
        { input: '3\napple dog hi\ncat', output: 'Miss:', hidden: true },
        { input: '1\nx\nx', output: 'Len: 1', hidden: true },
        { input: '2\na b\nc', output: 'Miss:', hidden: true },
      ],
      hints: [
        'This is the moment to access BARE d[q] - not d.get(q)! The exception IS the lesson.',
        'KeyError fires only for absent keys.',
        'Store len(w) exactly as built in the dicts topic.',
      ],
      solution: {
        code: `n = int(input())
words = input().split()
d = {}
for w in words:
    d[w] = len(w)
q = input()
try:
    print('Len: ' + str(d[q]))
except KeyError:
    print('Miss:')`,
        explanationEn: 'Bare key access is honest failure; the except block owns the absence message.',
        explanationHi: 'd[q] direct; key nahi to KeyError catch karke Miss:.',
      },
      edgeCases: [],
      tags: ['exceptions', 'dicts'],
    },
    {
      id: 'py-exceptions-l1-05-finally-done',
      title: 'Done Either Way',
      level: 1,
      seq: 5,
      type: 'coding',
      objective: 'Watch finally run on both paths.',
      concept: 'finally executes whether the try succeeded, failed, or was skipped - a report that always lands.',
      statement: `Read one line and parse it as an integer. On success print the value under Sum:; on ValueError print Sum: 0 instead. REGARDLESS of the path, finally must print a last line: Done.

Example: 5 prints the two lines Sum: 5 then Done. ; the text xy prints Sum: 0 then Done.`,
      inputFormat: 'One line.',
      outputFormat: 'Two lines: Sum: then Done.',
      constraints: 'Line 1-10 chars',
      complexity: 'O(1)',
      starterBody: `text = input()\n# TODO: try parse and print Sum: <v>; except -> Sum: 0; finally -> Done.\n`,
      examples: [
        { input: '5', output: 'Sum: 5\nDone.', explanation: 'Parse works, Sum shows the value, finally still speaks.' },
      ],
      tests: [
        { input: '5', output: 'Sum: 5\nDone.', hidden: false },
        { input: 'xy', output: 'Sum: 0\nDone.', hidden: true },
        { input: '0', output: 'Sum: 0\nDone.', hidden: true },
        { input: '-2', output: 'Sum: -2\nDone.', hidden: true },
      ],
      hints: [
        'except prints Sum: 0 WITHOUT raising again.',
        'finally holds ONLY the Done. print - it runs in both cases.',
        'Order on screen: Sum line first, Done line always second.',
      ],
      solution: {
        code: `text = input()
try:
    v = int(text)
    print('Sum: ' + str(v))
except ValueError:
    print('Sum: 0')
finally:
    print('Done.')`,
        explanationEn: 'finally is the unconditional tail of the block - visibly proving it fires on success and failure alike.',
        explanationHi: 'Done. hamesha; Sum ya zero pehle.',
      },
      edgeCases: [],
      tags: ['exceptions', 'finally'],
    },
    {
      id: 'py-exceptions-l1-06-mod-guard',
      title: 'Remainder Guard',
      level: 1,
      seq: 6,
      type: 'coding',
      objective: 'Guard a lone modulo operation.',
      concept: 'The % operator fails on zero divisors with the same ZeroDivisionError as division.',
      statement: `Read two integers a and b on one line. Print a % b as Rem: <value>. If b is zero print: Div0:

Example: 7 3 gives Rem: 1`,
      inputFormat: 'One line: a and b.',
      outputFormat: 'One Rem: line, or Div0:.',
      constraints: 'Any integers; b may be 0',
      complexity: 'O(1)',
      starterBody: `a, b = map(int, input().split())\n# TODO: try a % b; on ZeroDivisionError print Div0:\n`,
      examples: [
        { input: '7 3', output: 'Rem: 1', explanation: 'Seven by three leaves one.' },
      ],
      tests: [
        { input: '7 3', output: 'Rem: 1', hidden: false },
        { input: '5 0', output: 'Div0:', hidden: true },
        { input: '10 5', output: 'Rem: 0', hidden: true },
        { input: '3 4', output: 'Rem: 3', hidden: true },
      ],
      hints: [
        'Same exception class as division carries here.',
        'A smaller left value borrows a full wrap: 3 % 4 = 3.',
        'Exact multiples leave zero remainder.',
      ],
      solution: {
        code: `a, b = map(int, input().split())
try:
    print('Rem: ' + str(a % b))
except ZeroDivisionError:
    print('Div0:')`,
        explanationEn: 'One operator, one guard - modulo inherits the zero-divisor danger from division.',
        explanationHi: '% bhi zero par tootta; Div0:.',
      },
      edgeCases: [],
      tags: ['exceptions', 'arithmetic'],
    },
    {
      id: 'py-exceptions-l1-07-float-guard',
      title: 'Float Guard',
      level: 1,
      seq: 7,
      type: 'coding',
      objective: 'Parse with the OTHER numeric converter.',
      concept: 'float() raises ValueError on non-numeric text like pi but accepts whole numbers and dots.',
      statement: `Read one line and parse it as a float. On success print, with exactly TWO decimal digits: Val: <v>. On ValueError (text like pi or hello is unparsable) print: Bad:

Example: 3 prints Val: 3.00 ; 2.5 prints Val: 2.50 ; pi prints Bad:`,
      inputFormat: 'One line.',
      outputFormat: 'One Val: or Bad: line.',
      constraints: 'Line 1-10 chars',
      complexity: 'O(1)',
      starterBody: `text = input()\n# TODO: try float(text) and print Val: with two decimals; on ValueError Bad:\n`,
      examples: [
        { input: '2.5', output: 'Val: 2.50', explanation: 'Dots are fine for float(); formatting keeps two digits.' },
      ],
      tests: [
        { input: '3', output: 'Val: 3.00', hidden: false },
        { input: '2.5', output: 'Val: 2.50', hidden: true },
        { input: 'pi', output: 'Bad:', hidden: true },
        { input: '-1.25', output: 'Val: -1.25', hidden: true },
      ],
      hints: [
        'float() is wider than int(): decimals and even 3 - whole numbers - pass.',
        'Letters anywhere fail with ValueError.',
        'Format with f"{v:.2f}" after the clean parse.',
      ],
      solution: {
        code: `text = input()
try:
    v = float(text)
except ValueError:
    print('Bad:')
else:
    print('Val: ' + f"{v:.2f}")`,
        explanationEn: 'Same ValueError class, different converter; the else path runs only for clean parses.',
        explanationHi: 'float() na chale to Bad:; number ho to Val: .2f.',
      },
      edgeCases: [],
      tags: ['exceptions', 'parsing'],
    },
    {
      id: 'py-exceptions-l1-08-multi-catch-chain',
      title: 'Two Errors One Try',
      level: 1,
      seq: 8,
      type: 'coding',
      objective: 'Order several except clauses.',
      concept: 'One try may carry many except arms - the FIRST matching type handles the failure.',
      statement: `Read one line with two space-separated tokens. Try to parse both as integers and compute the floor-quotient. Three outcomes:

Quot: <a//b>      (both parsed, b not zero)
Div0:             (parsed but b was 0)
Bad ints:         (EITHER token failed int())

Example: 10 2 gives Quot: 5 ; 7 0 gives Div0: ; x 3 gives Bad ints:`,
      inputFormat: 'One line: two tokens.',
      outputFormat: 'One line of the three possible outcomes.',
      constraints: 'Tokens 1-10 chars',
      complexity: 'O(1)',
      starterBody: `parts = input().split()\n# TODO: one try: parse a, parse b, compute a//b; except ValueError; except ZeroDivisionError\n`,
      examples: [
        { input: '10 2', output: 'Quot: 5', explanation: 'The happy single path through all three steps.' },
      ],
      tests: [
        { input: '10 2', output: 'Quot: 5', hidden: false },
        { input: '7 0', output: 'Div0:', hidden: true },
        { input: 'x 3', output: 'Bad ints:', hidden: true },
        { input: '3 q', output: 'Bad ints:', hidden: true },
      ],
      hints: [
        'The try spans everything: two parses AND the division.',
        'ValueError arms FIRST - int() failures are likelier than zero divisors.',
        'The parse failure prevents the division from even running.',
      ],
      solution: {
        code: `parts = input().split()
try:
    a, b = int(parts[0]), int(parts[1])
    q = a // b
except ValueError:
    print('Bad ints:')
except ZeroDivisionError:
    print('Div0:')
else:
    print('Quot: ' + str(q))`,
        explanationEn: 'Except arms classify failures by type; whichever matches first claims the handling.',
        explanationHi: 'Do parse + div sab try me; match hone wala except chalega.',
      },
      edgeCases: [],
      tags: ['exceptions', 'multi-catch'],
    },
    {
      id: 'py-exceptions-l2-01-else-path',
      title: 'The Else Path',
      level: 2,
      seq: 9,
      type: 'coding',
      objective: 'Use the rarely seen else clause.',
      concept: 'else after except runs ONLY when the try was clean - a guaranteed all-clear branch.',
      statement: `Read one line and try to parse it as an integer. Structure the code as try / except / else:

- Success: print Else: <v*2> (twice the value, FROM THE ELSE BRANCH)
- ValueError: print Except: -1

Example: 4 prints Else: 8 ; the text abc prints Except: -1`,
      inputFormat: 'One line.',
      outputFormat: 'One Else: or Except: line.',
      constraints: 'Line 1-10 chars',
      complexity: 'O(1)',
      starterBody: `text = input()\n# TODO: try parse v; except ValueError print Except: -1; else print Else: <v*2>\n`,
      examples: [
        { input: '4', output: 'Else: 8', explanation: 'No exception - else gets its turn.' },
      ],
      tests: [
        { input: '4', output: 'Else: 8', hidden: false },
        { input: 'abc', output: 'Except: -1', hidden: true },
        { input: '0', output: 'Else: 0', hidden: true },
        { input: '-3', output: 'Else: -6', hidden: true },
      ],
      hints: [
        "Code INSIDE else cannot hide behind the except - it only ran because the try was clean.",
        'Doubling happens in else, NOT inside the try.',
        'The failure line always contains the fixed text -1.',
      ],
      solution: {
        code: `text = input()
try:
    v = int(text)
except ValueError:
    print('Except: -1')
else:
    print('Else: ' + str(v * 2))`,
        explanationEn: 'Splitting success work into else keeps the try minimal and the failure path strictly about recovery.',
        explanationHi: 'Safe raasta else me; Except: -1 failure par.',
      },
      edgeCases: [],
      tags: ['exceptions', 'else'],
    },
    {
      id: 'py-exceptions-l2-02-stepped-chain',
      title: 'Stepped Chain',
      level: 2,
      seq: 10,
      type: 'coding',
      objective: 'Tell WHICH step broke.',
      concept: 'Two separated try blocks report step 1 vs step 2 failures distinctly.',
      statement: `Read three integers on ONE line: x, d1, d2. Compute (x // d1) // d2 in TWO steps with separate guards:

Chain: <v>   (both steps fine)
Err1:        (d1 was 0 - step ONE failed)
Err2:        (d1 fine but d2 was 0 - step TWO failed)

Example: 20 5 2 gives 20 // 5 = 4, 4 // 2 = 2 - Chain: 2`,
      inputFormat: 'One line: x, d1, d2.',
      outputFormat: 'Chain:, Err1: or Err2:.',
      constraints: 'Any integers; d1, d2 may be 0',
      complexity: 'O(1)',
      starterBody: `x, d1, d2 = map(int, input().split())\n# TODO: two nested try/else blocks, Err1 for step one, Err2 for step two\n`,
      examples: [
        { input: '20 5 2', output: 'Chain: 2', explanation: 'Both steps clean.' },
      ],
      tests: [
        { input: '20 5 2', output: 'Chain: 2', hidden: false },
        { input: '20 0 2', output: 'Err1:', hidden: true },
        { input: '20 5 0', output: 'Err2:', hidden: true },
        { input: '20 2 8', output: 'Chain: 1', hidden: true },
      ],
      hints: [
        'Nest: outer try handles x // d1; its else holds the second try for first // d2.',
        'Err1 prints IMMEDIATELY - step two never runs.',
        'Err2 proves step one was already safe.',
      ],
      solution: {
        code: `x, d1, d2 = map(int, input().split())
try:
    first = x // d1
except ZeroDivisionError:
    print('Err1:')
else:
    try:
        second = first // d2
    except ZeroDivisionError:
        print('Err2:')
    else:
        print('Chain: ' + str(second))`,
        explanationEn: 'Sequential guards localize blame: the failing step announces itself before the next one runs.',
        explanationHi: 'Pehle d1 ka try; tab d2 ka; kaun toota wo pata.',
      },
      edgeCases: [],
      tags: ['exceptions', 'chains'],
    },
    {
      id: 'py-exceptions-l2-03-ops-dict-guard',
      title: 'Operator Lookup Guard',
      level: 2,
      seq: 11,
      type: 'coding',
      objective: 'Let a bad lookup be the failure, not an if.',
      concept: 'Unknown dict keys raise KeyError; only known operators then gamble on ZeroDivisionError.',
      statement: `Two operations ride in a dict: div maps to a//b, mod maps to a%b. Read one line: an operation name, then two integers. Outcomes:

Op: <result>   (named op, no zero divisor)
Div0:          (named op, but the divisor was 0)
Bad op:        (the op name is neither div nor mod - KeyError)

Example: div 8 2 gives Op: 4`,
      inputFormat: 'One line: op name, a, b.',
      outputFormat: 'Op:, Div0: or Bad op:.',
      constraints: 'op 1-4 chars; ints normal range',
      complexity: 'O(1)',
      starterBody: `chars = input().split()\nops = {'div': lambda a, b: a // b, 'mod': lambda a, b: a % b}\n# TODO: try braces access ops[op]; KeyError -> Bad op:; then guard the call against zero\n`,
      examples: [
        { input: 'div 8 2', output: 'Op: 4', explanation: 'div resolves, four is the whole part.' },
      ],
      tests: [
        { input: 'div 8 2', output: 'Op: 4', hidden: false },
        { input: 'mod 5 0', output: 'Div0:', hidden: true },
        { input: 'mul 3 3', output: 'Bad op:', hidden: true },
        { input: 'div 9 0', output: 'Div0:', hidden: true },
      ],
      hints: [
        'KeyError comes from ops[name] - guard THAT first.',
        'Guard the CALL in a second try; division by zero never reaches the print.',
        'Operations may be edited later without touching the guard pattern.',
      ],
      solution: {
        code: `parts = input().split()
ops = {'div': lambda a, b: a // b, 'mod': lambda a, b: a % b}
try:
    fn = ops[parts[0]]
except KeyError:
    print('Bad op:')
else:
    try:
        print('Op: ' + str(fn(int(parts[1]), int(parts[2]))))
    except ZeroDivisionError:
        print('Div0:')`,
        explanationEn: 'Two failure classes split cleanly by stage: identity lookup first, arithmetic second.',
        explanationHi: 'Naya naam KeyError dete; zero baad me Div0:.',
      },
      edgeCases: [],
      tags: ['exceptions', 'dicts', 'functions'],
    },
    {
      id: 'py-exceptions-l2-04-skip-index-report',
      title: 'Skip With Positions',
      level: 2,
      seq: 12,
      type: 'coding',
      objective: 'Sum valid ints and report invalid POSITIONS.',
      concept: 'The enumerate index rides through the try-per-token loop; ValueError entries log their 1-based spots.',
      statement: `Read n (1-30), then n space-separated tokens on ONE line (tokens may be integers or junk). Sum the parseable integers and record the 1-BASED positions of every token that fails to parse. Print exactly two lines:

Sum: <total>
Skipped: <positions joined by single spaces>   (or bare Skipped: when nothing failed)

Example: tokens 4 x 6 y 2 give Sum: 12 and Skipped: 2 4`,
      inputFormat: 'Line 1: n. Line 2: n tokens.',
      outputFormat: 'Two lines: Sum: then Skipped:.',
      constraints: '1 to 30 tokens',
      complexity: 'O(n)',
      starterBody: `n = int(input())\ntokens = input().split()\n# TODO: loop with enumerate(1-based); try int per token; bad ones record the index\n`,
      examples: [
        { input: '5\n4 x 6 y 2', output: 'Sum: 12\nSkipped: 2 4', explanation: 'Positions two and four carried junk; everything else summed.' },
      ],
      tests: [
        { input: '5\n4 x 6 y 2', output: 'Sum: 12\nSkipped: 2 4', hidden: false },
        { input: '2\n7 8', output: 'Sum: 15\nSkipped:', hidden: true },
        { input: '3\na b c', output: 'Sum: 0\nSkipped: 1 2 3', hidden: true },
        { input: '1\n-5', output: 'Sum: -5\nSkipped:', hidden: true },
      ],
      hints: [
        'enumerate(tokens, 1) yields 1-based spots directly.',
        'The except arm appends the CURRENT index to the skip list.',
        'Sum of zero valid tokens stays 0 - not an error.',
      ],
      solution: {
        code: `n = int(input())
tokens = input().split()
total = 0
bad = []
for idx, t in enumerate(tokens, 1):
    try:
        total += int(t)
    except ValueError:
        bad.append(idx)
print('Sum: ' + str(total))
print('Skipped: ' + ' '.join(map(str, bad)))`,
        explanationEn: 'Per-token guards isolate failures locally while the main scan keeps flowing.',
        explanationHi: 'Har token ka try; kharabo ke number log.',
      },
      edgeCases: [],
      tags: ['exceptions', 'loops'],
    },
    {
      id: 'py-exceptions-l2-05-raise-from-fn',
      title: 'Raised From A Function',
      level: 2,
      seq: 13,
      type: 'coding',
      objective: 'Raise from inside a def, catch outside.',
      concept: 'raise ValueError("text") inside a function is reports as str(e) outside.',
      statement: `Write def check_height(v) that RAISES ValueError('too short') when v < 120, raises ValueError('too tall') when v > 200, and returns normally otherwise. Read one integer height and print:

Ok: ride        (no raise)
No: <message>   (the ValueError text, via str(e))

Example: height 100 prints No: too short`,
      inputFormat: 'One integer height.',
      outputFormat: 'One Ok: or No: line.',
      constraints: 'Any integers',
      complexity: 'O(1)',
      starterBody: `h = int(input())\n\ndef check_height(v):\n    # TODO: raise with a message when out of bounds\n    pass\n\n# TODO: try call; except ValueError as e -> No: str(e); else -> Ok: ride\n`,
      examples: [
        { input: '100', output: 'No: too short', explanation: 'The function raised; outside code reported it.' },
      ],
      tests: [
        { input: '100', output: 'No: too short', hidden: false },
        { input: '210', output: 'No: too tall', hidden: true },
        { input: '150', output: 'Ok: ride', hidden: true },
        { input: '120', output: 'Ok: ride', hidden: true },
      ],
      hints: [
        "raise ValueError('too short') needs no variable - raise right there.",
        "except ValueError as e: print('No: ' + str(e)) shows the carried text.",
        '120 is legal (the shorts bound is strict <; tall bound strict >).',
      ],
      solution: {
        code: `h = int(input())

def check_height(v):
    if v < 120:
        raise ValueError('too short')
    if v > 200:
        raise ValueError('too tall')

try:
    check_height(h)
except ValueError as e:
    print('No: ' + str(e))
else:
    print('Ok: ride')`,
        explanationEn: 'Raising bundles data INTO the exception; the catcher reads it back via str(e) - no globals needed.',
        explanationHi: 'def me raise; bahar except se wo text nikala.',
      },
      edgeCases: [],
      tags: ['exceptions', 'raise'],
    },
    {
      id: 'py-exceptions-l2-06-parse-until-gap',
      title: 'Parse Until The Gap',
      level: 2,
      seq: 14,
      type: 'coding',
      objective: 'Stop at the first bad token, counting the good ones.',
      concept: 'A try inside a break-able loop halts scanning at the FIRST failure - flow control by exception.',
      statement: `Read one line of space-separated tokens. Walk LEFT to RIGHT parsing each token as an int; parse in try blocks. On the FIRST bad token STOP the walk and report:

Before: <count of successfully parsed ints so far>
Tail: <the bad token text>   (or Tail: none when everything parsed)

Example: tokens 1 2 x 4 give Before: 2 and Tail: x`,
      inputFormat: 'One line of tokens.',
      outputFormat: 'Two lines: Before: then Tail:.',
      constraints: '1 to 30 tokens',
      complexity: 'O(n)',
      starterBody: `tokens = input().split()\n# TODO: loop; try parse + count; on first ValueError record and break\n`,
      examples: [
        { input: '1 2 x 4', output: 'Before: 2\nTail: x', explanation: 'Two good tokens, then the wall.' },
      ],
      tests: [
        { input: '1 2 x 4', output: 'Before: 2\nTail: x', hidden: false },
        { input: '7 8 9', output: 'Before: 3\nTail: none', hidden: true },
        { input: 'oops', output: 'Before: 0\nTail: oops', hidden: true },
        { input: '5', output: 'Before: 1\nTail: none', hidden: true },
      ],
      hints: [
        'break INSIDE except stops the whole walk at the first bad token.',
        'Track a counter that only grows on success - it freezes at the gap.',
        'Remember the failing token for the Tail line.',
      ],
      solution: {
        code: `tokens = input().split()
good = 0
tail = 'none'
for t in tokens:
    try:
        int(t)
        good += 1
    except ValueError:
        tail = t
        break
print('Before: ' + str(good))
print('Tail: ' + tail)`,
        explanationEn: 'The except arm both records the culprit and terminates - exception as a clean break signal.',
        explanationHi: 'Pehla galat token par break; pehle ke gine.',
      },
      edgeCases: [],
      tags: ['exceptions', 'flow-control'],
    },
    {
      id: 'py-exceptions-l3-01-two-type-report',
      title: 'Two Error Types',
      level: 3,
      seq: 16,
      type: 'coding',
      objective: 'Discriminate between two distinct exception classes.',
      concept: 'ValueError and OverflowError arm separately; else confirms the clean road.',
      statement: `Write def weigh(w) that RAISES ValueError('below zero') for w < 0 and OverflowError('over limit') for w > 500; otherwise it returns w. Read one integer and print:

Ok: <w>           (both bounds fine)
Err: below zero   (ValueError caught)
Err: over limit   (OverflowError caught)

Example: 600 prints Err: over limit`,
      inputFormat: 'One integer.',
      outputFormat: 'One Ok: or Err: line.',
      constraints: 'Any integers',
      complexity: 'O(1)',
      starterBody: `w = int(input())\n\ndef weigh(v):\n    # TODO: raise ValueError below zero; OverflowError over 500; return v\n    pass\n\n# TODO: two except arms with their own type, else prints Ok:\n`,
      examples: [
        { input: '50', output: 'Ok: 50', explanation: 'Middle weights coast straight through.' },
      ],
      tests: [
        { input: '50', output: 'Ok: 50', hidden: false },
        { input: '-5', output: 'Err: below zero', hidden: true },
        { input: '600', output: 'Err: over limit', hidden: true },
        { input: '500', output: 'Ok: 500', hidden: true },
      ],
      hints: [
        'Throw→catch matching: each raise has exactly one true except arm.',
        'The two types guarantee independent handling - no isinstance tricks.',
        'Boundary weights 0 and 500 are legal.',
      ],
      solution: {
        code: `w = int(input())

def weigh(v):
    if v < 0:
        raise ValueError('below zero')
    if v > 500:
        raise OverflowError('over limit')
    return v

try:
    got = weigh(w)
except ValueError:
    print('Err: below zero')
except OverflowError:
    print('Err: over limit')
else:
    print('Ok: ' + str(got))`,
        explanationEn: 'Type-based arms route each failure to its own sentence - the classifier costs nothing at call time.',
        explanationHi: 'Do alag class ke except; apna-apna jawab.',
      },
      edgeCases: [],
      tags: ['exceptions', 'classification'],
    },
    {
      id: 'py-exceptions-l3-02-token-verdicts',
      title: 'Token Verdicts',
      level: 3,
      seq: 17,
      type: 'coding',
      objective: 'Judge every token and count the failures.',
      concept: 'Per-token try blocks emit a verdict line each; the counter totals the misses.',
      statement: `Read n (1-20), then n space-separated tokens (they may be junk). For EVERY token print one line: <token> ok when int() accepts it, <token> bad when it refuses. Finish with the tally line: BadCount: <k>

Example: tokens 1 a 2.5 produce
1 ok
a bad
2.5 bad
BadCount: 2`,
      inputFormat: 'Line 1: n. Line 2: n tokens.',
      outputFormat: 'One verdict line per token, then BadCount:.',
      constraints: '1 to 20 tokens',
      complexity: 'O(n)',
      starterBody: `n = int(input())\ntokens = input().split()\n# TODO: try int per token; print ok/bad per token; count bads; print BadCount:\n`,
      examples: [
        { input: '3\n1 a 2.5', output: '1 ok\na bad\n2.5 bad\nBadCount: 2', explanation: 'Every token testifies; the tail counts the refusals.' },
      ],
      tests: [
        { input: '3\n1 a 2.5', output: '1 ok\na bad\n2.5 bad\nBadCount: 2', hidden: false },
        { input: '2\n7 8', output: '7 ok\n8 ok\nBadCount: 0', hidden: true },
        { input: '1\nz', output: 'z bad\nBadCount: 1', hidden: true },
        { input: '1\n-3', output: '-3 ok\nBadCount: 0', hidden: true },
      ],
      hints: [
        'The verdict print lives INSIDE try (ok) or except (bad).',
        'The bad counter increments in the except arm only.',
        '2.5 carries a dot - int() rejects it even though float() would pass.',
      ],
      solution: {
        code: `n = int(input())
tokens = input().split()
baddies = 0
for t in tokens:
    try:
        int(t)
        print(t + ' ok')
    except ValueError:
        print(t + ' bad')
        baddies += 1
print('BadCount: ' + str(baddies))`,
        explanationEn: 'Each token carries its own guard so junk never aborts the fleet; the summary line sums the passage of arms.',
        explanationHi: 'Har token ki report; galtiyon ki ginti BadCount:',
      },
      edgeCases: [],
      tags: ['exceptions', 'reports'],
    },
    {
      id: 'py-exceptions-l2-07-guard-and-done',
      title: 'Guard And Done',
      level: 2,
      seq: 15,
      type: 'coding',
      objective: 'Trace the order of except, else and finally prints.',
      concept: 'try / except / else / finally all fire in a fixed order the output must mirror.',
      statement: `Read two integers a and b on one line. Structure ONE try with except ZeroDivisionError, else, and finally:

- try: computes q = a // b
- except ZeroDivisionError: prints Q: skipped
- else: prints Q: <q>
- finally: ALWAYS prints End: done

Example: 8 2 prints Q: 4 then End: done ; 8 0 prints Q: skipped then End: done`,
      inputFormat: 'One line: a and b.',
      outputFormat: 'Exactly two lines: Q: then End: done.',
      constraints: 'Any integers; b may be 0',
      complexity: 'O(1)',
      starterBody: `a, b = map(int, input().split())\n# TODO: try q = a // b; except prints Q: skipped; else prints Q: q; finally prints End: done\n`,
      examples: [
        { input: '8 2', output: 'Q: 4\nEnd: done', explanation: 'else prints first, finally closes regardless.' },
      ],
      tests: [
        { input: '8 2', output: 'Q: 4\nEnd: done', hidden: false },
        { input: '8 0', output: 'Q: skipped\nEnd: done', hidden: true },
        { input: '-6 3', output: 'Q: -2\nEnd: done', hidden: true },
        { input: '0 5', output: 'Q: 0\nEnd: done', hidden: true },
      ],
      hints: [
        'Exactly ONE of (except, else) prints its Q line - never both.',
        'finally owns only the End: done line.',
        'Q: skipped is literal text - no numbers inside.',
      ],
      solution: {
        code: `a, b = map(int, input().split())
try:
    q = a // b
except ZeroDivisionError:
    print('Q: skipped')
else:
    print('Q: ' + str(q))
finally:
    print('End: done')`,
        explanationEn: 'The four-part try/except/else/finally skeleton shows its full order in one honest trace.',
        explanationHi: 'Ek Q line | End: done hamesha; sirf ek raasta.',
      },
      edgeCases: [],
      tags: ['exceptions', 'finally'],
    },
    {
      id: 'py-exceptions-l3-03-unpack-count-trap',
      title: 'Unpack Count Trap',
      level: 3,
      seq: 18,
      type: 'coding',
      objective: 'Catch the ValueError that unpacking throws.',
      concept: 'a, b, c = tokens raises ValueError whenever the parts count is not exactly three.',
      statement: `Read one line whose tokens are INTEGERS but whose COUNT may be wrong (two, three, or four tokens). Try to unpack exactly three values a, b, c = tokens - the unpacking itself raises ValueError when the count is off. Then print:

TP: <a+b+c>       (exactly three tokens)
TP: len-wrong     (unpacking raised - wrong count)

Example: 1 2 3 prints TP: 6 ; 1 2 prints TP: len-wrong`,
      inputFormat: 'One line of integer tokens (2 to 4 of them).',
      outputFormat: 'One TP: line.',
      constraints: '2 to 4 integer tokens (values -100 to 100)',
      complexity: 'O(1)',
      starterBody: `parts = input().split()\n# TODO: try a, b, c = parts; on ValueError print TP: len-wrong; else TP: sum\n`,
      examples: [
        { input: '1 2 3', output: 'TP: 6', explanation: 'The unpack sits clean; the sum follows.' },
      ],
      tests: [
        { input: '1 2 3', output: 'TP: 6', hidden: false },
        { input: '1 2', output: 'TP: len-wrong', hidden: true },
        { input: '1 2 3 4', output: 'TP: len-wrong', hidden: true },
        { input: '-5 -5 -5', output: 'TP: -15', hidden: true },
      ],
      hints: [
        'The unpack a, b, c = parts is the ONLY statement in the try for the count test.',
        'Wrong counts (two or four) raise the SAME ValueError class.',
        'Sum only AFTER the unpack succeeded - inside else.',
      ],
      solution: {
        code: `parts = input().split()
try:
    a, b, c = parts
except ValueError:
    print('TP: len-wrong')
else:
    print('TP: ' + str(int(a) + int(b) + int(c)))`,
        explanationEn: 'Multiple assignment is secretly an unpack; too few or too many values trips the ValueError class.',
        explanationHi: 'Do ya char token par unpack tootta; teen par sum.',
      },
      edgeCases: [],
      tags: ['exceptions', 'unpacking'],
    },
    {
      id: 'py-exceptions-l3-04-fault-tally-lines',
      title: 'Fault Tally Lines',
      level: 3,
      seq: 19,
      type: 'coding',
      objective: 'Stream guarded lines and end with the fault count.',
      concept: 'A per-line zero-division guard keeps the stream alive; a counter reports how many lines failed.',
      statement: `Read n (1-20). Then read n lines, each TWO integers x y. For each line compute x // y: print the quotient PLAINLY (just the number) or the word Div0 when y is 0. After all lines print the tally: Faults: <k>

Example n=3, lines 8 2 / 5 0 / 7 3 produce
4
Div0
2
Faults: 1`,
      inputFormat: 'Line 1: n. Then n lines of x y.',
      outputFormat: 'One line per pair, then Faults:.',
      constraints: '1 to 20 pairs',
      complexity: 'O(n)',
      starterBody: `n = int(input())\n# TODO: loop; try x // y print; except Div0 + count; print Faults: k\n`,
      examples: [
        { input: '3\n8 2\n5 0\n7 3', output: '4\nDiv0\n2\nFaults: 1', explanation: 'One of three pairs bounced.' },
      ],
      tests: [
        { input: '3\n8 2\n5 0\n7 3', output: '4\nDiv0\n2\nFaults: 1', hidden: false },
        { input: '2\n6 3\n-4 2', output: '2\n-2\nFaults: 0', hidden: true },
        { input: '2\n1 0\n9 0', output: 'Div0\nDiv0\nFaults: 2', hidden: true },
        { input: '1\n100 7', output: '14\nFaults: 0', hidden: true },
      ],
      hints: [
        'The per-pair try prints the quotient or the Div0 word.',
        'Only the except arm bumps the faults counter.',
        'Negatives divide fine: -4 // 2 = -2.',
      ],
      solution: {
        code: `n = int(input())
faults = 0
for _ in range(n):
    x, y = map(int, input().split())
    try:
        print(x // y)
    except ZeroDivisionError:
        print('Div0')
        faults += 1
print('Faults: ' + str(faults))`,
        explanationEn: 'Stream survives the poison lines; the tally converts resilience into a number.',
        explanationHi: 'Har line ka guard; Div0 bhi chalta, aakhir me Faults:',
      },
      edgeCases: [],
      tags: ['exceptions', 'loops'],
    },
    {
      id: 'py-exceptions-l3-05-stop-at-zero',
      title: 'Stop At Zero',
      level: 3,
      seq: 20,
      type: 'coding',
      objective: 'Use the exception as the hard brake.',
      concept: 'The try inside a loop throws its hand up: the ZeroDivisionError marks the stop token index and breaks.',
      statement: `Read n (1-30), then n integer tokens on ONE line. In order, add 100 // v to a running total for each token v. The FIRST token equal to 0 breaks the walk (its ZeroDivisionError is the stop signal). Print two lines:

Partial: <total at stop>
Stopped: <1-based index of the zero token>   (or Stopped: none)

Example: tokens 2 0 5 -> 100//2 = 50, then the zero kills it: Partial: 50 Stopped: 2`,
      inputFormat: 'Line 1: n. Line 2: n integer tokens.',
      outputFormat: 'Two lines: Partial: then Stopped:.',
      constraints: '1 to 30 tokens',
      complexity: 'O(n)',
      starterBody: `n = int(input())\ntokens = input().split()\n# TODO: loop enumerate(1-based); try total += 100 // int(t); except record index and break\n`,
      examples: [
        { input: '3\n2 0 5', output: 'Partial: 50\nStopped: 2', explanation: 'The zero at position two ends the collection.' },
      ],
      tests: [
        { input: '3\n2 0 5', output: 'Partial: 50\nStopped: 2', hidden: false },
        { input: '2\n2 4', output: 'Partial: 75\nStopped: none', hidden: true },
        { input: '2\n0 1', output: 'Partial: 0\nStopped: 1', hidden: true },
        { input: '1\n5', output: 'Partial: 20\nStopped: none', hidden: true },
      ],
      hints: [
        'Record the index BEFORE break - once broken, the loop forgets.',
        '100 // 2 is 50; 100 // 4 is 25; two clean adds make 75.',
        'Stopped: none when every token divides cleanly.',
      ],
      solution: {
        code: `n = int(input())
tokens = input().split()
total = 0
stop = 'none'
for i, t in enumerate(tokens, 1):
    try:
        total += 100 // int(t)
    except ZeroDivisionError:
        stop = str(i)
        break
print('Partial: ' + str(total))
print('Stopped: ' + stop)`,
        explanationEn: 'The zero-divisor exception IS the boundary: catch it once, remember where, and refuse further work.',
        explanationHi: 'Zero par break; position yaad rakho; na mile to none.',
      },
      edgeCases: [],
      tags: ['exceptions', 'flow-control'],
    },
  ],
};
