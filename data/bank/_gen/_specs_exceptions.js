'use strict';
/* Specs module for Java Exceptions (20 q: L1x8, L2x7, L3x5).
   Content strings are single-line with \n escapes; _gen_from_specs.js JSON.stringify's them at run time. */

module.exports = {
  topic: {
    id: 'java-exceptions',
    name: 'Exceptions',
    description: 'try/catch on ArithmeticException and related runtime errors, finally, e.getMessage, custom exception classes, throw and throws declarations, exception hierarchies and catch-the-parent semantics, recovery loops.',
    sort_order: 16
  },
  questions: [
    /* ---------- L1 (seq 1-8) ---------- */
    {
      id: 'java-exceptions-l1-01-divide-catch', title: 'Safe Division', level: 1, seq: 1, type: 'coding',
      objective: 'Catch the division-by-zero error.',
      concept: 'ArithmeticException fires for integer division by zero; try/catch keeps the program alive.',
      statement: 'Read integers a and b. Try to print:\nQuotient: <a/b>\nIf b is 0 the division throws ArithmeticException; catch it and print instead:\nCannot divide',
      inputFormat: 'Two integers.', outputFormat: 'Quotient line or Cannot divide.', constraints: '-1000000 to 1000000; b may be 0', complexity: 'O(1)',
      starterBody: '        // try { println("Quotient: " + (a / b)); } catch (ArithmeticException e) { println("Cannot divide"); }\n\n',
      examples: [{ input: '10 2', output: 'Quotient: 5', explanation: '10/2 works normally.' }],
      tests: [
        { input: '10 2', output: 'Quotient: 5', hidden: false },
        { input: '7 0', output: 'Cannot divide', hidden: true },
        { input: '9 3', output: 'Quotient: 3', hidden: true }
      ],
      hints: ['Dividing integers by zero throws ArithmeticException at RUN time, not a compile problem.', 'The catch block replaces the Quotient line completely.', 'Only one of the two outputs is printed.'],
      solution: {
        code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt();\n        int b = sc.nextInt();\n        try {\n            System.out.println("Quotient: " + (a / b));\n        } catch (ArithmeticException e) {\n            System.out.println("Cannot divide");\n        }\n        sc.close();\n    }\n}',
        explanationEn: 'The dangerous line sits inside try; when it throws, control jumps to the matching catch block.',
        explanationHi: 'b zero par Java error deta hai; catch ne sambhala.'
      },
      edgeCases: [], tags: ['exceptions', 'arithmetic']
    },
    {
      id: 'java-exceptions-l1-02-div-in-loop', title: 'Divide Through the List', level: 1, seq: 2, type: 'coding',
      objective: 'Recover inside a loop without stopping.',
      concept: 'A try/catch per iteration lets later items still run.',
      statement: 'Read n, then n pairs a b (each pair on the same line is two integers). For EACH pair in order, print:\nQuotient: <a/b>\nor, when b is 0:\nCannot divide\nKeep processing the remaining pairs after a failure.',
      inputFormat: 'n, then n pairs of integers.', outputFormat: 'One line per pair.', constraints: '1 to 50 pairs; values -1000000 to 1000000', complexity: 'O(n)',
      starterBody: '        // for (int i = 0; i < n; i++) { read a, b; try div catch Cannot divide; }\n\n',
      examples: [{ input: '3\n8 4 5 0 9 3', output: 'Quotient: 2\nCannot divide\nQuotient: 3', explanation: 'The zero divisor only kills its own iteration.' }],
      tests: [
        { input: '3\n8 4 5 0 9 3', output: 'Quotient: 2\nCannot divide\nQuotient: 3', hidden: false },
        { input: '1\n5 0', output: 'Cannot divide', hidden: true },
        { input: '2\n-9 3 66 11', output: 'Quotient: -3\nQuotient: 6', hidden: true }
      ],
      hints: ['Place try/catch INSIDE the loop body, wrapping only the division.', 'Reading has to happen before the try (or inside it — but keep one try per pair).', 'Signs follow normal division: -9/3=-3.'],
      solution: {
        code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        for (int i = 0; i < n; i++) {\n            int a = sc.nextInt();\n            int b = sc.nextInt();\n            try {\n                System.out.println("Quotient: " + (a / b));\n            } catch (ArithmeticException e) {\n                System.out.println("Cannot divide");\n            }\n        }\n        sc.close();\n    }\n}',
        explanationEn: 'Each iteration owns its own try block, so one bad pair cannot poison the rest.',
        explanationHi: 'Har pair ka apna try; aage chalega.'
      },
      edgeCases: [], tags: ['exceptions', 'arithmetic', 'loop']
    },
    {
      id: 'java-exceptions-l1-03-parse-catch', title: 'Number Detective', level: 1, seq: 3, type: 'coding',
      objective: 'Catch NumberFormatException from parsing.',
      concept: 'Integer.parseInt throws NumberFormatException for non-numeric text.',
      statement: 'Read one word. Try Integer.parseInt on it. On success print:\nNum: <value>\nOn NumberFormatException print:\nNot a number',
      inputFormat: 'One word.', outputFormat: 'Num line or Not a number.', constraints: 'word up to 19 chars; value fits int', complexity: 'O(1)',
      starterBody: '        // try { int v = Integer.parseInt(word); println("Num: " + v); } catch (NumberFormatException e) { println("Not a number"); }\n\n',
      examples: [{ input: '42', output: 'Num: 42', explanation: 'Digits parse cleanly.' }],
      tests: [
        { input: '42', output: 'Num: 42', hidden: false },
        { input: 'abc', output: 'Not a number', hidden: true },
        { input: '-7', output: 'Num: -7', hidden: true }
      ],
      hints: ['parseInt accepts an optional leading minus sign.', 'The catch catches the exception TYPE thrown by parseInt.', 'Print the parsed value, not the raw word.'],
      solution: {
        code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String word = sc.next();\n        try {\n            int v = Integer.parseInt(word);\n            System.out.println("Num: " + v);\n        } catch (NumberFormatException e) {\n            System.out.println("Not a number");\n        }\n        sc.close();\n    }\n}',
        explanationEn: 'NumberFormatException is the runtime verdict of a failed parse; catching it turns bad input into a branch.',
        explanationHi: 'Galat text par parseInt ne error diya; catch ne bola not a number.'
      },
      edgeCases: [], tags: ['exceptions', 'numberformat']
    },
    {
      id: 'java-exceptions-l1-04-array-index-catch', title: 'Bounded Lookup', level: 1, seq: 4, type: 'coding',
      objective: 'Catch ArrayIndexOutOfBoundsException.',
      concept: 'Reading outside 0..length-1 throws; negative indexes are out of range too.',
      statement: 'The array int[] arr = {10, 20, 30} is already set up. Read one integer pos. Try to read arr[pos] and print:\nVal: <arr[pos]>\nOn ArrayIndexOutOfBoundsException print:\nOut of range\nNote: negative indexes are also out of range.',
      inputFormat: 'One integer.', outputFormat: 'Val line or Out of range.', constraints: 'pos may be negative or large', complexity: 'O(1)',
      starterBody: '        // int[] arr = {10, 20, 30};\n        // try { println("Val: " + arr[pos]); } catch (ArrayIndexOutOfBoundsException e) { println("Out of range"); }\n\n',
      examples: [{ input: '1', output: 'Val: 20', explanation: 'Index 1 holds 20.' }],
      tests: [
        { input: '1', output: 'Val: 20', hidden: false },
        { input: '5', output: 'Out of range', hidden: true },
        { input: '-1', output: 'Out of range', hidden: true }
      ],
      hints: ['Valid positions here: 0, 1, 2 — anything else throws.', 'Arr[arr.length] throws; so does arr[-1].', 'The catch text never repeats the index.'],
      solution: {
        code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int pos = sc.nextInt();\n        int[] arr = {10, 20, 30};\n        try {\n            System.out.println("Val: " + arr[pos]);\n        } catch (ArrayIndexOutOfBoundsException e) {\n            System.out.println("Out of range");\n        }\n        sc.close();\n    }\n}',
        explanationEn: 'The JVM checks every index; the exception tells your code the access was illegal.',
        explanationHi: 'Galat index par JVM ne rok diya.'
      },
      edgeCases: [], tags: ['exceptions', 'arrayindex']
    },
    {
      id: 'java-exceptions-l1-05-finally-basic', title: 'Done Either Way', level: 1, seq: 5, type: 'coding',
      objective: 'See finally run in both paths.',
      concept: 'finally executes whether or not the try threw.',
      statement: 'Read integers a and b. Inside try print:\nQuotient: <a/b>\nwith catch ArithmeticException printing:\nCannot divide\nand a finally block (no matter what) printing:\nDone',
      inputFormat: 'Two integers.', outputFormat: 'Result line then Done.', constraints: 'b may be 0', complexity: 'O(1)',
      starterBody: '        // try { ... } catch (ArithmeticException e) { ... } finally { println("Done"); }\n\n',
      examples: [{ input: '10 2', output: 'Quotient: 5\nDone', explanation: 'Success path still ends with finally.' }],
      tests: [
        { input: '10 2', output: 'Quotient: 5\nDone', hidden: false },
        { input: '5 0', output: 'Cannot divide\nDone', hidden: true },
        { input: '9 3', output: 'Quotient: 3\nDone', hidden: true }
      ],
      hints: ['Finally is guaranteed: success, failure, it always prints Done.', 'Order: result (or Cannot divide) first, Done second.', 'Exactly one of Quotient/Cannot divide appears, then Done.'],
      solution: {
        code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt();\n        int b = sc.nextInt();\n        try {\n            System.out.println("Quotient: " + (a / b));\n        } catch (ArithmeticException e) {\n            System.out.println("Cannot divide");\n        } finally {\n            System.out.println("Done");\n        }\n        sc.close();\n    }\n}',
        explanationEn: 'finally is the cleanup clause: it runs in both worlds.',
        explanationHi: 'finally har haal mein chalta hai.'
      },
      edgeCases: [], tags: ['exceptions', 'finally', 'arithmetic']
    },
    {
      id: 'java-exceptions-l1-06-getmsg', title: 'What It Says', level: 1, seq: 6, type: 'coding',
      objective: 'Read the message inside an exception.',
      concept: 'ArithmeticException carries the message / by zero.',
      statement: 'Read a and b. Try a/b. On success print:\nQuotient: <a/b>\nOn ArithmeticException print:\nError: <e.getMessage()>\nThe message for a zero divisor is exactly / by zero.',
      inputFormat: 'Two integers.', outputFormat: 'Quotient line or Error line.', constraints: 'b may be 0', complexity: 'O(1)',
      starterBody: '        // catch (ArithmeticException e) { println("Error: " + e.getMessage()); }\n\n',
      examples: [{ input: '8 4', output: 'Quotient: 2', explanation: 'Normal division first.' }],
      tests: [
        { input: '8 4', output: 'Quotient: 2', hidden: false },
        { input: '1 0', output: 'Error: / by zero', hidden: true },
        { input: '6 2', output: 'Quotient: 3', hidden: true }
      ],
      hints: ['getMessage() returns the text the JVM attached to the exception.', 'Concatenate with the Error: prefix.', 'Success still uses the Quotient output.'],
      solution: {
        code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt();\n        int b = sc.nextInt();\n        try {\n            System.out.println("Quotient: " + (a / b));\n        } catch (ArithmeticException e) {\n            System.out.println("Error: " + e.getMessage());\n        }\n        sc.close();\n    }\n}',
        explanationEn: 'Exceptions carry data too: getMessage() exposes it for reporting.',
        explanationHi: 'Error message print ho gaya.'
      },
      edgeCases: [], tags: ['exceptions', 'getmessage']
    },
    {
      id: 'java-exceptions-l1-07-safe-sum', title: 'Tolerant Sum', level: 1, seq: 7, type: 'coding',
      objective: 'Skip bad tokens while summing.',
      concept: 'Parse each token inside its own try; bad tokens are ignored.',
      statement: 'Read one line of space-separated tokens. For each token try Integer.parseInt and add the value to a total; skip tokens that fail to parse. Print:\nSum: <total>',
      inputFormat: 'One line of tokens.', outputFormat: 'Sum: <v>', constraints: '1 to 20 tokens; values fit int', complexity: 'O(n)',
      starterBody: '        // String[] parts = line.trim().split(" ");\n        // for each: try total += parseInt; catch NumberFormatException — just skip\n\n',
      examples: [{ input: '10 20 30', output: 'Sum: 60', explanation: 'All valid: 10+20+30.' }],
      tests: [
        { input: '10 20 30', output: 'Sum: 60', hidden: false },
        { input: '5 abc 5', output: 'Sum: 10', hidden: true },
        { input: '1 2 3 4', output: 'Sum: 10', hidden: true }
      ],
      hints: ['split(" ") after trim gives the token array.', 'The catch block has NO output here: it just continues the loop.', 'abc adds nothing; 5 and 5 give 10.'],
      solution: {
        code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String[] parts = sc.nextLine().trim().split(" ");\n        int total = 0;\n        for (String p : parts) {\n            try {\n                total = total + Integer.parseInt(p);\n            } catch (NumberFormatException e) {\n                continue;\n            }\n        }\n        System.out.println("Sum: " + total);\n        sc.close();\n    }\n}',
        explanationEn: 'Recovery without noise: the failed parse is caught and simply ignored, then the loop continues.',
        explanationHi: 'Galat token chhod diya; total aage.'
      },
      edgeCases: [], tags: ['exceptions', 'numberformat', 'loop']
    },
    {
      id: 'java-exceptions-l1-08-pos-loop-catch', title: 'Three Peeks', level: 1, seq: 8, type: 'coding',
      objective: 'Catch per iteration across several lookups.',
      concept: 'One try per loop pass; bad positions do not stop the rest.',
      statement: 'The array int[] arr = {1, 2, 3} is set up. Read three integers k1 k2 k3 in one line. For each in order print:\nV: <arr[k]>\nor, when the index is invalid:\nBad\nProcess all three even after failures.',
      inputFormat: 'Three integers.', outputFormat: 'Three lines.', constraints: 'indexes may be negative or big', complexity: 'O(1)',
      starterBody: '        // for each of 3 positions: try println("V: " + a[k]); catch println("Bad");\n\n',
      examples: [{ input: '0 2 5', output: 'V: 1\nV: 3\nBad', explanation: 'Two hits then one failure.' }],
      tests: [
        { input: '0 2 5', output: 'V: 1\nV: 3\nBad', hidden: false },
        { input: '5 0 1', output: 'Bad\nV: 1\nV: 2', hidden: true },
        { input: '2 1 0', output: 'V: 3\nV: 2\nV: 1', hidden: true }
      ],
      hints: ['{1, 2, 3} — remember index 0 is the first element.', 'Wrap ONLY the array access in try.', 'A failed lookup prints Bad, then the next index still runs.'],
      solution: {
        code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int[] arr = {1, 2, 3};\n        for (int i = 0; i < 3; i++) {\n            int k = sc.nextInt();\n            try {\n                System.out.println("V: " + arr[k]);\n            } catch (ArrayIndexOutOfBoundsException e) {\n                System.out.println("Bad");\n            }\n        }\n        sc.close();\n    }\n}',
        explanationEn: 'Three independent trys: each lookup stands or falls alone.',
        explanationHi: 'Teen lookups, teen alag try.'
      },
      edgeCases: [], tags: ['exceptions', 'arrayindex', 'loop']
    },
    /* ---------- L2 (seq 9-15) ---------- */
    {
      id: 'java-exceptions-l2-01-custom-too-small', title: 'Custom Exception', level: 2, seq: 9, type: 'coding',
      objective: 'Declare and throw a custom exception class.',
      concept: 'An exception you define extends Exception; throw it with new.',
      statement: 'Write class TooSmallException extending Exception: constructor passes the message to super.\nWrite a static method check(int x) declaring:\nthrows TooSmallException\nInside: if x < 0, throw new TooSmallException("Too small"); otherwise do nothing.\nMain reads two integers a and b in one line and calls check for EACH, printing per call:\nChecked: <x>\nor, when the exception is thrown and caught:\nToo small',
      inputFormat: 'Two integers on one line.', outputFormat: 'Two lines, one per check.', constraints: '-1000 to 1000', complexity: 'O(1)',
      starterBody: '        // class TooSmallException extends Exception { TooSmallException(String m) { super(m); } }\n        // static void check(int x) throws TooSmallException { if (x < 0) throw new TooSmallException("Too small"); }\n        // main: try check(a); println Checked; catch println e.getMessage();\n\n',
      examples: [{ input: '5 -3', output: 'Checked: 5\nToo small', explanation: 'First check passes; second throws and reports.' }],
      tests: [
        { input: '5 -3', output: 'Checked: 5\nToo small', hidden: false },
        { input: '0 7', output: 'Checked: 0\nChecked: 7', hidden: true },
        { input: '-1 -2', output: 'Too small\nToo small', hidden: true }
      ],
      hints: ['The custom class needs a String constructor calling super(m).', 'check() must declare throws because the exception is CHECKED.', 'catch (TooSmallException e) and print e.getMessage() to show Too small.'],
      solution: {
        code: 'import java.util.Scanner;\n\nclass TooSmallException extends Exception {\n    TooSmallException(String m) {\n        super(m);\n    }\n}\n\npublic class Main {\n    static void check(int x) throws TooSmallException {\n        if (x < 0) {\n            throw new TooSmallException("Too small");\n        }\n    }\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt();\n        int b = sc.nextInt();\n        int[] xs = {a, b};\n        for (int x : xs) {\n            try {\n                check(x);\n                System.out.println("Checked: " + x);\n            } catch (TooSmallException e) {\n                System.out.println(e.getMessage());\n            }\n        }\n        sc.close();\n    }\n}',
        explanationEn: 'Checked exceptions force honesty: the method signature declares what can go wrong, the caller decides recovery.',
        explanationHi: 'Apna exception banaya; check ne declare kiya.'
      },
      edgeCases: [], tags: ['exceptions', 'custom', 'throws']
    },
    {
      id: 'java-exceptions-l2-02-throws-parse', title: 'Declared Risk', level: 2, seq: 10, type: 'coding',
      objective: 'Declare throws and handle at the caller.',
      concept: 'throws passes the duty upward; main catches it.',
      statement: 'Write a static method:\nstatic int parse(String s)\nwith the header ending in: throws NumberFormatException\nBody: return Integer.parseInt(s).\nMain reads one word. Call parse inside try; on success print:\nNum: <v>\non NumberFormatException print:\nBad input',
      inputFormat: 'One word.', outputFormat: 'Num line or Bad input.', constraints: 'word up to 19 chars', complexity: 'O(1)',
      starterBody: '        // static int parse(String s) throws NumberFormatException { return Integer.parseInt(s); }\n        // main: try { println("Num: " + parse(w)); } catch (NumberFormatException e) { println("Bad input"); }\n\n',
      examples: [{ input: '77', output: 'Num: 77', explanation: 'The declared exception never fired.' }],
      tests: [
        { input: '77', output: 'Num: 77', hidden: false },
        { input: 'zz', output: 'Bad input', hidden: true },
        { input: '-1', output: 'Num: -1', hidden: true }
      ],
      hints: ['NumberFormatException is unchecked, but declaring throws is still legal and good style.', 'The try/catch lives in main; parse itself stays tiny.', 'Successful parse prints the number itself.'],
      solution: {
        code: 'import java.util.Scanner;\n\npublic class Main {\n    static int parse(String s) throws NumberFormatException {\n        return Integer.parseInt(s);\n    }\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String w = sc.next();\n        try {\n            System.out.println("Num: " + parse(w));\n        } catch (NumberFormatException e) {\n            System.out.println("Bad input");\n        }\n        sc.close();\n    }\n}',
        explanationEn: 'throws glosses the failure boundary: who throws, who catches, roles stay clear.',
        explanationHi: 'parse wada karta hai; main ne sambhala.'
      },
      edgeCases: [], tags: ['exceptions', 'throws', 'numberformat']
    },
    {
      id: 'java-exceptions-l2-03-loop-finally-halt', title: 'Halt With Totals', level: 2, seq: 11, type: 'coding',
      objective: 'Stop on failure but still report via finally.',
      concept: 'A try around the WHOLE loop: first zero divisor halts it; finally prints the running total.',
      statement: 'Read n, then n pairs a b (two tokens per pair). Wrap the whole loop in one try. Inside, for each pair print:\nQuotient: <a/b>\nWhen a pair has b equal to 0, the catch (ArithmeticException) prints:\nHalt\nand the loop stops (do not process later pairs). A finally block prints:\nTotal: <sum of successful quotients>',
      inputFormat: 'n, then n pairs of integers.', outputFormat: 'Quotient lines, then Halt (if any), then Total.', constraints: '1 to 50 pairs', complexity: 'O(n)',
      starterBody: '        // try { for pairs: print quotient; sum } catch (ArithmeticException e) { println("Halt"); } finally { println("Total: " + sum); }\n\n',
      examples: [{ input: '3\n6 2\n8 4\n5 0', output: 'Quotient: 3\nQuotient: 2\nHalt\nTotal: 5', explanation: '3 and 2 summed to 5; the zero pair halted processing.' }],
      tests: [
        { input: '3\n6 2\n8 4\n5 0', output: 'Quotient: 3\nQuotient: 2\nHalt\nTotal: 5', hidden: false },
        { input: '2\n9 3\n7 7', output: 'Quotient: 3\nQuotient: 1\nTotal: 4', hidden: true },
        { input: '2\n1 0\n9 3', output: 'Halt\nTotal: 0', hidden: true }
      ],
      hints: ['Keep a running sum ONLY of successful divisions.', 'The exception escapes the loop into the outer catch — that is what stops the processing.', 'Total prints even in the halt case.'],
      solution: {
        code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int total = 0;\n        try {\n            for (int i = 0; i < n; i++) {\n                int a = sc.nextInt();\n                int b = sc.nextInt();\n                total = total + a / b;\n                System.out.println("Quotient: " + (a / b));\n            }\n        } catch (ArithmeticException e) {\n            System.out.println("Halt");\n        } finally {\n            System.out.println("Total: " + total);\n        }\n        sc.close();\n    }\n}',
        explanationEn: 'Whole-loop try gives fail-fast behaviour; finally still closes the report.',
        explanationHi: 'Ek hi try ne loop gherra; failure par wahi ruka.'
      },
      edgeCases: [], tags: ['exceptions', 'finally', 'loop']
    },
    {
      id: 'java-exceptions-l2-04-age-hierarchy', title: 'Family of Errors', level: 2, seq: 12, type: 'coding',
      objective: 'Catch a parent type across sibling exceptions.',
      concept: 'Both children satisfy one catch clause (AgeError).',
      statement: 'Write class AgeError extending Exception (constructor passes message to super).\nWrite class TooOld extending AgeError: constructor calls super("Too old").\nWrite class TooYoung extending AgeError: constructor calls super("Too young").\nWrite a static validate(int age) declaring throws AgeError: throw TooOld when age > 100, TooYoung when age < 0.\nMain reads one age; try validate; on success print:\nAge: <a>\nA single catch (AgeError e) prints e.getMessage().',
      inputFormat: 'One integer.', outputFormat: 'Age line or Too old / Too young.', constraints: '-1000 to 1000', complexity: 'O(1)',
      starterBody: '        // catch (AgeError e) handles BOTH children: one catch, parent type\n\n',
      examples: [{ input: '45', output: 'Age: 45', explanation: 'A valid age skips the exception world.' }],
      tests: [
        { input: '45', output: 'Age: 45', hidden: false },
        { input: '200', output: 'Too old', hidden: true },
        { input: '-5', output: 'Too young', hidden: true }
      ],
      hints: ['Both child constructors send their own message to super.', 'One catch of the PARENT class covers both children.', 'The messages are exactly: Too old and Too young.'],
      solution: {
        code: 'import java.util.Scanner;\n\nclass AgeError extends Exception {\n    AgeError(String m) {\n        super(m);\n    }\n}\n\nclass TooOld extends AgeError {\n    TooOld() {\n        super("Too old");\n    }\n}\n\nclass TooYoung extends AgeError {\n    TooYoung() {\n        super("Too young");\n    }\n}\n\npublic class Main {\n    static void validate(int age) throws AgeError {\n        if (age > 100) {\n            throw new TooOld();\n        }\n        if (age < 0) {\n            throw new TooYoung();\n        }\n    }\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int age = sc.nextInt();\n        try {\n            validate(age);\n            System.out.println("Age: " + age);\n        } catch (AgeError e) {\n            System.out.println(e.getMessage());\n        }\n        sc.close();\n    }\n}',
        explanationEn: 'Polymorphism applies to exceptions as well: one parent catch handles a whole family.',
        explanationHi: 'Ek parent catch, dono bacho ko pakda.'
      },
      edgeCases: [], tags: ['exceptions', 'custom', 'hierarchy']
    },
    {
      id: 'java-exceptions-l2-05-array-stop-sentinel', title: 'Peek Until Told', level: 2, seq: 13, type: 'coding',
      objective: 'Combine loop, sentinel and per-iteration catch.',
      concept: 'The loop ends by sentinel (-1); invalid indexes report Bad.',
      statement: 'The array int[] arr = {10, 20, 30, 40} is set. Read integers one by one. For each position print:\nVal: <arr[k]>\nor, on ArrayIndexOutOfBoundsException:\nBad\nStop reading when the sentinel -1 appears (do NOT evaluate -1 as a position or print anything for it). Negative indexes other than the sentinel are invalid and print Bad.',
      inputFormat: 'Integers until -1.', outputFormat: 'One line per position.', constraints: 'sentinel always arrives; other values -1000 to 1000', complexity: 'O(n)',
      starterBody: '        // while ((k = sc.nextInt()) != -1) { try V: arr[k]; catch Bad; }\n\n',
      examples: [{ input: '1 3 5 -1', output: 'Val: 20\nVal: 40\nBad', explanation: 'Two lookups, one failure, then stop.' }],
      tests: [
        { input: '1 3 5 -1', output: 'Val: 20\nVal: 40\nBad', hidden: false },
        { input: '0 2 -1', output: 'Val: 10\nVal: 30', hidden: true },
        { input: '5 5 -1', output: 'Bad\nBad', hidden: true }
      ],
      hints: ['Check -1 BEFORE touching the array.', 'try/catch sits inside the loop body around the access.', 'Bad repeats happily when the index keeps being illegal.'],
      solution: {
        code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int[] arr = {10, 20, 30, 40};\n        while (true) {\n            int k = sc.nextInt();\n            if (k == -1) {\n                break;\n            }\n            try {\n                System.out.println("Val: " + arr[k]);\n            } catch (ArrayIndexOutOfBoundsException e) {\n                System.out.println("Bad");\n            }\n        }\n        sc.close();\n    }\n}',
        explanationEn: 'Sentinels govern WHEN to stop; exceptions govern what happens to each attempt.',
        explanationHi: '-1 aaya to ruk gaye; warna check.'
      },
      edgeCases: [], tags: ['exceptions', 'arrayindex', 'loop']
    },
    {
      id: 'java-exceptions-l2-06-double-finally', title: 'Double or Not', level: 2, seq: 14, type: 'coding',
      objective: 'Parse, transform, and always check off.',
      concept: 'finally bookends a parse that may fail.',
      statement: 'Read one word. Try Integer.parseInt; on success print:\nDouble: <v*2>\non NumberFormatException print:\nNaN\nEither way a finally block prints:\nCheck',
      inputFormat: 'One word.', outputFormat: 'Result line then Check.', constraints: 'values fit int', complexity: 'O(1)',
      starterBody: '        // try { int v = parseInt(w); println("Double: " + v*2); } catch (...) { println("NaN"); } finally { println("Check"); }\n\n',
      examples: [{ input: '21', output: 'Double: 42\nCheck', explanation: 'Success then always the check line.' }],
      tests: [
        { input: '21', output: 'Double: 42\nCheck', hidden: false },
        { input: 'x', output: 'NaN\nCheck', hidden: true },
        { input: '-2', output: 'Double: -4\nCheck', hidden: true }
      ],
      hints: ['Only the FIRST line changes between paths.', 'Negative numbers parse fine: -2*2 = -4.', 'Check is printed by finally in both cases.'],
      solution: {
        code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String w = sc.next();\n        try {\n            int v = Integer.parseInt(w);\n            System.out.println("Double: " + (v * 2));\n        } catch (NumberFormatException e) {\n            System.out.println("NaN");\n        } finally {\n            System.out.println("Check");\n        }\n        sc.close();\n    }\n}',
        explanationEn: 'The finally clause is the audit stamp at the end of the attempt.',
        explanationHi: 'Dena ki guarantee: Check hamesha.'
      },
      edgeCases: [], tags: ['exceptions', 'finally', 'numberformat']
    },
    {
      id: 'java-exceptions-l2-07-sqrt-negative', title: 'No Imaginary Roots', level: 2, seq: 15, type: 'coding',
      objective: 'Guard a domain with a custom exception.',
      concept: 'Math.sqrt of a negative is silent NaN; the exception makes it loud.',
      statement: 'Write class NegativeException extending Exception (constructor passes message to super).\nWrite a static method:\nstatic int root(int x) throws NegativeException\nthrowing new NegativeException("negative") when x < 0, else returning (int) Math.sqrt(x).\nMain reads x; try root; on success print:\nRoot: <v>\nThe catch prints e.getMessage().',
      inputFormat: 'One integer.', outputFormat: 'Root line or negative.', constraints: '-1000000 to 1000000', complexity: 'O(1)',
      starterBody: '        // (int) Math.sqrt(16) == 4  (integer cast)\n\n',
      examples: [{ input: '16', output: 'Root: 4', explanation: 'Square root of 16 is exactly 4.' }],
      tests: [
        { input: '16', output: 'Root: 4', hidden: false },
        { input: '-9', output: 'negative', hidden: true },
        { input: '0', output: 'Root: 0', hidden: true }
      ],
      hints: ['The cast (int) Math.sqrt(x) truncates the double.', 'The exception text is just: negative.', 'Zero is legal and its root is 0.'],
      solution: {
        code: 'import java.util.Scanner;\n\nclass NegativeException extends Exception {\n    NegativeException(String m) {\n        super(m);\n    }\n}\n\npublic class Main {\n    static int root(int x) throws NegativeException {\n        if (x < 0) {\n            throw new NegativeException("negative");\n        }\n        return (int) Math.sqrt(x);\n    }\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int x = sc.nextInt();\n        try {\n            System.out.println("Root: " + root(x));\n        } catch (NegativeException e) {\n            System.out.println(e.getMessage());\n        }\n        sc.close();\n    }\n}',
        explanationEn: 'Checked exceptions turn silent wrong-domain maths into explicit control flow.',
        explanationHi: 'Negative par NaN nahi, hamara error.'
      },
      edgeCases: [], tags: ['exceptions', 'custom', 'throws']
    },
    /* ---------- L3 (seq 16-20) ---------- */
    {
      id: 'java-exceptions-l3-01-ledger-recovery', title: 'Ledger With Recovery', level: 3, seq: 16, type: 'coding',
      objective: 'Recover from a business-rule failure and keep the ledger running.',
      concept: 'InsufficientFunds is thrown, caught, and the operation is skipped.',
      statement: 'Define class InsufficientFunds extending Exception (constructor passes a message to super).\nA bank account starts at balance 0. Read n, then n operations (two tokens each): D x deposits x; W x attempts a withdrawal.\nWrite a static withdraw(int bal, int x) declaring throws InsufficientFunds that throws new InsufficientFunds("Need " + x) when x > bal, else returns bal - x.\nMain loops: for W, call withdraw inside try; catch prints:\nSkip\n(update balance only when it succeeds). For D, bal += x directly. At the end print:\nBal: <balance>\nNo per-operation output besides Skip.',
      inputFormat: 'n, then n ops (D x or W x).', outputFormat: 'Skip lines as needed, then Bal.', constraints: '1 to 100 ops; x 0 to 100000', complexity: 'O(n)',
      starterBody: '        // D: bal += x;  W: try bal = withdraw(bal, x); catch (InsufficientFunds e) println("Skip");\n\n',
      examples: [{ input: '3\nD 100\nW 150\nD 0', output: 'Skip\nBal: 100', explanation: 'The 150 withdrawal is refused; nothing changes.' }],
      tests: [
        { input: '5\nD 10\nW 5\nD 5\nW 10\nW 3', output: 'Skip\nBal: 0', hidden: false },
        { input: '2\nD 1000\nW 400', output: 'Bal: 600', hidden: true }
      ],
      hints: ['Withdraw succeeds only when x <= bal; otherwise the exception flies.', 'Skip is the ONLY exception output; the balance is untouched by failed Ws.', 'Last line always prints the final balance.'],
      solution: {
        code: 'import java.util.Scanner;\n\nclass InsufficientFunds extends Exception {\n    InsufficientFunds(String m) {\n        super(m);\n    }\n}\n\npublic class Main {\n    static int withdraw(int bal, int x) throws InsufficientFunds {\n        if (x > bal) {\n            throw new InsufficientFunds("Need " + x);\n        }\n        return bal - x;\n    }\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int bal = 0;\n        for (int i = 0; i < n; i++) {\n            String op = sc.next();\n            int x = sc.nextInt();\n            if (op.equals("D")) {\n                bal = bal + x;\n            } else {\n                try {\n                    bal = withdraw(bal, x);\n                } catch (InsufficientFunds e) {\n                    System.out.println("Skip");\n                }\n            }\n        }\n        System.out.println("Bal: " + bal);\n        sc.close();\n    }\n}',
        explanationEn: 'Exceptions carry control flow for business rules: refuse, report, carry on.',
        explanationHi: 'W fail hua to Skip; balance waisa hi.'
      },
      edgeCases: [], tags: ['exceptions', 'custom', 'recovery', 'loop']
    },
    {
      id: 'java-exceptions-l3-02-grader-count', title: 'Score Auditor', level: 3, seq: 17, type: 'coding',
      objective: 'Classify many inputs through one validating method.',
      concept: 'A validating method throws BadScore; main counts good and bad.',
      statement: 'Define class BadScore extending Exception (constructor passes message to super).\nStatic method grade(int s) declaring throws BadScore: throw new BadScore("Bad score") when s < 0 or s > 100.\nInput: n, then n integers (one per line). For each: try grade; on success print:\nOK: <s>\non catch print:\nBad score\nFinally print:\nValid: <x>\nInvalid: <y>',
      inputFormat: 'n, then n integers.', outputFormat: 'Per-score lines, then counts.', constraints: '1 to 200 scores; -1000000 to 1000000', complexity: 'O(n)',
      starterBody: '        // per score: try grade -> OK; catch BadScore -> Bad score; count both; then the two lines\n\n',
      examples: [{ input: '3\n90\n-5\n105', output: 'OK: 90\nBad score\nBad score\nValid: 1\nInvalid: 2', explanation: 'One in range; two rejected (both directions).' }],
      tests: [
        { input: '3\n90\n-5\n105', output: 'OK: 90\nBad score\nBad score\nValid: 1\nInvalid: 2', hidden: false },
        { input: '1\n50', output: 'OK: 50\nValid: 1\nInvalid: 0', hidden: true },
        { input: '2\n-1 101', output: 'Bad score\nBad score\nValid: 0\nInvalid: 2', hidden: true }
      ],
      hints: ['The valid window is 0..100 inclusive.', 'Keep two counters along the loop.', 'Order: OK/Bad lines first (input order), the two count lines last.'],
      solution: {
        code: 'import java.util.Scanner;\n\nclass BadScore extends Exception {\n    BadScore(String m) {\n        super(m);\n    }\n}\n\npublic class Main {\n    static void grade(int s) throws BadScore {\n        if (s < 0 || s > 100) {\n            throw new BadScore("Bad score");\n        }\n    }\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int valid = 0, invalid = 0;\n        for (int i = 0; i < n; i++) {\n            int s = sc.nextInt();\n            try {\n                grade(s);\n                System.out.println("OK: " + s);\n                valid++;\n            } catch (BadScore e) {\n                System.out.println(e.getMessage());\n                invalid++;\n            }\n        }\n        System.out.println("Valid: " + valid);\n        System.out.println("Invalid: " + invalid);\n        sc.close();\n    }\n}',
        explanationEn: 'One raised-by-method, one counting loop: audits stay declarative.',
        explanationHi: 'validate ne phekha; main ne gina.'
      },
      edgeCases: [], tags: ['exceptions', 'custom', 'loop', 'counting']
    },
    {
      id: 'java-exceptions-l3-03-done-idx-finally', title: 'Per Round Audit', level: 3, seq: 18, type: 'coding',
      objective: 'finally INSIDE a loop iteration.',
      concept: 'Each round prints its result, then its own audit line.',
      statement: 'Read n, then n pairs a b. For each pair (round i, starting at 0):\ntry: print\nQuotient: <a/b>\ncatch ArithmeticException: print\nCannot\nfinally: print\nDone: <i>\nEvery round gets exactly one result line and one Done line, in that order.',
      inputFormat: 'n, then n pairs.', outputFormat: 'Two lines per round.', constraints: '1 to 50 rounds; b may be 0', complexity: 'O(n)',
      starterBody: '        // for i: try { quotient } catch { Cannot } finally { println("Done: " + i); }\n\n',
      examples: [{ input: '2\n8 4\n3 0', output: 'Quotient: 2\nDone: 0\nCannot\nDone: 1', explanation: 'Round 0 succeeded; round 1 divided by zero yet still audited.' }],
      tests: [
        { input: '2\n8 4\n3 0', output: 'Quotient: 2\nDone: 0\nCannot\nDone: 1', hidden: false },
        { input: '1\n9 3', output: 'Quotient: 3\nDone: 0', hidden: true },
        { input: '3\n1 0\n7 7\n0 5', output: 'Cannot\nDone: 0\nQuotient: 1\nDone: 1\nQuotient: 0\nDone: 2', hidden: true }
      ],
      hints: ['The finally belongs to the try INSIDE the loop, so it runs every round.', 'Index i starts at 0 and grows by one per pair.', 'Cannot replaces only the quotient line; Done follows regardless.'],
      solution: {
        code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        for (int i = 0; i < n; i++) {\n            int a = sc.nextInt();\n            int b = sc.nextInt();\n            try {\n                System.out.println("Quotient: " + (a / b));\n            } catch (ArithmeticException e) {\n                System.out.println("Cannot");\n            } finally {\n                System.out.println("Done: " + i);\n            }\n        }\n        sc.close();\n    }\n}',
        explanationEn: 'finally inside a loop means per-iteration guarantees — a common audit pattern.',
        explanationHi: 'Har round ka apna Done.'
      },
      edgeCases: [], tags: ['exceptions', 'finally', 'loop']
    },
    {
      id: 'java-exceptions-l3-04-batch-parse-counter', title: 'Squares Counter', level: 3, seq: 19, type: 'coding',
      objective: 'Batch-transform tokens and report hit rate.',
      concept: 'Parse failures are caught silently; successes square and print.',
      statement: 'Read n, then n tokens (words; may include non-numbers). For each token in order: try Integer.parseInt; on success print:\nSq: <v*v>\non NumberFormatException print:\nBad\nFinally print:\nCounter: <number of successes>',
      inputFormat: 'n, then n tokens.', outputFormat: 'Sq/Bad lines then Counter.', constraints: '1 to 100 tokens; squares fit in long (use long for v*v if needed)', complexity: 'O(n)',
      starterBody: '        // per token: try parse -> Sq; catch -> Bad; count successes\n\n',
      examples: [{ input: '4\n12 5x -3 z', output: 'Sq: 144\nBad\nSq: 9\nBad\nCounter: 2', explanation: 'Two valid squares among four tokens.' }],
      tests: [
        { input: '4\n12 5x -3 z', output: 'Sq: 144\nBad\nSq: 9\nBad\nCounter: 2', hidden: false },
        { input: '2\n7 8', output: 'Sq: 49\nSq: 64\nCounter: 2', hidden: true },
        { input: '3\na b c', output: 'Bad\nBad\nBad\nCounter: 0', hidden: true }
      ],
      hints: ['Counter counts ONLY parse successes, whatever the token looked like.', 'Squares: 12*12=144 and (-3)*(-3)=9.', 'Tokens arrive as words; read them all with sc.next().'],
      solution: {
        code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int good = 0;\n        for (int i = 0; i < n; i++) {\n            String t = sc.next();\n            try {\n                long v = Integer.parseInt(t);\n                System.out.println("Sq: " + (v * v));\n                good++;\n            } catch (NumberFormatException e) {\n                System.out.println("Bad");\n            }\n        }\n        System.out.println("Counter: " + good);\n        sc.close();\n    }\n}',
        explanationEn: 'Streams of mixed data become pipelines: filter via catch, transform on success, count the survivors.',
        explanationHi: 'Parse hua to square; warna Bad gin gaya.'
      },
      edgeCases: [], tags: ['exceptions', 'numberformat', 'loop', 'counting']
    },
    {
      id: 'java-exceptions-l3-05-fuel-tree', title: 'Fuel Family Catch', level: 3, seq: 20, type: 'coding',
      objective: 'Catch a parent exception covering a two-child family.',
      concept: 'EmptyTank and DirtyTank both extend FuelError; one catch answers both.',
      statement: 'Define:\nclass FuelError extends Exception (constructor passes message to super)\nclass EmptyTank extending FuelError with constructor super("empty")\nclass DirtyTank extending FuelError with constructor super("dirty")\nStatic pump(int k) declaring throws FuelError: throw new EmptyTank() when k is 1, throw new DirtyTank() when k is 2, otherwise return.\nMain reads k; try pump; if it returns print:\nFine: <k>\nOne catch (FuelError e) prints e.getMessage().',
      inputFormat: 'One integer.', outputFormat: 'Fine line or empty / dirty.', constraints: 'k 0 to 100', complexity: 'O(1)',
      starterBody: '        // pump may throw either child; catch the PARENT FuelError\n\n',
      examples: [{ input: '1', output: 'empty', explanation: 'The tank threw EmptyTank; the parent catch heard it.' }],
      tests: [
        { input: '1', output: 'empty', hidden: false },
        { input: '2', output: 'dirty', hidden: true },
        { input: '9', output: 'Fine: 9', hidden: true }
      ],
      hints: ['Both children inherit from FuelError; one catch clause suffices.', 'Messages exactly: empty and dirty.', 'Success prints Fine: plus the input number itself.'],
      solution: {
        code: 'import java.util.Scanner;\n\nclass FuelError extends Exception {\n    FuelError(String m) {\n        super(m);\n    }\n}\n\nclass EmptyTank extends FuelError {\n    EmptyTank() {\n        super("empty");\n    }\n}\n\nclass DirtyTank extends FuelError {\n    DirtyTank() {\n        super("dirty");\n    }\n}\n\npublic class Main {\n    static void pump(int k) throws FuelError {\n        if (k == 1) {\n            throw new EmptyTank();\n        }\n        if (k == 2) {\n            throw new DirtyTank();\n        }\n    }\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int k = sc.nextInt();\n        try {\n            pump(k);\n            System.out.println("Fine: " + k);\n        } catch (FuelError e) {\n            System.out.println(e.getMessage());\n        }\n        sc.close();\n    }\n}',
        explanationEn: 'Exception families scale: catch the parent once, add children freely.',
        explanationHi: 'Petrol ki dika: parent catch ne dekh liya.'
      },
      edgeCases: [], tags: ['exceptions', 'custom', 'hierarchy']
    }
  ]
};
