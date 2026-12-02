'use strict';
/* cpp-oop-classes specs — C++ topic 13 of 14 (25 q: L1 x10, L2 x9, L3 x6).
   Class-specific deck: private fields, constructors, initializer lists,
   default and delegating constructors, const methods, this, static members,
   composition, arrays of objects, new/delete, destructors and operator
   overloading (+, <<, ==, ++, [], <). Duplicate check vs java/oop-classes and
   python/oop-classes lists; fresh scenarios: thermostat, recipe, scoreboard,
   coffee, odometer, gym member, cash register, die, playlist, traffic light,
   drone battery, elevator, sale revenue, plants, computer/CPU, money,
   versions, cylinder, locker pointer, tally, dates, indexed scores, probe
   lifetime, booking and matrix addition. No inheritance in this deck. */

module.exports = {
  language: 'cpp',
  topic: {
    id: 'cpp-oop-classes',
    name: 'OOP: Classes',
    description: 'C++ classes and objects: encapsulation, constructors, const methods, this, static members, composition, object arrays and pointers, destructors and operator overloading.',
    sort_order: 13,
  },
  questions: [
    {
      id: 'cpp-oop-classes-l1-01-thermostat',
      title: 'Thermostat Class',
      level: 1,
      seq: 1,
      type: 'coding',
      objective: 'Create a class with a private field and public methods.',
      concept: 'Private data is changed only through the class interface.',
      statement: `Define a class Thermostat with a private temperature field, a constructor that sets it, a warmer(delta) method and a const getTemp() method. Read a starting temperature and a delta, then print:\nTemp: <value>`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'One Temp: line.',
      constraints: '-50 <= temperature <= 100',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define class Thermostat here */

int main() {
    int start, delta;
    cin >> start >> delta;

    /* TODO: construct a Thermostat, warm it and print Temp: */

    return 0;
}
`,
      examples: [
        { input: '20 3', output: 'Temp: 23', explanation: 'The warmer method adds the delta to the stored temperature.' },
      ],
      tests: [
        { input: '20 3', output: 'Temp: 23', hidden: false },
        { input: '15 -5', output: 'Temp: 10', hidden: true },
        { input: '0 0', output: 'Temp: 0', hidden: true },
        { input: '30 12', output: 'Temp: 42', hidden: true },
      ],
      hints: [
        `Put temp under private.`,
        `The constructor receives the starting value.`,
        `warmer adds delta; getTemp returns the field.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

class Thermostat {
private:
    int temp;
public:
    Thermostat(int t) {
        temp = t;
    }
    void warmer(int delta) {
        temp += delta;
    }
    int getTemp() const {
        return temp;
    }
};

int main() {
    int start, delta;
    cin >> start >> delta;

    Thermostat thermostat(start);
    thermostat.warmer(delta);

    cout << "Temp: " << thermostat.getTemp() << endl;

    return 0;
}
`,
        explanationEn: 'The private field cannot be edited accidentally from main; the method is the controlled interface.',
        explanationHi: 'private field main se galti se edit nahi hota; method controlled interface hai.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'classes'],
    },
    {
      id: 'cpp-oop-classes-l1-02-recipe-scale',
      title: 'Recipe Scale',
      level: 1,
      seq: 2,
      type: 'coding',
      objective: 'Store a string and a number in one object.',
      concept: 'A method can update one field while other fields stay unchanged.',
      statement: `Define a class Recipe with a name and servings. Add a parameterized constructor, a scale(factor) method and a const describe() method that returns:\nRecipe: <name> Servings: <servings>`,
      inputFormat: 'A name, servings and scale factor separated by spaces.',
      outputFormat: 'One Recipe: line.',
      constraints: '1 <= servings <= 100; 1 <= factor <= 10',
      complexity: 'O(length of name)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

/* TODO: define class Recipe here */

int main() {
    string name;
    int servings, factor;
    cin >> name >> servings >> factor;

    /* TODO: build the recipe, scale it and print describe() */

    return 0;
}
`,
      examples: [
        { input: 'Pasta 2 3', output: 'Recipe: Pasta Servings: 6', explanation: 'Two servings tripled become six.' },
      ],
      tests: [
        { input: 'Pasta 2 3', output: 'Recipe: Pasta Servings: 6', hidden: false },
        { input: 'Soup 4 1', output: 'Recipe: Soup Servings: 4', hidden: true },
        { input: 'Cake 1 5', output: 'Recipe: Cake Servings: 5', hidden: true },
        { input: 'Rice 3 2', output: 'Recipe: Rice Servings: 6', hidden: true },
      ],
      hints: [
        `describe returns a string built with + and to_string.`,
        `scale multiplies servings by factor.`,
        `The method does not need to change name.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

class Recipe {
private:
    string name;
    int servings;
public:
    Recipe(const string& n, int s) {
        name = n;
        servings = s;
    }
    void scale(int factor) {
        servings *= factor;
    }
    string describe() const {
        return "Recipe: " + name + " Servings: " + to_string(servings);
    }
};

int main() {
    string name;
    int servings, factor;
    cin >> name >> servings >> factor;

    Recipe recipe(name, servings);
    recipe.scale(factor);

    cout << recipe.describe() << endl;

    return 0;
}
`,
        explanationEn: 'describe is const because reporting the recipe must not change it.',
        explanationHi: 'describe const hai kyunki recipe report karna use badalna nahi chahiye.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'classes'],
    },
    {
      id: 'cpp-oop-classes-l1-03-scoreboard',
      title: 'Scoreboard Class',
      level: 1,
      seq: 3,
      type: 'coding',
      objective: 'Keep two counters inside one object.',
      concept: 'Methods can own separate pieces of state, and const methods can read them together.',
      statement: `Define a class Scoreboard with private home and away scores. The default constructor starts at 0-0. Add homeGoal(), awayGoal() and a const print() method that emits:\nScore: <home>-<away>\n\nRead n and n commands H or A, then print the score.`,
      inputFormat: 'n followed by n characters H or A.',
      outputFormat: 'One Score: line.',
      constraints: '0 <= n <= 100',
      complexity: 'O(n)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define class Scoreboard here */

int main() {
    int n;
    cin >> n;

    /* TODO: create a scoreboard, process n commands, print it */

    return 0;
}
`,
      examples: [
        { input: '3 H H A', output: 'Score: 2-1', explanation: 'Two home goals and one away goal.' },
      ],
      tests: [
        { input: '3 H H A', output: 'Score: 2-1', hidden: false },
        { input: '0', output: 'Score: 0-0', hidden: true },
        { input: '5 A A A H A', output: 'Score: 1-4', hidden: true },
        { input: '2 H H', output: 'Score: 2-0', hidden: true },
      ],
      hints: [
        `Initialize both scores to zero in the constructor.`,
        `homeGoal increments home; awayGoal increments away.`,
        `Read each command into a char.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

class Scoreboard {
private:
    int home;
    int away;
public:
    Scoreboard() {
        home = 0;
        away = 0;
    }
    void homeGoal() {
        ++home;
    }
    void awayGoal() {
        ++away;
    }
    void print() const {
        cout << "Score: " << home << "-" << away << endl;
    }
};

int main() {
    int n;
    cin >> n;

    Scoreboard board;
    for (int i = 0; i < n; ++i) {
        char command;
        cin >> command;
        if (command == 'H') {
            board.homeGoal();
        } else {
            board.awayGoal();
        }
    }

    board.print();

    return 0;
}
`,
        explanationEn: 'The object keeps the match state; main only sends commands.',
        explanationHi: 'object match state rakhta; main sirf commands bhejta.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'classes'],
    },
    {
      id: 'cpp-oop-classes-l1-04-coffee-order',
      title: 'Coffee Order',
      level: 1,
      seq: 4,
      type: 'coding',
      objective: 'Use a constructor initializer list.',
      concept: 'An initializer list constructs members directly instead of assigning after default construction.',
      statement: `Define a class Coffee with private size and shots. Use a constructor initializer list and a const label() method that returns:\nCoffee: <size> x<shots>\n\nRead the size and number of shots, then print the label.`,
      inputFormat: 'A size word and an integer separated by a space.',
      outputFormat: 'One Coffee: line.',
      constraints: '1 <= shots <= 10',
      complexity: 'O(length of size)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

/* TODO: define class Coffee here */

int main() {
    string size;
    int shots;
    cin >> size >> shots;

    /* TODO: construct the coffee and print its label */

    return 0;
}
`,
      examples: [
        { input: 'small 1', output: 'Coffee: small x1', explanation: 'The label combines both stored fields.' },
      ],
      tests: [
        { input: 'small 1', output: 'Coffee: small x1', hidden: false },
        { input: 'large 3', output: 'Coffee: large x3', hidden: true },
        { input: 'medium 2', output: 'Coffee: medium x2', hidden: true },
        { input: 'mega 4', output: 'Coffee: mega x4', hidden: true },
      ],
      hints: [
        `The constructor signature is Coffee(const string& s, int sh).`,
        `Write : size(s), shots(sh) after the parameter list.`,
        `label is const and returns a string.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

class Coffee {
private:
    string size;
    int shots;
public:
    Coffee(const string& s, int sh) : size(s), shots(sh) {
    }
    string label() const {
        return "Coffee: " + size + " x" + to_string(shots);
    }
};

int main() {
    string size;
    int shots;
    cin >> size >> shots;

    Coffee coffee(size, shots);

    cout << coffee.label() << endl;

    return 0;
}
`,
        explanationEn: 'The initializer list initialises members in declaration order, before the constructor body runs.',
        explanationHi: 'initializer list members ko declaration order me constructor body se pehle initialize karti.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'constructors'],
    },
    {
      id: 'cpp-oop-classes-l1-05-odometer',
      title: 'Odometer And this',
      level: 1,
      seq: 5,
      type: 'coding',
      objective: 'Disambiguate a parameter and a field with this.',
      concept: 'this points to the current object, so this->km names the field when a parameter is also called km.',
      statement: `Define a class Odometer with a private km field. Use this->km in the constructor and in a drive(km) method. Read a starting distance and a distance to add, then print:\nOdometer: <value>`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'One Odometer: line.',
      constraints: '0 <= km <= 1000000',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define class Odometer and use this->km */

int main() {
    int start, add;
    cin >> start >> add;

    /* TODO: drive and print Odometer: */

    return 0;
}
`,
      examples: [
        { input: '100 50', output: 'Odometer: 150', explanation: 'The method adds to the current object distance.' },
      ],
      tests: [
        { input: '100 50', output: 'Odometer: 150', hidden: false },
        { input: '0 10', output: 'Odometer: 10', hidden: true },
        { input: '999 1', output: 'Odometer: 1000', hidden: true },
        { input: '12345 1', output: 'Odometer: 12346', hidden: true },
      ],
      hints: [
        `The field and the parameter can share the name km.`,
        `this->km always means the member.`,
        `drive adds the parameter to this->km.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

class Odometer {
private:
    int km;
public:
    Odometer(int km) {
        this->km = km;
    }
    void drive(int km) {
        this->km += km;
    }
    int getKm() const {
        return km;
    }
};

int main() {
    int start, add;
    cin >> start >> add;

    Odometer odometer(start);
    odometer.drive(add);

    cout << "Odometer: " << odometer.getKm() << endl;

    return 0;
}
`,
        explanationEn: 'Without this->, the parameter would shadow the field and no member would be updated.',
        explanationHi: 'this-> ke bina parameter field ko shadow karta aur member update nahi hota.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'this'],
    },
    {
      id: 'cpp-oop-classes-l1-06-gym-member',
      title: 'Gym Member',
      level: 1,
      seq: 6,
      type: 'coding',
      objective: 'Write a default constructor.',
      concept: 'A default constructor establishes a valid initial state with no arguments.',
      statement: `Define a class Member with a private visits count. The default constructor sets visits to zero, checkIn() increments it and getVisits() is const. Read n and call checkIn n times, then print:\nVisits: <count>`,
      inputFormat: 'One integer n.',
      outputFormat: 'One Visits: line.',
      constraints: '0 <= n <= 100',
      complexity: 'O(n)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define class Member with a default constructor */

int main() {
    int n;
    cin >> n;

    /* TODO: create a member, check in n times, print Visits: */

    return 0;
}
`,
      examples: [
        { input: '1', output: 'Visits: 1', explanation: 'One check-in produces one visit.' },
      ],
      tests: [
        { input: '0', output: 'Visits: 0', hidden: false },
        { input: '1', output: 'Visits: 1', hidden: true },
        { input: '5', output: 'Visits: 5', hidden: true },
        { input: '12', output: 'Visits: 12', hidden: true },
      ],
      hints: [
        `The constructor takes no arguments.`,
        `Set visits to zero in the constructor body.`,
        `checkIn uses ++visits.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

class Member {
private:
    int visits;
public:
    Member() {
        visits = 0;
    }
    void checkIn() {
        ++visits;
    }
    int getVisits() const {
        return visits;
    }
};

int main() {
    int n;
    cin >> n;

    Member member;
    for (int i = 0; i < n; ++i) {
        member.checkIn();
    }

    cout << "Visits: " << member.getVisits() << endl;

    return 0;
}
`,
        explanationEn: 'A default constructor lets the object be created without any starting data.',
        explanationHi: 'default constructor object ko bina starting data ke create karne deta.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'constructors'],
    },
    {
      id: 'cpp-oop-classes-l1-07-cash-register',
      title: 'Cash Register',
      level: 1,
      seq: 7,
      type: 'coding',
      objective: 'Accumulate values through a method.',
      concept: 'A private accumulator can only grow through the public add method.',
      statement: `Define a class Register with a private total that starts at zero. Add add(price) and a const getTotal() method. Read n prices, add each and print:\nTotal: <value>`,
      inputFormat: 'n followed by n integers.',
      outputFormat: 'One Total: line.',
      constraints: '0 <= n <= 100; 0 <= price <= 1000',
      complexity: 'O(n)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define class Register here */

int main() {
    int n;
    cin >> n;

    /* TODO: add n prices and print the total */

    return 0;
}
`,
      examples: [
        { input: '3 10 20 30', output: 'Total: 60', explanation: 'The three prices sum to sixty.' },
      ],
      tests: [
        { input: '3 10 20 30', output: 'Total: 60', hidden: false },
        { input: '1 5', output: 'Total: 5', hidden: true },
        { input: '4 0 0 0 0', output: 'Total: 0', hidden: true },
        { input: '2 99 1', output: 'Total: 100', hidden: true },
      ],
      hints: [
        `Initialise total in the constructor.`,
        `add does total += price.`,
        `Read each price into a temporary variable.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

class Register {
private:
    int total;
public:
    Register() {
        total = 0;
    }
    void add(int price) {
        total += price;
    }
    int getTotal() const {
        return total;
    }
};

int main() {
    int n;
    cin >> n;

    Register reg;
    for (int i = 0; i < n; ++i) {
        int price;
        cin >> price;
        reg.add(price);
    }

    cout << "Total: " << reg.getTotal() << endl;

    return 0;
}
`,
        explanationEn: 'The caller never touches total directly, which prevents accidental resets.',
        explanationHi: 'caller total ko directly touch nahi karta; isliye accidental reset nahi hota.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'classes'],
    },
    {
      id: 'cpp-oop-classes-l1-08-die-face',
      title: 'Die Face',
      level: 1,
      seq: 8,
      type: 'coding',
      objective: 'Validate data in a constructor.',
      concept: 'A constructor can reject invalid state and replace it with a safe default.',
      statement: `Define a class Die with a private face. The constructor keeps a face from 1 to 6 and substitutes 1 for anything else. Add const value() and opposite() methods, where opposite is 7 - face. Read a face and print:\nFace: <value> Opposite: <opposite>`,
      inputFormat: 'One integer.',
      outputFormat: 'One Face/Opposite line.',
      constraints: '-100 <= face <= 100',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define class Die with validation in the constructor */

int main() {
    int face;
    cin >> face;

    /* TODO: construct the die and print face and opposite */

    return 0;
}
`,
      examples: [
        { input: '3', output: 'Face: 3 Opposite: 4', explanation: 'Three and four are opposite faces.' },
      ],
      tests: [
        { input: '1', output: 'Face: 1 Opposite: 6', hidden: false },
        { input: '6', output: 'Face: 6 Opposite: 1', hidden: true },
        { input: '3', output: 'Face: 3 Opposite: 4', hidden: true },
        { input: '9', output: 'Face: 1 Opposite: 6', hidden: true },
      ],
      hints: [
        `Check face >= 1 && face <= 6 in the constructor.`,
        `Assign 1 when the value is outside that range.`,
        `opposite returns 7 - face.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

class Die {
private:
    int face;
public:
    Die(int f) {
        if (f >= 1 && f <= 6) {
            face = f;
        } else {
            face = 1;
        }
    }
    int value() const {
        return face;
    }
    int opposite() const {
        return 7 - face;
    }
};

int main() {
    int face;
    cin >> face;

    Die die(face);

    cout << "Face: " << die.value() << " Opposite: " << die.opposite() << endl;

    return 0;
}
`,
        explanationEn: 'Validation at construction keeps every later method working with a valid face.',
        explanationHi: 'construction par validation har later method ko valid face deta.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'validation'],
    },
    {
      id: 'cpp-oop-classes-l1-09-playlist-duration',
      title: 'Playlist Duration',
      level: 1,
      seq: 9,
      type: 'coding',
      objective: 'Maintain two related counters in one object.',
      concept: 'Adding a song updates both the song count and the total duration.',
      statement: `Define a class Playlist with private songs and seconds, both starting at zero. addSong(length) increments songs and adds the length. Add a const duration() method returning MM:SS and const getSongs(). Read n song lengths, then print:\nSongs: <count> Time: <MM:SS>`,
      inputFormat: 'n followed by n lengths in seconds.',
      outputFormat: 'One Songs/Time line.',
      constraints: '0 <= n <= 100; 0 <= length <= 3599',
      complexity: 'O(n)',
      starterCode: `#include <iostream>
#include <string>
#include <sstream>
#include <iomanip>
using namespace std;

/* TODO: define class Playlist here */

int main() {
    int n;
    cin >> n;

    /* TODO: add n songs and print Songs: and Time: */

    return 0;
}
`,
      examples: [
        { input: '2 125 61', output: 'Songs: 2 Time: 03:06', explanation: 'The lengths total 186 seconds, which is 03:06.' },
      ],
      tests: [
        { input: '2 125 61', output: 'Songs: 2 Time: 03:06', hidden: false },
        { input: '0', output: 'Songs: 0 Time: 00:00', hidden: true },
        { input: '1 3599', output: 'Songs: 1 Time: 59:59', hidden: true },
        { input: '3 60 60 60', output: 'Songs: 3 Time: 03:00', hidden: true },
      ],
      hints: [
        `duration computes minutes and seconds from the total.`,
        `Use ostringstream with setfill('0') and setw(2).`,
        `Both songs and seconds are updated by addSong.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
#include <sstream>
#include <iomanip>
using namespace std;

class Playlist {
private:
    int songs;
    int seconds;
public:
    Playlist() {
        songs = 0;
        seconds = 0;
    }
    void addSong(int length) {
        ++songs;
        seconds += length;
    }
    int getSongs() const {
        return songs;
    }
    string duration() const {
        ostringstream out;
        out << setfill('0') << setw(2) << seconds / 60;
        out << ":" << setfill('0') << setw(2) << seconds % 60;
        return out.str();
    }
};

int main() {
    int n;
    cin >> n;

    Playlist playlist;
    for (int i = 0; i < n; ++i) {
        int length;
        cin >> length;
        playlist.addSong(length);
    }

    cout << "Songs: " << playlist.getSongs() << " Time: " << playlist.duration() << endl;

    return 0;
}
`,
        explanationEn: 'A const method can format a string without changing either counter.',
        explanationHi: 'const method dono counters badle bina string format kar sakta.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'classes'],
    },
    {
      id: 'cpp-oop-classes-l1-10-traffic-light',
      title: 'Traffic Light',
      level: 1,
      seq: 10,
      type: 'coding',
      objective: 'Advance an object through states.',
      concept: 'A small integer state can cycle with modulo arithmetic.',
      statement: `Define a class Light whose default state is Red. next() advances Red to Green, Green to Yellow and Yellow back to Red. Add a const color() method. Read n advances, then print:\nLight: <color>`,
      inputFormat: 'One integer n.',
      outputFormat: 'One Light: line.',
      constraints: '0 <= n <= 1000',
      complexity: 'O(n)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define class Light here */

int main() {
    int n;
    cin >> n;

    /* TODO: advance n times and print the colour */

    return 0;
}
`,
      examples: [
        { input: '1', output: 'Light: Green', explanation: 'One advance changes Red to Green.' },
      ],
      tests: [
        { input: '0', output: 'Light: Red', hidden: false },
        { input: '1', output: 'Light: Green', hidden: true },
        { input: '2', output: 'Light: Yellow', hidden: true },
        { input: '3', output: 'Light: Red', hidden: true },
        { input: '5', output: 'Light: Yellow', hidden: true },
      ],
      hints: [
        `Store state as 0, 1 or 2.`,
        `next uses (state + 1) % 3.`,
        `colour maps the state to Red, Green or Yellow.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

class Light {
private:
    int state;
public:
    Light() {
        state = 0;
    }
    void next() {
        state = (state + 1) % 3;
    }
    string color() const {
        if (state == 0) {
            return "Red";
        }
        if (state == 1) {
            return "Green";
        }
        return "Yellow";
    }
};

int main() {
    int n;
    cin >> n;

    Light light;
    for (int i = 0; i < n; ++i) {
        light.next();
    }

    cout << "Light: " << light.color() << endl;

    return 0;
}
`,
        explanationEn: 'Modulo keeps the state inside the three valid values.',
        explanationHi: 'modulo state ko teen valid values ke andar rakhta.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'classes'],
    },
    {
      id: 'cpp-oop-classes-l2-01-drone-battery',
      title: 'Drone Battery',
      level: 2,
      seq: 11,
      type: 'coding',
      objective: 'Clamp an object field to a valid range.',
      concept: 'Charge and drain keep the percentage between zero and one hundred.',
      statement: `Define a class Battery with a private percent. The constructor clamps the starting value to 0..100. drain(amount) reduces it without going below zero, and charge(amount) raises it without exceeding 100. Add a const level() method. Read start, drain and charge, then print:\nBattery: <percent>`,
      inputFormat: 'Three integers: start drain charge.',
      outputFormat: 'One Battery: line.',
      constraints: '0 <= start <= 150; 0 <= amounts <= 150',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define class Battery with clamped operations */

int main() {
    int start, drainAmount, chargeAmount;
    cin >> start >> drainAmount >> chargeAmount;

    /* TODO: apply drain and charge and print Battery: */

    return 0;
}
`,
      examples: [
        { input: '80 30 10', output: 'Battery: 60', explanation: 'Eighty minus thirty is fifty, then plus ten is sixty.' },
      ],
      tests: [
        { input: '80 30 10', output: 'Battery: 60', hidden: false },
        { input: '10 20 5', output: 'Battery: 5', hidden: true },
        { input: '50 50 100', output: 'Battery: 100', hidden: true },
        { input: '0 0 0', output: 'Battery: 0', hidden: true },
      ],
      hints: [
        `Clamp before storing start.`,
        `After draining, if percent < 0 set it to 0.`,
        `After charging, if percent > 100 set it to 100.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

class Battery {
private:
    int percent;
public:
    Battery(int p) {
        if (p < 0) {
            percent = 0;
        } else if (p > 100) {
            percent = 100;
        } else {
            percent = p;
        }
    }
    void drain(int amount) {
        percent -= amount;
        if (percent < 0) {
            percent = 0;
        }
    }
    void charge(int amount) {
        percent += amount;
        if (percent > 100) {
            percent = 100;
        }
    }
    int level() const {
        return percent;
    }
};

int main() {
    int start, drainAmount, chargeAmount;
    cin >> start >> drainAmount >> chargeAmount;

    Battery battery(start);
    battery.drain(drainAmount);
    battery.charge(chargeAmount);

    cout << "Battery: " << battery.level() << endl;

    return 0;
}
`,
        explanationEn: 'Clamping after every operation preserves the class invariant.',
        explanationHi: 'har operation ke baad clamping class invariant preserve karti.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'validation'],
    },
    {
      id: 'cpp-oop-classes-l2-02-elevator',
      title: 'Elevator Limits',
      level: 2,
      seq: 12,
      type: 'coding',
      objective: 'Reject invalid state changes.',
      concept: 'A move to a floor outside the building is ignored rather than clamped.',
      statement: `Define a class Elevator that starts at floor 0. moveTo(target) changes the floor only when target is between 0 and 10 inclusive; otherwise it ignores the request. Add const current(). Read n requests and print:\nFloor: <value>`,
      inputFormat: 'n followed by n target floors.',
      outputFormat: 'One Floor: line.',
      constraints: '0 <= n <= 100; -100 <= target <= 100',
      complexity: 'O(n)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define class Elevator with a 0..10 range check */

int main() {
    int n;
    cin >> n;

    /* TODO: process n requests and print Floor: */

    return 0;
}
`,
      examples: [
        { input: '3 5 12 3', output: 'Floor: 3', explanation: 'The invalid twelfth floor is ignored, then the lift moves to three.' },
      ],
      tests: [
        { input: '3 5 12 3', output: 'Floor: 3', hidden: false },
        { input: '2 -1 2', output: 'Floor: 2', hidden: true },
        { input: '0', output: 'Floor: 0', hidden: true },
        { input: '4 10 11 0 9', output: 'Floor: 9', hidden: true },
      ],
      hints: [
        `Check target >= 0 && target <= 10.`,
        `Only assign the floor inside that condition.`,
        `Invalid requests leave the current floor unchanged.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

class Elevator {
private:
    int floor;
public:
    Elevator() {
        floor = 0;
    }
    void moveTo(int target) {
        if (target >= 0 && target <= 10) {
            floor = target;
        }
    }
    int current() const {
        return floor;
    }
};

int main() {
    int n;
    cin >> n;

    Elevator elevator;
    for (int i = 0; i < n; ++i) {
        int target;
        cin >> target;
        elevator.moveTo(target);
    }

    cout << "Floor: " << elevator.current() << endl;

    return 0;
}
`,
        explanationEn: 'Ignoring invalid input is safer than clamping it to a floor the user did not request.',
        explanationHi: 'invalid input ignore karna us floor par clamp karne se safer hai jo user ne nahi maanga.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'validation'],
    },
    {
      id: 'cpp-oop-classes-l2-03-sale-revenue',
      title: 'Shared Revenue',
      level: 2,
      seq: 13,
      type: 'coding',
      objective: 'Use a static data member across objects.',
      concept: 'A static member belongs to the class, not to any one instance.',
      statement: `Define a class Sale with a private amount and a static int total. The constructor adds the amount to the shared total. Add a static getTotal(). Read n sale amounts, create one Sale per amount, then print:\nRevenue: <total>`,
      inputFormat: 'n followed by n integers.',
      outputFormat: 'One Revenue: line.',
      constraints: '0 <= n <= 100; 0 <= amount <= 100000',
      complexity: 'O(n)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define class Sale with static int total */

int main() {
    int n;
    cin >> n;

    /* TODO: create n Sale objects and print Revenue: */

    return 0;
}
`,
      examples: [
        { input: '2 250 750', output: 'Revenue: 1000', explanation: 'Both objects contribute to the same class total.' },
      ],
      tests: [
        { input: '2 250 750', output: 'Revenue: 1000', hidden: false },
        { input: '1 5', output: 'Revenue: 5', hidden: true },
        { input: '4 0 0 0 0', output: 'Revenue: 0', hidden: true },
        { input: '3 5 5 5', output: 'Revenue: 15', hidden: true },
      ],
      hints: [
        `Declare static int total; inside the class.`,
        `Define int Sale::total = 0; outside.`,
        `The constructor does total += amount.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

class Sale {
private:
    int amount;
    static int total;
public:
    Sale(int a) {
        amount = a;
        total += a;
    }
    int getAmount() const {
        return amount;
    }
    static int getTotal() {
        return total;
    }
};

int Sale::total = 0;

int main() {
    int n;
    cin >> n;

    for (int i = 0; i < n; ++i) {
        int amount;
        cin >> amount;
        Sale sale(amount);
    }

    cout << "Revenue: " << Sale::getTotal() << endl;

    return 0;
}
`,
        explanationEn: 'The shared total survives individual objects and is read through the class name.',
        explanationHi: 'shared total individual objects ke baad bhi rehta aur class name se read hota.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'static'],
    },
    {
      id: 'cpp-oop-classes-l2-04-tallest-plant',
      title: 'Tallest Plant',
      level: 2,
      seq: 14,
      type: 'coding',
      objective: 'Store objects in an array.',
      concept: 'An array of class objects works like an array of structs, with access through methods.',
      statement: `Define a class Plant with name and height. Read n plants into an array and print the name of the tallest one:\nTallest: <name>\n\nFirst plant wins a tie.`,
      inputFormat: 'n followed by n name/height pairs.',
      outputFormat: 'One Tallest: line.',
      constraints: '1 <= n <= 100; 1 <= height <= 1000',
      complexity: 'O(n)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

/* TODO: define class Plant here */

int main() {
    int n;
    cin >> n;

    /* TODO: read n plants, find the tallest, print Tallest: */

    return 0;
}
`,
      examples: [
        { input: '3 Rose 30 Tulip 45 Fern 20', output: 'Tallest: Tulip', explanation: 'Tulip has the greatest height.' },
      ],
      tests: [
        { input: '3 Rose 30 Tulip 45 Fern 20', output: 'Tallest: Tulip', hidden: false },
        { input: '2 A 10 B 10', output: 'Tallest: A', hidden: true },
        { input: '1 Solo 5', output: 'Tallest: Solo', hidden: true },
        { input: '4 Oak 100 Pine 80 Elm 100 Birch 20', output: 'Tallest: Oak', hidden: true },
      ],
      hints: [
        `Use Plant plants[105];`,
        `Start best at index 0.`,
        `Replace only when a later height is strictly greater.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

class Plant {
private:
    string name;
    int height;
public:
    Plant() {
        height = 0;
    }
    Plant(const string& n, int h) {
        name = n;
        height = h;
    }
    string getName() const {
        return name;
    }
    int getHeight() const {
        return height;
    }
};

int main() {
    int n;
    cin >> n;

    Plant plants[105];
    for (int i = 0; i < n; ++i) {
        string name;
        int height;
        cin >> name >> height;
        plants[i] = Plant(name, height);
    }

    int best = 0;
    for (int i = 1; i < n; ++i) {
        if (plants[i].getHeight() > plants[best].getHeight()) {
            best = i;
        }
    }

    cout << "Tallest: " << plants[best].getName() << endl;

    return 0;
}
`,
        explanationEn: 'Assignment copies the whole object, so the temporary Plant can initialise each slot.',
        explanationHi: 'assignment poora object copy karti; temporary Plant har slot initialize kar sakta.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'arrays'],
    },
    {
      id: 'cpp-oop-classes-l2-05-computer-cpu',
      title: 'Computer With CPU',
      level: 2,
      seq: 15,
      type: 'coding',
      objective: 'Build a class from another class.',
      concept: 'Composition stores a complete object as a member and delegates work to it.',
      statement: `Define a class CPU with model and cores, plus describe() returning "<model> <cores>-core". Define a class Computer containing a CPU and RAM. Its const describe() returns:\nComputer: <cpu description> RAM: <ram>\n\nRead model, cores and RAM, then print the description.`,
      inputFormat: 'A model word, cores and RAM separated by spaces.',
      outputFormat: 'One Computer: line.',
      constraints: '1 <= cores <= 64; 1 <= ram <= 256',
      complexity: 'O(length of model)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

/* TODO: define class CPU and class Computer (composition) */

int main() {
    string model;
    int cores, ram;
    cin >> model >> cores >> ram;

    /* TODO: build CPU and Computer, print describe() */

    return 0;
}
`,
      examples: [
        { input: 'i5 4 16', output: 'Computer: i5 4-core RAM: 16', explanation: 'The computer description embeds the CPU description.' },
      ],
      tests: [
        { input: 'i5 4 16', output: 'Computer: i5 4-core RAM: 16', hidden: false },
        { input: 'Ryzen 8 32', output: 'Computer: Ryzen 8-core RAM: 32', hidden: true },
        { input: 'M1 8 8', output: 'Computer: M1 8-core RAM: 8', hidden: true },
        { input: 'Atom 2 4', output: 'Computer: Atom 2-core RAM: 4', hidden: true },
      ],
      hints: [
        `CPU::describe returns the first half of the message.`,
        `Computer holds a CPU member.`,
        `Computer::describe concatenates cpu.describe() with the RAM part.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

class CPU {
private:
    string model;
    int cores;
public:
    CPU(const string& m, int c) {
        model = m;
        cores = c;
    }
    string describe() const {
        return model + " " + to_string(cores) + "-core";
    }
};

class Computer {
private:
    CPU cpu;
    int ram;
public:
    Computer(const CPU& c, int r) : cpu(c), ram(r) {
    }
    string describe() const {
        return "Computer: " + cpu.describe() + " RAM: " + to_string(ram);
    }
};

int main() {
    string model;
    int cores, ram;
    cin >> model >> cores >> ram;

    CPU cpu(model, cores);
    Computer computer(cpu, ram);

    cout << computer.describe() << endl;

    return 0;
}
`,
        explanationEn: 'The CPU constructor runs as part of constructing the Computer, before the Computer body.',
        explanationHi: 'CPU constructor Computer banate waqt Computer body se pehle chalta.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'composition'],
    },
    {
      id: 'cpp-oop-classes-l2-06-money-sum',
      title: 'Money Sum',
      level: 2,
      seq: 16,
      type: 'coding',
      objective: 'Overload + and << for a class.',
      concept: 'Operator overloading lets class values use the same syntax as built-in values.',
      statement: `Define a class Money with rupees and paise. The constructor normalises paise above 99. Overload + to add two amounts and << to print as rupees.paise with two paise digits. Read two amounts and print:\nSum: <amount>`,
      inputFormat: 'Four integers: rupees1 paise1 rupees2 paise2.',
      outputFormat: 'One Sum: line.',
      constraints: '0 <= rupees <= 10000; 0 <= paise <= 1000',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
#include <iomanip>
using namespace std;

/* TODO: define class Money with operator+ and operator<< */

int main() {
    int r1, p1, r2, p2;
    cin >> r1 >> p1 >> r2 >> p2;

    /* TODO: add and print Sum: */

    return 0;
}
`,
      examples: [
        { input: '1 50 2 75', output: 'Sum: 4.25', explanation: 'One rupee fifty plus two rupees seventy-five is four rupees twenty-five.' },
      ],
      tests: [
        { input: '1 50 2 75', output: 'Sum: 4.25', hidden: false },
        { input: '0 99 0 1', output: 'Sum: 1.00', hidden: true },
        { input: '5 0 0 5', output: 'Sum: 5.05', hidden: true },
        { input: '10 125 0 0', output: 'Sum: 11.25', hidden: true },
      ],
      hints: [
        `The constructor does rupees = r + p / 100 and paise = p % 100.`,
        `operator+ returns Money(rupees + other.rupees, paise + other.paise).`,
        `Use setw(2) and setfill('0') when printing paise.`,
      ],
      solution: {
        code: `#include <iostream>
#include <iomanip>
using namespace std;

class Money {
private:
    int rupees;
    int paise;
public:
    Money(int r, int p) {
        rupees = r + p / 100;
        paise = p % 100;
    }
    Money operator+(const Money& other) const {
        return Money(rupees + other.rupees, paise + other.paise);
    }
    friend ostream& operator<<(ostream& out, const Money& money) {
        out << money.rupees << "." << setfill('0') << setw(2) << money.paise;
        return out;
    }
};

int main() {
    int r1, p1, r2, p2;
    cin >> r1 >> p1 >> r2 >> p2;

    Money a(r1, p1);
    Money b(r2, p2);

    cout << "Sum: " << a + b << endl;

    return 0;
}
`,
        explanationEn: 'The constructor is reused by operator+ so normalisation happens automatically.',
        explanationHi: 'operator+ constructor reuse karta; isliye normalisation automatically hoti.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'operators'],
    },
    {
      id: 'cpp-oop-classes-l2-07-version-equality',
      title: 'Version Equality',
      level: 2,
      seq: 17,
      type: 'coding',
      objective: 'Overload == for a small value class.',
      concept: 'Two versions are equal only when all three components match.',
      statement: `Define a class Version with major, minor and patch. Overload == to compare all three fields. Read two versions and print:\nEqual\nor\nNot equal`,
      inputFormat: 'Six integers: major1 minor1 patch1 major2 minor2 patch2.',
      outputFormat: 'One equality line.',
      constraints: '0 <= component <= 1000',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define class Version with operator== */

int main() {
    int a, b, c, d, e, f;
    cin >> a >> b >> c >> d >> e >> f;

    /* TODO: compare and print Equal or Not equal */

    return 0;
}
`,
      examples: [
        { input: '1 2 3 1 2 3', output: 'Equal', explanation: 'All three components match.' },
      ],
      tests: [
        { input: '1 2 3 1 2 3', output: 'Equal', hidden: false },
        { input: '1 2 3 1 2 4', output: 'Not equal', hidden: true },
        { input: '2 0 0 2 0 0', output: 'Equal', hidden: true },
        { input: '0 1 0 1 0 0', output: 'Not equal', hidden: true },
      ],
      hints: [
        `operator== takes a const Version& and returns bool.`,
        `Compare major, then minor, then patch.`,
        `All three comparisons must be true.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

class Version {
private:
    int major;
    int minor;
    int patch;
public:
    Version(int a, int b, int c) {
        major = a;
        minor = b;
        patch = c;
    }
    bool operator==(const Version& other) const {
        return major == other.major && minor == other.minor && patch == other.patch;
    }
};

int main() {
    int a, b, c, d, e, f;
    cin >> a >> b >> c >> d >> e >> f;

    Version first(a, b, c);
    Version second(d, e, f);

    cout << (first == second ? "Equal" : "Not equal") << endl;

    return 0;
}
`,
        explanationEn: 'The operator is const because comparing must not modify either operand.',
        explanationHi: 'operator const hai kyunki comparison dono operands ko badalna nahi chahiye.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'operators'],
    },
    {
      id: 'cpp-oop-classes-l2-08-cylinder-volume',
      title: 'Cylinder Volume',
      level: 2,
      seq: 18,
      type: 'coding',
      objective: 'Call a const method through a const object.',
      concept: 'Only const member functions may be called on a const object.',
      statement: `Define a class Cylinder with radius and height and a const volume() method. Use pi = 3.14159. Read radius and height, create a const Cylinder and print:\nVolume: <value>\n\nUse two decimals.`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'One Volume: line.',
      constraints: '1 <= radius, height <= 100',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
#include <iomanip>
using namespace std;

/* TODO: define class Cylinder with a const volume() method */

int main() {
    int radius, height;
    cin >> radius >> height;

    /* TODO: create a const Cylinder and print Volume: */

    return 0;
}
`,
      examples: [
        { input: '1 1', output: 'Volume: 3.14', explanation: 'Pi times one squared times one is about 3.14.' },
      ],
      tests: [
        { input: '1 1', output: 'Volume: 3.14', hidden: false },
        { input: '2 5', output: 'Volume: 62.83', hidden: true },
        { input: '3 3', output: 'Volume: 84.82', hidden: true },
        { input: '10 10', output: 'Volume: 3141.59', hidden: true },
      ],
      hints: [
        `volume returns 3.14159 * radius * radius * height.`,
        `Mark volume const.`,
        `Use fixed and setprecision(2).`,
      ],
      solution: {
        code: `#include <iostream>
#include <iomanip>
using namespace std;

class Cylinder {
private:
    int radius;
    int height;
public:
    Cylinder(int r, int h) : radius(r), height(h) {
    }
    double volume() const {
        return 3.14159 * radius * radius * height;
    }
};

int main() {
    int radius, height;
    cin >> radius >> height;

    const Cylinder cylinder(radius, height);

    cout << fixed << setprecision(2);
    cout << "Volume: " << cylinder.volume() << endl;

    return 0;
}
`,
        explanationEn: 'The const object promises not to change, and the const method respects that promise.',
        explanationHi: 'const object badalne ka promise nahi deta, aur const method us promise ko respect karta.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'const'],
    },
    {
      id: 'cpp-oop-classes-l2-09-locker-pointer',
      title: 'Locker Pointer',
      level: 2,
      seq: 19,
      type: 'coding',
      objective: 'Create and destroy an object with new and delete.',
      concept: 'A pointer to an object uses -> to call members and delete releases the object.',
      statement: `Define a class Locker with number and owner, plus a const label() method returning "Locker <number>: <owner>". Read the number and owner, create the locker with new, print its label, then delete it. Output:\n<label>`,
      inputFormat: 'A number and an owner word separated by a space.',
      outputFormat: 'One Locker line.',
      constraints: '1 <= number <= 9999',
      complexity: 'O(length of owner)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

/* TODO: define class Locker here */

int main() {
    int number;
    string owner;
    cin >> number >> owner;

    /* TODO: create with new, print label through the pointer, delete */

    return 0;
}
`,
      examples: [
        { input: '12 Ada', output: 'Locker 12: Ada', explanation: 'The pointer calls label through arrow syntax.' },
      ],
      tests: [
        { input: '12 Ada', output: 'Locker 12: Ada', hidden: false },
        { input: '1 Bob', output: 'Locker 1: Bob', hidden: true },
        { input: '999 Z', output: 'Locker 999: Z', hidden: true },
        { input: '7 Ravi', output: 'Locker 7: Ravi', hidden: true },
      ],
      hints: [
        `Locker* locker = new Locker(number, owner);`,
        `Call locker->label().`,
        `Finish with delete locker;`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

class Locker {
private:
    int number;
    string owner;
public:
    Locker(int n, const string& o) {
        number = n;
        owner = o;
    }
    string label() const {
        return "Locker " + to_string(number) + ": " + owner;
    }
};

int main() {
    int number;
    string owner;
    cin >> number >> owner;

    Locker* locker = new Locker(number, owner);
    cout << locker->label() << endl;
    delete locker;

    return 0;
}
`,
        explanationEn: 'Every new needs a matching delete; the pointer is only a handle to the object.',
        explanationHi: 'har new ke liye matching delete chahiye; pointer sirf object ka handle hai.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'pointers'],
    },
    {
      id: 'cpp-oop-classes-l3-01-tally-increment',
      title: 'Tally Increment',
      level: 3,
      seq: 20,
      type: 'coding',
      objective: 'Overload prefix and postfix increment.',
      concept: 'Prefix ++ changes the object and returns it; postfix returns the old value and then changes the object.',
      statement: `Define a class Tally with one int. Overload prefix ++ and postfix ++. Read a starting value and n. Apply one prefix increment, then n postfix increments. Print:\nPrefix: <prefix result> Postfix: <last postfix result> Final: <final value>`,
      inputFormat: 'A starting value and n separated by a space.',
      outputFormat: 'One Prefix/Postfix/Final line.',
      constraints: '0 <= start <= 1000; 1 <= n <= 100',
      complexity: 'O(n)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define class Tally with prefix and postfix operator++ */

int main() {
    int start, n;
    cin >> start >> n;

    /* TODO: one prefix, then n postfix increments, print all three values */

    return 0;
}
`,
      examples: [
        { input: '5 1', output: 'Prefix: 6 Postfix: 6 Final: 7', explanation: 'The prefix result is already incremented; the postfix result is the old value.' },
      ],
      tests: [
        { input: '5 1', output: 'Prefix: 6 Postfix: 6 Final: 7', hidden: false },
        { input: '0 2', output: 'Prefix: 1 Postfix: 2 Final: 3', hidden: true },
        { input: '10 2', output: 'Prefix: 11 Postfix: 12 Final: 13', hidden: true },
        { input: '99 1', output: 'Prefix: 100 Postfix: 100 Final: 101', hidden: true },
      ],
      hints: [
        `Prefix returns Tally&.`,
        `Postfix takes a dummy int parameter and returns Tally by value.`,
        `Save the old value before incrementing in postfix.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

class Tally {
private:
    int value;
public:
    Tally(int v) {
        value = v;
    }
    Tally& operator++() {
        ++value;
        return *this;
    }
    Tally operator++(int) {
        Tally old(value);
        ++value;
        return old;
    }
    int get() const {
        return value;
    }
};

int main() {
    int start, n;
    cin >> start >> n;

    Tally tally(start);
    Tally prefix = ++tally;
    Tally post(0);
    for (int i = 0; i < n; ++i) {
        post = tally++;
    }

    cout << "Prefix: " << prefix.get();
    cout << " Postfix: " << post.get();
    cout << " Final: " << tally.get() << endl;

    return 0;
}
`,
        explanationEn: 'The dummy int parameter is the conventional marker that distinguishes postfix ++.',
        explanationHi: 'dummy int parameter conventional marker hai jo postfix ++ ko alag karta.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'operators'],
    },
    {
      id: 'cpp-oop-classes-l3-02-date-earliest',
      title: 'Earliest Date',
      level: 3,
      seq: 21,
      type: 'coding',
      objective: 'Overload < and use it on an array of objects.',
      concept: 'A comparison operator defines chronological ordering year first, then month, then day.',
      statement: `Define a class Date with day, month and year. Overload < so earlier dates compare smaller. Read n dates and print the earliest:\nEarliest: DD/MM/YYYY\n\nFirst date wins a tie.`,
      inputFormat: 'n followed by n day/month/year triples.',
      outputFormat: 'One Earliest: line.',
      constraints: '1 <= n <= 100; valid calendar dates',
      complexity: 'O(n)',
      starterCode: `#include <iostream>
#include <iomanip>
using namespace std;

/* TODO: define class Date with operator< and a print method */

int main() {
    int n;
    cin >> n;

    /* TODO: read dates, find the earliest, print it */

    return 0;
}
`,
      examples: [
        { input: '3 5 8 2026 1 1 2020 31 12 2019', output: 'Earliest: 31/12/2019', explanation: '2019 comes before both later years.' },
      ],
      tests: [
        { input: '3 5 8 2026 1 1 2020 31 12 2019', output: 'Earliest: 31/12/2019', hidden: false },
        { input: '2 1 1 2020 1 1 2020', output: 'Earliest: 01/01/2020', hidden: true },
        { input: '1 29 2 2024', output: 'Earliest: 29/02/2024', hidden: true },
        { input: '3 1 2 2000 1 3 2000 1 2 1999', output: 'Earliest: 01/02/1999', hidden: true },
      ],
      hints: [
        `Compare year first.`,
        `If years are equal, compare month, then day.`,
        `Use strict less so ties keep the earlier array element.`,
      ],
      solution: {
        code: `#include <iostream>
#include <iomanip>
using namespace std;

class Date {
private:
    int day;
    int month;
    int year;
public:
    Date() {
        day = 1;
        month = 1;
        year = 2000;
    }
    Date(int d, int m, int y) {
        day = d;
        month = m;
        year = y;
    }
    bool operator<(const Date& other) const {
        if (year != other.year) {
            return year < other.year;
        }
        if (month != other.month) {
            return month < other.month;
        }
        return day < other.day;
    }
    void print() const {
        cout << setfill('0') << setw(2) << day << "/";
        cout << setfill('0') << setw(2) << month << "/";
        cout << year;
    }
};

int main() {
    int n;
    cin >> n;

    Date dates[105];
    for (int i = 0; i < n; ++i) {
        int d, m, y;
        cin >> d >> m >> y;
        dates[i] = Date(d, m, y);
    }

    int best = 0;
    for (int i = 1; i < n; ++i) {
        if (dates[i] < dates[best]) {
            best = i;
        }
    }

    cout << "Earliest: ";
    dates[best].print();
    cout << endl;

    return 0;
}
`,
        explanationEn: 'Defining < once lets every comparison in the loop stay readable.',
        explanationHi: 'ek baar < define karne se loop ke saare comparisons readable rehte.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'operators'],
    },
    {
      id: 'cpp-oop-classes-l3-03-score-index',
      title: 'Indexed Scores',
      level: 3,
      seq: 22,
      type: 'coding',
      objective: 'Overload [] to return a mutable reference.',
      concept: 'Returning int& from operator[] lets the caller assign through the index.',
      statement: `Define a class Scores holding up to 10 values. Add add(value) and overload [] to return a reference to a value. Read n values, an index and a new value. Replace that index and print:\nUpdated: <values separated by spaces>`,
      inputFormat: 'n, n values, index and new value.',
      outputFormat: 'One Updated: line.',
      constraints: '1 <= n <= 10; 0 <= index < n; |values| <= 1000',
      complexity: 'O(n)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define class Scores with int& operator[](int) */

int main() {
    int n;
    cin >> n;

    /* TODO: fill scores, update scores[index], print Updated: */

    return 0;
}
`,
      examples: [
        { input: '3 10 20 30 1 99', output: 'Updated: 10 99 30', explanation: 'Index one is replaced by ninety-nine.' },
      ],
      tests: [
        { input: '3 10 20 30 1 99', output: 'Updated: 10 99 30', hidden: false },
        { input: '1 5 0 7', output: 'Updated: 7', hidden: true },
        { input: '2 1 2 1 4', output: 'Updated: 1 4', hidden: true },
        { input: '4 9 8 7 6 3 0', output: 'Updated: 9 8 7 0', hidden: true },
      ],
      hints: [
        `Store count and an int array.`,
        `operator[] should return int&.`,
        `scores[index] = newValue then works directly.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

class Scores {
private:
    int values[10];
    int count;
public:
    Scores() {
        count = 0;
    }
    void add(int value) {
        values[count] = value;
        ++count;
    }
    int& operator[](int index) {
        return values[index];
    }
    int operator[](int index) const {
        return values[index];
    }
    int size() const {
        return count;
    }
};

int main() {
    int n;
    cin >> n;

    Scores scores;
    for (int i = 0; i < n; ++i) {
        int value;
        cin >> value;
        scores.add(value);
    }

    int index, value;
    cin >> index >> value;
    scores[index] = value;

    cout << "Updated: ";
    for (int i = 0; i < scores.size(); ++i) {
        if (i > 0) {
            cout << " ";
        }
        cout << scores[i];
    }
    cout << endl;

    return 0;
}
`,
        explanationEn: 'Returning int& is what makes the indexing expression assignable.',
        explanationHi: 'int& return karna hi indexing expression ko assignable banata.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'operators'],
    },
    {
      id: 'cpp-oop-classes-l3-04-probe-lifetime',
      title: 'Probe Lifetime',
      level: 3,
      seq: 23,
      type: 'coding',
      objective: 'Track live objects with a static counter and a destructor.',
      concept: 'Constructors increment a shared counter; destructors decrement it when objects die.',
      statement: `Define a class Probe with a static alive counter. The constructor increments it and the destructor decrements it. Add static count(). Read n, create a dynamic array of n probes inside a block, and print the counter at three moments:\nStart: <value>\nInside: <value>\nEnd: <value>`,
      inputFormat: 'One integer n.',
      outputFormat: 'Three lines: Start, Inside and End.',
      constraints: '0 <= n <= 100',
      complexity: 'O(n)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define class Probe with static alive, constructor and destructor */

int main() {
    int n;
    cin >> n;

    /* TODO: print Start, create/delete n probes in a block, print Inside and End */

    return 0;
}
`,
      examples: [
        { input: '3', output: `Start: 0
Inside: 3
End: 0`, explanation: 'Three probes are alive inside the block, then the destructors run.' },
      ],
      tests: [
        { input: '3', output: `Start: 0
Inside: 3
End: 0`, hidden: false },
        { input: '1', output: `Start: 0
Inside: 1
End: 0`, hidden: true },
        { input: '0', output: `Start: 0
Inside: 0
End: 0`, hidden: true },
        { input: '5', output: `Start: 0
Inside: 5
End: 0`, hidden: true },
      ],
      hints: [
        `Declare static int alive; inside the class.`,
        `Define int Probe::alive = 0; outside.`,
        `Use new Probe[n] and delete[] probes; inside the block.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

class Probe {
private:
    static int alive;
public:
    Probe() {
        ++alive;
    }
    ~Probe() {
        --alive;
    }
    static int count() {
        return alive;
    }
};

int Probe::alive = 0;

int main() {
    int n;
    cin >> n;

    cout << "Start: " << Probe::count() << endl;
    {
        Probe* probes = new Probe[n];
        cout << "Inside: " << Probe::count() << endl;
        delete[] probes;
    }
    cout << "End: " << Probe::count() << endl;

    return 0;
}
`,
        explanationEn: 'delete[] runs the destructor for every element, so the alive count returns to zero.',
        explanationHi: 'delete[] har element ka destructor chalata, isliye alive count zero par aata.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'static'],
    },
    {
      id: 'cpp-oop-classes-l3-05-booking-delegation',
      title: 'Booking Delegation',
      level: 3,
      seq: 24,
      type: 'coding',
      objective: 'Use a delegating constructor and validation.',
      concept: 'One constructor can delegate to another to keep default values in a single place.',
      statement: `Define a class Booking with guests and room. The default constructor delegates to Booking(1, "standard"). The two-argument constructor clamps guests below 1 to 1. describe() returns "Booking: <room> <guests>". Read mode 1 for a default booking, or mode 2 followed by guests and room. Print describe().`,
      inputFormat: 'Mode 1, or mode 2 followed by guests and room.',
      outputFormat: 'One Booking: line.',
      constraints: '0 <= guests <= 20; room is one word',
      complexity: 'O(length of room)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

/* TODO: define class Booking with a delegating default constructor */

int main() {
    int mode;
    cin >> mode;

    /* TODO: create the requested booking and print describe() */

    return 0;
}
`,
      examples: [
        { input: '1', output: 'Booking: standard 1', explanation: 'The default booking delegates to one guest in a standard room.' },
      ],
      tests: [
        { input: '1', output: 'Booking: standard 1', hidden: false },
        { input: '2 3 suite', output: 'Booking: suite 3', hidden: true },
        { input: '2 0 single', output: 'Booking: single 1', hidden: true },
        { input: '2 5 family', output: 'Booking: family 5', hidden: true },
      ],
      hints: [
        `Write Booking() : Booking(1, "standard") {}.`,
        `In the two-argument constructor, clamp guests to at least 1.`,
        `Read mode first, then the extra fields only in mode 2.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

class Booking {
private:
    int guests;
    string room;
public:
    Booking() : Booking(1, "standard") {
    }
    Booking(int g, const string& r) {
        guests = (g < 1) ? 1 : g;
        room = r;
    }
    string describe() const {
        return "Booking: " + room + " " + to_string(guests);
    }
};

int main() {
    int mode;
    cin >> mode;

    if (mode == 1) {
        Booking booking;
        cout << booking.describe() << endl;
    } else {
        int guests;
        string room;
        cin >> guests >> room;
        Booking booking(guests, room);
        cout << booking.describe() << endl;
    }

    return 0;
}
`,
        explanationEn: 'Delegation avoids repeating the default room and guest count in two places.',
        explanationHi: 'delegation default room aur guest count ko do jagah repeat hone se bachati.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'constructors'],
    },
    {
      id: 'cpp-oop-classes-l3-06-matrix-sum',
      title: 'Matrix Sum',
      level: 3,
      seq: 25,
      type: 'coding',
      objective: 'Overload + for a class containing an array.',
      concept: 'The result matrix is built field by field and returned by value.',
      statement: `Define a class Matrix for a 2x2 integer matrix. Add read(), print() and operator+ that adds matching cells. Read two matrices (eight integers), add them and print the result as two lines of two numbers.`,
      inputFormat: 'Eight integers: the first matrix row by row, then the second.',
      outputFormat: 'Two lines with two numbers each.',
      constraints: '|values| <= 1000',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define class Matrix with read, print and operator+ */

int main() {
    /* TODO: read two matrices, add, print the sum */

    return 0;
}
`,
      examples: [
        { input: '1 2 3 4 5 6 7 8', output: `6 8
10 12`, explanation: 'Each cell is the sum of the matching cells.' },
      ],
      tests: [
        { input: '1 2 3 4 5 6 7 8', output: `6 8
10 12`, hidden: false },
        { input: '0 0 0 0 0 0 0 0', output: `0 0
0 0`, hidden: true },
        { input: '1 -1 2 -2 -1 1 -2 2', output: `0 0
0 0`, hidden: true },
        { input: '10 20 30 40 1 2 3 4', output: `11 22
33 44`, hidden: true },
      ],
      hints: [
        `Store int cells[2][2].`,
        `operator+ creates a result Matrix and fills every cell.`,
        `print outputs a space between cells and a newline after each row.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

class Matrix {
private:
    int cells[2][2];
public:
    Matrix() {
        for (int i = 0; i < 2; ++i) {
            for (int j = 0; j < 2; ++j) {
                cells[i][j] = 0;
            }
        }
    }
    void read() {
        for (int i = 0; i < 2; ++i) {
            for (int j = 0; j < 2; ++j) {
                cin >> cells[i][j];
            }
        }
    }
    Matrix operator+(const Matrix& other) const {
        Matrix result;
        for (int i = 0; i < 2; ++i) {
            for (int j = 0; j < 2; ++j) {
                result.cells[i][j] = cells[i][j] + other.cells[i][j];
            }
        }
        return result;
    }
    void print() const {
        for (int i = 0; i < 2; ++i) {
            cout << cells[i][0] << " " << cells[i][1] << endl;
        }
    }
};

int main() {
    Matrix first;
    Matrix second;
    first.read();
    second.read();

    Matrix sum = first + second;
    sum.print();

    return 0;
}
`,
        explanationEn: 'Because operator+ is a member, the left operand is the current object.',
        explanationHi: 'operator+ member hai, isliye left operand current object hai.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'operators'],
    },
  ],
};
