'use strict';
/* cpp-structs specs — C++ topic 12 of 14 (20 q: L1 x8, L2 x7, L3 x5).
   Struct-specific deck: aggregate initialization, member access, returning
   structs, arrays of structs, pointers to structs, nested structs, stable
   sorting and structs containing arrays. Duplicate check vs java/oop-classes
   (First Class, Point Object, Rectangle Area, Square Perimeter, Voting
   Counter, Book Getter, Student Record, Two-Speed Control, Birthday, Object
   Accumulator, this Rescues, toString, Independent Objects, Array of Objects,
   Salary Raise, Automatic IDs, Constructor Overloading, Guarded Bank Account,
   Area/Perimeter, Segment of Points, Team With Scores, Value Equality, Static
   Utility, Encapsulated Wallet, Shopping Cart) and python/oop-classes (Cat,
   Bike, Stamp, Robot, Circle, Team Goal, Alarm, Fahrenheit, Pin Vault, Cake,
   Fluent Chain, Money, Bag, Tolerance, Video Trend, Box Volume, Fee, Gate,
   Lamp, Points +, Pooled Wallets, Guarded Vault, Car/Engine, Voice, Shape
   Areas). Fresh C++ STRUCT tasks: time/date printing, vector dot product,
   struct-returning factory, contact card, colour inversion, fraction value,
   track duration, complex addition, nested address, point-in-rectangle,
   inventory total, pointer-based price raise, student topper, time
   difference, price sorting, rectangle overlap, fraction simplification,
   complex multiplication and polynomial evaluation. */

module.exports = {
  language: 'cpp',
  topic: {
    id: 'cpp-structs',
    name: 'Structs',
    description: 'C++ structs: declarations, aggregate initialization, member access, returning structs, arrays of structs, pointers and arrow access, nested structs, stable sorting and structs that own arrays.',
    sort_order: 12,
  },
  questions: [
    {
      id: 'cpp-structs-l1-01-time-printer',
      title: 'Time Printer',
      level: 1,
      seq: 1,
      type: 'coding',
      objective: 'Define a simple struct and print its members.',
      concept: 'A struct groups related fields; dot access reads each member.',
      statement: `Define struct Time with hour and minute fields. Read both and print:
Time: HH:MM

Pad each field to two digits.`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'One Time: line.',
      constraints: '0 <= hour <= 23; 0 <= minute <= 59',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
#include <iomanip>
using namespace std;

/* TODO: define struct Time here */

int main() {
    int h, m;
    cin >> h >> m;

    /* TODO: build a Time and print it as HH:MM */

    return 0;
}
`,
      examples: [
        { input: '9 5', output: 'Time: 09:05', explanation: 'Both fields are padded to two digits.' },
      ],
      tests: [
        { input: '9 5', output: 'Time: 09:05', hidden: false },
        { input: '23 59', output: 'Time: 23:59', hidden: true },
        { input: '0 0', output: 'Time: 00:00', hidden: true },
        { input: '12 30', output: 'Time: 12:30', hidden: true },
      ],
      hints: [
        `Declare struct Time { int hour; int minute; };`,
        `Construct it with Time t = {h, m};`,
        `Use setw(2) and setfill('0') for both fields.`,
      ],
      solution: {
        code: `#include <iostream>
#include <iomanip>
using namespace std;

struct Time {
    int hour;
    int minute;
};

int main() {
    int h, m;
    cin >> h >> m;

    Time t = {h, m};

    cout << "Time: ";
    cout << setfill('0') << setw(2) << t.hour << ":";
    cout << setfill('0') << setw(2) << t.minute << endl;

    return 0;
}
`,
        explanationEn: 'The struct keeps the two related values together even before any methods exist.',
        explanationHi: 'struct do related values ko saath rakhta hai, methods ke bina bhi.',
      },
      edgeCases: [],
      tags: ['cpp', 'structs'],
    },
    {
      id: 'cpp-structs-l1-02-date-printer',
      title: 'Date Printer',
      level: 1,
      seq: 2,
      type: 'coding',
      objective: 'Group three fields in a struct.',
      concept: 'Aggregate initialization fills struct members in declaration order.',
      statement: `Define struct Date with day, month and year. Read them and print:
Date: DD/MM/YYYY

Pad day and month to two digits.`,
      inputFormat: 'Three integers separated by spaces.',
      outputFormat: 'One Date: line.',
      constraints: '1 <= day <= 31; 1 <= month <= 12; 1 <= year <= 9999',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
#include <iomanip>
using namespace std;

/* TODO: define struct Date here */

int main() {
    int d, m, y;
    cin >> d >> m >> y;

    /* TODO: build and print the date */

    return 0;
}
`,
      examples: [
        { input: '5 8 2026', output: 'Date: 05/08/2026', explanation: 'Day and month are padded.' },
      ],
      tests: [
        { input: '5 8 2026', output: 'Date: 05/08/2026', hidden: false },
        { input: '31 12 1999', output: 'Date: 31/12/1999', hidden: true },
        { input: '1 1 2000', output: 'Date: 01/01/2000', hidden: true },
        { input: '29 2 2024', output: 'Date: 29/02/2024', hidden: true },
      ],
      hints: [
        `The declaration order is day, month, year.`,
        `Aggregate initialization follows that order.`,
        `Pad only day and month.`,
      ],
      solution: {
        code: `#include <iostream>
#include <iomanip>
using namespace std;

struct Date {
    int day;
    int month;
    int year;
};

int main() {
    int d, m, y;
    cin >> d >> m >> y;

    Date date = {d, m, y};

    cout << "Date: ";
    cout << setfill('0') << setw(2) << date.day << "/";
    cout << setfill('0') << setw(2) << date.month << "/";
    cout << date.year << endl;

    return 0;
}
`,
        explanationEn: 'Aggregate initialization is a compact way to fill plain data structs.',
        explanationHi: 'aggregate initialization plain data structs bharne ka compact tarika hai.',
      },
      edgeCases: [],
      tags: ['cpp', 'structs'],
    },
    {
      id: 'cpp-structs-l1-03-vector-dot',
      title: 'Vector Dot Product',
      level: 1,
      seq: 3,
      type: 'coding',
      objective: 'Read two structs and combine their members.',
      concept: 'The dot product of two 2D vectors is x1*x2 + y1*y2.',
      statement: `Define struct Vec2 with x and y. Read two vectors and print their dot product:
Dot: <value>`,
      inputFormat: 'Four integers: x1 y1 x2 y2.',
      outputFormat: 'One Dot: line.',
      constraints: '-100 <= values <= 100',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define struct Vec2 here */

int main() {
    int x1, y1, x2, y2;
    cin >> x1 >> y1 >> x2 >> y2;

    /* TODO: build both vectors and print the dot product */

    return 0;
}
`,
      examples: [
        { input: '1 2 3 4', output: 'Dot: 11', explanation: 'One times three plus two times four is eleven.' },
      ],
      tests: [
        { input: '1 2 3 4', output: 'Dot: 11', hidden: false },
        { input: '-1 2 3 -4', output: 'Dot: -11', hidden: true },
        { input: '0 0 5 6', output: 'Dot: 0', hidden: true },
        { input: '2 2 2 2', output: 'Dot: 8', hidden: true },
      ],
      hints: [
        `Access components with a.x and a.y.`,
        `Multiply matching components.`,
        `Add the two products.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

struct Vec2 {
    int x;
    int y;
};

int main() {
    int x1, y1, x2, y2;
    cin >> x1 >> y1 >> x2 >> y2;

    Vec2 a = {x1, y1};
    Vec2 b = {x2, y2};

    int dot = a.x * b.x + a.y * b.y;

    cout << "Dot: " << dot << endl;

    return 0;
}
`,
        explanationEn: 'Struct fields behave like ordinary variables once constructed.',
        explanationHi: 'construct hone ke baad struct fields ordinary variables jaise behave karte.',
      },
      edgeCases: [],
      tags: ['cpp', 'structs', 'math'],
    },
    {
      id: 'cpp-structs-l1-04-return-vector',
      title: 'Return A Vector',
      level: 1,
      seq: 4,
      type: 'coding',
      objective: 'Return a struct from a function.',
      concept: 'A struct is a value type, so a function can return one by value.',
      statement: `Define struct Vec2 with x and y. Write makeVec(x, y) that returns a Vec2.\n\nRead two integers and print:
Vector: <x> <y>`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'One Vector: line.',
      constraints: '-1000 <= values <= 1000',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define struct Vec2 and makeVec */

int main() {
    int x, y;
    cin >> x >> y;

    /* TODO: call makeVec and print Vector: x y */

    return 0;
}
`,
      examples: [
        { input: '3 4', output: 'Vector: 3 4', explanation: 'The function returns both components together.' },
      ],
      tests: [
        { input: '3 4', output: 'Vector: 3 4', hidden: false },
        { input: '-1 0', output: 'Vector: -1 0', hidden: true },
        { input: '0 0', output: 'Vector: 0 0', hidden: true },
        { input: '10 -2', output: 'Vector: 10 -2', hidden: true },
      ],
      hints: [
        `The return type is Vec2.`,
        `Return Vec2{x, y};`,
        `Print the returned struct's fields in main.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

struct Vec2 {
    int x;
    int y;
};

Vec2 makeVec(int x, int y) {
    return Vec2{x, y};
}

int main() {
    int x, y;
    cin >> x >> y;

    Vec2 v = makeVec(x, y);

    cout << "Vector: " << v.x << " " << v.y << endl;

    return 0;
}
`,
        explanationEn: 'Returning structs avoids separate out-parameters for related values.',
        explanationHi: 'struct return karna related values ke liye separate out-parameters bachata.',
      },
      edgeCases: [],
      tags: ['cpp', 'structs', 'functions'],
    },
    {
      id: 'cpp-structs-l1-05-contact-card',
      title: 'Contact Card',
      level: 1,
      seq: 5,
      type: 'coding',
      objective: 'Store strings inside a struct.',
      concept: 'Struct members can be std::string as well as numbers.',
      statement: `Define struct Contact with name and phone. Read both and print:
Name: <name> Phone: <phone>

Treat the phone as text so leading zeros survive.`,
      inputFormat: 'A name and a phone number separated by a space.',
      outputFormat: 'One Name/Phone line.',
      constraints: '1-20 characters each',
      complexity: 'O(length)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

/* TODO: define struct Contact here */

int main() {
    string name, phone;
    cin >> name >> phone;

    /* TODO: build the contact and print both fields */

    return 0;
}
`,
      examples: [
        { input: 'Ada 012345', output: 'Name: Ada Phone: 012345', explanation: 'The leading zero is preserved because the phone is a string.' },
      ],
      tests: [
        { input: 'Ada 012345', output: 'Name: Ada Phone: 012345', hidden: false },
        { input: 'Bob 9876543210', output: 'Name: Bob Phone: 9876543210', hidden: true },
        { input: 'C 0', output: 'Name: C Phone: 0', hidden: true },
        { input: 'Linus 555', output: 'Name: Linus Phone: 555', hidden: true },
      ],
      hints: [
        `Declare both members as string.`,
        `Aggregate initialization works with strings too.`,
        `Print the members with the labels.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

struct Contact {
    string name;
    string phone;
};

int main() {
    string name, phone;
    cin >> name >> phone;

    Contact contact = {name, phone};

    cout << "Name: " << contact.name << " Phone: " << contact.phone << endl;

    return 0;
}
`,
        explanationEn: 'A phone number is an identifier, not a quantity, so text is the safer type.',
        explanationHi: 'phone number identifier hai, quantity nahi; isliye text safer type hai.',
      },
      edgeCases: [],
      tags: ['cpp', 'structs', 'strings'],
    },
    {
      id: 'cpp-structs-l1-06-color-invert',
      title: 'Color Invert',
      level: 1,
      seq: 6,
      type: 'coding',
      objective: 'Transform every field of a struct.',
      concept: 'An 8-bit colour channel is inverted by subtracting it from 255.',
      statement: `Define struct Color with r, g and b. Read the three channels and print the inverted colour:
Inverted: <r> <g> <b>`,
      inputFormat: 'Three integers separated by spaces.',
      outputFormat: 'One Inverted: line.',
      constraints: '0 <= channel <= 255',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define struct Color here */

int main() {
    int r, g, b;
    cin >> r >> g >> b;

    /* TODO: build the colour, invert each channel, print */

    return 0;
}
`,
      examples: [
        { input: '10 20 30', output: 'Inverted: 245 235 225', explanation: 'Each channel is subtracted from 255.' },
      ],
      tests: [
        { input: '0 0 0', output: 'Inverted: 255 255 255', hidden: false },
        { input: '255 255 255', output: 'Inverted: 0 0 0', hidden: true },
        { input: '10 20 30', output: 'Inverted: 245 235 225', hidden: true },
        { input: '128 64 32', output: 'Inverted: 127 191 223', hidden: true },
      ],
      hints: [
        `Each channel is independent.`,
        `The inverted value is 255 - channel.`,
        `Print the three results in r g b order.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

struct Color {
    int r;
    int g;
    int b;
};

int main() {
    int r, g, b;
    cin >> r >> g >> b;

    Color color = {r, g, b};
    color.r = 255 - color.r;
    color.g = 255 - color.g;
    color.b = 255 - color.b;

    cout << "Inverted: " << color.r << " " << color.g << " " << color.b << endl;

    return 0;
}
`,
        explanationEn: 'Mutating struct fields is the same as mutating ordinary variables.',
        explanationHi: 'struct fields mutate karna ordinary variables mutate karne jaisa hai.',
      },
      edgeCases: [],
      tags: ['cpp', 'structs'],
    },
    {
      id: 'cpp-structs-l1-07-fraction-value',
      title: 'Fraction Value',
      level: 1,
      seq: 7,
      type: 'coding',
      objective: 'Compute with struct members.',
      concept: 'A fraction struct holds a numerator and denominator; its value is their quotient.',
      statement: `Define struct Fraction with num and den. Read both and print the decimal value:
Value: <value>

Use two decimals. The denominator is positive.`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'One Value: line.',
      constraints: '-1000 <= num <= 1000; 1 <= den <= 1000',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
#include <iomanip>
using namespace std;

/* TODO: define struct Fraction here */

int main() {
    int num, den;
    cin >> num >> den;

    /* TODO: build the fraction and print its decimal value */

    return 0;
}
`,
      examples: [
        { input: '1 2', output: 'Value: 0.50', explanation: 'One half is 0.50.' },
      ],
      tests: [
        { input: '1 2', output: 'Value: 0.50', hidden: false },
        { input: '3 4', output: 'Value: 0.75', hidden: true },
        { input: '5 2', output: 'Value: 2.50', hidden: true },
        { input: '0 7', output: 'Value: 0.00', hidden: true },
      ],
      hints: [
        `Cast num to double before dividing.`,
        `Use fixed and setprecision(2).`,
        `The struct itself only stores the two integers.`,
      ],
      solution: {
        code: `#include <iostream>
#include <iomanip>
using namespace std;

struct Fraction {
    int num;
    int den;
};

int main() {
    int num, den;
    cin >> num >> den;

    Fraction f = {num, den};
    double value = static_cast<double>(f.num) / f.den;

    cout << fixed << setprecision(2);
    cout << "Value: " << value << endl;

    return 0;
}
`,
        explanationEn: 'Integer division would truncate the fraction, so the cast is essential.',
        explanationHi: 'integer division fraction truncate karega; isliye cast zaroori hai.',
      },
      edgeCases: [],
      tags: ['cpp', 'structs', 'math'],
    },
    {
      id: 'cpp-structs-l1-08-track-duration',
      title: 'Track Duration',
      level: 1,
      seq: 8,
      type: 'coding',
      objective: 'Format a struct field as minutes and seconds.',
      concept: 'Total seconds split into minutes with division and seconds with modulo.',
      statement: `Define struct Track with title and seconds. Read both and print:
Title: <title> Duration: MM:SS

Pad both duration fields to two digits.`,
      inputFormat: 'A title and a number of seconds.',
      outputFormat: 'One Title/Duration line.',
      constraints: '1-20 characters; 0 <= seconds <= 3599',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
#include <string>
#include <iomanip>
using namespace std;

/* TODO: define struct Track here */

int main() {
    string title;
    int seconds;
    cin >> title >> seconds;

    /* TODO: print title and MM:SS */

    return 0;
}
`,
      examples: [
        { input: 'Song 125', output: 'Title: Song Duration: 02:05', explanation: '125 seconds is two minutes and five seconds.' },
      ],
      tests: [
        { input: 'Song 125', output: 'Title: Song Duration: 02:05', hidden: false },
        { input: 'Intro 0', output: 'Title: Intro Duration: 00:00', hidden: true },
        { input: 'Epic 3599', output: 'Title: Epic Duration: 59:59', hidden: true },
        { input: 'Loop 61', output: 'Title: Loop Duration: 01:01', hidden: true },
      ],
      hints: [
        `Minutes are seconds / 60.`,
        `Seconds are seconds % 60.`,
        `Pad with setw(2) and setfill('0').`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
#include <iomanip>
using namespace std;

struct Track {
    string title;
    int seconds;
};

int main() {
    string title;
    int seconds;
    cin >> title >> seconds;

    Track track = {title, seconds};
    int minutes = track.seconds / 60;
    int rest = track.seconds % 60;

    cout << "Title: " << track.title << " Duration: ";
    cout << setfill('0') << setw(2) << minutes << ":";
    cout << setfill('0') << setw(2) << rest << endl;

    return 0;
}
`,
        explanationEn: 'Division and modulo split one total into the two display fields.',
        explanationHi: 'division aur modulo ek total ko do display fields me split karte.',
      },
      edgeCases: [],
      tags: ['cpp', 'structs'],
    },
    {
      id: 'cpp-structs-l2-01-complex-add',
      title: 'Complex Addition',
      level: 2,
      seq: 9,
      type: 'coding',
      objective: 'Add matching struct fields.',
      concept: 'Complex addition adds real parts and imaginary parts independently.',
      statement: `Define struct Complex with real and imag. Read two complex numbers and print:
Sum: <a>+<b>i

If the imaginary part is negative, print a minus sign instead, for example Sum: 6-8i.`,
      inputFormat: 'Four integers: real1 imag1 real2 imag2.',
      outputFormat: 'One Sum: line.',
      constraints: '-100 <= values <= 100',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
#include <cstdlib>
using namespace std;

/* TODO: define struct Complex here */

int main() {
    int r1, i1, r2, i2;
    cin >> r1 >> i1 >> r2 >> i2;

    /* TODO: add and print with the correct sign */

    return 0;
}
`,
      examples: [
        { input: '2 3 4 5', output: 'Sum: 6+8i', explanation: 'Real parts add to six and imaginary parts to eight.' },
      ],
      tests: [
        { input: '2 3 4 5', output: 'Sum: 6+8i', hidden: false },
        { input: '2 -3 4 -5', output: 'Sum: 6-8i', hidden: true },
        { input: '1 2 -1 -2', output: 'Sum: 0+0i', hidden: true },
        { input: '0 5 0 -2', output: 'Sum: 0+3i', hidden: true },
      ],
      hints: [
        `Add real to real and imag to imag.`,
        `The sign is printed separately from the magnitude.`,
        `Use abs(imag) for the printed magnitude.`,
      ],
      solution: {
        code: `#include <iostream>
#include <cstdlib>
using namespace std;

struct Complex {
    int real;
    int imag;
};

int main() {
    int r1, i1, r2, i2;
    cin >> r1 >> i1 >> r2 >> i2;

    Complex a = {r1, i1};
    Complex b = {r2, i2};
    Complex sum = {a.real + b.real, a.imag + b.imag};

    cout << "Sum: " << sum.real;
    if (sum.imag < 0) {
        cout << "-" << abs(sum.imag);
    } else {
        cout << "+" << sum.imag;
    }
    cout << "i" << endl;

    return 0;
}
`,
        explanationEn: 'Splitting sign from magnitude avoids printing a double minus like +-8i.',
        explanationHi: 'sign aur magnitude alag rakhne se +-8i jaisa double minus nahi aata.',
      },
      edgeCases: [],
      tags: ['cpp', 'structs', 'math'],
    },
    {
      id: 'cpp-structs-l2-02-nested-address',
      title: 'Nested Address',
      level: 2,
      seq: 10,
      type: 'coding',
      objective: 'Access a struct nested inside another struct.',
      concept: 'A member can itself be a struct, producing a chain of dot accesses.',
      statement: `Define struct Address with city and pin, and struct Person with name and address. Read a name, city and PIN, then print:
Name: <name> City: <city> PIN: <pin>`,
      inputFormat: 'A name, city and integer PIN separated by spaces.',
      outputFormat: 'One Name/City/PIN line.',
      constraints: '1-20 characters per word; 100000 <= pin <= 999999',
      complexity: 'O(length)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

/* TODO: define struct Address and struct Person */

int main() {
    string name, city;
    int pin;
    cin >> name >> city >> pin;

    /* TODO: build the nested person and print the fields */

    return 0;
}
`,
      examples: [
        { input: 'Ada London 12345', output: 'Name: Ada City: London PIN: 12345', explanation: 'The address is reached through the person.' },
      ],
      tests: [
        { input: 'Ada London 12345', output: 'Name: Ada City: London PIN: 12345', hidden: false },
        { input: 'Ravi Pune 411001', output: 'Name: Ravi City: Pune PIN: 411001', hidden: true },
        { input: 'Lin Tokyo 100000', output: 'Name: Lin City: Tokyo PIN: 100000', hidden: true },
        { input: 'Sam Delhi 110001', output: 'Name: Sam City: Delhi PIN: 110001', hidden: true },
      ],
      hints: [
        `Person has a member of type Address.`,
        `Access the city with person.address.city.`,
        `The nested struct can be filled field by field.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

struct Address {
    string city;
    int pin;
};

struct Person {
    string name;
    Address address;
};

int main() {
    string name, city;
    int pin;
    cin >> name >> city >> pin;

    Person person;
    person.name = name;
    person.address.city = city;
    person.address.pin = pin;

    cout << "Name: " << person.name;
    cout << " City: " << person.address.city;
    cout << " PIN: " << person.address.pin << endl;

    return 0;
}
`,
        explanationEn: 'Nesting groups fields by meaning while keeping every access explicit.',
        explanationHi: 'nesting fields ko meaning ke hisaab se group karta; har access explicit rehta.',
      },
      edgeCases: [],
      tags: ['cpp', 'structs', 'nested'],
    },
    {
      id: 'cpp-structs-l2-03-point-in-rectangle',
      title: 'Point In Rectangle',
      level: 2,
      seq: 11,
      type: 'coding',
      objective: 'Compare two structs geometrically.',
      concept: 'A point is inside an axis-aligned rectangle when both coordinates lie between the rectangle edges.',
      statement: `Define struct Rect with x1, y1, x2 and y2, and struct Point with x and y. Read a rectangle and a point, then print:
Inside
or
Outside

Edges count as inside. Assume x1 < x2 and y1 < y2.`,
      inputFormat: 'Six integers: x1 y1 x2 y2 px py.',
      outputFormat: 'One Inside/Outside line.',
      constraints: '-1000 <= coordinates <= 1000',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define struct Rect and struct Point */

int main() {
    int x1, y1, x2, y2, px, py;
    cin >> x1 >> y1 >> x2 >> y2 >> px >> py;

    /* TODO: test the point against the rectangle */

    return 0;
}
`,
      examples: [
        { input: '0 0 10 10 5 5', output: 'Inside', explanation: 'The point is in the middle of the rectangle.' },
      ],
      tests: [
        { input: '0 0 10 10 5 5', output: 'Inside', hidden: false },
        { input: '0 0 10 10 0 0', output: 'Inside', hidden: true },
        { input: '0 0 10 10 11 5', output: 'Outside', hidden: true },
        { input: '0 0 10 10 10 10', output: 'Inside', hidden: true },
        { input: '-5 -5 5 5 -5 0', output: 'Inside', hidden: true },
      ],
      hints: [
        `Check the x range first.`,
        `Then check the y range.`,
        `Use inclusive comparisons so the edges count.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

struct Rect {
    int x1, y1;
    int x2, y2;
};

struct Point {
    int x, y;
};

int main() {
    int x1, y1, x2, y2, px, py;
    cin >> x1 >> y1 >> x2 >> y2 >> px >> py;

    Rect rect = {x1, y1, x2, y2};
    Point point = {px, py};

    bool inside = point.x >= rect.x1 && point.x <= rect.x2 &&
                  point.y >= rect.y1 && point.y <= rect.y2;

    cout << (inside ? "Inside" : "Outside") << endl;

    return 0;
}
`,
        explanationEn: 'Both coordinate intervals must contain the point for it to be inside.',
        explanationHi: 'point inside hone ke liye dono coordinate intervals me hona chahiye.',
      },
      edgeCases: [],
      tags: ['cpp', 'structs', 'geometry'],
    },
    {
      id: 'cpp-structs-l2-04-inventory-total',
      title: 'Inventory Total',
      level: 2,
      seq: 12,
      type: 'coding',
      objective: 'Iterate an array of structs.',
      concept: 'Each item contributes price * quantity to the inventory value.',
      statement: `Define struct Item with name, price and qty. Read n, then n items, and print the total value:
Total: <value>`,
      inputFormat: 'n followed by n triples: name price qty.',
      outputFormat: 'One Total: line.',
      constraints: '1 <= n <= 100; 0 <= price, qty <= 1000',
      complexity: 'O(n)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

/* TODO: define struct Item here */

int main() {
    int n;
    cin >> n;

    /* TODO: read n items into an array, accumulate price * qty */

    return 0;
}
`,
      examples: [
        { input: '2 pen 10 3 book 50 2', output: 'Total: 130', explanation: 'Thirty plus one hundred is one hundred thirty.' },
      ],
      tests: [
        { input: '2 pen 10 3 book 50 2', output: 'Total: 130', hidden: false },
        { input: '1 x 100 0', output: 'Total: 0', hidden: true },
        { input: '3 a 5 2 b 6 3 c 7 4', output: 'Total: 56', hidden: true },
        { input: '2 tea 20 1 tea 20 2', output: 'Total: 60', hidden: true },
      ],
      hints: [
        `Use Item items[105];`,
        `Read all three fields for every item.`,
        `Add items[i].price * items[i].qty to the total.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

struct Item {
    string name;
    int price;
    int qty;
};

int main() {
    int n;
    cin >> n;

    Item items[105];
    for (int i = 0; i < n; ++i) {
        cin >> items[i].name >> items[i].price >> items[i].qty;
    }

    int total = 0;
    for (int i = 0; i < n; ++i) {
        total += items[i].price * items[i].qty;
    }

    cout << "Total: " << total << endl;

    return 0;
}
`,
        explanationEn: 'Arrays of structs let one loop handle a whole table of records.',
        explanationHi: 'structs ke arrays ek loop me poori records table handle karne dete.',
      },
      edgeCases: [],
      tags: ['cpp', 'structs', 'arrays'],
    },
    {
      id: 'cpp-structs-l2-05-pointer-raise',
      title: 'Pointer Price Raise',
      level: 2,
      seq: 13,
      type: 'coding',
      objective: 'Mutate a struct through a pointer.',
      concept: 'A pointer to a struct uses -> to access members and can modify the original.',
      statement: `Define struct Item with name and price. Write raisePrice(Item* item, int amount) that adds amount to the price.\n\nRead name, price and amount, call the function with the item address, then print:
Updated: <name> <price>`,
      inputFormat: 'A name, price and amount separated by spaces.',
      outputFormat: 'One Updated: line.',
      constraints: '1-20 characters; 0 <= price, amount <= 10000',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

/* TODO: define struct Item and raisePrice(Item*, int) */

int main() {
    string name;
    int price, amount;
    cin >> name >> price >> amount;

    /* TODO: build the item, call raisePrice(&item, amount), print */

    return 0;
}
`,
      examples: [
        { input: 'pen 10 5', output: 'Updated: pen 15', explanation: 'The pointer lets the function change the caller item.' },
      ],
      tests: [
        { input: 'pen 10 5', output: 'Updated: pen 15', hidden: false },
        { input: 'book 100 0', output: 'Updated: book 100', hidden: true },
        { input: 'tea 20 30', output: 'Updated: tea 50', hidden: true },
        { input: 'x 7 3', output: 'Updated: x 10', hidden: true },
      ],
      hints: [
        `The function parameter is Item* item.`,
        `Access members with item->price.`,
        `Pass &item from main.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

struct Item {
    string name;
    int price;
};

void raisePrice(Item* item, int amount) {
    item->price += amount;
}

int main() {
    string name;
    int price, amount;
    cin >> name >> price >> amount;

    Item item = {name, price};
    raisePrice(&item, amount);

    cout << "Updated: " << item.name << " " << item.price << endl;

    return 0;
}
`,
        explanationEn: 'Arrow access is shorthand for dereferencing the pointer and then selecting a member.',
        explanationHi: 'arrow access pointer dereference karke member select karne ka shorthand hai.',
      },
      edgeCases: [],
      tags: ['cpp', 'structs', 'pointers'],
    },
    {
      id: 'cpp-structs-l2-06-student-topper',
      title: 'Student Topper',
      level: 2,
      seq: 14,
      type: 'coding',
      objective: 'Find the best record in an array of structs.',
      concept: 'Track the index of the best record while scanning once.',
      statement: `Define struct Student with name and score. Read n students and print the name of the highest scorer:
Topper: <name>

If several students tie, choose the one that appears first.`,
      inputFormat: 'n followed by n name/score pairs.',
      outputFormat: 'One Topper: line.',
      constraints: '1 <= n <= 100; 0 <= score <= 100',
      complexity: 'O(n)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

/* TODO: define struct Student here */

int main() {
    int n;
    cin >> n;

    /* TODO: read students; track the first best score */

    return 0;
}
`,
      examples: [
        { input: '3 Ada 90 Bob 95 Cy 88', output: 'Topper: Bob', explanation: 'Bob has the highest score.' },
      ],
      tests: [
        { input: '3 Ada 90 Bob 95 Cy 88', output: 'Topper: Bob', hidden: false },
        { input: '2 A 80 B 80', output: 'Topper: A', hidden: true },
        { input: '1 Solo 42', output: 'Topper: Solo', hidden: true },
        { input: '4 A 10 B 99 C 99 D 5', output: 'Topper: B', hidden: true },
      ],
      hints: [
        `Start with the first student as the best.`,
        `Replace the best only when a score is strictly higher.`,
        `That strict comparison preserves the first tie.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

struct Student {
    string name;
    int score;
};

int main() {
    int n;
    cin >> n;

    Student students[105];
    for (int i = 0; i < n; ++i) {
        cin >> students[i].name >> students[i].score;
    }

    int best = 0;
    for (int i = 1; i < n; ++i) {
        if (students[i].score > students[best].score) {
            best = i;
        }
    }

    cout << "Topper: " << students[best].name << endl;

    return 0;
}
`,
        explanationEn: 'Strictly greater keeps the earliest record when scores are equal.',
        explanationHi: 'strictly greater equal scores par earliest record rakhta.',
      },
      edgeCases: [],
      tags: ['cpp', 'structs', 'arrays'],
    },
    {
      id: 'cpp-structs-l2-07-time-difference',
      title: 'Time Difference',
      level: 2,
      seq: 15,
      type: 'coding',
      objective: 'Convert struct fields to a common unit.',
      concept: 'Converting both times to minutes from midnight makes subtraction simple.',
      statement: `Define struct Time with hour and minute. Read two times on the same day and print how many minutes lie between them:
Minutes: <value>

The second time is not earlier than the first.`,
      inputFormat: 'Four integers: hour1 minute1 hour2 minute2.',
      outputFormat: 'One Minutes: line.',
      constraints: '0 <= hour <= 23; 0 <= minute <= 59',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define struct Time here */

int main() {
    int h1, m1, h2, m2;
    cin >> h1 >> m1 >> h2 >> m2;

    /* TODO: convert both to minutes from midnight and subtract */

    return 0;
}
`,
      examples: [
        { input: '9 0 10 30', output: 'Minutes: 90', explanation: 'Ninety minutes pass between 09:00 and 10:30.' },
      ],
      tests: [
        { input: '9 0 10 30', output: 'Minutes: 90', hidden: false },
        { input: '23 0 23 59', output: 'Minutes: 59', hidden: true },
        { input: '0 0 0 0', output: 'Minutes: 0', hidden: true },
        { input: '8 15 8 45', output: 'Minutes: 30', hidden: true },
      ],
      hints: [
        `Convert each time to hour * 60 + minute.`,
        `Subtract the earlier total from the later total.`,
        `No borrowing is needed once both are in minutes.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

struct Time {
    int hour;
    int minute;
};

int main() {
    int h1, m1, h2, m2;
    cin >> h1 >> m1 >> h2 >> m2;

    Time start = {h1, m1};
    Time finish = {h2, m2};

    int startMinutes = start.hour * 60 + start.minute;
    int finishMinutes = finish.hour * 60 + finish.minute;

    cout << "Minutes: " << finishMinutes - startMinutes << endl;

    return 0;
}
`,
        explanationEn: 'A common unit turns a field-by-field subtraction into one integer subtraction.',
        explanationHi: 'common unit field-by-field subtraction ko ek integer subtraction bana deta.',
      },
      edgeCases: [],
      tags: ['cpp', 'structs', 'time'],
    },
    {
      id: 'cpp-structs-l3-01-sort-products',
      title: 'Sort Products By Price',
      level: 3,
      seq: 16,
      type: 'coding',
      objective: 'Stably sort an array of structs.',
      concept: 'Compare the price field and swap whole records when out of order.',
      statement: `Define struct Product with name and price. Read n products and sort them by price ascending using a stable sort. Print one product per line:
<name> <price>

Equal prices keep their input order.`,
      inputFormat: 'n followed by n name/price pairs.',
      outputFormat: 'n lines of name and price.',
      constraints: '1 <= n <= 100; 0 <= price <= 10000',
      complexity: 'O(n^2) with bubble sort',
      starterCode: `#include <iostream>
#include <string>
#include <algorithm>
using namespace std;

/* TODO: define struct Product here */

int main() {
    int n;
    cin >> n;

    /* TODO: read products; stable bubble sort by price; print */

    return 0;
}
`,
      examples: [
        { input: '3 pen 20 book 10 bag 15', output: `book 10\nbag 15\npen 20`, explanation: 'The products are ordered from cheapest to most expensive.' },
      ],
      tests: [
        { input: '3 pen 20 book 10 bag 15', output: `book 10\nbag 15\npen 20`, hidden: false },
        { input: '2 b 5 a 5', output: `b 5\na 5`, hidden: true },
        { input: '1 x 7', output: 'x 7', hidden: true },
        { input: '4 a 9 b 1 c 5 d 1', output: `b 1\nd 1\nc 5\na 9`, hidden: true },
      ],
      hints: [
        `Compare products[j].price > products[j + 1].price.`,
        `Swapping structs swaps all fields together.`,
        `Use strict greater so equal prices never swap.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
#include <algorithm>
using namespace std;

struct Product {
    string name;
    int price;
};

int main() {
    int n;
    cin >> n;

    Product items[105];
    for (int i = 0; i < n; ++i) {
        cin >> items[i].name >> items[i].price;
    }

    for (int i = 0; i < n - 1; ++i) {
        for (int j = 0; j < n - 1 - i; ++j) {
            if (items[j].price > items[j + 1].price) {
                swap(items[j], items[j + 1]);
            }
        }
    }

    for (int i = 0; i < n; ++i) {
        cout << items[i].name << " " << items[i].price << endl;
    }

    return 0;
}
`,
        explanationEn: 'A strict comparison in bubble sort makes the sort stable for equal keys.',
        explanationHi: 'bubble sort me strict comparison equal keys ke liye sort stable banata.',
      },
      edgeCases: [],
      tags: ['cpp', 'structs', 'sorting'],
    },
    {
      id: 'cpp-structs-l3-02-rectangle-overlap',
      title: 'Rectangle Overlap',
      level: 3,
      seq: 17,
      type: 'coding',
      objective: 'Test overlap between two struct records.',
      concept: 'Two axis-aligned rectangles overlap only when their x intervals and y intervals overlap.',
      statement: `Define struct Rect with x1, y1, x2 and y2. Read two rectangles and print:
Overlap
or
No overlap

Touching edges do not count as overlap. Assume x1 < x2 and y1 < y2 for both.`,
      inputFormat: 'Eight integers: the two rectangles.',
      outputFormat: 'One Overlap/No overlap line.',
      constraints: '-1000 <= coordinates <= 1000',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define struct Rect here */

int main() {
    int x1, y1, x2, y2, x3, y3, x4, y4;
    cin >> x1 >> y1 >> x2 >> y2 >> x3 >> y3 >> x4 >> y4;

    /* TODO: build both rectangles and test interval overlap */

    return 0;
}
`,
      examples: [
        { input: '0 0 10 10 5 5 15 15', output: 'Overlap', explanation: 'The rectangles share a region.' },
      ],
      tests: [
        { input: '0 0 10 10 5 5 15 15', output: 'Overlap', hidden: false },
        { input: '0 0 10 10 10 0 20 10', output: 'No overlap', hidden: true },
        { input: '0 0 4 4 1 1 3 3', output: 'Overlap', hidden: true },
        { input: '0 0 2 2 3 3 5 5', output: 'No overlap', hidden: true },
      ],
      hints: [
        `Separated on x means a.x2 <= b.x1 or b.x2 <= a.x1.`,
        `Separated on y works the same way.`,
        `Overlap requires both intervals to overlap strictly.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

struct Rect {
    int x1, y1;
    int x2, y2;
};

bool overlaps(const Rect& a, const Rect& b) {
    if (a.x2 <= b.x1 || b.x2 <= a.x1) {
        return false;
    }
    if (a.y2 <= b.y1 || b.y2 <= a.y1) {
        return false;
    }
    return true;
}

int main() {
    int x1, y1, x2, y2, x3, y3, x4, y4;
    cin >> x1 >> y1 >> x2 >> y2 >> x3 >> y3 >> x4 >> y4;

    Rect a = {x1, y1, x2, y2};
    Rect b = {x3, y3, x4, y4};

    cout << (overlaps(a, b) ? "Overlap" : "No overlap") << endl;

    return 0;
}
`,
        explanationEn: 'Strict inequalities are what exclude edge-touching rectangles.',
        explanationHi: 'strict inequalities hi edge-touching rectangles ko exclude karte.',
      },
      edgeCases: [],
      tags: ['cpp', 'structs', 'geometry'],
    },
    {
      id: 'cpp-structs-l3-03-simplify-fraction',
      title: 'Simplify Fraction',
      level: 3,
      seq: 18,
      type: 'coding',
      objective: 'Normalise a struct using a helper function.',
      concept: 'Divide numerator and denominator by their GCD and keep the denominator positive.',
      statement: `Define struct Fraction with num and den. Read a fraction and print it in lowest terms:
Simplified: <num>/<den>

The denominator can be negative in the input but must be positive in the output.`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'One Simplified: line.',
      constraints: '-1000 <= num <= 1000; -1000 <= den <= 1000; den != 0',
      complexity: 'O(log max)',
      starterCode: `#include <iostream>
#include <cstdlib>
using namespace std;

/* TODO: define struct Fraction and a gcd helper */

int main() {
    int num, den;
    cin >> num >> den;

    /* TODO: simplify and print with a positive denominator */

    return 0;
}
`,
      examples: [
        { input: '6 8', output: 'Simplified: 3/4', explanation: 'Both parts divide by two.' },
      ],
      tests: [
        { input: '6 8', output: 'Simplified: 3/4', hidden: false },
        { input: '10 5', output: 'Simplified: 2/1', hidden: true },
        { input: '-4 6', output: 'Simplified: -2/3', hidden: true },
        { input: '0 5', output: 'Simplified: 0/1', hidden: true },
        { input: '3 -9', output: 'Simplified: -1/3', hidden: true },
      ],
      hints: [
        `Take the GCD of the absolute values.`,
        `Divide both parts by the GCD.`,
        `If the denominator is negative, negate both parts.`,
      ],
      solution: {
        code: `#include <iostream>
#include <cstdlib>
using namespace std;

struct Fraction {
    int num;
    int den;
};

int gcdOf(int a, int b) {
    a = abs(a);
    b = abs(b);
    while (b != 0) {
        int t = a % b;
        a = b;
        b = t;
    }
    return a;
}

int main() {
    int num, den;
    cin >> num >> den;

    Fraction f = {num, den};
    int g = gcdOf(f.num, f.den);
    f.num /= g;
    f.den /= g;

    if (f.den < 0) {
        f.num = -f.num;
        f.den = -f.den;
    }

    cout << "Simplified: " << f.num << "/" << f.den << endl;

    return 0;
}
`,
        explanationEn: 'Sign normalisation after reduction keeps the canonical form unique.',
        explanationHi: 'reduction ke baad sign normalisation canonical form unique rakhta.',
      },
      edgeCases: [],
      tags: ['cpp', 'structs', 'math'],
    },
    {
      id: 'cpp-structs-l3-04-complex-multiply',
      title: 'Complex Multiplication',
      level: 3,
      seq: 19,
      type: 'coding',
      objective: 'Combine struct fields with a multi-step formula.',
      concept: '(a + bi)(c + di) has real part ac - bd and imaginary part ad + bc.',
      statement: `Define struct Complex with real and imag. Read two complex numbers and print:
Product: <a>+<b>i

Use a minus sign when the imaginary part is negative, as in Product: 23-2i.`,
      inputFormat: 'Four integers: real1 imag1 real2 imag2.',
      outputFormat: 'One Product: line.',
      constraints: '-100 <= values <= 100',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
#include <cstdlib>
using namespace std;

/* TODO: define struct Complex here */

int main() {
    int r1, i1, r2, i2;
    cin >> r1 >> i1 >> r2 >> i2;

    /* TODO: multiply the two complex numbers and print */

    return 0;
}
`,
      examples: [
        { input: '1 2 3 4', output: 'Product: -5+10i', explanation: '(1 + 2i)(3 + 4i) is -5 + 10i.' },
      ],
      tests: [
        { input: '1 2 3 4', output: 'Product: -5+10i', hidden: false },
        { input: '2 -3 4 5', output: 'Product: 23-2i', hidden: true },
        { input: '0 1 0 1', output: 'Product: -1+0i', hidden: true },
        { input: '2 3 2 -3', output: 'Product: 13+0i', hidden: true },
      ],
      hints: [
        `Real part: ac - bd.`,
        `Imaginary part: ad + bc.`,
        `Print the sign separately from the magnitude.`,
      ],
      solution: {
        code: `#include <iostream>
#include <cstdlib>
using namespace std;

struct Complex {
    int real;
    int imag;
};

int main() {
    int r1, i1, r2, i2;
    cin >> r1 >> i1 >> r2 >> i2;

    Complex a = {r1, i1};
    Complex b = {r2, i2};
    Complex product;
    product.real = a.real * b.real - a.imag * b.imag;
    product.imag = a.real * b.imag + a.imag * b.real;

    cout << "Product: " << product.real;
    if (product.imag < 0) {
        cout << "-" << abs(product.imag);
    } else {
        cout << "+" << product.imag;
    }
    cout << "i" << endl;

    return 0;
}
`,
        explanationEn: 'The cross terms are easy to mix up, so writing the formula first helps.',
        explanationHi: 'cross terms easily mix ho jate; pehle formula likhna help karta.',
      },
      edgeCases: [],
      tags: ['cpp', 'structs', 'math'],
    },
    {
      id: 'cpp-structs-l3-05-polynomial-evaluate',
      title: 'Polynomial Evaluate',
      level: 3,
      seq: 20,
      type: 'coding',
      objective: 'Store an array inside a struct and evaluate it.',
      concept: 'Horner\'s method evaluates a polynomial with one multiply and one add per coefficient.',
      statement: `Define struct Polynomial with a coefficient count and an array of up to 10 coefficients stored highest degree first. Read n, n coefficients and x, then print:
Value: <value>

Evaluate with Horner's method.`,
      inputFormat: 'n, then n coefficients, then x.',
      outputFormat: 'One Value: line.',
      constraints: '1 <= n <= 10; |coefficients| <= 100; |x| <= 100',
      complexity: 'O(n)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define struct Polynomial with count and coeff[10] */

int main() {
    int n;
    cin >> n;

    /* TODO: read coefficients highest first, then x */

    /* TODO: evaluate with Horner's method and print Value: */

    return 0;
}
`,
      examples: [
        { input: '3 2 3 4 2', output: 'Value: 18', explanation: '2x^2 + 3x + 4 at x = 2 is 8 + 6 + 4 = 18.' },
      ],
      tests: [
        { input: '3 2 3 4 2', output: 'Value: 18', hidden: false },
        { input: '1 5 10', output: 'Value: 5', hidden: true },
        { input: '4 1 0 -2 5 3', output: 'Value: 26', hidden: true },
        { input: '2 1 -1 1', output: 'Value: 0', hidden: true },
      ],
      hints: [
        `Store the coefficients in poly.coeff.`,
        `Start value at coeff[0].`,
        `For each later coefficient, value = value * x + coeff[i].`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

struct Polynomial {
    int count;
    int coeff[10];
};

int main() {
    Polynomial poly;
    cin >> poly.count;
    for (int i = 0; i < poly.count; ++i) {
        cin >> poly.coeff[i];
    }

    int x;
    cin >> x;

    int value = poly.coeff[0];
    for (int i = 1; i < poly.count; ++i) {
        value = value * x + poly.coeff[i];
    }

    cout << "Value: " << value << endl;

    return 0;
}
`,
        explanationEn: 'A struct can own a fixed-size array, which keeps the polynomial data together.',
        explanationHi: 'struct fixed-size array own kar sakta; polynomial data saath rehta.',
      },
      edgeCases: [],
      tags: ['cpp', 'structs', 'arrays'],
    },
  ],
};
