'use strict';
/* cpp-conditionals specs — C++ topic 4 of 14 (20 q: L1 x8, L2 x7, L3 x5).
   Duplicate check vs java/conditionals (Sign Checker, Result Gate, Adult or
   Minor, Bigger Number, Grade Ladder, One-Shot FizzBuzz, Tallest of Three,
   Temperature Band, Leap Year, Triangle or Not, Electricity Bill, Shipping
   Bands, Income Tax, Password Strength, Hour Greeting, BMI Category,
   Quadratic Nature, Taxi Fare, Triangle by Angles, Scholarship Engine) and
   python/conditionals (Sign Of N, Pass Or Fail, Adult Or Child, One Digit,
   Same Last Letter, Bigger Of Two, Free Entry, Upper/Lower Letter, Grade
   Band, Leap Year, Triangle Kind, Product Sign, Largest Of Three, Fare Tier,
   Two Digit Range, Leap And Parity, Root Nature, BMI, Discount Code, Both Or
   Out). Fresh C++ CONDITIONAL tasks: guarded division, quadrants and axes,
   character classes, exactly-one XOR, weekends with validation, vowels,
   sorted-trio checks, the conditional operator common type, century labels,
   interval overlap, 12-hour to 24-hour conversion, a case-sensitive login
   gate, angle types, positive-count classification, braced dangling-else
   classification, calendar date validity, retest eligibility, rock paper
   scissors, zodiac signs and dropping the lowest score. */

module.exports = {
  language: 'cpp',
  topic: {
    id: 'cpp-conditionals',
    name: 'Conditionals',
    description: 'C++ decision making: if/else chains, nested conditions, boolean operators, validation ranges, the conditional operator and its common type, braces and dangling else, compound eligibility rules and exhaustive classification.',
    sort_order: 4,
  },
  questions: [
    {
      id: 'cpp-conditionals-l1-01-safe-division',
      title: 'Safe Division',
      level: 1,
      seq: 1,
      type: 'coding',
      objective: 'Guard a division against a zero divisor.',
      concept: 'Check b == 0 before dividing; only the safe branch performs the division.',
      statement: `Read two integers a and b. If b is zero print:
Cannot divide by zero
Otherwise print the quotient with two decimals:
Quotient: <value>`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'One guard line or one Quotient line.',
      constraints: '-1000 <= a, b <= 1000',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int a, b;
    cin >> a >> b;

    /* TODO: if (b == 0) guard; else fixed 2 quotient */

    return 0;
}
`,
      examples: [
        { input: '7 2', output: 'Quotient: 3.50', explanation: 'Seven halves is three point five.' },
      ],
      tests: [
        { input: '7 2', output: 'Quotient: 3.50', hidden: false },
        { input: '10 4', output: 'Quotient: 2.50', hidden: true },
        { input: '-9 3', output: 'Quotient: -3.00', hidden: true },
        { input: '5 0', output: 'Cannot divide by zero', hidden: true },
      ],
      hints: [
        'Test the divisor before computing the division.',
        'Cast with 1.0 or use double for the quotient.',
        'fixed with setprecision(2) gives two decimals.',
      ],
      solution: {
        code: '#include <iostream>\n#include <iomanip>\nusing namespace std;\n\nint main() {\n    int a, b;\n    cin >> a >> b;\n\n    if (b == 0) {\n        cout << "Cannot divide by zero\\n";\n    } else {\n        double quotient = static_cast<double>(a) / b;\n        cout << fixed << setprecision(2);\n        cout << "Quotient: " << quotient << "\\n";\n    }\n\n    return 0;\n}\n',
        explanationEn: 'The guard prevents undefined behaviour and gives the user a clear message.',
        explanationHi: 'guard undefined behaviour rokta aur saaf message deta.',
      },
      edgeCases: [],
      tags: ['cpp', 'conditionals'],
    },
    {
      id: 'cpp-conditionals-l1-02-quadrant',
      title: 'Quadrant Finder',
      level: 1,
      seq: 2,
      type: 'coding',
      objective: 'Classify a point with nested conditions.',
      concept: 'Check axis cases before the four quadrants; the sign of each coordinate decides the quadrant.',
      statement: `Read coordinates x and y. Print:
Quadrant I, II, III or IV
X-axis, Y-axis or Origin

Use the usual math convention: Quadrant I has both coordinates positive.`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'One classification line.',
      constraints: '-1000 <= x, y <= 1000',
      complexity: 'O(1)',
      starterBody: `    int x, y;
    cin >> x >> y;

    /* TODO: origin and axis cases first, then quadrants */
`,
      examples: [
        { input: '3 4', output: 'Quadrant I', explanation: 'Both coordinates are positive.' },
      ],
      tests: [
        { input: '3 4', output: 'Quadrant I', hidden: false },
        { input: '-3 4', output: 'Quadrant II', hidden: true },
        { input: '-3 -4', output: 'Quadrant III', hidden: true },
        { input: '3 -4', output: 'Quadrant IV', hidden: true },
        { input: '0 5', output: 'Y-axis', hidden: true },
        { input: '0 0', output: 'Origin', hidden: true },
      ],
      hints: [
        'Handle x == 0 and y == 0 before the quadrant tests.',
        'Quadrant II has x negative and y positive.',
        'Quadrant IV has x positive and y negative.',
      ],
      solution: {
        code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int x, y;\n    cin >> x >> y;\n\n    if (x == 0 && y == 0) {\n        cout << "Origin\\n";\n    } else if (x == 0) {\n        cout << "Y-axis\\n";\n    } else if (y == 0) {\n        cout << "X-axis\\n";\n    } else if (x > 0 && y > 0) {\n        cout << "Quadrant I\\n";\n    } else if (x < 0 && y > 0) {\n        cout << "Quadrant II\\n";\n    } else if (x < 0 && y < 0) {\n        cout << "Quadrant III\\n";\n    } else {\n        cout << "Quadrant IV\\n";\n    }\n\n    return 0;\n}\n',
        explanationEn: 'Ordering the special cases first avoids misclassifying points on an axis.',
        explanationHi: 'special cases pehle se axis wale points galat classify nahi hote.',
      },
      edgeCases: [],
      tags: ['cpp', 'conditionals'],
    },
    {
      id: 'cpp-conditionals-l1-03-character-class',
      title: 'Character Class',
      level: 1,
      seq: 3,
      type: 'coding',
      objective: 'Classify a char by its code range.',
      concept: 'Digits, uppercase letters and lowercase letters occupy separate contiguous ASCII ranges.',
      statement: `Read one character. Print its class:
Digit
Uppercase
Lowercase
Other`,
      inputFormat: 'One non-space character.',
      outputFormat: 'One class word.',
      constraints: 'Any printable non-space character',
      complexity: 'O(1)',
      starterBody: `    char c;
    cin >> c;

    /* TODO: if chains for digit, uppercase, lowercase, else other */
`,
      examples: [
        { input: '7', output: 'Digit', explanation: 'Characters zero through nine are digits.' },
      ],
      tests: [
        { input: '7', output: 'Digit', hidden: false },
        { input: 'A', output: 'Uppercase', hidden: true },
        { input: 'z', output: 'Lowercase', hidden: true },
        { input: '?', output: 'Other', hidden: true },
      ],
      hints: [
        'Use c >= \'0\' && c <= \'9\' for digits.',
        'Uppercase and lowercase are separate ranges.',
        'Anything outside all ranges is Other.',
      ],
      solution: {
        code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    char c;\n    cin >> c;\n\n    if (c >= \'0\' && c <= \'9\') {\n        cout << "Digit\\n";\n    } else if (c >= \'A\' && c <= \'Z\') {\n        cout << "Uppercase\\n";\n    } else if (c >= \'a\' && c <= \'z\') {\n        cout << "Lowercase\\n";\n    } else {\n        cout << "Other\\n";\n    }\n\n    return 0;\n}\n',
        explanationEn: 'The order of the range checks is a matter of clarity here because the ranges are disjoint.',
        explanationHi: 'ranges alag hain; isliye order sirf clarity ke liye.',
      },
      edgeCases: [],
      tags: ['cpp', 'conditionals', 'char'],
    },
    {
      id: 'cpp-conditionals-l1-04-exactly-one',
      title: 'Exactly One',
      level: 1,
      seq: 4,
      type: 'coding',
      objective: 'Express exclusive-or with comparisons.',
      concept: 'Two flags are different exactly when (a != 0) and (b != 0) differ.',
      statement: `Read two integers a and b, each 0 or 1. Print:
Exactly one: true/false

true means exactly one of them is 1.`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'One Exactly one line.',
      constraints: 'a, b in {0, 1}',
      complexity: 'O(1)',
      starterBody: `    int a, b;
    cin >> a >> b;

    /* TODO: bool one = (a != 0) != (b != 0); print boolalpha */
`,
      examples: [
        { input: '1 0', output: 'Exactly one: true', explanation: 'Only the first flag is set.' },
      ],
      tests: [
        { input: '1 0', output: 'Exactly one: true', hidden: false },
        { input: '0 1', output: 'Exactly one: true', hidden: true },
        { input: '1 1', output: 'Exactly one: false', hidden: true },
        { input: '0 0', output: 'Exactly one: false', hidden: true },
      ],
      hints: [
        'C++ has no boolean XOR operator for bools.',
        'Comparing the two booleans with != gives exactly-one semantics.',
        'Convert each int to bool first for clarity.',
      ],
      solution: {
        code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int a, b;\n    cin >> a >> b;\n\n    bool one = (a != 0) != (b != 0);\n    cout << "Exactly one: " << boolalpha << one << "\\n";\n\n    return 0;\n}\n',
        explanationEn: 'Inequality on booleans is the cleanest exactly-one test.',
        explanationHi: 'bool par != sabse saaf exactly-one test.',
      },
      edgeCases: [],
      tags: ['cpp', 'conditionals', 'boolean'],
    },
    {
      id: 'cpp-conditionals-l1-05-weekend-check',
      title: 'Weekend Check',
      level: 1,
      seq: 5,
      type: 'coding',
      objective: 'Validate a range and test membership.',
      concept: 'A valid day is 1 through 7; days 6 and 7 are the weekend.',
      statement: `Read a day number. Print:
Weekend  for 6 or 7
Weekday  for 1 through 5
Invalid  for anything else`,
      inputFormat: 'One integer.',
      outputFormat: 'One classification word.',
      constraints: '-1000 <= day <= 1000',
      complexity: 'O(1)',
      starterBody: `    int day;
    cin >> day;

    /* TODO: invalid range, then weekend or weekday */
`,
      examples: [
        { input: '6', output: 'Weekend', explanation: 'Saturday is a weekend day.' },
      ],
      tests: [
        { input: '6', output: 'Weekend', hidden: false },
        { input: '7', output: 'Weekend', hidden: true },
        { input: '3', output: 'Weekday', hidden: true },
        { input: '9', output: 'Invalid', hidden: true },
      ],
      hints: [
        'Test day < 1 || day > 7 first.',
        'Use || to combine 6 and 7.',
        'All remaining values in range are weekdays.',
      ],
      solution: {
        code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int day;\n    cin >> day;\n\n    if (day < 1 || day > 7) {\n        cout << "Invalid\\n";\n    } else if (day == 6 || day == 7) {\n        cout << "Weekend\\n";\n    } else {\n        cout << "Weekday\\n";\n    }\n\n    return 0;\n}\n',
        explanationEn: 'Validating the domain first keeps later branches simple.',
        explanationHi: 'pehle domain validate; baad ke branches simple.',
      },
      edgeCases: [],
      tags: ['cpp', 'conditionals'],
    },
    {
      id: 'cpp-conditionals-l1-06-vowel-check',
      title: 'Vowel Check',
      level: 1,
      seq: 6,
      type: 'coding',
      objective: 'Combine equality checks with OR.',
      concept: 'A lowercase vowel is one of five characters; chained OR tests membership.',
      statement: `Read one lowercase letter. Print Vowel for a, e, i, o or u; otherwise print Consonant.`,
      inputFormat: 'One lowercase letter a-z.',
      outputFormat: 'One word: Vowel or Consonant.',
      constraints: 'a <= letter <= z',
      complexity: 'O(1)',
      starterBody: `    char c;
    cin >> c;

    /* TODO: check the five vowels with || */
`,
      examples: [
        { input: 'a', output: 'Vowel', explanation: 'A is a vowel.' },
      ],
      tests: [
        { input: 'a', output: 'Vowel', hidden: false },
        { input: 'e', output: 'Vowel', hidden: true },
        { input: 'z', output: 'Consonant', hidden: true },
        { input: 'm', output: 'Consonant', hidden: true },
      ],
      hints: [
        'Use c == \'a\' || c == \'e\' || ...',
        'Do not use a range check; vowels are not contiguous.',
        'The else branch handles every consonant.',
      ],
      solution: {
        code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    char c;\n    cin >> c;\n\n    if (c == \'a\' || c == \'e\' || c == \'i\' || c == \'o\' || c == \'u\') {\n        cout << "Vowel\\n";\n    } else {\n        cout << "Consonant\\n";\n    }\n\n    return 0;\n}\n',
        explanationEn: 'Membership in a small set is easiest with explicit equality checks.',
        explanationHi: 'chhote set ke liye explicit equality checks sabse aasan.',
      },
      edgeCases: [],
      tags: ['cpp', 'conditionals', 'char'],
    },
    {
      id: 'cpp-conditionals-l1-07-sorted-trio',
      title: 'Sorted Trio',
      level: 1,
      seq: 7,
      type: 'coding',
      objective: 'Combine two ordering comparisons.',
      concept: 'Non-decreasing order needs both a <= b and b <= c.',
      statement: `Read a, b and c. Print Sorted when they are in non-decreasing order, otherwise Not sorted.

Non-decreasing allows equal neighbours.`,
      inputFormat: 'Three integers separated by spaces.',
      outputFormat: 'One Sorted/Not sorted line.',
      constraints: '-1000 <= values <= 1000',
      complexity: 'O(1)',
      starterBody: `    int a, b, c;
    cin >> a >> b >> c;

    /* TODO: if (a <= b && b <= c) */
`,
      examples: [
        { input: '1 2 3', output: 'Sorted', explanation: 'Each value is at most the next.' },
      ],
      tests: [
        { input: '1 2 3', output: 'Sorted', hidden: false },
        { input: '3 2 1', output: 'Not sorted', hidden: true },
        { input: '1 1 2', output: 'Sorted', hidden: true },
        { input: '2 1 2', output: 'Not sorted', hidden: true },
      ],
      hints: [
        'Use <= so equal neighbours still count as sorted.',
        'Both adjacent comparisons must hold.',
        'Do not compare only a and c.',
      ],
      solution: {
        code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int a, b, c;\n    cin >> a >> b >> c;\n\n    if (a <= b && b <= c) {\n        cout << "Sorted\\n";\n    } else {\n        cout << "Not sorted\\n";\n    }\n\n    return 0;\n}\n',
        explanationEn: 'Chaining with && checks every adjacent pair exactly once.',
        explanationHi: '&& se har adjacent pair ek baar check hota.',
      },
      edgeCases: [],
      tags: ['cpp', 'conditionals'],
    },
    {
      id: 'cpp-conditionals-l1-08-conditional-common-type',
      title: 'Conditional Common Type',
      level: 1,
      seq: 8,
      type: 'coding',
      objective: 'Observe the conditional operator type rule.',
      concept: 'When the two branches have different numeric types, the common type wins, so 10 becomes a double here.',
      statement: `Read a flag and a double d. Evaluate:
auto result = flag ? 10 : d;

Print it with one decimal:
Result: <value>

A nonzero flag counts as true.`,
      inputFormat: 'An integer flag and a double.',
      outputFormat: 'One Result: line.',
      constraints: '|d| <= 1000',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int flag;
    double d;
    cin >> flag >> d;

    /* TODO: auto result = flag ? 10 : d; fixed 1; print */

    return 0;
}
`,
      examples: [
        { input: '1 2.5', output: 'Result: 10.0', explanation: 'The int branch is promoted to double.' },
      ],
      tests: [
        { input: '1 2.5', output: 'Result: 10.0', hidden: false },
        { input: '0 2.5', output: 'Result: 2.5', hidden: true },
        { input: '0 7.3', output: 'Result: 7.3', hidden: true },
        { input: '1 9.9', output: 'Result: 10.0', hidden: true },
      ],
      hints: [
        'auto does not force the branch to int.',
        'The conditional operator finds a common type for both branches.',
        'int and double have common type double.',
      ],
      solution: {
        code: '#include <iostream>\n#include <iomanip>\nusing namespace std;\n\nint main() {\n    int flag;\n    double d;\n    cin >> flag >> d;\n\n    auto result = flag ? 10 : d;\n\n    cout << fixed << setprecision(1);\n    cout << "Result: " << result << "\\n";\n\n    return 0;\n}\n',
        explanationEn: 'The conditional operator does not preserve the first branch type when the branches differ.',
        explanationHi: 'branches alag type ke hain to conditional pehle branch ka type nahi rakhta.',
      },
      edgeCases: [],
      tags: ['cpp', 'conditionals', 'types'],
    },
    {
      id: 'cpp-conditionals-l2-01-century-label',
      title: 'Century Label',
      level: 2,
      seq: 9,
      type: 'coding',
      objective: 'Compute and format a century with suffix rules.',
      concept: 'Century = (year - 1) / 100 + 1; suffixes depend on the last two digits and special-case 11-13.',
      statement: `Read a year (1-9999). Print its century with the correct ordinal suffix:
Century: 21st

Years 1-100 are the 1st century, 101-200 the 2nd, and so on.`,
      inputFormat: 'One integer year.',
      outputFormat: 'One Century: line.',
      constraints: '1 <= year <= 9999',
      complexity: 'O(1)',
      starterBody: `    int year;
    cin >> year;

    /* TODO: century = (year - 1) / 100 + 1; suffix st/nd/rd/th */
`,
      examples: [
        { input: '2026', output: 'Century: 21st', explanation: '2026 falls in the twenty-first century.' },
      ],
      tests: [
        { input: '2026', output: 'Century: 21st', hidden: false },
        { input: '2000', output: 'Century: 20th', hidden: true },
        { input: '2001', output: 'Century: 21st', hidden: true },
        { input: '1100', output: 'Century: 11th', hidden: true },
        { input: '100', output: 'Century: 1st', hidden: true },
      ],
      hints: [
        'The formula subtracts one first so year 100 stays in century one.',
        'Centuries ending in 11, 12 or 13 all take th.',
        'Otherwise use the last digit: 1 st, 2 nd, 3 rd, everything else th.',
      ],
      solution: {
        code: '#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    int year;\n    cin >> year;\n\n    int century = (year - 1) / 100 + 1;\n    int lastTwo = century % 100;\n    int last = century % 10;\n\n    string suffix;\n    if (lastTwo >= 11 && lastTwo <= 13) {\n        suffix = "th";\n    } else if (last == 1) {\n        suffix = "st";\n    } else if (last == 2) {\n        suffix = "nd";\n    } else if (last == 3) {\n        suffix = "rd";\n    } else {\n        suffix = "th";\n    }\n\n    cout << "Century: " << century << suffix << "\\n";\n\n    return 0;\n}\n',
        explanationEn: 'The 11-13 exception is what makes ordinal suffixes tricky.',
        explanationHi: '11-13 ka exception hi ordinal suffix ko tricky banata.',
      },
      edgeCases: [],
      tags: ['cpp', 'conditionals'],
    },
    {
      id: 'cpp-conditionals-l2-02-range-overlap',
      title: 'Range Overlap',
      level: 2,
      seq: 10,
      type: 'coding',
      objective: 'Test whether two closed intervals intersect.',
      concept: 'Intervals [a,b] and [c,d] overlap when a <= d and c <= b; touching endpoints count.',
      statement: `Read four integers a, b, c, d where a <= b and c <= d. Print Overlap when the closed intervals [a,b] and [c,d] share at least one point, otherwise No overlap.`,
      inputFormat: 'Four integers separated by spaces.',
      outputFormat: 'One Overlap/No overlap line.',
      constraints: '-1000 <= values <= 1000; a <= b; c <= d',
      complexity: 'O(1)',
      starterBody: `    int a, b, c, d;
    cin >> a >> b >> c >> d;

    /* TODO: overlap when a <= d && c <= b */
`,
      examples: [
        { input: '1 5 4 8', output: 'Overlap', explanation: 'The intervals share 4 and 5.' },
      ],
      tests: [
        { input: '1 5 4 8', output: 'Overlap', hidden: false },
        { input: '1 3 4 8', output: 'No overlap', hidden: true },
        { input: '2 6 6 9', output: 'Overlap', hidden: true },
        { input: '5 5 1 2', output: 'No overlap', hidden: true },
      ],
      hints: [
        'An interval is to the left only when its end is before the other start.',
        'Negate that condition for overlap.',
        'Touching endpoints count as overlap, so use <=.',
      ],
      solution: {
        code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int a, b, c, d;\n    cin >> a >> b >> c >> d;\n\n    if (a <= d && c <= b) {\n        cout << "Overlap\\n";\n    } else {\n        cout << "No overlap\\n";\n    }\n\n    return 0;\n}\n',
        explanationEn: 'Checking non-overlap first is also valid: b < c or d < a.',
        explanationHi: 'non-overlap pehle bhi check kar sakte: b < c ya d < a.',
      },
      edgeCases: [],
      tags: ['cpp', 'conditionals'],
    },
    {
      id: 'cpp-conditionals-l2-03-twelve-to-24',
      title: '12-Hour To 24-Hour',
      level: 2,
      seq: 11,
      type: 'coding',
      objective: 'Convert clock notation with special noon and midnight rules.',
      concept: '12 AM is hour 0; 12 PM stays 12; other PM hours add 12.',
      statement: `Read hour (1-12), minute (0-59) and AM or PM. Convert to 24-hour time and print:
Time: HH:MM

Both fields are two digits.`,
      inputFormat: 'Hour, minute and AM/PM separated by spaces.',
      outputFormat: 'One Time: line.',
      constraints: '1 <= hour <= 12; 0 <= minute <= 59',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
#include <iomanip>
#include <string>
using namespace std;

int main() {
    int hour, minute;
    string period;
    cin >> hour >> minute >> period;

    /* TODO: 12 AM -> 0; 12 PM stays 12; other PM +12 */

    return 0;
}
`,
      examples: [
        { input: '3 5 PM', output: 'Time: 15:05', explanation: 'Three PM is fifteen in 24-hour time.' },
      ],
      tests: [
        { input: '12 0 AM', output: 'Time: 00:00', hidden: false },
        { input: '12 30 PM', output: 'Time: 12:30', hidden: true },
        { input: '3 5 PM', output: 'Time: 15:05', hidden: true },
        { input: '11 59 AM', output: 'Time: 11:59', hidden: true },
      ],
      hints: [
        'Handle 12 AM before adding anything.',
        'For PM, add 12 only when hour is not 12.',
        'Use setw(2) and setfill(\'0\') for both fields.',
      ],
      solution: {
        code: '#include <iostream>\n#include <iomanip>\n#include <string>\nusing namespace std;\n\nint main() {\n    int hour, minute;\n    string period;\n    cin >> hour >> minute >> period;\n\n    if (period == "AM") {\n        if (hour == 12) hour = 0;\n    } else {\n        if (hour != 12) hour += 12;\n    }\n\n    cout << "Time: ";\n    cout << setw(2) << setfill(\'0\') << hour << ":";\n    cout << setw(2) << setfill(\'0\') << minute << "\\n";\n\n    return 0;\n}\n',
        explanationEn: 'Noon and midnight are the two special cases in a 12-hour clock conversion.',
        explanationHi: '12-hour conversion me noon aur midnight do special cases hain.',
      },
      edgeCases: [],
      tags: ['cpp', 'conditionals', 'time'],
    },
    {
      id: 'cpp-conditionals-l2-04-login-gate',
      title: 'Login Gate',
      level: 2,
      seq: 12,
      type: 'coding',
      objective: 'Combine string comparisons with AND.',
      concept: 'Both the username and password must match exactly; string comparison is case-sensitive.',
      statement: `Read a username and a password (two words). Print Access granted only when username is admin and password is 1234; otherwise print Access denied.`,
      inputFormat: 'Two words separated by a space.',
      outputFormat: 'One access line.',
      constraints: '1-20 characters each',
      complexity: 'O(length)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string user, pass;
    cin >> user >> pass;

    /* TODO: compare with admin and 1234 using && */

    return 0;
}
`,
      examples: [
        { input: 'admin 1234', output: 'Access granted', explanation: 'Both fields match exactly.' },
      ],
      tests: [
        { input: 'admin 1234', output: 'Access granted', hidden: false },
        { input: 'admin 0000', output: 'Access denied', hidden: true },
        { input: 'guest 1234', output: 'Access denied', hidden: true },
        { input: 'ADMIN 1234', output: 'Access denied', hidden: true },
      ],
      hints: [
        'Compare strings with ==, not with =.',
        'Combine both checks with &&.',
        'String comparison is case-sensitive.',
      ],
      solution: {
        code: '#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string user, pass;\n    cin >> user >> pass;\n\n    if (user == "admin" && pass == "1234") {\n        cout << "Access granted\\n";\n    } else {\n        cout << "Access denied\\n";\n    }\n\n    return 0;\n}\n',
        explanationEn: 'This is authentication logic in miniature: both factors must match.',
        explanationHi: 'chhota authentication logic: dono factors match zaroori.',
      },
      edgeCases: [],
      tags: ['cpp', 'conditionals', 'strings'],
    },
    {
      id: 'cpp-conditionals-l2-05-angle-type',
      title: 'Angle Type',
      level: 2,
      seq: 13,
      type: 'coding',
      objective: 'Classify an angle over its full range.',
      concept: 'Exact boundary values (0, 90, 180, 360) need their own cases before the open ranges.',
      statement: `Read an angle in degrees (0-360). Print:
Zero, Acute, Right, Obtuse, Straight, Reflex or Full

Use: 0 zero, 1-89 acute, 90 right, 91-179 obtuse, 180 straight, 181-359 reflex, 360 full.`,
      inputFormat: 'One integer.',
      outputFormat: 'One classification word.',
      constraints: '0 <= angle <= 360',
      complexity: 'O(1)',
      starterBody: `    int angle;
    cin >> angle;

    /* TODO: exact boundaries first, then ranges */
`,
      examples: [
        { input: '90', output: 'Right', explanation: 'A right angle is exactly ninety degrees.' },
      ],
      tests: [
        { input: '45', output: 'Acute', hidden: false },
        { input: '90', output: 'Right', hidden: true },
        { input: '120', output: 'Obtuse', hidden: true },
        { input: '180', output: 'Straight', hidden: true },
        { input: '270', output: 'Reflex', hidden: true },
        { input: '360', output: 'Full', hidden: true },
      ],
      hints: [
        'Test 0, 90, 180 and 360 before broad ranges.',
        'Acute is greater than zero but less than ninety.',
        'Reflex is greater than 180 and less than 360.',
      ],
      solution: {
        code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int angle;\n    cin >> angle;\n\n    if (angle == 0) {\n        cout << "Zero\\n";\n    } else if (angle < 90) {\n        cout << "Acute\\n";\n    } else if (angle == 90) {\n        cout << "Right\\n";\n    } else if (angle < 180) {\n        cout << "Obtuse\\n";\n    } else if (angle == 180) {\n        cout << "Straight\\n";\n    } else if (angle < 360) {\n        cout << "Reflex\\n";\n    } else {\n        cout << "Full\\n";\n    }\n\n    return 0;\n}\n',
        explanationEn: 'Ordering exact values before ranges prevents them from falling into the wrong bucket.',
        explanationHi: 'exact values pehle se galat bucket me nahi jaate.',
      },
      edgeCases: [],
      tags: ['cpp', 'conditionals'],
    },
    {
      id: 'cpp-conditionals-l2-06-three-positives',
      title: 'Three Positives',
      level: 2,
      seq: 14,
      type: 'coding',
      objective: 'Count positivity qualitatively with boolean operators.',
      concept: 'All positive needs &&; at least one positive needs ||; otherwise none are positive.',
      statement: `Read a, b and c. Print:
All positive    when every value is greater than zero
Some positive   when at least one is positive
None positive   otherwise`,
      inputFormat: 'Three integers separated by spaces.',
      outputFormat: 'One classification line.',
      constraints: '-1000 <= values <= 1000',
      complexity: 'O(1)',
      starterBody: `    int a, b, c;
    cin >> a >> b >> c;

    /* TODO: all positive, some positive, none */
`,
      examples: [
        { input: '1 2 3', output: 'All positive', explanation: 'Every value is greater than zero.' },
      ],
      tests: [
        { input: '1 2 3', output: 'All positive', hidden: false },
        { input: '-1 2 0', output: 'Some positive', hidden: true },
        { input: '-1 0 -3', output: 'None positive', hidden: true },
        { input: '0 0 5', output: 'Some positive', hidden: true },
      ],
      hints: [
        'All positive: a > 0 && b > 0 && c > 0.',
        'Some positive: a > 0 || b > 0 || c > 0.',
        'Test all-positive first so it is not swallowed by some-positive.',
      ],
      solution: {
        code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int a, b, c;\n    cin >> a >> b >> c;\n\n    if (a > 0 && b > 0 && c > 0) {\n        cout << "All positive\\n";\n    } else if (a > 0 || b > 0 || c > 0) {\n        cout << "Some positive\\n";\n    } else {\n        cout << "None positive\\n";\n    }\n\n    return 0;\n}\n',
        explanationEn: 'The stronger condition must be tested first because all-positive also satisfies some-positive.',
        explanationHi: 'all-positive pehle test karo; woh some-positive ko bhi satisfy karta.',
      },
      edgeCases: [],
      tags: ['cpp', 'conditionals'],
    },
    {
      id: 'cpp-conditionals-l2-07-braced-classification',
      title: 'Braced Classification',
      level: 2,
      seq: 15,
      type: 'coding',
      objective: 'Use braces to make nested conditions unambiguous.',
      concept: 'An else binds to the nearest unmatched if; braces make the intended grouping explicit.',
      statement: `Read a and b. Print:
Both positive        when a > 0 and b > 0
First only           when a > 0 and b <= 0
First not positive   when a <= 0

Write the nested decision with braces so the else grouping is explicit.`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'One classification line.',
      constraints: '-1000 <= a, b <= 1000',
      complexity: 'O(1)',
      starterBody: `    int a, b;
    cin >> a >> b;

    /* TODO: nested if with braces and explicit else */
`,
      examples: [
        { input: '2 3', output: 'Both positive', explanation: 'Both values are greater than zero.' },
      ],
      tests: [
        { input: '2 3', output: 'Both positive', hidden: false },
        { input: '2 -1', output: 'First only', hidden: true },
        { input: '-1 5', output: 'First not positive', hidden: true },
        { input: '0 0', output: 'First not positive', hidden: true },
      ],
      hints: [
        'First ask whether a is positive.',
        'Inside that branch, ask whether b is positive.',
        'Put braces around both branch bodies so the else cannot drift.',
      ],
      solution: {
        code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int a, b;\n    cin >> a >> b;\n\n    if (a > 0) {\n        if (b > 0) {\n            cout << "Both positive\\n";\n        } else {\n            cout << "First only\\n";\n        }\n    } else {\n        cout << "First not positive\\n";\n    }\n\n    return 0;\n}\n',
        explanationEn: 'Braces remove the ambiguity that causes the classic dangling-else bug.',
        explanationHi: 'braces se classic dangling-else ambiguity khatam.',
      },
      edgeCases: [],
      tags: ['cpp', 'conditionals', 'scope'],
    },
    {
      id: 'cpp-conditionals-l3-01-date-validity',
      title: 'Date Validity',
      level: 3,
      seq: 16,
      type: 'coding',
      objective: 'Validate a date with month lengths and leap years.',
      concept: 'A valid date needs a month in 1-12, a day within that month, and leap-year February awareness.',
      statement: `Read day, month and year. Print Valid when the date exists in the Gregorian calendar, otherwise Invalid.

February has 29 days in a leap year. Years divisible by 400 are leap, as are years divisible by 4 but not by 100.`,
      inputFormat: 'Three integers: day month year.',
      outputFormat: 'One Valid/Invalid line.',
      constraints: '1 <= year <= 9999',
      complexity: 'O(1)',
      starterBody: `    int day, month, year;
    cin >> day >> month >> year;

    /* TODO: month range, leap year, days in month, day range */
`,
      examples: [
        { input: '29 2 2024', output: 'Valid', explanation: '2024 is a leap year, so February has 29 days.' },
      ],
      tests: [
        { input: '29 2 2024', output: 'Valid', hidden: false },
        { input: '29 2 2023', output: 'Invalid', hidden: true },
        { input: '31 4 2024', output: 'Invalid', hidden: true },
        { input: '31 12 2024', output: 'Valid', hidden: true },
        { input: '30 6 2000', output: 'Valid', hidden: true },
        { input: '0 1 2024', output: 'Invalid', hidden: true },
      ],
      hints: [
        'Reject months outside 1-12 before asking how many days they have.',
        'Leap: year % 400 == 0 || (year % 4 == 0 && year % 100 != 0).',
        'April, June, September and November have 30 days; February is special.',
      ],
      solution: {
        code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int day, month, year;\n    cin >> day >> month >> year;\n\n    bool valid = true;\n    if (month < 1 || month > 12) {\n        valid = false;\n    } else {\n        bool leap = (year % 400 == 0) || (year % 4 == 0 && year % 100 != 0);\n\n        int daysInMonth;\n        if (month == 2) {\n            daysInMonth = leap ? 29 : 28;\n        } else if (month == 4 || month == 6 || month == 9 || month == 11) {\n            daysInMonth = 30;\n        } else {\n            daysInMonth = 31;\n        }\n\n        if (day < 1 || day > daysInMonth) {\n            valid = false;\n        }\n    }\n\n    cout << (valid ? "Valid" : "Invalid") << "\\n";\n\n    return 0;\n}\n',
        explanationEn: 'Separating month validity from day validity keeps the leap-year logic readable.',
        explanationHi: 'month aur day validity alag rakhne se leap logic saaf rehta.',
      },
      edgeCases: [],
      tags: ['cpp', 'conditionals', 'dates'],
    },
    {
      id: 'cpp-conditionals-l3-02-retest-eligibility',
      title: 'Retest Eligibility',
      level: 3,
      seq: 17,
      type: 'coding',
      objective: 'Encode a compound eligibility policy.',
      concept: 'Attendance is mandatory; the score can qualify directly or through the retest exception.',
      statement: `Read score (0-100), attendance (0-100) and a retest token Y or N.

Pass when attendance >= 75 AND either:
- score >= 60, or
- retest is Y and score >= 50.

Otherwise print Fail.`,
      inputFormat: 'Two integers and a token separated by spaces.',
      outputFormat: 'One Pass/Fail line.',
      constraints: '0 <= score, attendance <= 100; token Y or N',
      complexity: 'O(1)',
      starterBody: `    int score, attendance;
    char retest;
    cin >> score >> attendance >> retest;

    /* TODO: attendance gate AND (score OR retest exception) */
`,
      examples: [
        { input: '55 80 Y', output: 'Pass', explanation: 'The retest exception rescues a score between 50 and 59.' },
      ],
      tests: [
        { input: '65 80 N', output: 'Pass', hidden: false },
        { input: '55 80 Y', output: 'Pass', hidden: true },
        { input: '55 80 N', output: 'Fail', hidden: true },
        { input: '65 70 N', output: 'Fail', hidden: true },
        { input: '50 75 Y', output: 'Pass', hidden: true },
      ],
      hints: [
        'Attendance below 75 fails immediately.',
        'The retest exception only applies at 50 or above.',
        'Group the score or retest condition in parentheses.',
      ],
      solution: {
        code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int score, attendance;\n    char retest;\n    cin >> score >> attendance >> retest;\n\n    bool attendanceOk = attendance >= 75;\n    bool scoreOk = score >= 60;\n    bool retestOk = (retest == \'Y\') && (score >= 50);\n\n    if (attendanceOk && (scoreOk || retestOk)) {\n        cout << "Pass\\n";\n    } else {\n        cout << "Fail\\n";\n    }\n\n    return 0;\n}\n',
        explanationEn: 'Named boolean pieces make the policy auditable instead of one dense condition.',
        explanationHi: 'naam wale booleans policy ko saaf aur check karne layak banate.',
      },
      edgeCases: [],
      tags: ['cpp', 'conditionals', 'boolean'],
    },
    {
      id: 'cpp-conditionals-l3-03-rock-paper-scissors',
      title: 'Rock Paper Scissors',
      level: 3,
      seq: 18,
      type: 'coding',
      objective: 'Encode a cyclic win relation.',
      concept: 'Rock beats scissors, scissors beats paper, paper beats rock; equal choices draw.',
      statement: `Read two characters p1 and p2, each one of R, P or S. Print:
Player 1  when player one wins
Player 2  when player two wins
Draw      when the choices match`,
      inputFormat: 'Two characters separated by a space.',
      outputFormat: 'One result line.',
      constraints: 'Each character is R, P or S',
      complexity: 'O(1)',
      starterBody: `    char p1, p2;
    cin >> p1 >> p2;

    /* TODO: draw first, then the three winning pairs */
`,
      examples: [
        { input: 'R S', output: 'Player 1', explanation: 'Rock crushes scissors.' },
      ],
      tests: [
        { input: 'R S', output: 'Player 1', hidden: false },
        { input: 'R P', output: 'Player 2', hidden: true },
        { input: 'S P', output: 'Player 1', hidden: true },
        { input: 'S R', output: 'Player 2', hidden: true },
        { input: 'P R', output: 'Player 1', hidden: true },
        { input: 'R R', output: 'Draw', hidden: true },
      ],
      hints: [
        'Handle equality first.',
        'List the three ordered pairs where player one wins.',
        'Everything else that is not a draw is a player-two win.',
      ],
      solution: {
        code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    char p1, p2;\n    cin >> p1 >> p2;\n\n    if (p1 == p2) {\n        cout << "Draw\\n";\n    } else if ((p1 == \'R\' && p2 == \'S\') ||\n               (p1 == \'S\' && p2 == \'P\') ||\n               (p1 == \'P\' && p2 == \'R\')) {\n        cout << "Player 1\\n";\n    } else {\n        cout << "Player 2\\n";\n    }\n\n    return 0;\n}\n',
        explanationEn: 'The win relation is cyclic, so three explicit ordered pairs are clearer than arithmetic tricks.',
        explanationHi: 'win relation cyclic hai; teen ordered pairs arithmetic tricks se saaf.',
      },
      edgeCases: [],
      tags: ['cpp', 'conditionals'],
    },
    {
      id: 'cpp-conditionals-l3-04-zodiac-sign',
      title: 'Zodiac Sign',
      level: 3,
      seq: 19,
      type: 'coding',
      objective: 'Classify a date with boundary-aware conditions.',
      concept: 'Each zodiac sign spans a month boundary, so both the start and end dates need checks.',
      statement: `Read month and day. Print the western zodiac sign:
Sign: Aries

Use the standard date ranges, for example Aries is March 21 to April 19 and Capricorn is December 22 to January 19.`,
      inputFormat: 'Two integers: month and day.',
      outputFormat: 'One Sign: line.',
      constraints: 'Valid date; 1 <= month <= 12',
      complexity: 'O(1)',
      starterBody: `    int month, day;
    cin >> month >> day;

    /* TODO: if chain over the twelve date ranges */
`,
      examples: [
        { input: '3 21', output: 'Sign: Aries', explanation: 'March 21 starts Aries.' },
      ],
      tests: [
        { input: '3 21', output: 'Sign: Aries', hidden: false },
        { input: '8 10', output: 'Sign: Leo', hidden: true },
        { input: '12 25', output: 'Sign: Capricorn', hidden: true },
        { input: '2 14', output: 'Sign: Aquarius', hidden: true },
        { input: '11 22', output: 'Sign: Sagittarius', hidden: true },
        { input: '1 19', output: 'Sign: Capricorn', hidden: true },
      ],
      hints: [
        'Write each sign as (month == m && day >= start) || (month == m+1 && day <= end).',
        'Handle December-January Capricorn carefully.',
        'Put the remaining date (Feb 19 - Mar 20) in the final else as Pisces.',
      ],
      solution: {
        code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int month, day;\n    cin >> month >> day;\n\n    string sign;\n    if ((month == 3 && day >= 21) || (month == 4 && day <= 19)) {\n        sign = "Aries";\n    } else if ((month == 4 && day >= 20) || (month == 5 && day <= 20)) {\n        sign = "Taurus";\n    } else if ((month == 5 && day >= 21) || (month == 6 && day <= 20)) {\n        sign = "Gemini";\n    } else if ((month == 6 && day >= 21) || (month == 7 && day <= 22)) {\n        sign = "Cancer";\n    } else if ((month == 7 && day >= 23) || (month == 8 && day <= 22)) {\n        sign = "Leo";\n    } else if ((month == 8 && day >= 23) || (month == 9 && day <= 22)) {\n        sign = "Virgo";\n    } else if ((month == 9 && day >= 23) || (month == 10 && day <= 22)) {\n        sign = "Libra";\n    } else if ((month == 10 && day >= 23) || (month == 11 && day <= 21)) {\n        sign = "Scorpio";\n    } else if ((month == 11 && day >= 22) || (month == 12 && day <= 21)) {\n        sign = "Sagittarius";\n    } else if ((month == 12 && day >= 22) || (month == 1 && day <= 19)) {\n        sign = "Capricorn";\n    } else if ((month == 1 && day >= 20) || (month == 2 && day <= 18)) {\n        sign = "Aquarius";\n    } else {\n        sign = "Pisces";\n    }\n\n    cout << "Sign: " << sign << "\\n";\n\n    return 0;\n}\n',
        explanationEn: 'Cross-month ranges are easier to read when both sides of the boundary are shown together.',
        explanationHi: 'cross-month ranges dono boundaries ke saath padhna aasan.',
      },
      edgeCases: [],
      tags: ['cpp', 'conditionals', 'dates'],
    },
    {
      id: 'cpp-conditionals-l3-05-drop-lowest',
      title: 'Drop The Lowest',
      level: 3,
      seq: 20,
      type: 'coding',
      objective: 'Find a minimum with conditionals and compute an average.',
      concept: 'The smallest of three can be found with two comparisons; subtract it before dividing by two.',
      statement: `Read three integer scores. Drop the lowest score and print the average of the other two with two decimals:
Average: <value>`,
      inputFormat: 'Three integers separated by spaces.',
      outputFormat: 'One Average: line.',
      constraints: '0 <= scores <= 100',
      complexity: 'O(1)',
      starterBody: `    int a, b, c;
    cin >> a >> b >> c;

    /* TODO: find the minimum with ifs; average of the other two */
`,
      examples: [
        { input: '70 80 90', output: 'Average: 85.00', explanation: 'Dropping 70 leaves 80 and 90.' },
      ],
      tests: [
        { input: '70 80 90', output: 'Average: 85.00', hidden: false },
        { input: '50 50 50', output: 'Average: 50.00', hidden: true },
        { input: '100 90 80', output: 'Average: 95.00', hidden: true },
        { input: '10 100 20', output: 'Average: 60.00', hidden: true },
      ],
      hints: [
        'Start low at a; replace with b or c when smaller.',
        'The total minus the lowest is the sum of the kept scores.',
        'Divide by 2.0 so the result is floating point.',
      ],
      solution: {
        code: '#include <iostream>\n#include <iomanip>\nusing namespace std;\n\nint main() {\n    int a, b, c;\n    cin >> a >> b >> c;\n\n    int low = a;\n    if (b < low) low = b;\n    if (c < low) low = c;\n\n    int total = a + b + c - low;\n    double average = total / 2.0;\n\n    cout << fixed << setprecision(2);\n    cout << "Average: " << average << "\\n";\n\n    return 0;\n}\n',
        explanationEn: 'Subtracting the minimum avoids sorting and handles ties naturally.',
        explanationHi: 'minimum subtract karne se sorting ki zaroorat nahi; ties bhi handle.',
      },
      edgeCases: [],
      tags: ['cpp', 'conditionals'],
    },
  ],
};
