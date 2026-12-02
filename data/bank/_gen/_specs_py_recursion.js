'use strict';
/* py-recursion specs — Python topic 12 of 14.
   Backtick template literals carry real newlines; no \n escape discipline.
   Never put a backtick or ${ inside content.
   Every solution uses a self-calling function (recursion), avoiding all 20 java-recursion
   task shapes (sum-to-n, factorial, countdown/up printing, power, squares-sum, fibonacci,
   digit product, gcd, list sum, odd/even digit sums, membership, list max, call depth,
   string reverse, hanoi, binary-out, palindrome, stairs ways). */

module.exports = {
  language: 'python',
  topic: {
    id: 'py-recursion',
    name: 'Recursion',
    description: 'Self-calling functions: vertical letter printing, even and odd number sums via recursion, digit counts, digit hunts, echo lines, prefix ladders, multiplication by repeated addition, alternating list sums, list products, power-of-two chains, recursive list flips, digital roots, recursive binary search, binomial coefficients, happy-number chasing, parenthesis balancing, sorted-list merging, Ackermann values and largest power of two.',
    sort_order: 12,
  },
  questions: [
    {
      id: 'py-recursion-l1-01-letters-down',
      title: 'Letters Down',
      level: 1,
      seq: 1,
      type: 'coding',
      objective: 'Print every letter vertically by self-calling.',
      concept: 'The recursive parameter marks the current position; the call advances it by one until it reaches the length.',
      statement: `Write a RECURSIVE function (no loops) that prints the characters of a word one per line, in order. Read one word (1-10 characters, no spaces).

Example: cat prints
c
a
t`,
      inputFormat: 'One word.',
      outputFormat: 'One character per line.',
      constraints: 'Word 1-10 chars',
      complexity: 'O(len)',
      starterBody: `w = input()\n\ndef show(word, i):\n    # TODO: base case i == len(word); otherwise print and recurse with i + 1\n    pass\n\nshow(w, 0)\n`,
      examples: [
        { input: 'cat', output: 'c\na\nt', explanation: 'Three self-calls after the first: i grows 0, 1, 2 then stops.' },
      ],
      tests: [
        { input: 'cat', output: 'c\na\nt', hidden: false },
        { input: 'hi', output: 'h\ni', hidden: true },
        { input: 'z', output: 'z', hidden: true },
        { input: 'ab', output: 'a\nb', hidden: true },
      ],
      hints: [
        'Base case: if i == len(word): return.',
        'Print word[i], then call show(word, i + 1).',
        'The first call starts the chain: show(w, 0).',
      ],
      solution: {
        code: `w = input()

def show(word, i):
    if i == len(word):
        return
    print(word[i])
    show(word, i + 1)

show(w, 0)`,
        explanationEn: 'Each call handles exactly one character and delegates the rest; the index parameter is the progress bar.',
        explanationHi: 'Ek call - ek letter; i badhta jaata hai, base par ruk jaata.',
      },
      edgeCases: [],
      tags: ['recursion', 'strings'],
    },
    {
      id: 'py-recursion-l1-02-even-sum-rec',
      title: 'Even Total By Recursion',
      level: 1,
      seq: 2,
      type: 'coding',
      objective: 'Sum the first n even numbers recursively.',
      concept: 'f(n) = f(n - 1) + 2n with base f(0) = 0 - the self-call shrinks n by one each round.',
      statement: `Write a RECURSIVE function (no loops) returning the sum of the first n EVEN positive numbers: 2 + 4 + ... + 2n. Read n (0-30) and print: Total: <sum>

Example: n=5 gives 2+4+6+8+10 = 30 - Total: 30`,
      inputFormat: 'One integer n.',
      outputFormat: 'One Total: line.',
      constraints: '0 <= n <= 30',
      complexity: 'O(n)',
      starterBody: `n = int(input())\n\ndef even_total(k):\n    # TODO: base 0; else even_total(k - 1) + 2*k\n    pass\n\nprint('Total: ' + str(even_total(n)))\n`,
      examples: [
        { input: '5', output: 'Total: 30', explanation: 'The five evens 2 through 10 total thirty.' },
      ],
      tests: [
        { input: '5', output: 'Total: 30', hidden: false },
        { input: '1', output: 'Total: 2', hidden: true },
        { input: '7', output: 'Total: 56', hidden: true },
        { input: '0', output: 'Total: 0', hidden: true },
      ],
      hints: [
        'Base: even_total(0) returns 0.',
        'The n-th even number is 2n - add it AFTER the self-call returns.',
        'Total = 2 + 4 + ... + 2n = n * (n + 1) sanity check.',
      ],
      solution: {
        code: `n = int(input())

def even_total(k):
    if k == 0:
        return 0
    return even_total(k - 1) + 2 * k

print('Total: ' + str(even_total(n)))`,
        explanationEn: 'The recursion unwraps to k = 0, then stacks the evens back on as the frames return - 2k added per level.',
        explanationHi: 'Har level 2k jodta; base zero khali total deta.',
      },
      edgeCases: [],
      tags: ['recursion', 'numbers'],
    },
    {
      id: 'py-recursion-l1-03-digit-count-rec',
      title: 'Digit Count By Recursion',
      level: 1,
      seq: 3,
      type: 'coding',
      objective: 'Count decimal digits by halving the number.',
      concept: 'f(n) = 1 + count(n // 10) with base n < 10 - each call strips one digit.',
      statement: `Write a RECURSIVE function (no loops) that counts how many decimal digits a positive integer has. Read n (1-999999) and print: Digits: <c>

Example: 12345 counts 5 digits - Digits: 5`,
      inputFormat: 'One integer n (1-999999).',
      outputFormat: 'One Digits: line.',
      constraints: '1 <= n <= 999999',
      complexity: 'O(digits)',
      starterBody: `n = int(input())\n\ndef count_digits(k):\n    # TODO: base k < 10 returns 1; else 1 + recurse on k // 10\n    pass\n\nprint('Digits: ' + str(count_digits(n)))\n`,
      examples: [
        { input: '12345', output: 'Digits: 5', explanation: 'Five calls strip 5 // 10 five times down to a single digit.' },
      ],
      tests: [
        { input: '12345', output: 'Digits: 5', hidden: false },
        { input: '7', output: 'Digits: 1', hidden: true },
        { input: '100', output: 'Digits: 3', hidden: true },
        { input: '999999', output: 'Digits: 6', hidden: true },
      ],
      hints: [
        'Any single digit number is one digit - that is the base case.',
        'k // 10 removes the last digit; keep counting on the rest.',
        'Count one for the current digit IN ADDITION to the recurse.',
      ],
      solution: {
        code: `n = int(input())

def count_digits(k):
    if k < 10:
        return 1
    return 1 + count_digits(k // 10)

print('Digits: ' + str(count_digits(n)))`,
        explanationEn: 'Each division discards a digit and contributes one to the tally when the frame returns.',
        explanationHi: 'k // 10 se digit kate; base par ek dijiye.',
      },
      edgeCases: [],
      tags: ['recursion', 'numbers'],
    },
    {
      id: 'py-recursion-l1-04-odd-sum-rec',
      title: 'Odd Stack Sum',
      level: 1,
      seq: 4,
      type: 'coding',
      objective: 'Sum the first n odd numbers recursively.',
      concept: 'f(n) = f(n - 1) + (2n - 1), base f(0) = 0 - the running triangle of odds.',
      statement: `Write a RECURSIVE function (no loops) returning 1 + 3 + 5 + ... + (2n - 1) - the first n odd numbers. Read n (0-30) and print: Total: <sum>

Example: n=5 gives 1+3+5+7+9 = 25 - Total: 25`,
      inputFormat: 'One integer n.',
      outputFormat: 'One Total: line.',
      constraints: '0 <= n <= 30',
      complexity: 'O(n)',
      starterBody: `n = int(input())\n\ndef odd_total(k):\n    # TODO: base 0; else odd_total(k - 1) + (2*k - 1)\n    pass\n\nprint('Total: ' + str(odd_total(n)))\n`,
      examples: [
        { input: '5', output: 'Total: 25', explanation: 'The first five odds reach exactly 25 (five squared).' },
      ],
      tests: [
        { input: '5', output: 'Total: 25', hidden: false },
        { input: '1', output: 'Total: 1', hidden: true },
        { input: '7', output: 'Total: 49', hidden: true },
        { input: '0', output: 'Total: 0', hidden: true },
      ],
      hints: [
        'The n-th odd number is 2n - 1.',
        'The classical identity: the sum of the first n odds equals n squared.',
        'Base case zero returns zero - nothing to stack.',
      ],
      solution: {
        code: `n = int(input())

def odd_total(k):
    if k == 0:
        return 0
    return odd_total(k - 1) + (2 * k - 1)

print('Total: ' + str(odd_total(n)))`,
        explanationEn: 'Self-calls accumulate one odd term per level; the unrolled result is algebraically n * n.',
        explanationHi: '2k-1 jodkar unroll; kuli n ka square banta.',
      },
      edgeCases: [],
      tags: ['recursion', 'numbers'],
    },
    {
      id: 'py-recursion-l1-05-echo-lines',
      title: 'Echo Lines',
      level: 1,
      seq: 5,
      type: 'coding',
      objective: 'Repeat a printed line k times by recursion.',
      concept: 'Each call prints one copy and decrements the counter; zero stops the chain.',
      statement: `Write a RECURSIVE function (no loops) that prints the given word exactly k times, one per line. Read a word (1-8 chars) and k (1-8) on one line.

Example: yo with k=3 prints
yo
yo
yo`,
      inputFormat: 'One line: word and k.',
      outputFormat: 'k identical lines.',
      constraints: 'Word 1-8 chars; k 1-8',
      complexity: 'O(k)',
      starterBody: `parts = input().split()\nw = parts[0]\nk = int(parts[1])\n\ndef echo(word, left):\n    # TODO: base left == 0; else print and recurse with left - 1\n    pass\n\necho(w, k)\n`,
      examples: [
        { input: 'yo 3', output: 'yo\nyo\nyo', explanation: 'Three decrements from 3 to 0.' },
      ],
      tests: [
        { input: 'yo 3', output: 'yo\nyo\nyo', hidden: false },
        { input: 'go 1', output: 'go', hidden: true },
        { input: 'up 4', output: 'up\nup\nup\nup', hidden: true },
        { input: 'z 8', output: 'z\nz\nz\nz\nz\nz\nz\nz', hidden: true },
      ],
      hints: [
        'left == 0 is the stop sign - return immediately.',
        'Print FIRST, then recurse with left - 1.',
        'k = 1 prints a single line after one call.',
      ],
      solution: {
        code: `parts = input().split()
w = parts[0]
k = int(parts[1])

def echo(word, left):
    if left == 0:
        return
    print(word)
    echo(word, left - 1)

echo(w, k)`,
        explanationEn: 'The counter parameter is both the work-meter and the base-case trigger; one print per frame.',
        explanationHi: 'Har call left ghata kar print; zero par hum.',
      },
      edgeCases: [],
      tags: ['recursion', 'printing'],
    },
    {
      id: 'py-recursion-l1-06-prefix-ladder',
      title: 'Prefix Ladder',
      level: 1,
      seq: 6,
      type: 'coding',
      objective: 'Grow printable prefixes by recursion.',
      concept: 'The slice word[:i] grows as i climbs from 1 to the full length through self-calls.',
      statement: `Write a RECURSIVE function (no loops) that prints all PREFIXES of a word by length: first 1 char, first 2 chars, ... up to the whole word. Read one word (1-10 chars, no spaces).

Example: bio prints
b
bi
bio`,
      inputFormat: 'One word.',
      outputFormat: 'One prefix per line, shortest first.',
      constraints: 'Word 1-10 chars',
      complexity: 'O(n^2)',
      starterBody: `w = input()\n\ndef ladder(word, i):\n    # TODO: base i > len(word); print word[:i], recurse i + 1\n    pass\n\nladder(w, 1)\n`,
      examples: [
        { input: 'bio', output: 'b\nbi\nbio', explanation: 'Slices of length 1, 2, then 3.' },
      ],
      tests: [
        { input: 'bio', output: 'b\nbi\nbio', hidden: false },
        { input: 'z', output: 'z', hidden: true },
        { input: 'hi', output: 'h\nhi', hidden: true },
        { input: 'abcd', output: 'a\nab\nabc\nabcd', hidden: true },
      ],
      hints: [
        'Start the first call at i = 1 (a one-character prefix).',
        'Stop when i exceeds len(word).',
        'word[:i] IS the line to print each time.',
      ],
      solution: {
        code: `w = input()

def ladder(word, i):
    if i > len(word):
        return
    print(word[:i])
    ladder(word, i + 1)

ladder(w, 1)`,
        explanationEn: 'The slice endpoint is the recursion meter: every frame prints a longer prefix until the word finishes itself.',
        explanationHi: 'Har call i badha kar lamba prefix.',
      },
      edgeCases: [],
      tags: ['recursion', 'strings'],
    },
    {
      id: 'py-recursion-l1-07-times-by-add',
      title: 'Multiply By Adding',
      level: 1,
      seq: 7,
      type: 'coding',
      objective: 'Recreate multiplication through recursive addition.',
      concept: 'f(a, b) = a + f(a, b - 1) with base f(a, 0) = 0 - b counts down a stacks added.',
      statement: `Write a RECURSIVE function (no loops, no * multiplication of the two values) that returns a times b by adding a together b times. Read a (0-9) and b (0-9) on one line and print: Product: <p>

Example: 3 4 means 3+3+3+3 = 12 - Product: 12`,
      inputFormat: 'One line: a and b.',
      outputFormat: 'One Product: line.',
      constraints: '0 <= a, b <= 9',
      complexity: 'O(b)',
      starterBody: `a, b = map(int, input().split())\n\ndef productions(x, times):\n    # TODO: base times == 0 returns 0; else x + productions(x, times - 1)\n    pass\n\nprint('Product: ' + str(productions(a, b)))\n`,
      examples: [
        { input: '3 4', output: 'Product: 12', explanation: 'Four additions of three.' },
      ],
      tests: [
        { input: '3 4', output: 'Product: 12', hidden: false },
        { input: '5 0', output: 'Product: 0', hidden: true },
        { input: '2 7', output: 'Product: 14', hidden: true },
        { input: '6 3', output: 'Product: 18', hidden: true },
      ],
      hints: [
        'Zero times anything is the base case: return 0.',
        'times - 1 keeps the countdown; add a per level.',
        'a = 0 simply stacks zeros.',
      ],
      solution: {
        code: `a, b = map(int, input().split())

def productions(x, times):
    if times == 0:
        return 0
    return x + productions(x, times - 1)

print('Product: ' + str(productions(a, b)))`,
        explanationEn: 'Multiplication unrolled into additions: one term per recursive frame until the counter empties.',
        explanationHi: 'Har level a jod te; times zero par 0.',
      },
      edgeCases: [],
      tags: ['recursion', 'numbers'],
    },
    {
      id: 'py-recursion-l1-08-alt-sign-rec',
      title: 'Alternating List Sum',
      level: 1,
      seq: 8,
      type: 'coding',
      objective: 'Add and subtract list values in turn.',
      concept: 'Slice recursion over a list: head is added or subtracted depending on position parity.',
      statement: `Write a RECURSIVE function (no loops) computing v1 - v2 + v3 - v4 + ... (alternating signs, first value positive). Read n (1-30), then n integers, and print: Alt: <result>

Example: 1 2 3 4 gives 1 - 2 + 3 - 4 = -2 - Alt: -2`,
      inputFormat: 'Line 1: n. Line 2: n integers.',
      outputFormat: 'One Alt: line.',
      constraints: '1 to 30 values (-99 to 99)',
      complexity: 'O(n^2) via slicing',
      starterBody: `n = int(input())\nvalues = list(map(int, input().split()))\n\ndef alt_sub(items, flip):\n    # TODO: base empty list returns 0; else +/- head and recurse on tail\n    pass\n\nprint('Alt: ' + str(alt_sub(values, False)))\n`,
      examples: [
        { input: '4\n1 2 3 4', output: 'Alt: -2', explanation: '+1 - 2 + 3 - 4 nets to negative two.' },
      ],
      tests: [
        { input: '4\n1 2 3 4', output: 'Alt: -2', hidden: false },
        { input: '2\n5 5', output: 'Alt: 0', hidden: true },
        { input: '1\n7', output: 'Alt: 7', hidden: true },
        { input: '5\n2 2 2 2 2', output: 'Alt: 2', hidden: true },
      ],
      hints: [
        'Track a flip boolean: False means ADD the head, True means SUBTRACT it.',
        'Recurse on items[1:] with the flipped boolean.',
        'An empty list must return 0 - that is the base case.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))

def alt_sub(items, flip):
    if not items:
        return 0
    head = items[0] if not flip else -items[0]
    return head + alt_sub(items[1:], not flip)

print('Alt: ' + str(alt_sub(values, False)))`,
        explanationEn: 'One sliced head per frame carries its sign decision to the running sum; the tail shrinks until nothing remains.',
        explanationHi: 'Pehla +, dursa -, waise hi; khali list par 0.',
      },
      edgeCases: [],
      tags: ['recursion', 'lists'],
    },
    {
      id: 'py-recursion-l2-01-digit-hunt',
      title: 'Digit Hunt',
      level: 2,
      seq: 9,
      type: 'coding',
      objective: 'Count a specific digit inside a number.',
      concept: 'Modulo peels the last digit for comparison; the recursion continues on the number divided by ten.',
      statement: `Write a RECURSIVE function (no loops) counting how many times the digit d appears inside the decimal representation of n. Read n (0-999999) on line 1 and d (0-9) on line 2, then print: Found: <c>

Example: n=1221, d=2 gives Found: 2`,
      inputFormat: 'Line 1: n. Line 2: d.',
      outputFormat: 'One Found: line.',
      constraints: '0 <= n <= 999999; 0 <= d <= 9',
      complexity: 'O(digits)',
      starterBody: `n = int(input())\nd = int(input())\n\ndef hunt(k, want):\n    # TODO: base k == 0 returns 0; check k % 10, recurse on k // 10\n    pass\n\nprint('Found: ' + str(hunt(n, d)))\n`,
      examples: [
        { input: '1221\n2', output: 'Found: 2', explanation: 'Twos sit at two positions.' },
      ],
      tests: [
        { input: '1221\n2', output: 'Found: 2', hidden: false },
        { input: '100\n0', output: 'Found: 2', hidden: true },
        { input: '456\n9', output: 'Found: 0', hidden: true },
        { input: '5\n5', output: 'Found: 1', hidden: true },
      ],
      hints: [
        'Base: k == 0 returns 0 (nothing left to peel).',
        'k % 10 IS the last digit; compare it with want.',
        'Zero counts only when d == 0 and n contains zeros in the middle or at the end.',
      ],
      solution: {
        code: `n = int(input())
d = int(input())

def hunt(k, want):
    if k == 0:
        return 0
    hit = 1 if k % 10 == want else 0
    return hit + hunt(k // 10, want)

print('Found: ' + str(hunt(n, d)))`,
        explanationEn: 'Peel-compare-recurse: each frame checks one digit position and hands the shrunk number onward.',
        explanationHi: 'k % 10 milan; k // 10 aage.',
      },
      edgeCases: [],
      tags: ['recursion', 'numbers'],
    },
    {
      id: 'py-recursion-l2-02-list-product-rec',
      title: 'List Product',
      level: 2,
      seq: 10,
      type: 'coding',
      objective: 'Multiply a whole list recursively.',
      concept: 'Head times recursive tail, with the multiplicative identity 1 as the empty-case base.',
      statement: `Write a RECURSIVE function (no loops) returning the product of all list values. Read n (1-20), then n integers (0-9), and print: Product: <p>

Example: 2 3 4 multiplies to 24 - Product: 24`,
      inputFormat: 'Line 1: n. Line 2: n integers.',
      outputFormat: 'One Product: line.',
      constraints: '1 to 20 values (0-9)',
      complexity: 'O(n^2) via slicing',
      starterBody: `n = int(input())\nvalues = list(map(int, input().split()))\n\ndef prod(items):\n    # TODO: base empty returns 1; else head * prod(tail)\n    pass\n\nprint('Product: ' + str(prod(values)))\n`,
      examples: [
        { input: '3\n2 3 4', output: 'Product: 24', explanation: '2 * 3 * 4 stacks left to right through the frames.' },
      ],
      tests: [
        { input: '3\n2 3 4', output: 'Product: 24', hidden: false },
        { input: '1\n5', output: 'Product: 5', hidden: true },
        { input: '4\n1 1 1 1', output: 'Product: 1', hidden: true },
        { input: '3\n2 0 5', output: 'Product: 0', hidden: true },
      ],
      hints: [
        'Empty list returns 1 (multiplying by 1 changes nothing).',
        'One zero anywhere collapses the whole product to zero.',
        'head * prod(items[1:]) is the body.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))

def prod(items):
    if not items:
        return 1
    return items[0] * prod(items[1:])

print('Product: ' + str(prod(values)))`,
        explanationEn: 'The multiplicative identity anchors the base; each frame multiplies its head into the tail result.',
        explanationHi: 'Khali list par 1; har frame head * tail.',
      },
      edgeCases: [],
      tags: ['recursion', 'lists'],
    },
    {
      id: 'py-recursion-l2-03-pow-two-check',
      title: 'Power Of Two Check',
      level: 2,
      seq: 11,
      type: 'coding',
      objective: 'Verify a number by recursive halving.',
      concept: 'Even numbers halve toward 1 (True); odd non-one numbers fail instantly - zero fails.',
      statement: `Write a RECURSIVE function (no loops) that returns True when n is a power of two (1, 2, 4, 8, ...) and False otherwise. Read n (0-1000000) and print: Pow2: <True or False>

Example: 8 halves 4, 2, 1 -> Pow2: True`,
      inputFormat: 'One integer n.',
      outputFormat: 'One Pow2: line.',
      constraints: '0 <= n <= 1000000',
      complexity: 'O(log n)',
      starterBody: `n = int(input())\n\ndef pow2(k):\n    # TODO: base k == 1 True, k == 0 False, odd k False; else pow2(k // 2)\n    pass\n\nprint('Pow2: ' + str(pow2(n)))\n`,
      examples: [
        { input: '8', output: 'Pow2: True', explanation: '8 -> 4 -> 2 -> 1 concludes yes.' },
      ],
      tests: [
        { input: '8', output: 'Pow2: True', hidden: false },
        { input: '1', output: 'Pow2: True', hidden: true },
        { input: '6', output: 'Pow2: False', hidden: true },
        { input: '16', output: 'Pow2: True', hidden: true },
      ],
      hints: [
        'Order the guards: 1 means success, 0 fails, odd k (bigger than 1) fails.',
        'Every even k suspiciously becomes k // 2.',
        'Powers of two in binary are a single 1 followed by zeros - halving eats the zeros.',
      ],
      solution: {
        code: `n = int(input())

def pow2(k):
    if k == 1:
        return True
    if k == 0 or k % 2 == 1:
        return False
    return pow2(k // 2)

print('Pow2: ' + str(pow2(n)))`,
        explanationEn: 'The chain keeps halving until land is reached: one wins, zero or odd loses.',
        explanationHi: 'Aadha karte jaao; 1 par True, odd/zero par False.',
      },
      edgeCases: [],
      tags: ['recursion', 'numbers'],
    },
    {
      id: 'py-recursion-l2-04-list-flip-rec',
      title: 'Recursive List Flip',
      level: 2,
      seq: 12,
      type: 'coding',
      objective: 'Reverse a list by recursion building.',
      concept: 'f(v) = f(tail) + [head] - the head hops behind the already-reversed tail.',
      statement: `Write a RECURSIVE function (no loops, no slicing shortcuts like [::-1]) that returns the list in REVERSED order. Read n (1-20), then n integers (-99 to 99), print the reversed list space-joined on ONE line.

Example: 1 2 3 becomes 3 2 1`,
      inputFormat: 'Line 1: n. Line 2: n integers.',
      outputFormat: 'One reversed line.',
      constraints: '1 to 20 values (-99 to 99)',
      complexity: 'O(n^2)',
      starterBody: `n = int(input())\nvalues = list(map(int, input().split()))\n\ndef flip(items):\n    # TODO: base empty returns []; else flip(tail) with head appended at END\n    pass\n\nprint(' '.join(map(str, flip(values))))\n`,
      examples: [
        { input: '3\n1 2 3', output: '3 2 1', explanation: 'Each head slides to the back as frames unwind.' },
      ],
      tests: [
        { input: '3\n1 2 3', output: '3 2 1', hidden: false },
        { input: '1\n7', output: '7', hidden: true },
        { input: '4\n1 2 3 4', output: '4 3 2 1', hidden: true },
        { input: '2\n5 5', output: '5 5', hidden: true },
      ],
      hints: [
        'The base case is the empty list: return [].',
        'flip(items[1:]) + [items[0]] - note the head APPENDS last.',
        'A single-element list flips into itself.',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))

def flip(items):
    if not items:
        return []
    return flip(items[1:]) + [items[0]]

print(' '.join(map(str, flip(values))))`,
        explanationEn: 'Recursion peels heads from the front during descent and glues them back at the rear on the way up.',
        explanationHi: 'Tail pehle flip; head piche jod.',
      },
      edgeCases: [],
      tags: ['recursion', 'lists'],
    },
    {
      id: 'py-recursion-l2-05-digital-root',
      title: 'Digital Root',
      level: 2,
      seq: 13,
      type: 'coding',
      objective: 'Fold digit sums until one digit survives.',
      concept: 'A recursive wrapper around a digit-sum helper: keep applying until the number dips below ten.',
      statement: `Write a RECURSIVE function (no loops in the wrapper) returning the DIGITAL ROOT of n: add its digits, then add the digits of THAT result, repeating until one digit remains (use a helper - its digits loop or recursion is fine). Read n (1-99999) and print: Root: <r>

Example: 9875 -> 9+8+7+5 = 29 -> 2+9 = 11 -> 1+1 = 2 - Root: 2`,
      inputFormat: 'One integer n (1-99999).',
      outputFormat: 'One Root: line.',
      constraints: '1 <= n <= 99999',
      complexity: 'O(digits^2)-ish',
      starterBody: `n = int(input())\n\ndef digit_sum(k):\n    # TODO: peel digits and return the total (loop allowed here)\n    pass\n\ndef root(k):\n    # TODO: base k < 10 returns k; else root(digit_sum(k))\n    pass\n\nprint('Root: ' + str(root(n)))\n`,
      examples: [
        { input: '9875', output: 'Root: 2', explanation: 'Three fold rounds end at 2.' },
      ],
      tests: [
        { input: '9875', output: 'Root: 2', hidden: false },
        { input: '6', output: 'Root: 6', hidden: true },
        { input: '100', output: 'Root: 1', hidden: true },
        { input: '999', output: 'Root: 9', hidden: true },
      ],
      hints: [
        'Numbers 1..9 are already roots - that is the base case.',
        'digit_sum(k) feeds the next self-call: root(digit_sum(k)).',
        '999 collapses to 9 in one round (digits 9+9+9 = 27, then 2+7 = 9).',
      ],
      solution: {
        code: `n = int(input())

def digit_sum(k):
    total = 0
    while k > 0:
        total += k % 10
        k //= 10
    return total

def root(k):
    if k < 10:
        return k
    return root(digit_sum(k))

print('Root: ' + str(root(n)))`,
        explanationEn: 'The wrapper recurses on progressively smaller sums until the value fits in a single digit.',
        explanationHi: 'Sum banaooo; jab tak ek digit na rahe, aur sum.',
      },
      edgeCases: [],
      tags: ['recursion', 'numbers'],
    },
    {
      id: 'py-recursion-l2-06-binary-search-rec',
      title: 'Recursive Binary Search',
      level: 2,
      seq: 14,
      type: 'coding',
      objective: 'Hunt an index by recursive halving.',
      concept: 'Compare the midpoint, then recurse into the matching half; report the index or -1.',
      statement: `Write a RECURSIVE binary search (no loops). Input: line 1 n (1-50), line 2 n sorted ascending distinct integers, line 3 target x. Print:

Pos: <i>   (the 0-based index of x)
Pos: -1    (when x is absent)

Example: list 1 3 5 7 9, target 7 -> Pos: 3`,
      inputFormat: 'Line 1: n. Line 2: n sorted values. Line 3: x.',
      outputFormat: 'One Pos: line.',
      constraints: '1 to 50 values, ascending distinct',
      complexity: 'O(log n)',
      starterBody: `n = int(input())\nvalues = list(map(int, input().split()))\nx = int(input())\n\ndef bsearch(items, lo, hi, want):\n    # TODO: base lo > hi returns -1; compare mid, recurse half\n    pass\n\nprint('Pos: ' + str(bsearch(values, 0, n - 1, x)))\n`,
      examples: [
        { input: '5\n1 3 5 7 9\n7', output: 'Pos: 3', explanation: 'Midpoint 5 is low; the right half finds 7 at index 3.' },
      ],
      tests: [
        { input: '5\n1 3 5 7 9\n7', output: 'Pos: 3', hidden: false },
        { input: '5\n1 3 5 7 9\n2', output: 'Pos: -1', hidden: true },
        { input: '1\n4\n4', output: 'Pos: 0', hidden: true },
        { input: '2\n10 20\n20', output: 'Pos: 1', hidden: true },
      ],
      hints: [
        'When lo > hi the range is empty: return -1.',
        'mid = (lo + hi) // 2; equal wins, smaller compares right, larger compares left.',
        'Keep the SAME index space (lo/hi are list indices, not values).',
      ],
      solution: {
        code: `n = int(input())
values = list(map(int, input().split()))
x = int(input())

def bsearch(items, lo, hi, want):
    if lo > hi:
        return -1
    mid = (lo + hi) // 2
    if items[mid] == want:
        return mid
    if items[mid] < want:
        return bsearch(items, mid + 1, hi, want)
    return bsearch(items, lo, mid - 1, want)

print('Pos: ' + str(bsearch(values, 0, n - 1, x)))`,
        explanationEn: 'Each call discards half the range; the index space survives intact because lo and hi travel with the call.',
        explanationHi: 'Beech compare; aadha chhod do; na mile to -1.',
      },
      edgeCases: [],
      tags: ['recursion', 'searching'],
    },
    {
      id: 'py-recursion-l2-07-binomial-rec',
      title: 'Binomial Coefficient',
      level: 2,
      seq: 15,
      type: 'coding',
      objective: 'Compute choose(n, k) with the recursion triangle.',
      concept: 'C(n, k) = C(n - 1, k - 1) + C(n - 1, k) with edges C(n, 0) = C(n, n) = 1 - two base walls.',
      statement: `Write a RECURSIVE function (no loops) computing the binomial coefficient C(n, k). Input n (1-12) and k (0-12) with k <= n. Print: Ways: <c>

Example: C(5, 2) = 10 - Ways: 10`,
      inputFormat: 'One line: n and k.',
      outputFormat: 'One Ways: line.',
      constraints: '1 <= n <= 12; 0 <= k <= n',
      complexity: 'O(2^n) worst case (n <= 12 keeps it fast)',
      starterBody: `n, k = map(int, input().split())\n\ndef choose(nn, kk):\n    # TODO: edges kk == 0 or kk == nn return 1; sum the two self-calls\n    pass\n\nprint('Ways: ' + str(choose(n, k)))\n`,
      examples: [
        { input: '5 2', output: 'Ways: 10', explanation: 'Ten two-picker selections from five.' },
      ],
      tests: [
        { input: '5 2', output: 'Ways: 10', hidden: false },
        { input: '4 4', output: 'Ways: 1', hidden: true },
        { input: '6 3', output: 'Ways: 20', hidden: true },
        { input: '3 0', output: 'Ways: 1', hidden: true },
      ],
      hints: [
        'Two edges in one guard: kk == 0 or kk == nn returns 1.',
        'choose(nn - 1, kk - 1) + choose(nn - 1, kk) is the heart.',
        'The k = 0 edge fires before any split happens.',
      ],
      solution: {
        code: `n, k = map(int, input().split())

def choose(nn, kk):
    if kk == 0 or kk == nn:
        return 1
    return choose(nn - 1, kk - 1) + choose(nn - 1, kk)

print('Ways: ' + str(choose(n, k)))`,
        explanationEn: "Pascal's triangle emerges from the two base walls and a two-way split; no table needed at n <= 12.",
        explanationHi: 'Do kinaar, aur do kadam - Pascal triangle khud banta hai.',
      },
      edgeCases: [],
      tags: ['recursion', 'combinatorics'],
    },
    {
      id: 'py-recursion-l3-01-happy-depth',
      title: 'Happy Number Chase',
      level: 3,
      seq: 16,
      type: 'coding',
      objective: 'Recursively fold squared digit sums to a yes/no.',
      concept: 'Squares of digits sum to a new number; hitting 1 wins, hitting 4 loops forever (False).',
      statement: `A HAPPY number reaches 1 by repeated sums of squared digits (any other cycle fails - treat 4 as the bouncer). Write a recursive checker. Read n (1-10000) and print:

Happy: True   (reaches 1)
Happy: False  (gets stuck in the 4-cycle)

Example: 19 -> 82 -> 68 -> 100 -> 1: Happy: True`,
      inputFormat: 'One integer n (1-10000).',
      outputFormat: 'One Happy: line.',
      constraints: '1 <= n <= 10000',
      complexity: 'O(log n) rounds, tiny',
      starterBody: `n = int(input())\n\ndef sq_digit_sum(k):\n    # TODO: peel digits, add digit*digit, return total (loop allowed)\n    pass\n\ndef happy(k):\n    # TODO: k == 1 True, k == 4 False, else happy(sq_digit_sum(k))\n    pass\n\nprint('Happy: ' + str(happy(n)))\n`,
      examples: [
        { input: '19', output: 'Happy: True', explanation: 'The chain lands on 1 exactly.' },
      ],
      tests: [
        { input: '19', output: 'Happy: True', hidden: false },
        { input: '7', output: 'Happy: True', hidden: true },
        { input: '4', output: 'Happy: False', hidden: true },
        { input: '2', output: 'Happy: False', hidden: true },
      ],
      hints: [
        'The digit-square helper may use a loop; ONLY the happy() chain must self-call.',
        'Landing on 4 is the proof of an unhappy cycle - return False there.',
        'Squares of digits never make numbers grow very large; the chain shrinks or cycles.',
      ],
      solution: {
        code: `n = int(input())

def sq_digit_sum(k):
    total = 0
    while k > 0:
        d = k % 10
        total += d * d
        k //= 10
    return total

def happy(k):
    if k == 1:
        return True
    if k == 4:
        return False
    return happy(sq_digit_sum(k))

print('Happy: ' + str(happy(n)))`,
        explanationEn: 'Watching for the 4-cycle converts an infinite loop risk into a two-word base-case pair.',
        explanationHi: '1 par jeet, 4 par haar; beech me phir sum.',
      },
      edgeCases: [],
      tags: ['recursion', 'numbers'],
    },
    {
      id: 'py-recursion-l3-02-paren-balance',
      title: 'Paren Balance',
      level: 3,
      seq: 17,
      type: 'coding',
      objective: 'Judge nesting with a recursive depth walk.',
      concept: 'Count open depth character by character; a dip below zero or a nonzero end breaks balance.',
      statement: `Write a RECURSIVE function (no loops, no stack structures) checking whether a string of ( and ) characters is balanced. Balanced means: never more closers than opens at any prefix, and the final depth is zero. Read the string (2-10 chars, only '(' and ')') and print:

Balanced: True  (or False)

Example: (()) is balanced; )() is not.`,
      inputFormat: 'One string of parentheses.',
      outputFormat: 'One Balanced: line.',
      constraints: '2 to 10 chars of ( )',
      complexity: 'O(len)',
      starterBody: `s = input()\n\ndef walk(rest, depth):\n    # TODO: depth < 0 False; empty rest returns depth == 0; head ( or ) adjusts and recurses\n    pass\n\nprint('Balanced: ' + str(walk(s, 0)))\n`,
      examples: [
        { input: '(())', output: 'Balanced: True', explanation: 'Depth climbs 1, 2, dips 1, 0 - never negative, ends at zero.' },
      ],
      tests: [
        { input: '(())', output: 'Balanced: True', hidden: false },
        { input: '()()', output: 'Balanced: True', hidden: true },
        { input: ')(', output: 'Balanced: False', hidden: true },
        { input: '((', output: 'Balanced: False', hidden: true },
      ],
      hints: [
        'A closer arriving at depth 0 makes depth NEGATIVE - bail out with False.',
        'Empty rest with depth == 0 is the success case; anything else fails.',
        'Open raises the carried depth by one, closer drops it by one before the self-call.',
      ],
      solution: {
        code: `s = input()

def walk(rest, depth):
    if depth < 0:
        return False
    if not rest:
        return depth == 0
    head = rest[0]
    return walk(rest[1:], depth + 1 if head == '(' else depth - 1)

print('Balanced: ' + str(walk(s, 0)))`,
        explanationEn: 'The carried depth is the whole state machine; one negative touch or a stranded surplus ends the walk.',
        explanationHi: 'Depth sath; zero se niche gaya to false; khatam par zero hona zaroori.',
      },
      edgeCases: [],
      tags: ['recursion', 'strings'],
    },
    {
      id: 'py-recursion-l3-03-merge-sorted-rec',
      title: 'Recursive Merge',
      level: 3,
      seq: 18,
      type: 'coding',
      objective: 'Fuse two sorted lists recursively.',
      concept: 'Compare heads, move the smaller into a merged list, recurse on the remainders; drain leftovers at the end.',
      statement: `Write a RECURSIVE function (no loops) merging two ASCENDING lists into one ascending list. Input: line 1: n and line 2: n ascending values; line 3: m and line 4: m ascending values (n >= 1, m >= 1). Print the merged list space-joined on ONE line.

Example: 1 3 5 with 2 4 merges to 1 2 3 4 5`,
      inputFormat: 'Line 1: n. Line 2: n values. Line 3: m. Line 4: m values.',
      outputFormat: 'One merged line.',
      constraints: '1 <= n, m <= 30; values -1000 to 1000 ascending',
      complexity: 'O(n + m)',
      starterBody: `n = int(input())\na = list(map(int, input().split()))\nm = int(input())\nb = list(map(int, input().split()))\n\ndef merge(x, y):\n    # TODO: base cases when one side empties; else compare heads\n    pass\n\nprint(' '.join(map(str, merge(a, b))))\n`,
      examples: [
        { input: '3\n1 3 5\n2\n2 4', output: '1 2 3 4 5', explanation: 'Heads interleave correctly: 1, 2, 3, 4, then 5.' },
      ],
      tests: [
        { input: '3\n1 3 5\n2\n2 4', output: '1 2 3 4 5', hidden: false },
        { input: '1\n1\n1\n9', output: '1 9', hidden: true },
        { input: '2\n2 8\n3\n3 3 3', output: '2 3 3 3 8', hidden: true },
        { input: '2\n1 2\n1\n10', output: '1 2 10', hidden: true },
      ],
      hints: [
        'When either list runs dry, return the other one UNCHANGED - that is the base case.',
        'Head of x smaller: [x[0]] + merge(x[1:], y).',
        'Equal heads may come from either side; moving x first is fine.',
      ],
      solution: {
        code: `n = int(input())
a = list(map(int, input().split()))
m = int(input())
b = list(map(int, input().split()))

def merge(x, y):
    if not x:
        return y
    if not y:
        return x
    if x[0] <= y[0]:
        return [x[0]] + merge(x[1:], y)
    return [y[0]] + merge(x, y[1:])

print(' '.join(map(str, merge(a, b))))`,
        explanationEn: 'The merge is a two-way recursion with symmetric drains; ordering falls out of head comparisons alone.',
        explanationHi: 'Chhota sira aage; koi khatam ho to dusra seedha.',
      },
      edgeCases: [],
      tags: ['recursion', 'lists', 'merging'],
    },
    {
      id: 'py-recursion-l3-04-ackermann-small',
      title: 'Ackermann Mini',
      level: 3,
      seq: 19,
      type: 'coding',
      objective: 'Evaluate the famous two-parameter recursion (small inputs).',
      concept: 'Nested self-calls on BOTH parameters make depth unpredictable yet computable for m <= 2.',
      statement: `The ACKERMANN function:

A(0, n) = n + 1
A(m, 0) = A(m - 1, 1)          (m > 0)
A(m, n) = A(m - 1, A(m, n - 1))  (m > 0, n > 0)

Write it with recursion (no loops) and evaluate small values: m (0-2) and n (0-4) on one line. Print: A: <value>

Example: A(2, 3) = 9 - A: 9`,
      inputFormat: 'One line: m and n.',
      outputFormat: 'One A: line.',
      constraints: '0 <= m <= 2; 0 <= n <= 4',
      complexity: 'small but wild growth for m >= 3 (not tested)',
      starterBody: `m, n = map(int, input().split())\n\ndef ack(mm, nn):\n    # TODO: three rules, all recursive (no loops)\n    pass\n\nprint('A: ' + str(ack(m, n)))\n`,
      examples: [
        { input: '2 3', output: 'A: 9', explanation: 'A(2, 3) folds down to 2n + 3 = 9.' },
      ],
      tests: [
        { input: '2 3', output: 'A: 9', hidden: false },
        { input: '2 0', output: 'A: 3', hidden: true },
        { input: '1 5', output: 'A: 7', hidden: true },
        { input: '0 4', output: 'A: 5', hidden: true },
      ],
      hints: [
        'Rule one is instant: m == 0 returns n + 1.',
        'For n == 0 recurse on (m - 1, 1); otherwise the NESTED call A(m, n - 1) feeds the outer one.',
        'm = 2 grows as +2 each step: 2n + 3 overall.',
      ],
      solution: {
        code: `m, n = map(int, input().split())

def ack(mm, nn):
    if mm == 0:
        return nn + 1
    if nn == 0:
        return ack(mm - 1, 1)
    return ack(mm - 1, ack(mm, nn - 1))

print('A: ' + str(ack(m, n)))`,
        explanationEn: 'Nested recursion multiplies call trees; staying at m <= 2 keeps the depth humanly bounded.',
        explanationHi: 'Teeno rules; beech wala nested call sabse pehle.',
      },
      edgeCases: [],
      tags: ['recursion', 'numbers'],
    },
    {
      id: 'py-recursion-l3-05-largest-two-power',
      title: 'Largest Power Of Two',
      level: 3,
      seq: 20,
      type: 'coding',
      objective: 'Descend by halving to find the highest reachable power of two.',
      concept: 'f(n) = 2 * f(n // 2) with base f(1) = 1 rebuilds the greatest power of two not exceeding n.',
      statement: `Write a RECURSIVE function (no loops) returning the LARGEST power of two that does not exceed n. Read n (1-1000000) and print: Big: <p>

Example: 10 hides 8 below it - Big: 8`,
      inputFormat: 'One integer n (1-1000000).',
      outputFormat: 'One Big: line.',
      constraints: '1 <= n <= 1000000',
      complexity: 'O(log n)',
      starterBody: `n = int(input())\n\ndef big(k):\n    # TODO: base k == 1 returns 1; else 2 * big(k // 2)\n    pass\n\nprint('Big: ' + str(big(n)))\n`,
      examples: [
        { input: '10', output: 'Big: 8', explanation: 'Descending 10 -> 5 -> 2 -> 1 then doubling back picks 8.' },
      ],
      tests: [
        { input: '10', output: 'Big: 8', hidden: false },
        { input: '1', output: 'Big: 1', hidden: true },
        { input: '17', output: 'Big: 16', hidden: true },
        { input: '32', output: 'Big: 32', hidden: true },
      ],
      hints: [
        'The floor-halving chain reaches 1; its ladder of doublings is the answer.',
        'Exact powers land precisely (n = 32 answers 32).',
        'One call per halving - the depth is the binary digit count.',
      ],
      solution: {
        code: `n = int(input())

def big(k):
    if k == 1:
        return 1
    return 2 * big(k // 2)

print('Big: ' + str(big(n)))`,
        explanationEn: 'Halving discards low bits during descent; the ascent doubles back only as far as the floor division allows.',
        explanationHi: 'Aadhe karte karte 1; upar double karke jawab.',
      },
      edgeCases: [],
      tags: ['recursion', 'numbers'],
    },
  ],
};
