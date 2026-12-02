'use strict';
/* Generator for data/bank/java/arrays.json — arrays: build, scan, stats, transforms, sort, matrix. */
const fs = require('fs');
const path = require('path');
const START = "import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n";
const END = "        sc.close();\n    }\n}";
function starter(body) { return START + body + END; }
const questions = [];
function q(spec) { questions.push(spec); }
/* Helper to join a line safely (prevents raw newlines inside strings). */
function lineJoined(lines) { return lines.join('\\n'); }

q({
  id: 'java-arrays-l1-01-first-last', title: 'Ends of the Array', level: 1, seq: 1, type: 'coding',
  objective: 'Access endpoints by index.', concept: 'arr[0] and arr[n-1] are the two guard positions.',
  statement: 'Read n (1-100) and n integers. Print the first and the last element:\nFirst: <a>\nLast: <b>',
  inputFormat: 'Line 1: n. Line 2: n integers.', outputFormat: 'Two labelled lines.', constraints: 'values -1000..1000', complexity: 'O(n)',
  starterCode: starter('        // read into array; print arr[0] and arr[n-1]\n\n'),
  examples: [{ input: '4\n7 9 2 5', output: 'First: 7\nLast: 5', explanation: 'Edges only.' }],
  tests: [
    { input: '4\n7 9 2 5', output: 'First: 7\nLast: 5', hidden: false },
    { input: '1\n42', output: 'First: 42\nLast: 42', hidden: true },
    { input: '3\n-1 0 -3', output: 'First: -1\nLast: -3', hidden: true }
  ],
  hints: [ 'Index bounds: valid from 0 to n-1.', 'A single-element array has first == last.' ],
  solution: {
    code: lineJoined([
      'import java.util.Scanner;',
      '',
      'public class Main {',
      '    public static void main(String[] args) {',
      '        Scanner sc = new Scanner(System.in);',
      '        int n = sc.nextInt();',
      '        int[] arr = new int[n];',
      '        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();',
      '        System.out.println("First: " + arr[0]);',
      '        System.out.println("Last: " + arr[n - 1]);',
      END.replace('\\n', '\n').split('\n').slice(1).join('\n').replace('sc.close();', 'sc.close();')
    ])
  }
});

/* NOTE: the lineJoined approach above betrayed the END formatting; simpler approach below. */
questions.pop();

q({
  id: 'java-arrays-l1-01-first-last', title: 'Ends of the Array', level: 1, seq: 1, type: 'coding',
  objective: 'Access endpoints by index.', concept: 'arr[0] and arr[n-1] are the two guard positions.',
  statement: 'Read n (1-100) and n integers. Print the first and the last element:\nFirst: <a>\nLast: <b>',
  inputFormat: 'Line 1: n. Line 2: n integers.', outputFormat: 'Two labelled lines.', constraints: 'values -1000..1000', complexity: 'O(n)',
  starterCode: starter('        // read into array; print arr[0] and arr[n-1]\n\n'),
  examples: [{ input: '4\n7 9 2 5', output: 'First: 7\nLast: 5', explanation: 'Edges only.' }],
  tests: [
    { input: '4\n7 9 2 5', output: 'First: 7\nLast: 5', hidden: false },
    { input: '1\n42', output: 'First: 42\nLast: 42', hidden: true },
    { input: '3\n-1 0 -3', output: 'First: -1\nLast: -3', hidden: true }
  ],
  hints: [ 'Index bounds: valid from 0 to n-1.', 'A single-element array has first == last.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] arr = new int[n];\n        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();\n        System.out.println("First: " + arr[0]);\n        System.out.println("Last: " + arr[n - 1]);\n        sc.close();\n    }\n}',
    explanationEn: 'Array indexing is zero-based: the last slot is n-1, any further would throw ArrayIndexOutOfBounds.',
    explanationHi: 'Index 0 se shuru; aakhri n-1.'
  },
  edgeCases: [], tags: ['arrays', 'indexing']
});

q({
  id: 'java-arrays-l1-02-total', title: 'Array Total', level: 1, seq: 2, type: 'coding',
  objective: 'Sum all stored values.', concept: 'Loop the once-read array and accumulate.',
  statement: 'Read n (1-1000) and n integers. Print their sum.\nFormat: Total: <s>',
  inputFormat: 'Line 1: n. Line 2: n integers.', outputFormat: 'Total: <s>', constraints: 'values -1000..1000', complexity: 'O(n)',
  starterCode: starter('        // read array; loop sum arr[i]\n\n'),
  examples: [{ input: '3\n5 10 20', output: 'Total: 35', explanation: 'All elements together.' }],
  tests: [
    { input: '3\n5 10 20', output: 'Total: 35', hidden: false },
    { input: '1\n0', output: 'Total: 0', hidden: true },
    { input: '4\n-5 5 -2 2', output: 'Total: 0', hidden: true }
  ],
  hints: [ 'Store while reading, or add on the fly — storing demonstrates the array.', 'total += arr[i] inside the loop.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] arr = new int[n];\n        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();\n        int total = 0;\n        for (int i = 0; i < n; i++) total += arr[i];\n        System.out.println("Total: " + total);\n        sc.close();\n    }\n}',
    explanationEn: 'Reading into an array then scanning it separates input handling from processing — the array way of thinking.',
    explanationHi: 'Pehle array me bharo, phir scan karke sum.'
  },
  edgeCases: [], tags: ['arrays', 'accumulation']
});

q({
  id: 'java-arrays-l1-03-largest', title: 'Largest Element', level: 1, seq: 3, type: 'coding',
  objective: 'Find the maximum stored value.', concept: 'Assume first element is best; challenge it across the array.',
  statement: 'Read n (1-1000) and n integers. Print the largest value.\nFormat: Largest: <v>',
  inputFormat: 'Line 1: n. Line 2: n integers.', outputFormat: 'Largest: <v>', constraints: 'values -1000..1000', complexity: 'O(n)',
  starterCode: starter('        // best = arr[0]; loop compare\n\n'),
  examples: [{ input: '4\n3 17 5 9', output: 'Largest: 17', explanation: '17 tops the rest.' }],
  tests: [
    { input: '4\n3 17 5 9', output: 'Largest: 17', hidden: false },
    { input: '1\n0', output: 'Largest: 0', hidden: true },
    { input: '3\n-9 -3 -5', output: 'Largest: -3', hidden: true }
  ],
  hints: [ 'Never initialise to 0 blindly — negatives break that. Use arr[0].', 'Math.max or an if both work.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] arr = new int[n];\n        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();\n        int best = arr[0];\n        for (int i = 1; i < n; i++) {\n            if (arr[i] > best) best = arr[i];\n        }\n        System.out.println("Largest: " + best);\n        sc.close();\n    }\n}',
    explanationEn: 'Running max seeded with arr[0] handles all-negative arrays correctly.',
    explanationHi: 'best = arr[0] se shuru; tab negative array bhi sahi.'
  },
  edgeCases: [], tags: ['arrays', 'max']
});

q({
  id: 'java-arrays-l1-04-even-sum', title: 'Sum of Evens', level: 1, seq: 4, type: 'coding',
  objective: 'Filter while iterating storage.', concept: 'arr[i] % 2 == 0 selects contributors.',
  statement: 'Read n (1-1000) and n integers. Print the sum of the even-valued elements.\nFormat: EvenSum: <s>',
  inputFormat: 'Line 1: n. Line 2: n integers.', outputFormat: 'EvenSum: <s>', constraints: 'values -1000..1000', complexity: 'O(n)',
  starterCode: starter('        // if (arr[i] % 2 == 0) sum += arr[i]\n\n'),
  examples: [{ input: '4\n1 4 6 7', output: 'EvenSum: 10', explanation: '4 and 6 are even.' }],
  tests: [
    { input: '4\n1 4 6 7', output: 'EvenSum: 10', hidden: false },
    { input: '3\n1 3 5', output: 'EvenSum: 0', hidden: true },
    { input: '2\n-2 10', output: 'EvenSum: 8', hidden: true }
  ],
  hints: [ 'Parity of the VALUE, not the index.', 'Negative even numbers count too.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] arr = new int[n];\n        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();\n        int sum = 0;\n        for (int i = 0; i < n; i++) {\n            if (arr[i] % 2 == 0) sum += arr[i];\n        }\n        System.out.println("EvenSum: " + sum);\n        sc.close();\n    }\n}',
    explanationEn: 'A filtered accumulation over stored data — the array lets you revisit any element later if more passes were needed.',
    explanationHi: 'Value even ho to hi add karo.'
  },
  edgeCases: [], tags: ['arrays', 'filter']
});

q({
  id: 'java-arrays-l1-05-reversed-print', title: 'Backwards Array', level: 1, seq: 5, type: 'coding',
  objective: 'Iterate from the end.', concept: 'for (i = n-1; i >= 0; i--) over stored data.',
  statement: 'Read n (1-1000) and n integers. Print them in reverse order on one line, space-separated.',
  inputFormat: 'Line 1: n. Line 2: n integers.', outputFormat: 'The reversed line.', constraints: 'values -1000..1000', complexity: 'O(n)',
  starterCode: starter('        // loop from n-1 down to 0; print arr[i] spaced\n\n'),
  examples: [{ input: '4\n1 2 3 4', output: '4 3 2 1', explanation: 'Tail first.' }],
  tests: [
    { input: '4\n1 2 3 4', output: '4 3 2 1', hidden: false },
    { input: '1\n8', output: '8', hidden: true },
    { input: '5\n5 4 3 2 1', output: '1 2 3 4 5', hidden: true }
  ],
  hints: [ 'Reverse iteration needs no extra array.', 'Space BEFORE each value except the first printed one.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] arr = new int[n];\n        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();\n        StringBuilder out = new StringBuilder();\n        for (int i = n - 1; i >= 0; i--) {\n            if (out.length() > 0) out.append(\' \');\n            out.append(arr[i]);\n        }\n        System.out.println(out.toString());\n        sc.close();\n    }\n}',
    explanationEn: 'Backwards walk over stored values; the space-before pattern keeps separation exact.',
    explanationHi: 'Ulta loop; space pehle element ke (except first).'
  },
  edgeCases: [], tags: ['arrays', 'iteration']
});

q({
  id: 'java-arrays-l1-06-count-negatives', title: 'Negative Scan', level: 1, seq: 6, type: 'coding',
  objective: 'Count values meeting a predicate.', concept: 'arr[i] < 0 drives count++.',
  statement: 'Read n (1-1000) and n integers. Count how many are negative.\nFormat: Negatives: <count>',
  inputFormat: 'Line 1: n. Line 2: n integers.', outputFormat: 'Negatives: <count>', constraints: 'values -1000..1000', complexity: 'O(n)',
  starterCode: starter('        // if (arr[i] < 0) count++\n\n'),
  examples: [{ input: '5\n3 -1 0 -7 8', output: 'Negatives: 2', explanation: '-1 and -7 only.' }],
  tests: [
    { input: '5\n3 -1 0 -7 8', output: 'Negatives: 2', hidden: false },
    { input: '2\n0 1', output: 'Negatives: 0', hidden: true },
    { input: '3\n-1 -2 -3', output: 'Negatives: 3', hidden: true }
  ],
  hints: [ 'Zero is not negative.', 'Straightforward condition count.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] arr = new int[n];\n        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();\n        int count = 0;\n        for (int i = 0; i < n; i++) {\n            if (arr[i] < 0) count++;\n        }\n        System.out.println("Negatives: " + count);\n        sc.close();\n    }\n}',
    explanationEn: 'Predicate counting over an array: examine each stored value once.',
    explanationHi: 'Har value dekho; <0 ho to count.'
  },
  edgeCases: [], tags: ['arrays', 'counting']
});

q({
  id: 'java-arrays-l1-07-double-up', title: 'Double Every Element', level: 1, seq: 7, type: 'coding',
  objective: 'Transform and emit whole array.', concept: 'Read, multiply each by 2, print all.',
  statement: 'Read n (1-1000) and n integers. Print every element doubled, on one line, space-separated.',
  inputFormat: 'Line 1: n. Line 2: n integers.', outputFormat: 'One line of doubled values.', constraints: 'values -1000..1000', complexity: 'O(n)',
  starterCode: starter('        // print arr[i] * 2 spaced\n\n'),
  examples: [{ input: '3\n1 5 -3', output: '2 10 -6', explanation: 'Everything times two.' }],
  tests: [
    { input: '3\n1 5 -3', output: '2 10 -6', hidden: false },
    { input: '1\n7', output: '14', hidden: true },
    { input: '4\n0 0 0 1', output: '0 0 0 2', hidden: true }
  ],
  hints: [ 'Arithmetic happens at print time — the array can stay unmodified.', 'Watch the first-element spacing.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] arr = new int[n];\n        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();\n        StringBuilder out = new StringBuilder();\n        for (int i = 0; i < n; i++) {\n            if (i > 0) out.append(\' \');\n            out.append(arr[i] * 2);\n        }\n        System.out.println(out.toString());\n        sc.close();\n    }\n}',
    explanationEn: 'Read-transform-print in three independent phases, each a clean loop.',
    explanationHi: 'Read phir *2 karke print.'
  },
  edgeCases: [], tags: ['arrays', 'transform']
});

q({
  id: 'java-arrays-l1-08-contains', title: 'Is It There?', level: 1, seq: 8, type: 'coding',
  objective: 'Membership test over an array.', concept: 'Scan for equality; stop early if desired.',
  statement: 'Read n (1-1000), n integers, then a target value (3rd line). Print Present if the target appears anywhere in the array, otherwise Absent.',
  inputFormat: 'Line 1: n. Line 2: n integers. Line 3: target.', outputFormat: 'Present or Absent.', complexity: 'O(n)',
  constraints: 'values -1000..1000',
  starterCode: starter('        // loop: if (arr[i] == target) found = true\n\n'),
  examples: [{ input: '4\n7 9 2 5\n5', output: 'Present', explanation: '5 is the last element.' }],
  tests: [
    { input: '4\n7 9 2 5\n5', output: 'Present', hidden: false },
    { input: '4\n7 9 2 5\n6', output: 'Absent', hidden: true },
    { input: '1\n0\n0', output: 'Present', hidden: true }
  ],
  hints: [ 'A boolean flag set inside the loop; checked afterwards.', 'Comparison is v == target.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] arr = new int[n];\n        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();\n        int target = sc.nextInt();\n        boolean found = false;\n        for (int i = 0; i < n; i++) {\n            if (arr[i] == target) { found = true; break; }\n        }\n        System.out.println(found ? "Present" : "Absent");\n        sc.close();\n    }\n}',
    explanationEn: 'Sequential membership search with early exit — the array version of the stream scan.',
    explanationHi: 'Milte hi break; flag print.'
  },
  edgeCases: [], tags: ['arrays', 'search']
});

q({
  id: 'java-arrays-l2-01-second-largest', title: 'Second Largest', level: 2, seq: 9, type: 'coding',
  objective: 'Track two bests in one pass.', concept: 'best and second update together as values arrive.',
  statement: 'Read n (at least 2, up to 1000) and n DISTINCT integers. Print the second-largest value.\nFormat: Second: <v>',
  inputFormat: 'Line 1: n. Line 2: n distinct integers.', outputFormat: 'Second: <v>', constraints: 'distinct values', complexity: 'O(n)',
  starterCode: starter('        // best = max of first two; second = min of first two; scan rest\n\n'),
  examples: [{ input: '4\n7 2 9 5', output: 'Second: 7', explanation: '9 first, 7 runner-up.' }],
  tests: [
    { input: '4\n7 2 9 5', output: 'Second: 7', hidden: false },
    { input: '2\n-5 -9', output: 'Second: -9', hidden: true },
    { input: '3\n100 1 99', output: 'Second: 99', hidden: true }
  ],
  hints: [ 'Seed both trackers from the first two elements (values are distinct).', 'A new best pushes the old best down to second.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] arr = new int[n];\n        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();\n        int best = Math.max(arr[0], arr[1]);\n        int second = Math.min(arr[0], arr[1]);\n        for (int i = 2; i < n; i++) {\n            if (arr[i] > best) { second = best; best = arr[i]; }\n            else if (arr[i] > second) second = arr[i];\n        }\n        System.out.println("Second: " + second);\n        sc.close();\n    }\n}',
    explanationEn: 'Two-level running maximum: the champion demotes the runner-up exactly when it is overthrown.',
    explanationHi: 'best aur second dono update: naya best aaye to purana best second ban jaye.'
  },
  edgeCases: [], tags: ['arrays', 'max', 'tracking']
});

q({
  id: 'java-arrays-l2-02-check-sorted', title: 'Sorted or Not', level: 2, seq: 10, type: 'coding',
  objective: 'Pairwise verification across the array.', concept: 'arr[i] <= arr[i+1] must hold for every pair.',
  statement: 'Read n (1-1000) and n integers. Print Sorted when each element is <= the next (duplicates allowed), otherwise Not sorted.',
  inputFormat: 'Line 1: n. Line 2: n integers.', outputFormat: 'Sorted or Not sorted.', complexity: 'O(n)',
  constraints: 'values -1000..1000',
  starterCode: starter('        // loop i to n-2; any arr[i] > arr[i+1] breaks\n\n'),
  examples: [{ input: '4\n1 2 2 3', output: 'Sorted', explanation: 'Equal neighbours are fine.' }],
  tests: [
    { input: '4\n1 2 2 3', output: 'Sorted', hidden: false },
    { input: '3\n1 3 2', output: 'Not sorted', hidden: true },
    { input: '1\n5', output: 'Sorted', hidden: true }
  ],
  hints: [ 'Loop only to n - 2 so i+1 stays in bounds.', 'One violation decides the answer.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] arr = new int[n];\n        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();\n        boolean ok = true;\n        for (int i = 0; i < n - 1; i++) {\n            if (arr[i] > arr[i + 1]) { ok = false; break; }\n        }\n        System.out.println(ok ? "Sorted" : "Not sorted");\n        sc.close();\n    }\n}',
    explanationEn: 'Adjacent-pair invariant checking: one degrading comparison suffices to reject order globally.',
    explanationHi: 'i aur i+1 compare; koi bhi violation to Not sorted.'
  },
  edgeCases: [], tags: ['arrays', 'sortedness']
});

q({
  id: 'java-arrays-l2-03-reverse-in-place', title: 'Reverse In Place', level: 2, seq: 11, type: 'coding',
  objective: 'Swap mirrored index pairs.', concept: 'Swap arr[i] with arr[n-1-i] for i < n/2, then print.',
  statement: 'Read n (1-1000) and n integers. Reverse the array by swapping in place, then print it space-separated on one line.',
  inputFormat: 'Line 1: n. Line 2: n integers.', outputFormat: 'The reversed line.', constraints: 'values -1000..1000', complexity: 'O(n)',
  starterCode: starter('        // for i < n/2: temp = arr[i]; arr[i] = arr[n-1-i]; arr[n-1-i] = temp\n\n'),
  examples: [{ input: '4\n1 9 8 3', output: '3 8 9 1', explanation: 'Ends swap inwards.' }],
  tests: [
    { input: '4\n1 9 8 3', output: '3 8 9 1', hidden: false },
    { input: '3\n1 2 3', output: '3 2 1', hidden: true },
    { input: '1\n7', output: '7', hidden: true }
  ],
  hints: [ 'Only the first half needs visiting — odd sizes keep the centre fixed.', 'temp holds the value during the three-step swap.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] arr = new int[n];\n        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();\n        for (int i = 0; i < n / 2; i++) {\n            int temp = arr[i];\n            arr[i] = arr[n - 1 - i];\n            arr[n - 1 - i] = temp;\n        }\n        StringBuilder out = new StringBuilder();\n        for (int i = 0; i < n; i++) {\n            if (i > 0) out.append(\' \');\n            out.append(arr[i]);\n        }\n        System.out.println(out.toString());\n        sc.close();\n    }\n}',
    explanationEn: 'In-place reversal swaps index pairs around the midpoint — no second array, half the work.',
    explanationHi: 'arr[i] <-> arr[n-1-i]; half loop kaafi.'
  },
  edgeCases: [], tags: ['arrays', 'in-place', 'swap']
});

q({
  id: 'java-arrays-l2-04-count-value', title: 'Frequency of a Value', level: 2, seq: 12, type: 'coding',
  objective: 'Count target occurrences.', concept: 'Equality scan accumulating matches.',
  statement: 'Read n (1-1000), n integers, then a target. Count how many times the target appears.\nFormat: Count: <frequency>',
  inputFormat: 'Line 1: n. Line 2: n integers. Line 3: target.', outputFormat: 'Count: <frequency>', complexity: 'O(n)',
  constraints: 'values -1000..1000',
  starterCode: starter('        // if (arr[i] == target) count++\n\n'),
  examples: [{ input: '5\n1 2 2 2 3\n2', output: 'Count: 3', explanation: 'Three twos.' }],
  tests: [
    { input: '5\n1 2 2 2 3\n2', output: 'Count: 3', hidden: false },
    { input: '3\n1 2 3\n9', output: 'Count: 0', hidden: true },
    { input: '2\n7 7\n7', output: 'Count: 2', hidden: true }
  ],
  hints: [ 'No early exit: duplicates can be anywhere.', 'Everything else is the standard scan.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] arr = new int[n];\n        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();\n        int target = sc.nextInt();\n        int count = 0;\n        for (int i = 0; i < n; i++) {\n            if (arr[i] == target) count++;\n        }\n        System.out.println("Count: " + count);\n        sc.close();\n    }\n}',
    explanationEn: 'Unlike membership, counting needs the full pass — every duplicate matters.',
    explanationHi: 'Poora pass; match par count.'
  },
  edgeCases: [], tags: ['arrays', 'frequency']
});

q({
  id: 'java-arrays-l2-05-adjacent-swap', title: 'Swap Adjacent Pairs', level: 2, seq: 13, type: 'coding',
  objective: 'Pairwise in-place transform.', concept: 'Step the index by 2; swap (i, i+1); tail stays lone when odd.',
  statement: 'Read n (1-1000) and n integers. Swap every adjacent pair (positions 0-1, 2-3, ...). If n is odd the last element stays put. Print the result space-separated.',
  inputFormat: 'Line 1: n. Line 2: n integers.', outputFormat: 'The swapped line.', constraints: 'values -1000..1000', complexity: 'O(n)',
  starterCode: starter('        // for (i = 0; i + 1 < n; i += 2) swap(i, i+1)\n\n'),
  examples: [{ input: '5\n1 2 3 4 5', output: '2 1 4 3 5', explanation: 'Pairs swapped; 5 fixed.' }],
  tests: [
    { input: '5\n1 2 3 4 5', output: '2 1 4 3 5', hidden: false },
    { input: '4\n9 8 7 6', output: '8 9 6 7', hidden: true },
    { input: '1\n1', output: '1', hidden: true }
  ],
  hints: [ 'The loop jumps two: i += 2.', 'Guard i + 1 < n so a lone tail never pairs with out-of-bounds.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] arr = new int[n];\n        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();\n        for (int i = 0; i + 1 < n; i += 2) {\n            int t = arr[i];\n            arr[i] = arr[i + 1];\n            arr[i + 1] = t;\n        }\n        StringBuilder out = new StringBuilder();\n        for (int i = 0; i < n; i++) {\n            if (i > 0) out.append(\' \');\n            out.append(arr[i]);\n        }\n        System.out.println(out.toString());\n        sc.close();\n    }\n}',
    explanationEn: 'Stride-two iteration with a bounds guard is the general tool for pairwise in-place edits.',
    explanationHi: 'i += 2 step; swap karo; odd length me last waise bach jata hai.'
  },
  edgeCases: [], tags: ['arrays', 'in-place', 'pairs']
});

q({
  id: 'java-arrays-l2-06-all-same', title: 'All Same', level: 2, seq: 14, type: 'coding',
  objective: 'Verify a global equality invariant.', concept: 'Every element must equal arr[0].',
  statement: 'Read n (1-1000) and n integers. Print Same when all values are equal, otherwise Mixed.',
  inputFormat: 'Line 1: n. Line 2: n integers.', outputFormat: 'Same or Mixed.', constraints: 'values -1000..1000', complexity: 'O(n)',
  starterCode: starter('        // any arr[i] != arr[0] -> Mixed\n\n'),
  examples: [{ input: '4\n7 7 7 7', output: 'Same', explanation: 'A flat array.' }],
  tests: [
    { input: '4\n7 7 7 7', output: 'Same', hidden: false },
    { input: '3\n1 1 2', output: 'Mixed', hidden: true },
    { input: '1\n9', output: 'Same', hidden: true }
  ],
  hints: [ 'Compare each element with arr[0], no need for a second reference.', 'Single-element arrays are trivially Same.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] arr = new int[n];\n        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();\n        boolean same = true;\n        for (int i = 1; i < n; i++) {\n            if (arr[i] != arr[0]) { same = false; break; }\n        }\n        System.out.println(same ? "Same" : "Mixed");\n        sc.close();\n    }\n}',
    explanationEn: 'A universal invariant check: the first element is the de facto reference for equality.',
    explanationHi: 'Sab arr[0] se compare; galat mila to Mixed.'
  },
  edgeCases: [], tags: ['arrays', 'verification']
});

q({
  id: 'java-arrays-l2-07-rotate-right', title: 'Rotate Right by K', level: 2, seq: 15, type: 'coding',
  objective: 'Circular index arithmetic.', concept: 'New position of arr[i] is (i + k) % n — or read from ((i - k + n) % n).',
  statement: 'Read n (1-1000), k (0 <= k < n), then n integers. Rotate the array k steps to the right and print the result space-separated.\n1 2 3 4 5 rotated by 2 -> 4 5 1 2 3',
  inputFormat: 'Line 1: n and k. Line 2: n integers.', outputFormat: 'The rotated line.', constraints: 'as stated; values -1000..1000', complexity: 'O(n)',
  starterCode: starter('        // result[i] = arr[(i - k + n) % n]\n\n'),
  examples: [{ input: '5 2\n1 2 3 4 5', output: '4 5 1 2 3', explanation: 'Last k elements wrap to the front.' }],
  tests: [
    { input: '5 2\n1 2 3 4 5', output: '4 5 1 2 3', hidden: false },
    { input: '3 0\n7 8 9', output: '7 8 9', hidden: true },
    { input: '4 3\n1 2 3 4', output: '2 3 4 1', hidden: true }
  ],
  hints: [ 'The value at result position i comes from original index (i - k + n) % n.', 'The + n keeps the index positive before the modulo.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), k = sc.nextInt();\n        int[] arr = new int[n];\n        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();\n        int[] res = new int[n];\n        for (int i = 0; i < n; i++) {\n            res[i] = arr[(i - k + n) % n];\n        }\n        StringBuilder out = new StringBuilder();\n        for (int i = 0; i < n; i++) {\n            if (i > 0) out.append(\' \');\n            out.append(res[i]);\n        }\n        System.out.println(out.toString());\n        sc.close();\n    }\n}',
    explanationEn: 'Circular indexing: shifting right by k means each result slot pulls the conceptually earlier element via modular arithmetic.',
    explanationHi: 'res[i] = arr[(i-k+n) % n] — wrap-around formula.'
  },
  edgeCases: [], tags: ['arrays', 'rotation', 'modulo']
});

q({
  id: 'java-arrays-l3-01-dedup-sorted', title: 'Dedup a Sorted Array', level: 3, seq: 16, type: 'coding',
  objective: 'Compact storage while scanning.', concept: 'Write pointer j grows only when the value differs from the last written one.',
  statement: 'Read n (1-1000) and n integers in NON-DECREASING order. Remove the duplicates and print the unique values in order, space-separated on one line.',
  inputFormat: 'Line 1: n. Line 2: n non-decreasing integers.', outputFormat: 'The deduped line.', constraints: 'sorted input guaranteed; values -1000..1000', complexity: 'O(n)',
  starterCode: starter('        // keep last written value; write only on change\n\n'),
  examples: [{ input: '7\n1 1 2 3 3 3 5', output: '1 2 3 5', explanation: 'Each value printed once.' }],
  tests: [
    { input: '7\n1 1 2 3 3 3 5', output: '1 2 3 5', hidden: false },
    { input: '5\n4 4 4 4 4', output: '4', hidden: true },
    { input: '3\n-2 -1 0', output: '-2 -1 0', hidden: true }
  ],
  hints: [ 'Track the last emitted value; skip equal neighbours. Sortedness makes a single scan enough.', 'Two-pointer writing: one index reads, another counts kept values.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] arr = new int[n];\n        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();\n        StringBuilder out = new StringBuilder();\n        for (int i = 0; i < n; i++) {\n            if (i == 0 || arr[i] != arr[i - 1]) {\n                if (out.length() > 0) out.append(\' \');\n                out.append(arr[i]);\n            }\n        }\n        System.out.println(out.toString());\n        sc.close();\n    }\n}',
    explanationEn: 'Sortedness converts duplicate detection into a one-step neighbour comparison — the write-side viewpoint of a two-pointer compaction.',
    explanationHi: 'Sorted me duplicate sirf padosi me hota hai; arr[i] != arr[i-1] par hi print.'
  },
  edgeCases: [], tags: ['arrays', 'dedup', 'two-pointer']
});

q({
  id: 'java-arrays-l3-01-zeros-to-end', title: 'Zero Shifter', level: 3, seq: 17, type: 'coding',
  objective: 'Partition by a property, preserving order.', concept: 'Non-zero values keep their order; zeros trail.',
  statement: 'Read n (1-1000) and n integers (0-1000). Move every 0 to the end while keeping the order of the rest. Print one space-separated line.',
  inputFormat: 'Line 1: n. Line 2: n integers.', outputFormat: 'The shifted line.', constraints: 'values 0-1000', complexity: 'O(n)',
  starterCode: starter('        // collect non-zeros into a new array; fill rest with 0\n\n'),
  examples: [{ input: '5\n0 1 0 3 12', output: '1 3 12 0 0', explanation: 'Relative order preserved.' }],
  tests: [
    { input: '5\n0 1 0 3 12', output: '1 3 12 0 0', hidden: false },
    { input: '3\n0 0 0', output: '0 0 0', hidden: true },
    { input: '3\n5 7 9', output: '5 7 9', hidden: true }
  ],
  hints: [ 'Write non-zeros into positions from the front; count them as you go.', 'All remaining slots to the count are zeros.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] arr = new int[n];\n        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();\n        int[] res = new int[n];\n        int j = 0;\n        for (int i = 0; i < n; i++) {\n            if (arr[i] != 0) res[j++] = arr[i];\n        }\n        while (j < n) res[j++] = 0;\n        StringBuilder out = new StringBuilder();\n        for (int i = 0; i < n; i++) {\n            if (i > 0) out.append(\' \');\n            out.append(res[i]);\n        }\n        System.out.println(out.toString());\n        sc.close();\n    }\n}',
    explanationEn: 'Stable partition with a write cursor: qualifying values land in original order, then zeros pad the tail.',
    explanationHi: 'j cursor: non-zero aage, aakhir me zero jodo.'
  },
  edgeCases: [], tags: ['arrays', 'partition', 'stability']
});

q({
  id: 'java-arrays-l3-02-bubble-sort', title: 'Bubble Sort', level: 3, seq: 18, type: 'coding',
  objective: 'Implement the classic sorting pass.', concept: 'Repeatedly swap out-of-order neighbours; largest bubbles to the end each round.',
  statement: 'Read n (1-200), then n integers. Sort the array into non-decreasing order using bubble sort (repeated neighbour swaps) and print it space-separated.',
  inputFormat: 'Line 1: n. Line 2: n integers.', outputFormat: 'The sorted line.', constraints: 'n <= 200; values -1000..1000', complexity: 'O(n^2)',
  starterCode: starter('        // outer passes n-1; inner swaps arr[j] > arr[j+1]\n\n'),
  examples: [{ input: '5\n5 2 9 1 5', output: '1 2 5 5 9', explanation: 'Duplicates survive sorting fine.' }],
  tests: [
    { input: '5\n5 2 9 1 5', output: '1 2 5 5 9', hidden: false },
    { input: '4\n1 2 3 4', output: '1 2 3 4', hidden: true },
    { input: '4\n-3 -1 -5 -2', output: '-5 -3 -2 -1', hidden: true }
  ],
  hints: [ 'Outer loop i from 0 to n-2; inner j from 0 to n-2-i (the tail is already sorted).', 'Swap requires a temp variable, same as reverse.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] arr = new int[n];\n        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();\n        for (int i = 0; i < n - 1; i++) {\n            for (int j = 0; j < n - 1 - i; j++) {\n                if (arr[j] > arr[j + 1]) {\n                    int t = arr[j];\n                    arr[j] = arr[j + 1];\n                    arr[j + 1] = t;\n                }\n            }\n        }\n        StringBuilder out = new StringBuilder();\n        for (int i = 0; i < n; i++) {\n            if (i > 0) out.append(\' \');\n            out.append(arr[i]);\n        }\n        System.out.println(out.toString());\n        sc.close();\n    }\n}',
    explanationEn: 'Each full pass floats the largest unsorted value to its final slot; the sorted tail never needs re-touching.',
    explanationHi: 'Har pass me sabse bada aakhri me bubble; j < n-1-i tak swap.'
  },
  edgeCases: [], tags: ['arrays', 'sorting', 'bubble-sort']
});

q({
  id: 'java-arrays-l3-03-row-sum-matrix', title: 'Matrix Row Sums', level: 3, seq: 19, type: 'coding',
  objective: 'Handle a 2D structure.', concept: 'Rows of arrays: per-row accumulation across columns.',
  statement: 'Read r (1-50), c (1-50), then r rows of c integers. Print the r row sums on one line, space-separated.',
  inputFormat: 'Line 1: r and c. Then r lines of c integers.', outputFormat: 'One line of r sums.', constraints: 'values -1000..1000', complexity: 'O(r*c)',
  starterCode: starter('        // int[r][c]; per row sum; print space-separated\n\n'),
  examples: [{ input: '2 3\n1 2 3\n4 5 6', output: '6 15', explanation: 'First row 1+2+3, second 4+5+6.' }],
  tests: [
    { input: '2 3\n1 2 3\n4 5 6', output: '6 15', hidden: false },
    { input: '1 1\n7', output: '7', hidden: true },
    { input: '3 2\n-1 -1\n2 2\n0 0', output: '-2 4 0', hidden: true }
  ],
  hints: [ 'Nested reading: outer r, inner c fills int[r][c].', 'Sum each row separately; print sums in order.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int r = sc.nextInt(), c = sc.nextInt();\n        int[][] m = new int[r][c];\n        for (int i = 0; i < r; i++) {\n            for (int j = 0; j < c; j++) m[i][j] = sc.nextInt();\n        }\n        StringBuilder out = new StringBuilder();\n        for (int i = 0; i < r; i++) {\n            int sum = 0;\n            for (int j = 0; j < c; j++) sum += m[i][j];\n            if (i > 0) out.append(\' \');\n            out.append(sum);\n        }\n        System.out.println(out.toString());\n        sc.close();\n    }\n}',
    explanationEn: 'int[r][c] is an array of rows: the outer accumulates per complete row, the inner spans columns.',
    explanationHi: '2D array: row loop me sum, column loop me add.'
  },
  edgeCases: [], tags: ['arrays', 'matrix', '2d']
});

q({
  id: 'java-arrays-l3-04-longest-run', title: 'Longest Equal Run', level: 3, seq: 20, type: 'coding',
  objective: 'Measure streaks of equality.', concept: 'Current run length resets on change; a best tracker remembers the max.',
  statement: 'Read n (1-1000) and n integers. Find the longest consecutive run of equal values.\nFormat: Run: <length>',
  inputFormat: 'Line 1: n. Line 2: n integers.', outputFormat: 'Run: <length>', constraints: 'values -1000..1000', complexity: 'O(n)',
  starterCode: starter('        // cur = 1; on equal neighbour cur++; else cur = 1; best track\n\n'),
  examples: [{ input: '6\n1 1 2 2 2 3', output: 'Run: 3', explanation: 'Three 2s dominate.' }],
  tests: [
    { input: '6\n1 1 2 2 2 3', output: 'Run: 3', hidden: false },
    { input: '4\n5 6 7 8', output: 'Run: 1', hidden: true },
    { input: '5\n9 9 9 9 9', output: 'Run: 5', hidden: true }
  ],
  hints: [ 'Start cur at 1 for the first element; extend on equal, reset to 1 on change.', 'best = Math.max(best, cur) right after any change to cur.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] arr = new int[n];\n        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();\n        int best = 1, cur = 1;\n        for (int i = 1; i < n; i++) {\n            if (arr[i] == arr[i - 1]) cur++;\n            else cur = 1;\n            if (cur > best) best = cur;\n        }\n        System.out.println("Run: " + best);\n        sc.close();\n    }\n}',
    explanationEn: 'Streak scoring: the current counter either grows on sameness or restarts; the best tracker snapshots its peaks.',
    explanationHi: 'cur badhe ya 1 pe reset; best har waqt max rakho.'
  },
  edgeCases: [], tags: ['arrays', 'runs', 'tracking']
});

/* ---------- emit ---------- */
const data = {
  language: 'java',
  topic: { id: 'java-arrays', name: 'Arrays', description: 'Creating, indexing, scanning, transforming, rotating, sorting arrays and 2D matrix basics.', sort_order: 10 },
  questions
};
const out = path.join(__dirname, '..', 'java', 'arrays.json');
fs.writeFileSync(out, JSON.stringify(data, null, 1));
const counts = {};
questions.forEach((x) => { counts[x.level] = (counts[x.level] || 0) + 1; });
console.log('WROTE', out, '| questions:', questions.length, '| by level:', JSON.stringify(counts));
