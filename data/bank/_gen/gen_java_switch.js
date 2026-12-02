'use strict';
/* Generator for data/bank/java/switch.json — switch statements. */
const fs = require('fs');
const path = require('path');
const START = "import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n";
const END = "        sc.close();\n    }\n}";
function starter(body) { return START + body + END; }
const questions = [];
function q(spec) { questions.push(spec); }

q({
  id: 'java-switch-l1-01-day-name', title: 'Day by Number', level: 1, seq: 1, type: 'coding',
  objective: 'Map integers to names with switch.', concept: 'switch(n) with case 1..7 and a default.',
  statement: 'Read an integer 1-7 and print the day name: 1 Monday, 2 Tuesday, 3 Wednesday, 4 Thursday, 5 Friday, 6 Saturday, 7 Sunday. Any other number prints Invalid day.',
  inputFormat: 'One integer.', outputFormat: 'Day name or Invalid day.', constraints: 'any int', complexity: 'O(1)',
  starterCode: starter('        // switch (day) { case 1: ... }\n\n'),
  examples: [{ input: '3', output: 'Wednesday', explanation: 'Middle of the week.' }],
  tests: [
    { input: '3', output: 'Wednesday', hidden: false },
    { input: '1', output: 'Monday', hidden: true },
    { input: '7', output: 'Sunday', hidden: true },
    { input: '9', output: 'Invalid day', hidden: true }
  ],
  hints: [ 'One case per day, each printing and breaking.', 'default handles every number outside 1-7.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        switch (n) {\n            case 1: System.out.println("Monday"); break;\n            case 2: System.out.println("Tuesday"); break;\n            case 3: System.out.println("Wednesday"); break;\n            case 4: System.out.println("Thursday"); break;\n            case 5: System.out.println("Friday"); break;\n            case 6: System.out.println("Saturday"); break;\n            case 7: System.out.println("Sunday"); break;\n            default: System.out.println("Invalid day");\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'switch picks the branch whose constant equals n; every case ends with break so execution stops — default catches the leftovers.',
    explanationHi: 'switch n ke barabar case chunata hai; break na lagao to fall-through. default baaki sab.'
  },
  edgeCases: [], tags: ['switch', 'mapping']
});

q({
  id: 'java-switch-l1-02-vowel-switch', title: 'Vowel by switch', level: 1, seq: 2, type: 'coding',
  objective: 'Switch on a char.', concept: 'Char cases: a/e/i/o/u vs default consonant.',
  statement: 'Read one lowercase letter and print Vowel if it is any of a e i o u, otherwise Consonant.',
  inputFormat: 'One lowercase letter.', outputFormat: 'Vowel or Consonant.', constraints: 'a-z', complexity: 'O(1)',
  starterCode: starter("        // switch on sc.next().charAt(0)\n\n"),
  examples: [{ input: 'e', output: 'Vowel', explanation: 'e is a vowel.' }],
  tests: [
    { input: 'e', output: 'Vowel', hidden: false },
    { input: 'k', output: 'Consonant', hidden: true },
    { input: 'u', output: 'Vowel', hidden: true }
  ],
  hints: [ 'switch (c) where c = sc.next().charAt(0).', 'Five vowel cases, each with break, and default joins the consonants.' ],
  solution: {
    code: "import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        char c = sc.next().charAt(0);\n        switch (c) {\n            case 'a': case 'e': case 'i': case 'o': case 'u':\n                System.out.println(\"Vowel\"); break;\n            default:\n                System.out.println(\"Consonant\");\n        }\n        sc.close();\n    }\n}",
    explanationEn: 'Cases stack (no break between them) to share one result — the grouped-case idiom.',
    explanationHi: 'Paas-paas case likhne se fall-through hota hai — yahan wohi grouped-case tarika.'
  },
  edgeCases: [], tags: ['switch', 'char', 'grouped-case']
});

q({
  id: 'java-switch-l1-03-mini-calc', title: 'Mini Calculator', level: 1, seq: 3, type: 'coding',
  objective: 'Branch on an operator char.', concept: 'Switch selects the arithmetic rule.',
  statement: 'Read two integers a b and one operator character (+, -, or *). Print a op b.',
  inputFormat: 'Line 1: two integers. Line 2: one character.', outputFormat: 'The computed value.', constraints: '-1000 to 1000', complexity: 'O(1)',
  starterCode: starter("        // switch (op) case '+': ...\n\n"),
  examples: [{ input: '7 4\n+', output: '11', explanation: '7 + 4 = 11.' }],
  tests: [
    { input: '7 4\n+', output: '11', hidden: false },
    { input: '7 4\n-', output: '3', hidden: true },
    { input: '6 5\n*', output: '30', hidden: true }
  ],
  hints: [ 'Read b with nextInt, then op with next().charAt(0).', 'Each case does its own print — or stores a result variable.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt();\n        int b = sc.nextInt();\n        char op = sc.next().charAt(0);\n        int res = 0;\n        switch (op) {\n            case \'+\': res = a + b; break;\n            case \'-\': res = a - b; break;\n            case \'*\': res = a * b; break;\n        }\n        System.out.println(res);\n        sc.close();\n    }\n}',
    explanationEn: 'The switch replaces four separate ifs because the cases are all equality tests against constants.',
    explanationHi: 'Char par switch: har case ek kaam, break zaroori.'
  },
  edgeCases: [], tags: ['switch', 'calculator']
});

q({
  id: 'java-switch-l1-04-weekend-check', title: 'Weekday or Weekend', level: 1, seq: 4, type: 'coding',
  objective: 'Group related cases.', concept: 'Two labels share one body via fall-through cases.',
  statement: 'Read a day number (1=Monday ... 7=Sunday). Print Weekend when it is 6 or 7, otherwise Weekday.',
  inputFormat: 'One integer 1-7.', outputFormat: 'Weekday or Weekend.', constraints: '1-7', complexity: 'O(1)',
  starterCode: starter('        // case 6 and 7 grouped\n\n'),
  examples: [{ input: '6', output: 'Weekend', explanation: 'Saturday.' }],
  tests: [
    { input: '6', output: 'Weekend', hidden: false },
    { input: '4', output: 'Weekday', hidden: true },
    { input: '7', output: 'Weekend', hidden: true }
  ],
  hints: [ 'case 6: case 7: then one shared println + break.', 'Everything else falls to default.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int d = sc.nextInt();\n        switch (d) {\n            case 6: case 7:\n                System.out.println("Weekend"); break;\n            default:\n                System.out.println("Weekday");\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'Stacked case labels funnel both weekend days into one body — cleaner than duplicating code.',
    explanationHi: 'Do labels ek result ke liye stack karo.'
  },
  edgeCases: [], tags: ['switch', 'grouped-case']
});

q({
  id: 'java-switch-l1-05-grade-comment', title: 'Grade Comment', level: 1, seq: 5, type: 'coding',
  objective: 'Switch on a letter grade.', concept: 'Char switch with a default for garbage input.',
  statement: 'Read one uppercase letter grade and print its comment:\nA: Excellent\nB: Good\nC: Fair\nD: Work Hard\nF: Fail\nany other character: Invalid grade',
  inputFormat: 'One character.', outputFormat: 'The matching comment.', constraints: 'single char', complexity: 'O(1)',
  starterCode: starter("        // switch (g) case 'A': ...\n\n"),
  examples: [{ input: 'B', output: 'Good', explanation: 'Straight mapping.' }],
  tests: [
    { input: 'B', output: 'Good', hidden: false },
    { input: 'A', output: 'Excellent', hidden: true },
    { input: 'X', output: 'Invalid grade', hidden: true }
  ],
  hints: [ 'Five cases plus default.', 'Case constants are char literals like \'A\'.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        char g = sc.next().charAt(0);\n        switch (g) {\n            case \'A\': System.out.println("Excellent"); break;\n            case \'B\': System.out.println("Good"); break;\n            case \'C\': System.out.println("Fair"); break;\n            case \'D\': System.out.println("Work Hard"); break;\n            case \'F\': System.out.println("Fail"); break;\n            default: System.out.println("Invalid grade");\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'One label, one value: a direct translation table in code form; unknown letters land in default.',
    explanationHi: 'Letter se comment ka seedha mapping; default me Invalid.'
  },
  edgeCases: [], tags: ['switch', 'char', 'mapping']
});

q({
  id: 'java-switch-l1-06-traffic-light', title: 'Traffic Light', level: 1, seq: 6, type: 'coding',
  objective: 'Signal color to action.', concept: 'Char switch: r/y/g.',
  statement: 'Read one lowercase letter (r, y, g) for a traffic light and print: r -> Stop, y -> Ready, g -> Go, anything else -> Invalid light.',
  inputFormat: 'One character.', outputFormat: 'Stop, Ready, Go or Invalid light.', constraints: 'single char', complexity: 'O(1)',
  starterCode: starter("        // switch on the colour char\n\n"),
  examples: [{ input: 'g', output: 'Go', explanation: 'Green means go.' }],
  tests: [
    { input: 'g', output: 'Go', hidden: false },
    { input: 'r', output: 'Stop', hidden: true },
    { input: 'y', output: 'Ready', hidden: true },
    { input: 'p', output: 'Invalid light', hidden: true }
  ],
  hints: [ 'Three char cases plus default.', 'Break after each print.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        char c = sc.next().charAt(0);\n        switch (c) {\n            case \'r\': System.out.println("Stop"); break;\n            case \'y\': System.out.println("Ready"); break;\n            case \'g\': System.out.println("Go"); break;\n            default: System.out.println("Invalid light");\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'Switch on chars reads like a lookup table; default keeps it robust.',
    explanationHi: 'r/y/g teen case; baki default.'
  },
  edgeCases: [], tags: ['switch', 'char']
});

q({
  id: 'java-switch-l1-07-canteen-menu', title: 'Canteen Order', level: 1, seq: 7, type: 'coding',
  objective: 'Fulfil a menu choice.', concept: 'Int switch with price mapping.',
  statement: 'A canteen menu: 1 Tea Rs 10, 2 Coffee Rs 20, 3 Juice Rs 30. Read the choice and print: Tea\nCoffee\nJuice\nInvalid choice\nin the format <name>: Rs <price> (e.g. Tea: Rs 10).',
  inputFormat: 'One integer.', outputFormat: '<Name>: Rs <n> or Invalid choice.', constraints: 'any int', complexity: 'O(1)',
  starterCode: starter('        // case 1: print with price\n\n'),
  examples: [{ input: '2', output: 'Coffee: Rs 20', explanation: 'Choice 2 is coffee at 20 rupees.' }],
  tests: [
    { input: '2', output: 'Coffee: Rs 20', hidden: false },
    { input: '1', output: 'Tea: Rs 10', hidden: true },
    { input: '4', output: 'Invalid choice', hidden: true }
  ],
  hints: [ 'Each case prints name and price in the exact format.', 'default prints the exact words Invalid choice.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int ch = sc.nextInt();\n        switch (ch) {\n            case 1: System.out.println("Tea: Rs 10"); break;\n            case 2: System.out.println("Coffee: Rs 20"); break;\n            case 3: System.out.println("Juice: Rs 30"); break;\n            default: System.out.println("Invalid choice");\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'Menu-driven programs are the textbook switch use: each choice constant maps to its action.',
    explanationHi: 'Menu -> switch ka classic use; har case apna output.'
  },
  edgeCases: [], tags: ['switch', 'menu']
});

q({
  id: 'java-switch-l1-08-wasd-keys', title: 'Key Press Direction', level: 1, seq: 8, type: 'coding',
  objective: 'Translate key chars to directions.', concept: 'Char switch: w/a/s/d.',
  statement: 'Read one lowercase key (w, a, s, d) and print the direction: w -> Up, a -> Left, s -> Down, d -> Right. Anything else: Invalid key.',
  inputFormat: 'One character.', outputFormat: 'Up, Left, Down, Right or Invalid key.', constraints: 'single char', complexity: 'O(1)',
  starterCode: starter("        // switch on the key\n\n"),
  examples: [{ input: 'a', output: 'Left', explanation: 'a is left.' }],
  tests: [
    { input: 'a', output: 'Left', hidden: false },
    { input: 'w', output: 'Up', hidden: true },
    { input: 's', output: 'Down', hidden: true },
    { input: 'z', output: 'Invalid key', hidden: true }
  ],
  hints: [ 'Four char cases + default.', 'This is the same single-char mapping pattern.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        char k = sc.next().charAt(0);\n        switch (k) {\n            case \'w\': System.out.println("Up"); break;\n            case \'a\': System.out.println("Left"); break;\n            case \'s\': System.out.println("Down"); break;\n            case \'d\': System.out.println("Right"); break;\n            default: System.out.println("Invalid key");\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'Game-control mapping: constants to actions with a guard default.',
    explanationHi: 'wasd mapping switch tool; baki input default.'
  },
  edgeCases: [], tags: ['switch', 'char', 'mapping']
});

q({
  id: 'java-switch-l2-01-full-calculator', title: 'Calculator with Guards', level: 2, seq: 9, type: 'coding',
  objective: 'Handle all five operators safely.', concept: 'Validation before the arithmetic: division by zero and unknown operators.',
  statement: 'Read two integers a b and one operator char (+, -, *, /, %). Print a op b (integer division /). Guards print exact text:\nb = 0 and op is / or %: Division by zero not allowed\nunknown op: Invalid operator',
  inputFormat: 'Line 1: two integers. Line 2: one character.', outputFormat: 'Result or the guard message.', constraints: '|a|,|b| <= 1000; b != 0 for valid arithmetic', complexity: 'O(1)',
  starterCode: starter("        // guard b==0 for / and %; five cases\n\n"),
  examples: [{ input: '9 2\n%', output: '1', explanation: '9 % 2 = 1.' }],
  tests: [
    { input: '9 2\n%', output: '1', hidden: false },
    { input: '7 0\n/', output: 'Division by zero not allowed', hidden: true },
    { input: '7 2\n&', output: 'Invalid operator', hidden: true },
    { input: '10 4\n/', output: '2', hidden: true }
  ],
  hints: [ 'Handle b == 0 for / and % before doing any arithmetic.', 'Unknown operator needs its own default branch.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt(), b = sc.nextInt();\n        char op = sc.next().charAt(0);\n        if ((op == \'/\' || op == \'%\') && b == 0) {\n            System.out.println("Division by zero not allowed");\n        } else if (op != \'+\' && op != \'-\' && op != \'*\' && op != \'/\' && op != \'%\') {\n            System.out.println("Invalid operator");\n        } else {\n            int res = 0;\n            switch (op) {\n                case \'+\': res = a + b; break;\n                case \'-\': res = a - b; break;\n                case \'*\': res = a * b; break;\n                case \'/\': res = a / b; break;\n                case \'%\': res = a % b; break;\n            }\n            System.out.println(res);\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'Real calculators validate inputs first — a guard for the zero-divisor, a whitelist check for the operator, then a clean switch for valid math.',
    explanationHi: 'Pehle guards (zero divide, unknown op); phir pavement switch par safai se math.'
  },
  edgeCases: [], tags: ['switch', 'validation', 'calculator']
});

q({
  id: 'java-switch-l2-02-month-season',
  title: 'Month to Season',
  level: 2,
  seq: 10,
  type: 'coding',
  objective: 'Group many constants into seasons.',
  concept: 'Twelve cases stack into four season bodies; default rejects bad input.',
  statement: 'Read a month number. Print the season (Indian school-calendar style):\nWinter: 12, 1, 2\nSummer: 3, 4, 5\nMonsoon: 6, 7, 8\nAutumn: 9, 10, 11\nOutside 1-12: Invalid month',
  inputFormat: 'One integer.', outputFormat: 'Season name or Invalid month.', constraints: 'any int', complexity: 'O(1)',
  starterCode: starter('        // 12 cases into 4 groups\n\n'),
  examples: [{ input: '7', output: 'Monsoon', explanation: 'July = monsoon.' }],
  tests: [
    { input: '7', output: 'Monsoon', hidden: false },
    { input: '1', output: 'Winter', hidden: true },
    { input: '10', output: 'Autumn', hidden: true },
    { input: '0', output: 'Invalid month', hidden: true }
  ],
  hints: [ 'Stack the three month labels of each season, then share one println inside the group.', 'default handles 0, 13, etc.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int m = sc.nextInt();\n        switch (m) {\n            case 12: case 1: case 2:\n                System.out.println("Winter"); break;\n            case 3: case 4: case 5:\n                System.out.println("Summer"); break;\n            case 6: case 7: case 8:\n                System.out.println("Monsoon"); break;\n            case 9: case 10: case 11:\n                System.out.println("Autumn"); break;\n            default:\n                System.out.println("Invalid month");\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'Grouped cases compress twelve mappings into four bodies — the fall-through stack is a feature when used deliberately.',
    explanationHi: 'Case stack karke grouping: 12 months → 4 seasons.'
  },
  edgeCases: [], tags: ['switch', 'grouped-case', 'mapping']
});

q({
  id: 'java-switch-l2-03-atm-menu', title: 'ATM Machine', level: 2, seq: 11, type: 'coding',
  objective: 'Simulate a menu on fixed state.', concept: 'Switch alters a balance variable per operation.',
  statement: 'An ATM starts with Rs 5000. Read the choice:\n1 Check Balance -> Balance: 5000\n2 Deposit 500 -> Balance: 5500\n3 Withdraw 1000 -> Balance: 4000\n4 Exit -> Bye\nother -> Invalid choice',
  inputFormat: 'One integer.', outputFormat: 'The matching line.', constraints: 'any int', complexity: 'O(1)',
  starterCode: starter('        // balance = 5000; switch alters/prints it\n\n'),
  examples: [{ input: '2', output: 'Balance: 5500', explanation: 'Deposit adds 500.' }],
  tests: [
    { input: '2', output: 'Balance: 5500', hidden: false },
    { input: '1', output: 'Balance: 5000', hidden: true },
    { input: '3', output: 'Balance: 4000', hidden: true },
    { input: '9', output: 'Invalid choice', hidden: true }
  ],
  hints: [ 'Keep one balance variable updated inside cases 2 and 3; print after the switch or inside each case.', 'Case 4 prints Bye only.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int balance = 5000;\n        int ch = sc.nextInt();\n        switch (ch) {\n            case 1: break; // itself prints nothing; handled below\n            case 2: balance += 500; break;\n            case 3: balance -= 1000; break;\n            case 4: System.out.println("Bye"); return;\n            default: System.out.println("Invalid choice"); return;\n        }\n        System.out.println("Balance: " + balance);\n        sc.close();\n    }\n}',
    explanationEn: 'State lives in one variable; each case mutates it, and the single print at the bottom reports the new state. Early returns stop invalid paths cleanly.',
    explanationHi: 'Ek balance variable; case me change; neeche ek print. return se jaldi exit.'
  },
  edgeCases: [], tags: ['switch', 'menu', 'state']
});

q({
  id: 'java-switch-l2-04-command-word', title: 'Command Words', level: 2, seq: 12, type: 'coding',
  objective: 'Switch on a String (Java 7+).', concept: 'switch works on String equality against literals.',
  statement: 'Read one command word and print the action:\nstart -> Starting\nstop -> Stopped\npause -> Paused\nresume -> Resumed\nanything else -> Unknown command',
  inputFormat: 'One word.', outputFormat: 'The action or Unknown command.', constraints: 'lowercase words', complexity: 'O(1)',
  starterCode: starter('        // switch (word) works on Strings\n\n'),
  examples: [{ input: 'pause', output: 'Paused', explanation: 'String case match.' }],
  tests: [
    { input: 'pause', output: 'Paused', hidden: false },
    { input: 'start', output: 'Starting', hidden: true },
    { input: 'fly', output: 'Unknown command', hidden: true }
  ],
  hints: [ 'switch (cmd) where cmd was read with next().', 'String cases are quoted literals like "start".' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String cmd = sc.next();\n        switch (cmd) {\n            case "start": System.out.println("Starting"); break;\n            case "stop": System.out.println("Stopped"); break;\n            case "pause": System.out.println("Paused"); break;\n            case "resume": System.out.println("Resumed"); break;\n            default: System.out.println("Unknown command");\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'Strings are legal switch selectors since Java 7; they compare using equals semantics against each literal.',
    explanationHi: 'Java 7 se String par switch chalta hai.'
  },
  edgeCases: [], tags: ['switch', 'string']
});

q({
  id: 'java-switch-l2-05-month-days', title: 'How Many Days', level: 2, seq: 13, type: 'coding',
  objective: 'Count calendar days per month.', concept: 'Grouped cases: 31, 30 and 28-day months.',
  statement: 'Read a month number and print its days (non-leap year):\n31 days: 1,3,5,7,8,10,12\n30 days: 4,6,9,11\n28 days: 2\noutside 1-12: Invalid month\nFormat: Days: <n> (or the invalid line).',
  inputFormat: 'One integer.', outputFormat: 'Days: <n> or Invalid month.', constraints: 'any int', complexity: 'O(1)',
  starterCode: starter('        // group months by day counts\n\n'),
  examples: [{ input: '11', output: 'Days: 30', explanation: 'November has 30 days.' }],
  tests: [
    { input: '11', output: 'Days: 30', hidden: false },
    { input: '2', output: 'Days: 28', hidden: true },
    { input: '12', output: 'Days: 31', hidden: true },
    { input: '13', output: 'Invalid month', hidden: true }
  ],
  hints: [ 'Three stacked groups: seven 31-day labels, four 30-day labels, one 28.', 'A int result variable set in each group, printed once after the switch, keeps it tidy.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int m = sc.nextInt();\n        int days;\n        switch (m) {\n            case 1: case 3: case 5: case 7: case 8: case 10: case 12:\n                days = 31; break;\n            case 4: case 6: case 9: case 11:\n                days = 30; break;\n            case 2:\n                days = 28; break;\n            default:\n                System.out.println("Invalid month");\n                return;\n        }\n        System.out.println("Days: " + days);\n        sc.close();\n    }\n}',
    explanationEn: 'The seven/four/one grouping mirrors the calendar exactly; setting one variable avoids seven near-duplicate prints.',
    explanationHi: '7/4/1 grouping; ek variable me days, ek jagah print.'
  },
  edgeCases: [], tags: ['switch', 'calendar', 'grouped-case']
});

q({
  id: 'java-switch-l2-06-currency-desk', title: 'Currency Desk', level: 2, seq: 14, type: 'coding',
  objective: 'Combine choice, two rates and an amount.', concept: 'Switch multiplies using fixed integer rates.',
  statement: 'A desk converts to INR at fixed rates: 1 USD = 83, 1 EUR = 90, 1 GBP = 105. Read the currency code (integer: 1 USD, 2 EUR, 3 GBP) and amount (integer). Print: INR: <amount * rate>. Unknown code: Invalid code.',
  inputFormat: 'Line 1: code (integer). Line 2: amount (integer).', outputFormat: 'INR: <n> or Invalid code.', constraints: 'amount 0-1000000', complexity: 'O(1)',
  starterCode: starter('        // read code and amount; switch multiplies\n\n'),
  examples: [{ input: '1\n50', output: 'INR: 4150', explanation: '50 * 83.' }],
  tests: [
    { input: '1\n50', output: 'INR: 4150', hidden: false },
    { input: '2\n10', output: 'INR: 900', hidden: true },
    { input: '3\n3', output: 'INR: 315', hidden: true },
    { input: '7\n10', output: 'Invalid code', hidden: true }
  ],
  hints: [ 'Read both values first; the switch only decides the rate.', 'rate * amount in one println (watch the ordering of input lines).' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int code = sc.nextInt();\n        long amount = sc.nextLong();\n        long rate;\n        switch (code) {\n            case 1: rate = 83; break;\n            case 2: rate = 90; break;\n            case 3: rate = 105; break;\n            default:\n                System.out.println("Invalid code");\n                return;\n        }\n        System.out.println("INR: " + (rate * amount));\n        sc.close();\n    }\n}',
    explanationEn: 'Separation of concerns: input parsing, then a small decision, then one computation with the chosen rate.',
    explanationHi: 'Pehle code se rate chunav, phir multiplication.'
  },
  edgeCases: [], tags: ['switch', 'menu', 'money']
});

q({
  id: 'java-switch-l2-07-status-codes', title: 'Web Status Codes', level: 2, seq: 15, type: 'coding',
  objective: 'Explain HTTP-style codes.', concept: 'Real-world integer code mapping with an unknown bucket.',
  statement: 'Read a status code and print:\n200 -> OK\n201 -> Created\n400 -> Bad Request\n401 -> Unauthorized\n404 -> Not Found\n500 -> Server Error\nother -> Unknown\nFormat: Status: <text> (e.g. Status: OK).',
  inputFormat: 'One integer.', outputFormat: 'Status: <text>.', constraints: 'any int', complexity: 'O(1)',
  starterCode: starter('        // six cases + default\n\n'),
  examples: [{ input: '404', output: 'Status: Not Found', explanation: 'Classic missing page.' }],
  tests: [
    { input: '404', output: 'Status: Not Found', hidden: false },
    { input: '200', output: 'Status: OK', hidden: true },
    { input: '500', output: 'Status: Server Error', hidden: true },
    { input: '600', output: 'Status: Unknown', hidden: true }
  ],
  hints: [ 'Six constants, one default.', 'Print the fixed prefix Status: every time — keep the format exact.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int code = sc.nextInt();\n        String text;\n        switch (code) {\n            case 200: text = "OK"; break;\n            case 201: text = "Created"; break;\n            case 400: text = "Bad Request"; break;\n            case 401: text = "Unauthorized"; break;\n            case 404: text = "Not Found"; break;\n            case 500: text = "Server Error"; break;\n            default: text = "Unknown";\n        }\n        System.out.println("Status: " + text);\n        sc.close();\n    }\n}',
    explanationEn: 'Selecting a value per case into one variable, then a single formatted print — a step up from printing inside each case.',
    explanationHi: 'Har case sirf value deta hai; ek jagah formatted print.'
  },
  edgeCases: [], tags: ['switch', 'mapping', 'real-world']
});

q({
  id: 'java-switch-l3-01-grade-points', title: 'GPA Points Tally', level: 3, seq: 16, type: 'coding',
  objective: 'Accumulate points through repeated switch evaluation.', concept: 'Loop over grade chars; a switch per char feeds a sum.',
  statement: 'Grades carry points: A=10, B=8, C=6, D=4, F=0. Read three grades (single uppercase letters, space-separated on one line). If any grade is not A/B/C/D/F, print Invalid grade only. Otherwise print GPA: <sum of points>.',
  inputFormat: 'One line: three letters.', outputFormat: 'GPA: <n> or Invalid grade.', constraints: 'exactly 3 tokens', complexity: 'O(1)',
  starterCode: starter('        // loop 3 times, switch per grade, sum points\n\n'),
  examples: [{ input: 'A B C', output: 'GPA: 24', explanation: '10 + 8 + 6.' }],
  tests: [
    { input: 'A B C', output: 'GPA: 24', hidden: false },
    { input: 'A A A', output: 'GPA: 30', hidden: true },
    { input: 'F F F', output: 'GPA: 0', hidden: true },
    { input: 'A B X', output: 'Invalid grade', hidden: true }
  ],
  hints: [ 'Validate everything first or track an invalid flag before printing anything.', 'Sum inside the loop using the switch\'s assigned points.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int total = 0;\n        boolean bad = false;\n        for (int i = 0; i < 3; i++) {\n            char g = sc.next().charAt(0);\n            switch (g) {\n                case \'A\': total += 10; break;\n                case \'B\': total += 8; break;\n                case \'C\': total += 6; break;\n                case \'D\': total += 4; break;\n                case \'F\': break;\n                default: bad = true;\n            }\n        }\n        System.out.println(bad ? "Invalid grade" : "GPA: " + total);\n        sc.close();\n    }\n}',
    explanationEn: 'The loop replays the switch per grade and the sum accumulates across calls — composition of iteration and selection.',
    explanationHi: 'Loop me switch chalakar points jodo; koi bhi galat grade flag kar do.'
  },
  edgeCases: [], tags: ['switch', 'loop', 'accumulation']
});

q({
  id: 'java-switch-l3-02-word-interpreter', title: 'Word Interpreter', level: 3, seq: 17, type: 'coding',
  objective: 'Operate on words with full guard rails.', concept: 'String switch plus arithmetic guards in one program.',
  statement: 'Read two integers and a command word (add, sub, mul, div, mod). Print the integer result. Guards print exact text:\ndiv or mod with second number 0: Division by zero not allowed\nunknown word: Unknown op',
  inputFormat: 'Line 1: two integers. Line 2: one word.', outputFormat: 'Result or guard message.', constraints: '|a|,|b| <= 10000', complexity: 'O(1)',
  starterCode: starter('        // guards first, then String switch\n\n'),
  examples: [{ input: '10 3\nmod', output: '1', explanation: '10 % 3 = 1.' }],
  tests: [
    { input: '10 3\nmod', output: '1', hidden: false },
    { input: '10 0\ndiv', output: 'Division by zero not allowed', hidden: true },
    { input: '10 3\nxyz', output: 'Unknown op', hidden: true },
    { input: '10 3\nMul', output: 'Unknown op', hidden: true }
  ],
  hints: [ 'The commands are exact lowercase words — Mul must be rejected.', 'Zero-guard only applies to div and mod.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt(), b = sc.nextInt();\n        String op = sc.next();\n        if ((op.equals("div") || op.equals("mod")) && b == 0) {\n            System.out.println("Division by zero not allowed");\n        } else if (!op.equals("add") && !op.equals("sub") && !op.equals("mul") && !op.equals("div") && !op.equals("mod")) {\n            System.out.println("Unknown op");\n        } else {\n            int res = 0;\n            switch (op) {\n                case "add": res = a + b; break;\n                case "sub": res = a - b; break;\n                case "mul": res = a * b; break;\n                case "div": res = a / b; break;\n                case "mod": res = a % b; break;\n            }\n            System.out.println(res);\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'A production-shaped mini interpreter: guards for the dangerous and unknown paths, then a switch executes the valid operations.',
    explanationHi: 'Guards (zero, unknown-word) pehle; phir String switch — poora chhota interpreter.'
  },
  edgeCases: [], tags: ['switch', 'string', 'validation']
});

q({
  id: 'java-switch-l3-03-day-of-date', title: 'Day of a Date (Zeller)', level: 3, seq: 18, type: 'coding',
  objective: 'Feed computed values into a switch.', concept: "Zeller's congruence produces an index 0-6; switch prints the weekday.",
  statement: 'Read a date (year month day, all integers, Gregorian, year 1900-2100) and print the weekday name (Monday..Sunday) using Zeller\'s congruence:\nif month is 1 or 2 use month += 12 and year -= 1\nK = year % 100, J = year / 100\nh = (day + 13*(month+1)/5 + K + K/4 + J/4 + 5*J) % 7\nh: 0 Saturday, 1 Sunday, 2 Monday, 3 Tuesday, 4 Wednesday, 5 Thursday, 6 Friday',
  inputFormat: 'One line: year month day.', outputFormat: 'The weekday name.', constraints: 'valid Gregorian dates', complexity: 'O(1)',
  starterCode: starter('        // adjust month/year, compute h, switch on h\n\n'),
  examples: [{ input: '2024 1 1', output: 'Monday', explanation: '1 Jan 2024 was a Monday.' }],
  tests: [
    { input: '2024 1 1', output: 'Monday', hidden: false },
    { input: '2023 8 15', output: 'Tuesday', hidden: true },
    { input: '1947 8 15', output: 'Friday', hidden: true },
    { input: '2000 5 15', output: 'Monday', hidden: true }
  ],
  hints: [ 'Shift January and February to months 13/14 of the previous year (and year -= 1) before computing.', 'Compute K, J, then h; the switch maps 0-6 to the seven names.', 'Integer divisions are intentional.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int y = sc.nextInt(), m = sc.nextInt(), d = sc.nextInt();\n        if (m < 3) { m += 12; y--; }\n        int K = y % 100;\n        int J = y / 100;\n        int h = (d + 13 * (m + 1) / 5 + K + K / 4 + J / 4 + 5 * J) % 7;\n        String name;\n        switch (h) {\n            case 0: name = "Saturday"; break;\n            case 1: name = "Sunday"; break;\n            case 2: name = "Monday"; break;\n            case 3: name = "Tuesday"; break;\n            case 4: name = "Wednesday"; break;\n            case 5: name = "Thursday"; break;\n            default: name = "Friday";\n        }\n        System.out.println(name);\n        sc.close();\n    }\n}',
    explanationEn: "Zeller's congruence reduces any date to one of seven buckets; the switch turns the bucket number into a human-readable weekday.",
    explanationHi: "Zeller formula se h (0-6) nikalta hai; switch naam print karta hai."
  },
  edgeCases: [], tags: ['switch', 'math', 'dates']
});

q({
  id: 'java-switch-l3-04-holiday-calendar', title: 'Holiday Calendar', level: 3, seq: 19, type: 'coding',
  objective: 'Nest decisions inside switch cases.', concept: 'switch(month) with per-case day checks for fixed holidays.',
  statement: 'Read month and day (both valid: month 1-12, day 1-31). Print the holiday if the date is one of:\n1/1 New Year, 1/26 Republic Day, 8/15 Independence Day, 10/2 Gandhi Jayanti, 12/25 Christmas\nOtherwise print Normal day.',
  inputFormat: 'Line 1: month. Line 2: day.', outputFormat: 'Holiday: <name> or Normal day.', constraints: 'valid month/day pairs', complexity: 'O(1)',
  starterCode: starter('        // switch (month) with inner day checks\n\n'),
  examples: [{ input: '1\n26', output: 'Holiday: Republic Day', explanation: 'Fixed national holiday.' }],
  tests: [
    { input: '1\n26', output: 'Holiday: Republic Day', hidden: false },
    { input: '12\n25', output: 'Holiday: Christmas', hidden: true },
    { input: '8\n15', output: 'Holiday: Independence Day', hidden: true },
    { input: '7\n4', output: 'Normal day', hidden: true }
  ],
  hints: [ 'Only months 1, 8, 10, 12 can carry a listed holiday; other months skip straight to Normal day.', 'Inside a month case, one if compares the day to the fixed date.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int m = sc.nextInt(), d = sc.nextInt();\n        String out = "Normal day";\n        switch (m) {\n            case 1: if (d == 1) out = "Holiday: New Year"; else if (d == 26) out = "Holiday: Republic Day"; break;\n            case 8: if (d == 15) out = "Holiday: Independence Day"; break;\n            case 10: if (d == 2) out = "Holiday: Gandhi Jayanti"; break;\n            case 12: if (d == 25) out = "Holiday: Christmas"; break;\n        }\n        System.out.println(out);\n        sc.close();\n    }\n}',
    explanationEn: 'A two-level decision: switch narrows to the month, an if inside refines to the exact day. The default result stays "Normal day".',
    explanationHi: 'Switch se month chuno, andar if se exact day; default "Normal day".'
  },
  edgeCases: [], tags: ['switch', 'nested-if', 'calendar']
});

q({
  id: 'java-switch-l3-05-command-tokens', title: 'Command Token Runner', level: 3, seq: 20, type: 'coding',
  objective: 'Drive a loop with switch per token.', concept: 'Split a line into tokens; loop; a String switch decides the action; stop halts early.',
  statement: 'Read one line of lowercase command tokens (run, walk, stop). Process left to right: run prints R, walk prints W, stop halts all processing immediately. Print all collected letters on one line separated by single spaces (the line may be empty if stop comes first).',
  inputFormat: 'One line of tokens.', outputFormat: 'One line of letters (possibly empty).', constraints: '1-20 tokens; only run/walk/stop', complexity: 'O(n)',
  starterCode: starter('        // split line, loop, switch per token, join\n\n'),
  examples: [{ input: 'run walk run stop run', output: 'R W R', explanation: 'stop halts before the final run.' }],
  tests: [
    { input: 'run walk run stop run', output: 'R W R', hidden: false },
    { input: 'walk walk', output: 'W W', hidden: true },
    { input: 'stop run run', output: '', hidden: true },
    { input: 'run run run', output: 'R R R', hidden: true }
  ],
  hints: [ 'Build the output in a StringBuilder, appending a space before each new letter (not after).', 'stop must break the loop without appending anything.', 'trim() the line before split("\\\\s+") so padding whitespace cannot create empty tokens.' ],
  solution: {
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String[] tokens = sc.nextLine().trim().split("\\\\s+");\n        StringBuilder out = new StringBuilder();\n        for (String t : tokens) {\n            if (t.equals("stop")) break;\n            if (t.equals("run")) {\n                if (out.length() > 0) out.append(\' \');\n                out.append(\'R\');\n            } else if (t.equals("walk")) {\n                if (out.length() > 0) out.append(\' \');\n                out.append(\'W\');\n            }\n        }\n        System.out.println(out.toString());\n        sc.close();\n    }\n}',
    explanationEn: 'Token loop with three behaviours: append a mapped letter (with separator logic), stop on "stop", and ignore anything else — the String switch pattern in its most common shape.',
    explanationHi: 'Loop + String switch: run→R, walk→W, stop par loop toot jata hai. Output single spaces ke saath.'
  },
  edgeCases: [], tags: ['switch', 'loop', 'tokens']
});

/* ---------- emit ---------- */
const data = {
  language: 'java',
  topic: { id: 'java-switch', name: 'Switch', description: 'switch on int and String, grouped cases, menu programs, guard rails, and computation feeding selection.', sort_order: 6 },
  questions
};
const out = path.join(__dirname, '..', 'java', 'switch.json');
fs.writeFileSync(out, JSON.stringify(data, null, 1));
const counts = {};
questions.forEach((x) => { counts[x.level] = (counts[x.level] || 0) + 1; });
console.log('WROTE', out, '| questions:', questions.length, '| by level:', JSON.stringify(counts));
