'use strict';
/* cpp-switch specs — C++ topic 5 of 14 (20 q: L1 x8, L2 x7, L3 x5).
   Duplicate check vs java/switch (Day by Number, Vowel by switch, Mini
   Calculator, Weekday or Weekend, Grade Comment, Traffic Light, Canteen
   Order, Key Press Direction, Calculator with Guards, Month to Season, ATM
   Machine, Command Words, How Many Days, Currency Desk, Web Status Codes,
   GPA Points Tally, Word Interpreter, Day of a Date, Holiday Calendar,
   Command Token Runner). Python has no switch statement. Fresh C++ SWITCH
   tasks: roman numerals, grouped quarter cases, chess points, planet names,
   unit prefixes, single-letter Morse, bracket grouping, digit words, phone
   keypad groups, first-letter command dispatch (std::string cannot be
   switched in C++14), ASCII control names, a two-event state machine,
   nested menu switches, card suits, score buckets, deliberate fallthrough
   discounts, scoped enum switches, day-of-year fallthrough, Morse words and
   a vowel census. Code strings use endl so no backslash escapes are needed. */

module.exports = {
  language: 'cpp',
  topic: {
    id: 'cpp-switch',
    name: 'Switch Statements',
    description: 'C++ switch statements: case labels, break, default, grouped cases, intentional fallthrough, nested switches, scoped enum switches and combining switch with loops.',
    sort_order: 5,
  },
  questions: [
    {
      id: 'cpp-switch-l1-01-roman-numerals',
      title: 'Roman Numerals 1-5',
      level: 1,
      seq: 1,
      type: 'coding',
      objective: 'Map five integer cases to strings with switch.',
      concept: 'Each case label is a constant expression; break ends the switch arm.',
      statement: `Read n from 1 to 5. Print its Roman numeral:
Roman: <numeral>

Print Invalid for any other input.`,
      inputFormat: 'One integer.',
      outputFormat: 'One Roman: line.',
      constraints: '-1000 <= n <= 1000',
      complexity: 'O(1)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: switch (n) with cases 1-5 and a default */`,
      examples: [
        { input: '4', output: 'Roman: IV', explanation: 'Four is written IV.' },
      ],
      tests: [
        { input: '1', output: 'Roman: I', hidden: false },
        { input: '4', output: 'Roman: IV', hidden: true },
        { input: '5', output: 'Roman: V', hidden: true },
        { input: '9', output: 'Roman: Invalid', hidden: true },
      ],
      hints: [
        `Switch on the integer and give each value its own case.`,
        `Every case needs a break or it falls into the next one.`,
        `Use default for everything outside 1-5.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    switch (n) {
        case 1: cout << "Roman: I" << endl; break;
        case 2: cout << "Roman: II" << endl; break;
        case 3: cout << "Roman: III" << endl; break;
        case 4: cout << "Roman: IV" << endl; break;
        case 5: cout << "Roman: V" << endl; break;
        default: cout << "Roman: Invalid" << endl; break;
    }

    return 0;
}
`,
        explanationEn: 'A switch is a clean fit for a fixed set of small integer choices.',
        explanationHi: 'fixed integer choices ke liye switch saaf fit hai.',
      },
      edgeCases: [],
      tags: ['cpp', 'switch'],
    },
    {
      id: 'cpp-switch-l1-02-month-quarter',
      title: 'Month Quarter',
      level: 1,
      seq: 2,
      type: 'coding',
      objective: 'Group several case labels under one action.',
      concept: 'Stacked case labels share a single body when no break separates them.',
      statement: `Read a month number 1-12. Print its quarter:
Quarter: Q1, Q2, Q3 or Q4

Print Invalid for any other month.`,
      inputFormat: 'One integer.',
      outputFormat: 'One Quarter: line.',
      constraints: '-1000 <= month <= 1000',
      complexity: 'O(1)',
      starterBody: `    int month;
    cin >> month;

    /* TODO: group cases 1-3, 4-6, 7-9, 10-12 */`,
      examples: [
        { input: '5', output: 'Quarter: Q2', explanation: 'May is the fifth month, in the second quarter.' },
      ],
      tests: [
        { input: '2', output: 'Quarter: Q1', hidden: false },
        { input: '5', output: 'Quarter: Q2', hidden: true },
        { input: '9', output: 'Quarter: Q3', hidden: true },
        { input: '12', output: 'Quarter: Q4', hidden: true },
        { input: '0', output: 'Quarter: Invalid', hidden: true },
      ],
      hints: [
        `List three case labels in a row before the output statement.`,
        `Only the last grouped label needs a break.`,
        `Use default for months outside 1-12.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int month;
    cin >> month;

    switch (month) {
        case 1:
        case 2:
        case 3:
            cout << "Quarter: Q1" << endl;
            break;
        case 4:
        case 5:
        case 6:
            cout << "Quarter: Q2" << endl;
            break;
        case 7:
        case 8:
        case 9:
            cout << "Quarter: Q3" << endl;
            break;
        case 10:
        case 11:
        case 12:
            cout << "Quarter: Q4" << endl;
            break;
        default:
            cout << "Quarter: Invalid" << endl;
            break;
    }

    return 0;
}
`,
        explanationEn: 'Grouped labels are the switch way to express set membership without OR chains.',
        explanationHi: 'grouped labels switch me OR chain ke bina membership batate.',
      },
      edgeCases: [],
      tags: ['cpp', 'switch'],
    },
    {
      id: 'cpp-switch-l1-03-chess-piece-points',
      title: 'Chess Piece Points',
      level: 1,
      seq: 3,
      type: 'coding',
      objective: 'Switch on a char and share a case body.',
      concept: 'char case labels are integer constants written as character literals.',
      statement: `Read one uppercase chess piece letter: K, Q, R, B, N or P. Print its point value:
Points: <value>

Values: K 0, Q 9, R 5, B 3, N 3, P 1. Print Invalid for anything else.`,
      inputFormat: 'One character.',
      outputFormat: 'One Points: line.',
      constraints: 'Any uppercase letter',
      complexity: 'O(1)',
      starterBody: `    char piece;
    cin >> piece;

    /* TODO: switch on piece; B and N share value 3 */`,
      examples: [
        { input: 'R', output: 'Points: 5', explanation: 'A rook is worth five points.' },
      ],
      tests: [
        { input: 'Q', output: 'Points: 9', hidden: false },
        { input: 'R', output: 'Points: 5', hidden: true },
        { input: 'N', output: 'Points: 3', hidden: true },
        { input: 'P', output: 'Points: 1', hidden: true },
        { input: 'X', output: 'Points: Invalid', hidden: true },
      ],
      hints: [
        `Use character literals such as 'K' in case labels.`,
        `Stack case 'B' and case 'N' to share one body.`,
        `The king is worth 0 because losing it ends the game.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    char piece;
    cin >> piece;

    switch (piece) {
        case 'K': cout << "Points: 0" << endl; break;
        case 'Q': cout << "Points: 9" << endl; break;
        case 'R': cout << "Points: 5" << endl; break;
        case 'B':
        case 'N':
            cout << "Points: 3" << endl;
            break;
        case 'P': cout << "Points: 1" << endl; break;
        default: cout << "Points: Invalid" << endl; break;
    }

    return 0;
}
`,
        explanationEn: 'Switch handles characters directly because char is an integer type.',
        explanationHi: 'char integer type hai; isliye switch direct handle karta.',
      },
      edgeCases: [],
      tags: ['cpp', 'switch', 'char'],
    },
    {
      id: 'cpp-switch-l1-04-planet-name',
      title: 'Planet Name',
      level: 1,
      seq: 4,
      type: 'coding',
      objective: 'Map a small ordered range to names.',
      concept: 'A dense set of small integers is a natural switch input.',
      statement: `Read a planet number 1-8. Print:
Planet: <name>

1 Mercury, 2 Venus, 3 Earth, 4 Mars, 5 Jupiter, 6 Saturn, 7 Uranus, 8 Neptune. Print Invalid otherwise.`,
      inputFormat: 'One integer.',
      outputFormat: 'One Planet: line.',
      constraints: '-1000 <= n <= 1000',
      complexity: 'O(1)',
      starterBody: `    int n;
    cin >> n;

    /* TODO: switch (n) cases 1-8; default Invalid */`,
      examples: [
        { input: '3', output: 'Planet: Earth', explanation: 'Earth is the third planet from the Sun.' },
      ],
      tests: [
        { input: '3', output: 'Planet: Earth', hidden: false },
        { input: '1', output: 'Planet: Mercury', hidden: true },
        { input: '8', output: 'Planet: Neptune', hidden: true },
        { input: '9', output: 'Planet: Invalid', hidden: true },
      ],
      hints: [
        `One case per planet keeps the mapping explicit.`,
        `Remember the break after each output.`,
        `Anything outside 1-8 hits default.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    switch (n) {
        case 1: cout << "Planet: Mercury" << endl; break;
        case 2: cout << "Planet: Venus" << endl; break;
        case 3: cout << "Planet: Earth" << endl; break;
        case 4: cout << "Planet: Mars" << endl; break;
        case 5: cout << "Planet: Jupiter" << endl; break;
        case 6: cout << "Planet: Saturn" << endl; break;
        case 7: cout << "Planet: Uranus" << endl; break;
        case 8: cout << "Planet: Neptune" << endl; break;
        default: cout << "Planet: Invalid" << endl; break;
    }

    return 0;
}
`,
        explanationEn: 'The explicit table is easier to audit than arithmetic on the index.',
        explanationHi: 'explicit table index arithmetic se audit karna aasan.',
      },
      edgeCases: [],
      tags: ['cpp', 'switch'],
    },
    {
      id: 'cpp-switch-l1-05-unit-prefix',
      title: 'Unit Prefix',
      level: 1,
      seq: 5,
      type: 'coding',
      objective: 'Switch on SI prefix characters.',
      concept: 'A char switch can map symbols directly to numeric multipliers.',
      statement: `Read one SI prefix character and print its multiplier:
Multiplier: <value>

k = 1000, M = 1000000, G = 1000000000. Print Unknown for any other character.`,
      inputFormat: 'One character.',
      outputFormat: 'One Multiplier: line.',
      constraints: 'Any non-space character',
      complexity: 'O(1)',
      starterBody: `    char prefix;
    cin >> prefix;

    /* TODO: switch on 'k', 'M', 'G'; default Unknown */`,
      examples: [
        { input: 'M', output: 'Multiplier: 1000000', explanation: 'Mega means one million.' },
      ],
      tests: [
        { input: 'k', output: 'Multiplier: 1000', hidden: false },
        { input: 'M', output: 'Multiplier: 1000000', hidden: true },
        { input: 'G', output: 'Multiplier: 1000000000', hidden: true },
        { input: 'T', output: 'Multiplier: Unknown', hidden: true },
      ],
      hints: [
        `Case labels are case-sensitive: 'k' and 'K' are different.`,
        `Print the full integer multiplier.`,
        `default handles prefixes this program does not know.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    char prefix;
    cin >> prefix;

    switch (prefix) {
        case 'k': cout << "Multiplier: 1000" << endl; break;
        case 'M': cout << "Multiplier: 1000000" << endl; break;
        case 'G': cout << "Multiplier: 1000000000" << endl; break;
        default: cout << "Multiplier: Unknown" << endl; break;
    }

    return 0;
}
`,
        explanationEn: 'Switch is case-sensitive here, which matches SI prefix conventions.',
        explanationHi: 'switch case-sensitive hai; SI prefixes me yahi chahiye.',
      },
      edgeCases: [],
      tags: ['cpp', 'switch', 'char'],
    },
    {
      id: 'cpp-switch-l1-06-morse-letter',
      title: 'Morse Single Letter',
      level: 1,
      seq: 6,
      type: 'coding',
      objective: 'Map characters to short strings.',
      concept: 'String literals can be printed from any switch case.',
      statement: `Read one uppercase letter A, B or C. Print its Morse code:
Morse: <code>

A = .-, B = -..., C = -.-. Print Morse: ? for anything else.`,
      inputFormat: 'One uppercase letter.',
      outputFormat: 'One Morse: line.',
      constraints: 'A-Z',
      complexity: 'O(1)',
      starterBody: `    char letter;
    cin >> letter;

    /* TODO: cases 'A', 'B', 'C'; default ? */`,
      examples: [
        { input: 'B', output: 'Morse: -...', explanation: 'B is dash dot dot dot.' },
      ],
      tests: [
        { input: 'A', output: 'Morse: .-', hidden: false },
        { input: 'B', output: 'Morse: -...', hidden: true },
        { input: 'C', output: 'Morse: -.-.', hidden: true },
        { input: 'D', output: 'Morse: ?', hidden: true },
      ],
      hints: [
        `Each case prints its own code string.`,
        `Dot and dash are ordinary characters inside a string literal.`,
        `Only A, B and C are supported by this exercise.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    char letter;
    cin >> letter;

    switch (letter) {
        case 'A': cout << "Morse: .-" << endl; break;
        case 'B': cout << "Morse: -..." << endl; break;
        case 'C': cout << "Morse: -.-." << endl; break;
        default: cout << "Morse: ?" << endl; break;
    }

    return 0;
}
`,
        explanationEn: 'Short lookup tables are a natural use of switch.',
        explanationHi: 'chhoti lookup tables switch ka natural use hain.',
      },
      edgeCases: [],
      tags: ['cpp', 'switch', 'char'],
    },
    {
      id: 'cpp-switch-l1-07-bracket-type',
      title: 'Bracket Type',
      level: 1,
      seq: 7,
      type: 'coding',
      objective: 'Group opening and closing brackets separately.',
      concept: 'Stacked case labels can group all opening symbols and all closing symbols.',
      statement: `Read one bracket character. Print:
Bracket: Open   for ( [ {
Bracket: Close  for ) ] }
Bracket: Other  for anything else`,
      inputFormat: 'One character.',
      outputFormat: 'One Bracket: line.',
      constraints: 'Any non-space character',
      complexity: 'O(1)',
      starterBody: `    char c;
    cin >> c;

    /* TODO: group opening brackets and closing brackets */`,
      examples: [
        { input: ']', output: 'Bracket: Close', explanation: 'A square closing bracket closes a group.' },
      ],
      tests: [
        { input: '(', output: 'Bracket: Open', hidden: false },
        { input: ')', output: 'Bracket: Close', hidden: true },
        { input: ']', output: 'Bracket: Close', hidden: true },
        { input: 'x', output: 'Bracket: Other', hidden: true },
      ],
      hints: [
        `Use one group of cases for (, [ and {.`,
        `Use a second group for ), ] and }.`,
        `Character literals with brackets need single quotes.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    char c;
    cin >> c;

    switch (c) {
        case '(':
        case '[':
        case '{':
            cout << "Bracket: Open" << endl;
            break;
        case ')':
        case ']':
        case '}':
            cout << "Bracket: Close" << endl;
            break;
        default:
            cout << "Bracket: Other" << endl;
            break;
    }

    return 0;
}
`,
        explanationEn: 'Grouping cases keeps the two sets symmetrical and easy to extend.',
        explanationHi: 'cases group karne se dono sets symmetrical rehte.',
      },
      edgeCases: [],
      tags: ['cpp', 'switch', 'char'],
    },
    {
      id: 'cpp-switch-l1-08-digit-word',
      title: 'Digit Word',
      level: 1,
      seq: 8,
      type: 'coding',
      objective: 'Switch on digit characters.',
      concept: 'Digit characters have contiguous codes, but switch still needs each case label.',
      statement: `Read one digit character 0-9. Print its English word:
Word: <word>

Print Word: Invalid for any other character.`,
      inputFormat: 'One character.',
      outputFormat: 'One Word: line.',
      constraints: 'Any non-space character',
      complexity: 'O(1)',
      starterBody: `    char digit;
    cin >> digit;

    /* TODO: switch on '0' through '9' */`,
      examples: [
        { input: '7', output: 'Word: Seven', explanation: 'Seven is the word for the digit 7.' },
      ],
      tests: [
        { input: '0', output: 'Word: Zero', hidden: false },
        { input: '7', output: 'Word: Seven', hidden: true },
        { input: '9', output: 'Word: Nine', hidden: true },
        { input: 'x', output: 'Word: Invalid', hidden: true },
      ],
      hints: [
        `Read the digit as a char, not as an int.`,
        `Case labels look like '0', '1' and so on.`,
        `A missing case reaches default, which prints Invalid.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    char digit;
    cin >> digit;

    switch (digit) {
        case '0': cout << "Word: Zero" << endl; break;
        case '1': cout << "Word: One" << endl; break;
        case '2': cout << "Word: Two" << endl; break;
        case '3': cout << "Word: Three" << endl; break;
        case '4': cout << "Word: Four" << endl; break;
        case '5': cout << "Word: Five" << endl; break;
        case '6': cout << "Word: Six" << endl; break;
        case '7': cout << "Word: Seven" << endl; break;
        case '8': cout << "Word: Eight" << endl; break;
        case '9': cout << "Word: Nine" << endl; break;
        default: cout << "Word: Invalid" << endl; break;
    }

    return 0;
}
`,
        explanationEn: 'The char version avoids any conversion arithmetic, but requires ten labels.',
        explanationHi: 'char version conversion arithmetic bachata, par das labels chahiye.',
      },
      edgeCases: [],
      tags: ['cpp', 'switch', 'char'],
    },
    {
      id: 'cpp-switch-l2-01-phone-keypad',
      title: 'Phone Keypad',
      level: 2,
      seq: 9,
      type: 'coding',
      objective: 'Map digits to grouped letter sets.',
      concept: 'Classic keypad groups share a case body for each digit.',
      statement: `Read a keypad digit 2-9. Print its letters:
Letters: ABC

2 ABC, 3 DEF, 4 GHI, 5 JKL, 6 MNO, 7 PQRS, 8 TUV, 9 WXYZ. Print Invalid otherwise.`,
      inputFormat: 'One integer.',
      outputFormat: 'One Letters: line.',
      constraints: '-1000 <= digit <= 1000',
      complexity: 'O(1)',
      starterBody: `    int digit;
    cin >> digit;

    /* TODO: switch 2-9; default Invalid */`,
      examples: [
        { input: '7', output: 'Letters: PQRS', explanation: 'The seven key carries four letters.' },
      ],
      tests: [
        { input: '2', output: 'Letters: ABC', hidden: false },
        { input: '7', output: 'Letters: PQRS', hidden: true },
        { input: '9', output: 'Letters: WXYZ', hidden: true },
        { input: '1', output: 'Letters: Invalid', hidden: true },
      ],
      hints: [
        `The letters are always uppercase and in alphabetical order.`,
        `Keys 7 and 9 have four letters; the rest have three.`,
        `Digit 1 is not a letter key in this model.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int digit;
    cin >> digit;

    switch (digit) {
        case 2: cout << "Letters: ABC" << endl; break;
        case 3: cout << "Letters: DEF" << endl; break;
        case 4: cout << "Letters: GHI" << endl; break;
        case 5: cout << "Letters: JKL" << endl; break;
        case 6: cout << "Letters: MNO" << endl; break;
        case 7: cout << "Letters: PQRS" << endl; break;
        case 8: cout << "Letters: TUV" << endl; break;
        case 9: cout << "Letters: WXYZ" << endl; break;
        default: cout << "Letters: Invalid" << endl; break;
    }

    return 0;
}
`,
        explanationEn: 'A keypad map is a compact lookup table with one arm per key.',
        explanationHi: 'keypad map chhota lookup table hai; har key ka ek arm.',
      },
      edgeCases: [],
      tags: ['cpp', 'switch'],
    },
    {
      id: 'cpp-switch-l2-02-command-first-letter',
      title: 'Command First Letter',
      level: 2,
      seq: 10,
      type: 'coding',
      objective: 'Dispatch on the first character of a string.',
      concept: 'C++14 switch cannot take std::string, so dispatch on cmd[0] and treat it as a prefix command.',
      statement: `Read a command word. Use the first character to print:
Command: GO      for words starting with g
Command: STOP    for words starting with s
Command: PAUSE   for words starting with p
Command: QUIT    for words starting with q
Command: UNKNOWN for anything else

C++14 cannot switch directly on a std::string; switch on cmd[0] instead.`,
      inputFormat: 'One lowercase word.',
      outputFormat: 'One Command: line.',
      constraints: '1-20 lowercase letters',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string cmd;
    cin >> cmd;

    /* TODO: switch (cmd[0]) with cases g, s, p, q */

    return 0;
}
`,
      examples: [
        { input: 'pause', output: 'Command: PAUSE', explanation: 'The first letter p selects the pause command.' },
      ],
      tests: [
        { input: 'go', output: 'Command: GO', hidden: false },
        { input: 'stop', output: 'Command: STOP', hidden: true },
        { input: 'pause', output: 'Command: PAUSE', hidden: true },
        { input: 'quit', output: 'Command: QUIT', hidden: true },
        { input: 'halt', output: 'Command: UNKNOWN', hidden: true },
      ],
      hints: [
        `cmd[0] is a char, which switch accepts.`,
        `Use lowercase character literals in the cases.`,
        `This is prefix dispatch, not full string validation.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string cmd;
    cin >> cmd;

    switch (cmd[0]) {
        case 'g': cout << "Command: GO" << endl; break;
        case 's': cout << "Command: STOP" << endl; break;
        case 'p': cout << "Command: PAUSE" << endl; break;
        case 'q': cout << "Command: QUIT" << endl; break;
        default: cout << "Command: UNKNOWN" << endl; break;
    }

    return 0;
}
`,
        explanationEn: 'Real parsers dispatch on a first letter and then compare the full token to avoid collisions.',
        explanationHi: 'real parsers pehle letter par dispatch karke pura token compare karte.',
      },
      edgeCases: [],
      tags: ['cpp', 'switch', 'strings'],
    },
    {
      id: 'cpp-switch-l2-03-ascii-controls',
      title: 'ASCII Control Names',
      level: 2,
      seq: 11,
      type: 'coding',
      objective: 'Switch on integer control codes.',
      concept: 'Control characters are just small integer codes, so switch can name them.',
      statement: `Read an integer character code. Print:
Name: BEL  for 7
Name: BS   for 8
Name: TAB  for 9
Name: LF   for 10
Name: CR   for 13
Name: ?    for anything else`,
      inputFormat: 'One integer.',
      outputFormat: 'One Name: line.',
      constraints: '0 <= code <= 127',
      complexity: 'O(1)',
      starterBody: `    int code;
    cin >> code;

    /* TODO: switch on 7, 8, 9, 10, 13; default ? */`,
      examples: [
        { input: '9', output: 'Name: TAB', explanation: 'Code 9 is the horizontal tab character.' },
      ],
      tests: [
        { input: '7', output: 'Name: BEL', hidden: false },
        { input: '9', output: 'Name: TAB', hidden: true },
        { input: '10', output: 'Name: LF', hidden: true },
        { input: '13', output: 'Name: CR', hidden: true },
        { input: '1', output: 'Name: ?', hidden: true },
      ],
      hints: [
        `These are plain integer case labels.`,
        `BEL is 7, BS is 8, TAB is 9, LF is 10 and CR is 13.`,
        `The default case prints a question mark.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int code;
    cin >> code;

    switch (code) {
        case 7: cout << "Name: BEL" << endl; break;
        case 8: cout << "Name: BS" << endl; break;
        case 9: cout << "Name: TAB" << endl; break;
        case 10: cout << "Name: LF" << endl; break;
        case 13: cout << "Name: CR" << endl; break;
        default: cout << "Name: ?" << endl; break;
    }

    return 0;
}
`,
        explanationEn: 'Naming raw codes makes terminal output much easier to debug.',
        explanationHi: 'raw codes ko naam dene se terminal debugging aasan hoti.',
      },
      edgeCases: [],
      tags: ['cpp', 'switch', 'ascii'],
    },
    {
      id: 'cpp-switch-l2-04-state-machine',
      title: 'State Machine',
      level: 2,
      seq: 12,
      type: 'coding',
      objective: 'Implement a two-character state transition table.',
      concept: 'A switch on the state with a nested switch on the event enumerates transitions explicitly.',
      statement: `Read a state character and an event character.

State I (idle): event a -> RUNNING, event b -> IDLE
State R (running): event a -> RUNNING, event b -> DONE
State D (done): any event -> DONE

Print State: RUNNING, State: IDLE, State: DONE or State: INVALID.`,
      inputFormat: 'Two characters separated by a space.',
      outputFormat: 'One State: line.',
      constraints: 'state in I, R, D; event in a, b',
      complexity: 'O(1)',
      starterBody: `    char state, event;
    cin >> state >> event;

    /* TODO: outer switch on state, inner switch on event */`,
      examples: [
        { input: 'I a', output: 'State: RUNNING', explanation: 'Starting from idle with event a starts the machine.' },
      ],
      tests: [
        { input: 'I a', output: 'State: RUNNING', hidden: false },
        { input: 'I b', output: 'State: IDLE', hidden: true },
        { input: 'R b', output: 'State: DONE', hidden: true },
        { input: 'D a', output: 'State: DONE', hidden: true },
        { input: 'X a', output: 'State: INVALID', hidden: true },
      ],
      hints: [
        `Switch on the state first.`,
        `Inside each state arm, switch on the event.`,
        `The done state ignores the event and always prints DONE.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    char state, event;
    cin >> state >> event;

    switch (state) {
        case 'I':
            switch (event) {
                case 'a': cout << "State: RUNNING" << endl; break;
                case 'b': cout << "State: IDLE" << endl; break;
                default: cout << "State: INVALID" << endl; break;
            }
            break;
        case 'R':
            switch (event) {
                case 'a': cout << "State: RUNNING" << endl; break;
                case 'b': cout << "State: DONE" << endl; break;
                default: cout << "State: INVALID" << endl; break;
            }
            break;
        case 'D':
            cout << "State: DONE" << endl;
            break;
        default:
            cout << "State: INVALID" << endl;
            break;
    }

    return 0;
}
`,
        explanationEn: 'Nested switches keep the transition table readable and exhaustive.',
        explanationHi: 'nested switch transition table ko readable aur exhaustive rakhte.',
      },
      edgeCases: [],
      tags: ['cpp', 'switch', 'state'],
    },
    {
      id: 'cpp-switch-l2-05-nested-menu',
      title: 'Nested Menu',
      level: 2,
      seq: 13,
      type: 'coding',
      objective: 'Use nested switch statements for two-level choices.',
      concept: 'The outer switch selects a category; the inner switch selects an item.',
      statement: `Read a category and an item number.

Category 1 drinks: 1 Tea, 2 Coffee
Category 2 snacks: 1 Samosa, 2 Sandwich

Print Item: <name>, or Item: Invalid.`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'One Item: line.',
      constraints: '-1000 <= values <= 1000',
      complexity: 'O(1)',
      starterBody: `    int category, item;
    cin >> category >> item;

    /* TODO: outer switch categories, inner switch items */`,
      examples: [
        { input: '1 2', output: 'Item: Coffee', explanation: 'Category one, item two is coffee.' },
      ],
      tests: [
        { input: '1 1', output: 'Item: Tea', hidden: false },
        { input: '1 2', output: 'Item: Coffee', hidden: true },
        { input: '2 1', output: 'Item: Samosa', hidden: true },
        { input: '2 2', output: 'Item: Sandwich', hidden: true },
        { input: '3 1', output: 'Item: Invalid', hidden: true },
      ],
      hints: [
        `Each category arm contains its own switch on item.`,
        `Break out of the inner switch and then the outer arm.`,
        `An unknown category goes to the outer default.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int category, item;
    cin >> category >> item;

    switch (category) {
        case 1:
            switch (item) {
                case 1: cout << "Item: Tea" << endl; break;
                case 2: cout << "Item: Coffee" << endl; break;
                default: cout << "Item: Invalid" << endl; break;
            }
            break;
        case 2:
            switch (item) {
                case 1: cout << "Item: Samosa" << endl; break;
                case 2: cout << "Item: Sandwich" << endl; break;
                default: cout << "Item: Invalid" << endl; break;
            }
            break;
        default:
            cout << "Item: Invalid" << endl;
            break;
    }

    return 0;
}
`,
        explanationEn: 'Two-level menus map naturally to nested switches, one level per choice.',
        explanationHi: 'two-level menus nested switch se natural map hote.',
      },
      edgeCases: [],
      tags: ['cpp', 'switch', 'menu'],
    },
    {
      id: 'cpp-switch-l2-06-card-suit',
      title: 'Card Suit',
      level: 2,
      seq: 14,
      type: 'coding',
      objective: 'Map suit initials to full names.',
      concept: 'A char switch gives an explicit, readable lookup.',
      statement: `Read one uppercase suit letter and print its name:
Suit: Hearts    for H
Suit: Diamonds  for D
Suit: Clubs     for C
Suit: Spades    for S
Suit: Invalid   for anything else`,
      inputFormat: 'One character.',
      outputFormat: 'One Suit: line.',
      constraints: 'Any uppercase letter',
      complexity: 'O(1)',
      starterBody: `    char suit;
    cin >> suit;

    /* TODO: switch on H, D, C, S */

    /* Remember the break after each suit. */`,
      examples: [
        { input: 'C', output: 'Suit: Clubs', explanation: 'C is clubs.' },
      ],
      tests: [
        { input: 'H', output: 'Suit: Hearts', hidden: false },
        { input: 'D', output: 'Suit: Diamonds', hidden: true },
        { input: 'C', output: 'Suit: Clubs', hidden: true },
        { input: 'X', output: 'Suit: Invalid', hidden: true },
      ],
      hints: [
        `Use uppercase character literals in the cases.`,
        `Each suit name is printed with the Suit: prefix.`,
        `The default arm handles unknown initials.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    char suit;
    cin >> suit;

    switch (suit) {
        case 'H': cout << "Suit: Hearts" << endl; break;
        case 'D': cout << "Suit: Diamonds" << endl; break;
        case 'C': cout << "Suit: Clubs" << endl; break;
        case 'S': cout << "Suit: Spades" << endl; break;
        default: cout << "Suit: Invalid" << endl; break;
    }

    return 0;
}
`,
        explanationEn: 'A four-entry lookup is clearer as a switch than as parallel arrays.',
        explanationHi: 'chaar entry lookup switch me parallel arrays se saaf hai.',
      },
      edgeCases: [],
      tags: ['cpp', 'switch', 'char'],
    },
    {
      id: 'cpp-switch-l2-07-score-bucket',
      title: 'Score Bucket',
      level: 2,
      seq: 15,
      type: 'coding',
      objective: 'Switch on a computed bucket.',
      concept: 'Integer division by ten turns a score range into a small set of case labels.',
      statement: `Read a score 0-100. Bucket it with score / 10 and print:
Grade: A for 90-100
Grade: B for 80-89
Grade: C for 70-79
Grade: D for 60-69
Grade: F for 0-59`,
      inputFormat: 'One integer.',
      outputFormat: 'One Grade: line.',
      constraints: '0 <= score <= 100',
      complexity: 'O(1)',
      starterBody: `    int score;
    cin >> score;

    /* TODO: switch (score / 10); cases 10 and 9 print A */`,
      examples: [
        { input: '85', output: 'Grade: B', explanation: 'Eighty-five divides to bucket eight.' },
      ],
      tests: [
        { input: '95', output: 'Grade: A', hidden: false },
        { input: '100', output: 'Grade: A', hidden: true },
        { input: '85', output: 'Grade: B', hidden: true },
        { input: '72', output: 'Grade: C', hidden: true },
        { input: '60', output: 'Grade: D', hidden: true },
        { input: '42', output: 'Grade: F', hidden: true },
      ],
      hints: [
        `score / 10 maps 90-99 to 9 and 100 to 10.`,
        `Share the A arm between cases 10 and 9.`,
        `Scores below 60 reach the default F arm.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int score;
    cin >> score;

    switch (score / 10) {
        case 10:
        case 9:
            cout << "Grade: A" << endl;
            break;
        case 8: cout << "Grade: B" << endl; break;
        case 7: cout << "Grade: C" << endl; break;
        case 6: cout << "Grade: D" << endl; break;
        default: cout << "Grade: F" << endl; break;
    }

    return 0;
}
`,
        explanationEn: 'Bucketing with division is a common switch idiom for ranges.',
        explanationHi: 'division se bucketing ranges ke liye common switch idiom hai.',
      },
      edgeCases: [],
      tags: ['cpp', 'switch'],
    },
    {
      id: 'cpp-switch-l3-01-fallthrough-discounts',
      title: 'Fallthrough Discounts',
      level: 3,
      seq: 16,
      type: 'coding',
      objective: 'Use intentional fallthrough to accumulate tier discounts.',
      concept: 'Without break, control falls into lower tiers; this builds a cumulative discount.',
      statement: `Read a discount tier (1-3) and a price. Discounts are cumulative:
tier 1 gives 10 percent
tier 2 adds 5 percent
tier 3 adds 2 percent

Use intentional switch fallthrough and print the final price with two decimals:
Final: <value>

An invalid tier gets no discount.`,
      inputFormat: 'An integer tier and a double price.',
      outputFormat: 'One Final: line.',
      constraints: '|price| <= 1000000; tier can be any integer',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int tier;
    double price;
    cin >> tier >> price;

    /* TODO: fallthrough switch to accumulate the discount */

    return 0;
}
`,
      examples: [
        { input: '2 100', output: 'Final: 85.00', explanation: 'Tier two gets ten plus five percent off.' },
      ],
      tests: [
        { input: '1 100', output: 'Final: 90.00', hidden: false },
        { input: '2 100', output: 'Final: 85.00', hidden: true },
        { input: '3 100', output: 'Final: 83.00', hidden: true },
        { input: '4 100', output: 'Final: 100.00', hidden: true },
        { input: '2 250', output: 'Final: 212.50', hidden: true },
      ],
      hints: [
        `Start at the highest tier and fall down through every lower tier.`,
        `Put the break only after the tier-one discount.`,
        `Multiply the price by 1 minus the accumulated discount.`,
      ],
      solution: {
        code: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int tier;
    double price;
    cin >> tier >> price;

    double discount = 0.0;
    switch (tier) {
        case 3: discount += 0.02;
        case 2: discount += 0.05;
        case 1: discount += 0.10; break;
        default: discount = 0.0; break;
    }

    double finalPrice = price * (1.0 - discount);

    cout << fixed << setprecision(2);
    cout << "Final: " << finalPrice << endl;

    return 0;
}
`,
        explanationEn: 'This is one of the few places where omitting break is the intended design.',
        explanationHi: 'yeh un gine-chune jagahon me hai jahan break chhodna hi design hai.',
      },
      edgeCases: [],
      tags: ['cpp', 'switch', 'fallthrough'],
    },
    {
      id: 'cpp-switch-l3-02-scoped-enum-switch',
      title: 'Scoped Enum Switch',
      level: 3,
      seq: 17,
      type: 'coding',
      objective: 'Switch on an enum class value.',
      concept: 'enum class is scoped and strongly typed; case labels must use the scoped enumerator names.',
      statement: `Define enum class Priority { LOW, MEDIUM, HIGH }.

Read 0, 1 or 2 and map it to LOW, MEDIUM or HIGH. Switch on the enum and print:
Priority: Low, Priority: Medium or Priority: High`,
      inputFormat: 'One integer 0-2.',
      outputFormat: 'One Priority: line.',
      constraints: '0 <= n <= 2',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define enum class Priority here */

int main() {
    int n;
    cin >> n;

    /* TODO: map 0-2 to Priority values, switch and print */

    return 0;
}
`,
      examples: [
        { input: '1', output: 'Priority: Medium', explanation: 'One maps to MEDIUM.' },
      ],
      tests: [
        { input: '0', output: 'Priority: Low', hidden: false },
        { input: '1', output: 'Priority: Medium', hidden: true },
        { input: '2', output: 'Priority: High', hidden: true },
      ],
      hints: [
        `Use Priority::LOW, Priority::MEDIUM and Priority::HIGH in case labels.`,
        `An enum class does not convert to int implicitly.`,
        `Map the input with an if chain or a small helper.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

enum class Priority { LOW, MEDIUM, HIGH };

int main() {
    int n;
    cin >> n;

    Priority priority = Priority::LOW;
    if (n == 1) {
        priority = Priority::MEDIUM;
    } else if (n == 2) {
        priority = Priority::HIGH;
    }

    switch (priority) {
        case Priority::LOW: cout << "Priority: Low" << endl; break;
        case Priority::MEDIUM: cout << "Priority: Medium" << endl; break;
        case Priority::HIGH: cout << "Priority: High" << endl; break;
    }

    return 0;
}
`,
        explanationEn: 'Scoped enumerators keep switch cases unambiguous and type-safe.',
        explanationHi: 'scoped enumerators switch cases ko unambiguous aur type-safe rakhte.',
      },
      edgeCases: [],
      tags: ['cpp', 'switch', 'enum'],
    },
    {
      id: 'cpp-switch-l3-03-day-of-year-fallthrough',
      title: 'Day Of Year Fallthrough',
      level: 3,
      seq: 18,
      type: 'coding',
      objective: 'Accumulate month lengths with fallthrough.',
      concept: 'Falling from the given month down through January adds every preceding month length in one pass.',
      statement: `Read day, month and a leap flag (0 or 1). Compute the day of the year:
DayOfYear: <value>

Use switch fallthrough to add the lengths of all months before the given month. February has 29 days when the leap flag is 1, otherwise 28.`,
      inputFormat: 'Three integers: day month leapFlag.',
      outputFormat: 'One DayOfYear: line.',
      constraints: '1 <= month <= 12; valid day for that month',
      complexity: 'O(1)',
      starterBody: `    int day, month, leap;
    cin >> day >> month >> leap;

    /* TODO: start total at day; fall through from month down to 2 */`,
      examples: [
        { input: '15 8 1', output: 'DayOfYear: 228', explanation: 'August 15 is day 228 in a leap year.' },
      ],
      tests: [
        { input: '1 1 0', output: 'DayOfYear: 1', hidden: false },
        { input: '31 12 1', output: 'DayOfYear: 366', hidden: true },
        { input: '1 3 0', output: 'DayOfYear: 60', hidden: true },
        { input: '15 8 1', output: 'DayOfYear: 228', hidden: true },
      ],
      hints: [
        `Start total at day and add previous months.`,
        `Falling from case 3 adds February and then January.`,
        `Case 3 uses the leap flag; all higher months are fixed.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

int main() {
    int day, month, leap;
    cin >> day >> month >> leap;

    int total = day;
    switch (month) {
        case 12: total += 30;
        case 11: total += 31;
        case 10: total += 30;
        case 9: total += 31;
        case 8: total += 31;
        case 7: total += 30;
        case 6: total += 31;
        case 5: total += 30;
        case 4: total += 31;
        case 3: total += (leap == 1 ? 29 : 28);
        case 2: total += 31;
        case 1: break;
    }

    cout << "DayOfYear: " << total << endl;

    return 0;
}
`,
        explanationEn: 'The fallthrough order mirrors the calendar backwards, which keeps each addition obvious.',
        explanationHi: 'fallthrough ka order calendar ulta follow karta; har addition obvious rehta.',
      },
      edgeCases: [],
      tags: ['cpp', 'switch', 'fallthrough', 'dates'],
    },
    {
      id: 'cpp-switch-l3-04-morse-word',
      title: 'Morse Word',
      level: 3,
      seq: 19,
      type: 'coding',
      objective: 'Combine a loop with a switch lookup.',
      concept: 'Each character of the word is translated by switch, then the codes are joined with spaces.',
      statement: `Read a three-letter uppercase word. Translate every letter to Morse code with a switch and print the codes separated by single spaces:
Morse: <code1> <code2> <code3>

Example: SOS prints ... --- ...`,
      inputFormat: 'One three-letter uppercase word.',
      outputFormat: 'One Morse: line.',
      constraints: 'Exactly three letters A-Z',
      complexity: 'O(word length)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string word;
    cin >> word;

    string output;
    /* TODO: loop over the word; switch each letter to its Morse code */

    cout << "Morse: " << output << endl;

    return 0;
}
`,
      examples: [
        { input: 'SOS', output: 'Morse: ... --- ...', explanation: 'S is three dots, O is three dashes.' },
      ],
      tests: [
        { input: 'SOS', output: 'Morse: ... --- ...', hidden: false },
        { input: 'HELP', output: 'Morse: .... . .-.. .--.', hidden: true },
        { input: 'ABC', output: 'Morse: .- -... -.-.', hidden: true },
        { input: 'XYZ', output: 'Morse: -..- -.-- --..', hidden: true },
      ],
      hints: [
        `Translate one character per loop iteration.`,
        `Append a space before every code except the first.`,
        `The switch is the lookup table; the loop handles the word.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string word;
    cin >> word;

    string output;
    for (size_t i = 0; i < word.size(); ++i) {
        string code;
        switch (word[i]) {
            case 'A': code = ".-"; break;
            case 'B': code = "-..."; break;
            case 'C': code = "-.-."; break;
            case 'D': code = "-.."; break;
            case 'E': code = "."; break;
            case 'F': code = "..-."; break;
            case 'G': code = "--."; break;
            case 'H': code = "...."; break;
            case 'I': code = ".."; break;
            case 'J': code = ".---"; break;
            case 'K': code = "-.-"; break;
            case 'L': code = ".-.."; break;
            case 'M': code = "--"; break;
            case 'N': code = "-."; break;
            case 'O': code = "---"; break;
            case 'P': code = ".--."; break;
            case 'Q': code = "--.-"; break;
            case 'R': code = ".-."; break;
            case 'S': code = "..."; break;
            case 'T': code = "-"; break;
            case 'U': code = "..-"; break;
            case 'V': code = "...-"; break;
            case 'W': code = ".--"; break;
            case 'X': code = "-..-"; break;
            case 'Y': code = "-.--"; break;
            case 'Z': code = "--.."; break;
            default: code = "?"; break;
        }

        if (i > 0) {
            output += " ";
        }
        output += code;
    }

    cout << "Morse: " << output << endl;

    return 0;
}
`,
        explanationEn: 'A loop combined with switch separates the repeated action from the per-letter mapping.',
        explanationHi: 'loop plus switch repeated action aur per-letter mapping alag rakhte.',
      },
      edgeCases: [],
      tags: ['cpp', 'switch', 'strings'],
    },
    {
      id: 'cpp-switch-l3-05-vowel-census',
      title: 'Vowel Census',
      level: 3,
      seq: 20,
      type: 'coding',
      objective: 'Count matches with switch inside a loop.',
      concept: 'Stacked vowel cases increment one counter; default ignores consonants.',
      statement: `Read one lowercase word. Count its vowels with a switch inside a loop:
Vowels: <count>

Only a, e, i, o and u count.`,
      inputFormat: 'One lowercase word.',
      outputFormat: 'One Vowels: line.',
      constraints: '1-50 lowercase letters',
      complexity: 'O(word length)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string word;
    cin >> word;

    int count = 0;
    /* TODO: loop over the word and switch on each char */

    cout << "Vowels: " << count << endl;

    return 0;
}
`,
      examples: [
        { input: 'hello', output: 'Vowels: 2', explanation: 'The e and o are the only vowels.' },
      ],
      tests: [
        { input: 'hello', output: 'Vowels: 2', hidden: false },
        { input: 'rhythm', output: 'Vowels: 0', hidden: true },
        { input: 'queue', output: 'Vowels: 4', hidden: true },
        { input: 'apple', output: 'Vowels: 2', hidden: true },
      ],
      hints: [
        `Stack the five vowel cases above one increment.`,
        `The default case does nothing, so it can simply break.`,
        `Do not count y; this exercise uses the five classic vowels.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string word;
    cin >> word;

    int count = 0;
    for (size_t i = 0; i < word.size(); ++i) {
        switch (word[i]) {
            case 'a':
            case 'e':
            case 'i':
            case 'o':
            case 'u':
                count++;
                break;
            default:
                break;
        }
    }

    cout << "Vowels: " << count << endl;

    return 0;
}
`,
        explanationEn: 'The grouped vowel cases make the definition of a vowel explicit in one place.',
        explanationHi: 'grouped vowel cases vowel ki definition ek jagah explicit rakhte.',
      },
      edgeCases: [],
      tags: ['cpp', 'switch', 'strings'],
    },
  ],
};
