'use strict';
/* cpp-oop-inheritance specs — C++ topic 14 of 14 (25 q: L1 x10, L2 x9, L3 x6).
   Covers public inheritance, protected members, base constructor arguments,
   constructor/destructor order, overriding, virtual dispatch, non-virtual
   hiding, abstract classes, polymorphic arrays, virtual destructors, object
   slicing, dynamic_cast, template method and pure virtual helpers.
   Fresh scenarios vs java/oop-inheritance and java/oop-abstract: appliances,
   instruments, courses, notifications, payments, sensors, game characters,
   tasks, cars, printers, memberships, reports, shipping, laptops, discounts,
   media, beverages and exporters. */

module.exports = {
  language: 'cpp',
  topic: {
    id: 'cpp-oop-inheritance',
    name: 'OOP: Inheritance',
    description: 'C++ inheritance and polymorphism: public derivation, protected members, base constructors, overriding, virtual dispatch, abstract classes, virtual destructors, slicing and dynamic_cast.',
    sort_order: 14,
  },
  questions: [
    {
      id: 'cpp-oop-inheritance-l1-01-appliance-power',
      title: 'Appliance Power',
      level: 1,
      seq: 1,
      type: 'coding',
      objective: 'Inherit methods and protected state.',
      concept: 'A derived class can use protected base members and inherited public methods.',
      statement: `Define class Appliance with a protected bool on, turnOn(), turnOff() and isOn(). Define class Heater : public Appliance with power() returning 1500 when on and 0 otherwise. Read n commands on/off, apply them, then print:\nPower: <value>`,
      inputFormat: 'n followed by n commands on or off.',
      outputFormat: 'One Power: line.',
      constraints: '0 <= n <= 100',
      complexity: 'O(n)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

/* TODO: define Appliance and Heater : public Appliance */

int main() {
    int n;
    cin >> n;

    /* TODO: apply n commands and print Power: */

    return 0;
}
`,
      examples: [
        { input: '3 on off on', output: 'Power: 1500', explanation: 'The last command turns the heater on.' },
      ],
      tests: [
        { input: '3 on off on', output: 'Power: 1500', hidden: false },
        { input: '2 off on', output: 'Power: 1500', hidden: true },
        { input: '1 off', output: 'Power: 0', hidden: true },
        { input: '4 on on off off', output: 'Power: 0', hidden: true },
      ],
      hints: [
        `Make on protected so Heater can read it.`,
        `Heater inherits turnOn and turnOff unchanged.`,
        `power returns on ? 1500 : 0.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

class Appliance {
protected:
    bool on;
public:
    Appliance() {
        on = false;
    }
    void turnOn() {
        on = true;
    }
    void turnOff() {
        on = false;
    }
    bool isOn() const {
        return on;
    }
};

class Heater : public Appliance {
public:
    int power() const {
        return on ? 1500 : 0;
    }
};

int main() {
    int n;
    cin >> n;

    Heater heater;
    for (int i = 0; i < n; ++i) {
        string command;
        cin >> command;
        if (command == "on") {
            heater.turnOn();
        } else {
            heater.turnOff();
        }
    }

    cout << "Power: " << heater.power() << endl;

    return 0;
}
`,
        explanationEn: 'Public inheritance makes the base interface available through the derived object.',
        explanationHi: 'public inheritance base interface derived object ke through available karti.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'inheritance'],
    },
    {
      id: 'cpp-oop-inheritance-l1-02-instrument-label',
      title: 'Instrument Label',
      level: 1,
      seq: 2,
      type: 'coding',
      objective: 'Pass constructor arguments to a base class.',
      concept: 'The derived constructor initializer list calls the base constructor before its own body.',
      statement: `Define class Instrument with a protected name and a getName() method. Define class Guitar : public Instrument with a strings count. Its label() returns:\nGuitar: <name> (<strings> strings)\n\nRead name and strings, then print the label.`,
      inputFormat: 'A name and a string count separated by a space.',
      outputFormat: 'One Guitar: line.',
      constraints: '1 <= strings <= 12',
      complexity: 'O(length of name)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

/* TODO: define Instrument and Guitar, forwarding name to the base constructor */

int main() {
    string name;
    int strings;
    cin >> name >> strings;

    /* TODO: construct a Guitar and print label() */

    return 0;
}
`,
      examples: [
        { input: 'Fender 6', output: 'Guitar: Fender (6 strings)', explanation: 'The guitar stores its own string count and inherits the name.' },
      ],
      tests: [
        { input: 'Fender 6', output: 'Guitar: Fender (6 strings)', hidden: false },
        { input: 'Yamaha 12', output: 'Guitar: Yamaha (12 strings)', hidden: true },
        { input: 'Gibson 6', output: 'Guitar: Gibson (6 strings)', hidden: true },
        { input: 'Ibanez 7', output: 'Guitar: Ibanez (7 strings)', hidden: true },
      ],
      hints: [
        `Instrument's constructor takes the name.`,
        `Guitar's initializer list starts with Instrument(n).`,
        `label uses getName() and to_string(strings).`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

class Instrument {
protected:
    string name;
public:
    Instrument(const string& n) : name(n) {
    }
    string getName() const {
        return name;
    }
};

class Guitar : public Instrument {
private:
    int strings;
public:
    Guitar(const string& n, int s) : Instrument(n), strings(s) {
    }
    string label() const {
        return "Guitar: " + getName() + " (" + to_string(strings) + " strings)";
    }
};

int main() {
    string name;
    int strings;
    cin >> name >> strings;

    Guitar guitar(name, strings);

    cout << guitar.label() << endl;

    return 0;
}
`,
        explanationEn: 'The base part must be constructed before the derived part, so the base call comes first.',
        explanationHi: 'derived part se pehle base part construct hota; isliye base call pehle aati.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'inheritance'],
    },
    {
      id: 'cpp-oop-inheritance-l1-03-course-label',
      title: 'Lab Course Label',
      level: 1,
      seq: 3,
      type: 'coding',
      objective: 'Override a base class method.',
      concept: 'A derived method with the same signature replaces the base implementation for derived objects.',
      statement: `Define class Course with a protected title and a virtual label() returning "Course: <title>". Define class LabCourse : public Course overriding label() to return the base label followed by " Lab". Read a title and print the LabCourse label.`,
      inputFormat: 'One title word.',
      outputFormat: 'One Course: line ending in Lab.',
      constraints: '1-30 characters',
      complexity: 'O(length of title)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

/* TODO: define Course and LabCourse with an overridden label */

int main() {
    string title;
    cin >> title;

    /* TODO: construct a LabCourse and print label() */

    return 0;
}
`,
      examples: [
        { input: 'Math', output: 'Course: Math Lab', explanation: 'The lab course reuses the base label and appends Lab.' },
      ],
      tests: [
        { input: 'Math', output: 'Course: Math Lab', hidden: false },
        { input: 'Physics', output: 'Course: Physics Lab', hidden: true },
        { input: 'C++', output: 'Course: C++ Lab', hidden: true },
        { input: 'Art', output: 'Course: Art Lab', hidden: true },
      ],
      hints: [
        `Mark Course::label virtual.`,
        `LabCourse::label should be marked override.`,
        `Call Course::label() and append " Lab".`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

class Course {
protected:
    string title;
public:
    Course(const string& t) : title(t) {
    }
    virtual string label() const {
        return "Course: " + title;
    }
    virtual ~Course() {
    }
};

class LabCourse : public Course {
public:
    LabCourse(const string& t) : Course(t) {
    }
    string label() const override {
        return Course::label() + " Lab";
    }
};

int main() {
    string title;
    cin >> title;

    LabCourse course(title);

    cout << course.label() << endl;

    return 0;
}
`,
        explanationEn: 'Calling Course::label() explicitly avoids duplicating the base formatting.',
        explanationHi: 'Course::label() explicitly call karne se base formatting duplicate nahi hoti.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'inheritance'],
    },
    {
      id: 'cpp-oop-inheritance-l1-04-email-notification',
      title: 'Email Notification',
      level: 1,
      seq: 4,
      type: 'coding',
      objective: 'Override a virtual method with a different result.',
      concept: 'The derived class supplies its own version of the inherited behavior.',
      statement: `Define class Notification with a protected message and a virtual send() returning "generic: <message>". Define EmailNotification overriding send() to return "email: <message>". Read a message and print the email result.`,
      inputFormat: 'One message word.',
      outputFormat: 'One email: line.',
      constraints: '1-30 characters',
      complexity: 'O(length of message)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

/* TODO: define Notification and EmailNotification */

int main() {
    string message;
    cin >> message;

    /* TODO: construct an EmailNotification and print send() */

    return 0;
}
`,
      examples: [
        { input: 'hi', output: 'email: hi', explanation: 'The derived override chooses the email prefix.' },
      ],
      tests: [
        { input: 'hi', output: 'email: hi', hidden: false },
        { input: 'meeting', output: 'email: meeting', hidden: true },
        { input: 'alert', output: 'email: alert', hidden: true },
        { input: 'test', output: 'email: test', hidden: true },
      ],
      hints: [
        `Store message in the base class.`,
        `Make send virtual in Notification.`,
        `EmailNotification overrides send and uses the email prefix.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

class Notification {
protected:
    string message;
public:
    Notification(const string& m) : message(m) {
    }
    virtual string send() const {
        return "generic: " + message;
    }
    virtual ~Notification() {
    }
};

class EmailNotification : public Notification {
public:
    EmailNotification(const string& m) : Notification(m) {
    }
    string send() const override {
        return "email: " + message;
    }
};

int main() {
    string message;
    cin >> message;

    EmailNotification note(message);

    cout << note.send() << endl;

    return 0;
}
`,
        explanationEn: 'The override reuses the inherited message field but changes the channel prefix.',
        explanationHi: 'override inherited message field reuse karta par channel prefix badalta.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'inheritance'],
    },
    {
      id: 'cpp-oop-inheritance-l1-05-card-fee',
      title: 'Card Payment Fee',
      level: 1,
      seq: 5,
      type: 'coding',
      objective: 'Override a fee calculation.',
      concept: 'The base total calls a virtual fee, so the derived fee participates in the inherited calculation.',
      statement: `Define class Payment with a protected amount, a virtual fee() returning 0, and total() returning amount + fee(). Define CardPayment overriding fee() to return amount / 50 (a 2 percent integer fee). Read an amount and print:\nTotal: <value>`,
      inputFormat: 'One integer amount.',
      outputFormat: 'One Total: line.',
      constraints: '0 <= amount <= 100000',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define Payment and CardPayment */

int main() {
    int amount;
    cin >> amount;

    /* TODO: construct CardPayment and print total() */

    return 0;
}
`,
      examples: [
        { input: '100', output: 'Total: 102', explanation: 'The card fee is two, so the total is one hundred two.' },
      ],
      tests: [
        { input: '100', output: 'Total: 102', hidden: false },
        { input: '250', output: 'Total: 255', hidden: true },
        { input: '99', output: 'Total: 100', hidden: true },
        { input: '1000', output: 'Total: 1020', hidden: true },
      ],
      hints: [
        `fee is virtual and returns amount / 50 in CardPayment.`,
        `total is defined once in Payment.`,
        `Integer division rounds the fee down.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

class Payment {
protected:
    int amount;
public:
    Payment(int a) : amount(a) {
    }
    virtual int fee() const {
        return 0;
    }
    int total() const {
        return amount + fee();
    }
    virtual ~Payment() {
    }
};

class CardPayment : public Payment {
public:
    CardPayment(int a) : Payment(a) {
    }
    int fee() const override {
        return amount / 50;
    }
};

int main() {
    int amount;
    cin >> amount;

    CardPayment payment(amount);

    cout << "Total: " << payment.total() << endl;

    return 0;
}
`,
        explanationEn: 'Even though total is inherited, the virtual fee call reaches the card version.',
        explanationHi: 'total inherited hai, phir bhi virtual fee call card version tak pahunchti.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'inheritance'],
    },
    {
      id: 'cpp-oop-inheritance-l1-06-temperature-sensor',
      title: 'Temperature Sensor',
      level: 1,
      seq: 6,
      type: 'coding',
      objective: 'Read a protected field from a derived method.',
      concept: 'Protected access lets derived classes inspect base state without exposing it publicly.',
      statement: `Define class Sensor with a protected int value and getValue(). Define TemperatureSensor : public Sensor with freezing() returning true when value is zero or below. Read a value and print:\nFreezing: yes\nor\nFreezing: no`,
      inputFormat: 'One integer.',
      outputFormat: 'One Freezing: line.',
      constraints: '-100 <= value <= 100',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define Sensor and TemperatureSensor */

int main() {
    int value;
    cin >> value;

    /* TODO: construct the sensor and print Freezing: */

    return 0;
}
`,
      examples: [
        { input: '-5', output: 'Freezing: yes', explanation: 'Negative five is at or below freezing.' },
      ],
      tests: [
        { input: '-5', output: 'Freezing: yes', hidden: false },
        { input: '0', output: 'Freezing: yes', hidden: true },
        { input: '10', output: 'Freezing: no', hidden: true },
        { input: '-1', output: 'Freezing: yes', hidden: true },
      ],
      hints: [
        `value is protected, so TemperatureSensor can read it.`,
        `freezing returns value <= 0.`,
        `Print yes or no with a ternary.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

class Sensor {
protected:
    int value;
public:
    Sensor(int v) : value(v) {
    }
    int getValue() const {
        return value;
    }
};

class TemperatureSensor : public Sensor {
public:
    TemperatureSensor(int v) : Sensor(v) {
    }
    bool freezing() const {
        return value <= 0;
    }
};

int main() {
    int value;
    cin >> value;

    TemperatureSensor sensor(value);

    cout << "Freezing: " << (sensor.freezing() ? "yes" : "no") << endl;

    return 0;
}
`,
        explanationEn: 'The derived class reads the protected field directly while outside code needs the getter.',
        explanationHi: 'derived class protected field directly read karti; bahar wale code ko getter chahiye.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'inheritance'],
    },
    {
      id: 'cpp-oop-inheritance-l1-07-warrior-damage',
      title: 'Warrior Damage',
      level: 1,
      seq: 7,
      type: 'coding',
      objective: 'Mutate protected base state through a derived method.',
      concept: 'Inherited protected state can be updated by derived behavior with clamping.',
      statement: `Define class GameCharacter with protected health and getHealth(). Define Warrior : public GameCharacter with takeDamage(d) reducing health but never below zero. Read starting health and damage, then print:\nHealth: <value>`,
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'One Health: line.',
      constraints: '0 <= health, damage <= 1000',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define GameCharacter and Warrior */

int main() {
    int health, damage;
    cin >> health >> damage;

    /* TODO: apply damage and print Health: */

    return 0;
}
`,
      examples: [
        { input: '100 30', output: 'Health: 70', explanation: 'Thirty damage leaves seventy health.' },
      ],
      tests: [
        { input: '100 30', output: 'Health: 70', hidden: false },
        { input: '20 25', output: 'Health: 0', hidden: true },
        { input: '50 0', output: 'Health: 50', hidden: true },
        { input: '5 5', output: 'Health: 0', hidden: true },
      ],
      hints: [
        `health is protected in the base.`,
        `Subtract damage, then clamp to zero.`,
        `getHealth is inherited.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

class GameCharacter {
protected:
    int health;
public:
    GameCharacter(int h) : health(h) {
    }
    int getHealth() const {
        return health;
    }
};

class Warrior : public GameCharacter {
public:
    Warrior(int h) : GameCharacter(h) {
    }
    void takeDamage(int damage) {
        health -= damage;
        if (health < 0) {
            health = 0;
        }
    }
};

int main() {
    int health, damage;
    cin >> health >> damage;

    Warrior warrior(health);
    warrior.takeDamage(damage);

    cout << "Health: " << warrior.getHealth() << endl;

    return 0;
}
`,
        explanationEn: 'Clamping in the derived method preserves the invariant that health never goes negative.',
        explanationHi: 'derived method me clamping health ko negative hone se rokta.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'inheritance'],
    },
    {
      id: 'cpp-oop-inheritance-l1-08-task-deadline',
      title: 'Task Deadline',
      level: 1,
      seq: 8,
      type: 'coding',
      objective: 'Add derived fields to inherited state.',
      concept: 'The derived object contains both the base subobject and its own new fields.',
      statement: `Define class Task with a protected title and getTitle(). Define DeadlineTask : public Task with days and a describe() method returning:\nTask: <title> in <days> days\n\nRead title and days, then print the description.`,
      inputFormat: 'A title and a day count separated by a space.',
      outputFormat: 'One Task: line.',
      constraints: '0 <= days <= 365',
      complexity: 'O(length of title)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

/* TODO: define Task and DeadlineTask */

int main() {
    string title;
    int days;
    cin >> title >> days;

    /* TODO: construct a DeadlineTask and print describe() */

    return 0;
}
`,
      examples: [
        { input: 'Essay 3', output: 'Task: Essay in 3 days', explanation: 'The deadline task combines the inherited title with its own days.' },
      ],
      tests: [
        { input: 'Essay 3', output: 'Task: Essay in 3 days', hidden: false },
        { input: 'Lab 1', output: 'Task: Lab in 1 days', hidden: true },
        { input: 'Report 10', output: 'Task: Report in 10 days', hidden: true },
        { input: 'Quiz 2', output: 'Task: Quiz in 2 days', hidden: true },
      ],
      hints: [
        `Pass the title to Task's constructor.`,
        `days belongs only to DeadlineTask.`,
        `describe uses title and to_string(days).`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

class Task {
protected:
    string title;
public:
    Task(const string& t) : title(t) {
    }
    string getTitle() const {
        return title;
    }
};

class DeadlineTask : public Task {
private:
    int days;
public:
    DeadlineTask(const string& t, int d) : Task(t), days(d) {
    }
    string describe() const {
        return "Task: " + title + " in " + to_string(days) + " days";
    }
};

int main() {
    string title;
    int days;
    cin >> title >> days;

    DeadlineTask task(title, days);

    cout << task.describe() << endl;

    return 0;
}
`,
        explanationEn: 'The derived object has a Task part and a days part, constructed in that order.',
        explanationHi: 'derived object me Task part aur days part hain, usi order me construct hote.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'inheritance'],
    },
    {
      id: 'cpp-oop-inheritance-l1-09-car-start',
      title: 'Car Start',
      level: 1,
      seq: 9,
      type: 'coding',
      objective: 'Override behavior inherited from a vehicle base.',
      concept: 'The derived override can reuse protected base data but change the wording.',
      statement: `Define class Vehicle with a protected brand and a virtual start() returning "<brand> engine starts". Define Car overriding start() to return "Car <brand> starts". Read a brand and print the car start message.`,
      inputFormat: 'One brand word.',
      outputFormat: 'One Car: line? No: print only the message, e.g. Car Toyota starts',
      constraints: '1-20 characters',
      complexity: 'O(length of brand)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

/* TODO: define Vehicle and Car with an overridden start */

int main() {
    string brand;
    cin >> brand;

    /* TODO: construct a Car and print start() */

    return 0;
}
`,
      examples: [
        { input: 'Toyota', output: 'Car Toyota starts', explanation: 'The Car override uses the inherited brand.' },
      ],
      tests: [
        { input: 'Toyota', output: 'Car Toyota starts', hidden: false },
        { input: 'BMW', output: 'Car BMW starts', hidden: true },
        { input: 'Ford', output: 'Car Ford starts', hidden: true },
        { input: 'Kia', output: 'Car Kia starts', hidden: true },
      ],
      hints: [
        `Car's constructor forwards the brand to Vehicle.`,
        `start is virtual in Vehicle and overridden in Car.`,
        `The output has no extra prefix.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

class Vehicle {
protected:
    string brand;
public:
    Vehicle(const string& b) : brand(b) {
    }
    virtual string start() const {
        return brand + " engine starts";
    }
    virtual ~Vehicle() {
    }
};

class Car : public Vehicle {
public:
    Car(const string& b) : Vehicle(b) {
    }
    string start() const override {
        return "Car " + brand + " starts";
    }
};

int main() {
    string brand;
    cin >> brand;

    Car car(brand);

    cout << car.start() << endl;

    return 0;
}
`,
        explanationEn: 'The output label is part of the behavior, so no extra printing prefix is needed.',
        explanationHi: 'output label behaviour ka part hai; isliye extra printing prefix nahi chahiye.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'inheritance'],
    },
    {
      id: 'cpp-oop-inheritance-l1-10-duplex-pages',
      title: 'Duplex Printer',
      level: 1,
      seq: 10,
      type: 'coding',
      objective: 'Override an inherited state-changing method.',
      concept: 'The derived override changes how many pages the shared page counter receives.',
      statement: `Define class Printer with a protected page count, a virtual print(int sheets) adding sheets, and getPages(). Define DuplexPrinter overriding print so each sheet holds two pages, using (sheets + 1) / 2 pages. Read n sheets, print them, then output:\nPages: <count>`,
      inputFormat: 'One integer number of sheets.',
      outputFormat: 'One Pages: line.',
      constraints: '0 <= sheets <= 1000',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define Printer and DuplexPrinter */

int main() {
    int sheets;
    cin >> sheets;

    /* TODO: print the sheets and output Pages: */

    return 0;
}
`,
      examples: [
        { input: '5', output: 'Pages: 3', explanation: 'Five sheets use three pages because the last sheet holds one page.' },
      ],
      tests: [
        { input: '4', output: 'Pages: 2', hidden: false },
        { input: '5', output: 'Pages: 3', hidden: true },
        { input: '1', output: 'Pages: 1', hidden: true },
        { input: '0', output: 'Pages: 0', hidden: true },
      ],
      hints: [
        `Printer stores pages and provides getPages().`,
        `DuplexPrinter::print adds (sheets + 1) / 2.`,
        `The inherited getPages returns the shared counter.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

class Printer {
protected:
    int pages;
public:
    Printer() : pages(0) {
    }
    virtual void print(int sheets) {
        pages += sheets;
    }
    int getPages() const {
        return pages;
    }
    virtual ~Printer() {
    }
};

class DuplexPrinter : public Printer {
public:
    void print(int sheets) override {
        pages += (sheets + 1) / 2;
    }
};

int main() {
    int sheets;
    cin >> sheets;

    DuplexPrinter printer;
    printer.print(sheets);

    cout << "Pages: " << printer.getPages() << endl;

    return 0;
}
`,
        explanationEn: 'The override changes the update rule while keeping the same counter and getter.',
        explanationHi: 'override update rule badalta hai par same counter aur getter rehte.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'inheritance'],
    },
    {
      id: 'cpp-oop-inheritance-l2-01-constructor-order',
      title: 'Constructor Order',
      level: 2,
      seq: 11,
      type: 'coding',
      objective: 'Observe base and derived construction and destruction order.',
      concept: 'Bases are constructed before derived bodies and destroyed after derived destructors.',
      statement: `Define class Base with a protected label, a constructor printing "Base: <label>", and a virtual destructor printing "Base end: <label>". Define class Derived : public Base with a constructor printing "Derived: <label>" and a destructor printing "Derived end: <label>". Read a label and construct a Derived object in main. Print all four lines produced by its lifetime.`,
      inputFormat: 'One label word.',
      outputFormat: 'Four lines: Base, Derived, Derived end, Base end.',
      constraints: '1-20 characters',
      complexity: 'O(length of label)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

/* TODO: define Base and Derived with lifetime messages */

int main() {
    string label;
    cin >> label;

    /* TODO: create a Derived object in a scope */

    return 0;
}
`,
      examples: [
        { input: 'x', output: `Base: x
Derived: x
Derived end: x
Base end: x`, explanation: 'Construction runs bottom-up; destruction runs top-down.' },
      ],
      tests: [
        { input: 'x', output: `Base: x
Derived: x
Derived end: x
Base end: x`, hidden: false },
        { input: 'alpha', output: `Base: alpha
Derived: alpha
Derived end: alpha
Base end: alpha`, hidden: true },
        { input: 'node', output: `Base: node
Derived: node
Derived end: node
Base end: node`, hidden: true },
        { input: 'z', output: `Base: z
Derived: z
Derived end: z
Base end: z`, hidden: true },
      ],
      hints: [
        `Base's constructor runs before Derived's body.`,
        `Derived's destructor runs before Base's destructor.`,
        `Use a nested block so the object is destroyed before main ends.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

class Base {
protected:
    string label;
public:
    Base(const string& l) : label(l) {
        cout << "Base: " << label << endl;
    }
    virtual ~Base() {
        cout << "Base end: " << label << endl;
    }
};

class Derived : public Base {
public:
    Derived(const string& l) : Base(l) {
        cout << "Derived: " << label << endl;
    }
    ~Derived() {
        cout << "Derived end: " << label << endl;
    }
};

int main() {
    string label;
    cin >> label;
    {
        Derived object(label);
    }

    return 0;
}
`,
        explanationEn: 'The object lifetime is a stack: base first in, base last out.',
        explanationHi: 'object lifetime stack jaisi hai: base pehle in, base last out.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'inheritance'],
    },
    {
      id: 'cpp-oop-inheritance-l2-02-virtual-dispatch',
      title: 'Virtual Dispatch',
      level: 2,
      seq: 12,
      type: 'coding',
      objective: 'Dispatch through a base reference.',
      concept: 'A virtual call through a base reference reaches the most derived override.',
      statement: `Define class Notification with a protected message and virtual send(). EmailNotification returns "email: <message>" and SmsNotification returns "sms: <message>". Write show(const Notification&) that prints send(). Read type (1 email, 2 sms) and a message, construct the chosen class, pass it as a base reference, and print the result.`,
      inputFormat: 'Type and message separated by a space.',
      outputFormat: 'One email: or sms: line.',
      constraints: '1-30 characters',
      complexity: 'O(length of message)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

/* TODO: define Notification, EmailNotification, SmsNotification and show */

int main() {
    int type;
    string message;
    cin >> type >> message;

    /* TODO: construct the chosen notification and dispatch through show */

    return 0;
}
`,
      examples: [
        { input: '1 hi', output: 'email: hi', explanation: 'Type one selects email.' },
      ],
      tests: [
        { input: '1 hi', output: 'email: hi', hidden: false },
        { input: '2 hi', output: 'sms: hi', hidden: true },
        { input: '1 meeting', output: 'email: meeting', hidden: true },
        { input: '2 alert', output: 'sms: alert', hidden: true },
      ],
      hints: [
        `send must be virtual in the base.`,
        `show takes const Notification&.`,
        `The reference keeps the dynamic type, so the override runs.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

class Notification {
protected:
    string message;
public:
    Notification(const string& m) : message(m) {
    }
    virtual string send() const {
        return "generic: " + message;
    }
    virtual ~Notification() {
    }
};

class EmailNotification : public Notification {
public:
    EmailNotification(const string& m) : Notification(m) {
    }
    string send() const override {
        return "email: " + message;
    }
};

class SmsNotification : public Notification {
public:
    SmsNotification(const string& m) : Notification(m) {
    }
    string send() const override {
        return "sms: " + message;
    }
};

void show(const Notification& note) {
    cout << note.send() << endl;
}

int main() {
    int type;
    string message;
    cin >> type >> message;

    if (type == 1) {
        EmailNotification note(message);
        show(note);
    } else {
        SmsNotification note(message);
        show(note);
    }

    return 0;
}
`,
        explanationEn: 'Passing by base reference preserves polymorphism; passing by value would slice.',
        explanationHi: 'base reference polymorphism bachata; by value pass karne se slicing hoti.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'polymorphism'],
    },
    {
      id: 'cpp-oop-inheritance-l2-03-nonvirtual-hiding',
      title: 'Non-Virtual Hiding',
      level: 2,
      seq: 13,
      type: 'coding',
      objective: 'Compare static binding with a hidden method.',
      concept: 'Without virtual, the static type of the reference decides which method runs.',
      statement: `Define class Printer with a non-virtual describe() returning "Printer". Define ColorPrinter : public Printer with a color field and describe() returning "ColorPrinter: <color>". Read a color. Print three lines: a Printer object, a ColorPrinter object and a Printer reference bound to the ColorPrinter.`,
      inputFormat: 'One color word.',
      outputFormat: 'Three lines: Printer, ColorPrinter: <color>, Printer.',
      constraints: '1-20 characters',
      complexity: 'O(length of color)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

/* TODO: define Printer and ColorPrinter with a NON-virtual describe */

int main() {
    string color;
    cin >> color;

    /* TODO: print base object, derived object, and base reference to derived */

    return 0;
}
`,
      examples: [
        { input: 'red', output: `Printer
ColorPrinter: red
Printer`, explanation: 'The base reference calls the base method because describe is not virtual.' },
      ],
      tests: [
        { input: 'red', output: `Printer
ColorPrinter: red
Printer`, hidden: false },
        { input: 'blue', output: `Printer
ColorPrinter: blue
Printer`, hidden: true },
        { input: 'green', output: `Printer
ColorPrinter: green
Printer`, hidden: true },
        { input: 'black', output: `Printer
ColorPrinter: black
Printer`, hidden: true },
      ],
      hints: [
        `Do not mark describe virtual.`,
        `A direct ColorPrinter object still calls its own method.`,
        `A Printer& to the same object calls Printer::describe.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

class Printer {
public:
    string describe() const {
        return "Printer";
    }
};

class ColorPrinter : public Printer {
private:
    string color;
public:
    ColorPrinter(const string& c) : color(c) {
    }
    string describe() const {
        return "ColorPrinter: " + color;
    }
};

int main() {
    string color;
    cin >> color;

    Printer base;
    ColorPrinter derived(color);
    Printer& reference = derived;

    cout << base.describe() << endl;
    cout << derived.describe() << endl;
    cout << reference.describe() << endl;

    return 0;
}
`,
        explanationEn: 'Hiding is resolved at compile time; only virtual functions use dynamic dispatch.',
        explanationHi: 'hiding compile time par resolve hoti; sirf virtual functions dynamic dispatch use karte.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'polymorphism'],
    },
    {
      id: 'cpp-oop-inheritance-l2-04-membership-weeks',
      title: 'Membership Weeks',
      level: 2,
      seq: 14,
      type: 'coding',
      objective: 'Use protected state for a derived calculation.',
      concept: 'The derived class combines inherited protected data with its own bonus.',
      statement: `Define class Membership with protected weeks and getWeeks(). Define TrialMembership : public Membership with a bonus field and totalWeeks() returning weeks + bonus. Read weeks and bonus, then print:\nWeeks: <total>`,
      inputFormat: 'Two integers: weeks and bonus.',
      outputFormat: 'One Weeks: line.',
      constraints: '1 <= weeks <= 100; 0 <= bonus <= 100',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define Membership and TrialMembership */

int main() {
    int weeks, bonus;
    cin >> weeks >> bonus;

    /* TODO: construct the trial membership and print Weeks: */

    return 0;
}
`,
      examples: [
        { input: '4 2', output: 'Weeks: 6', explanation: 'The trial adds two bonus weeks.' },
      ],
      tests: [
        { input: '4 2', output: 'Weeks: 6', hidden: false },
        { input: '1 0', output: 'Weeks: 1', hidden: true },
        { input: '12 4', output: 'Weeks: 16', hidden: true },
        { input: '8 8', output: 'Weeks: 16', hidden: true },
      ],
      hints: [
        `Pass weeks to Membership's constructor.`,
        `bonus belongs to TrialMembership.`,
        `totalWeeks adds the protected weeks field and bonus.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

class Membership {
protected:
    int weeks;
public:
    Membership(int w) : weeks(w) {
    }
    int getWeeks() const {
        return weeks;
    }
};

class TrialMembership : public Membership {
private:
    int bonus;
public:
    TrialMembership(int w, int b) : Membership(w), bonus(b) {
    }
    int totalWeeks() const {
        return weeks + bonus;
    }
};

int main() {
    int weeks, bonus;
    cin >> weeks >> bonus;

    TrialMembership membership(weeks, bonus);

    cout << "Weeks: " << membership.totalWeeks() << endl;

    return 0;
}
`,
        explanationEn: 'Protected data is visible to the derived calculation but not to main.',
        explanationHi: 'protected data derived calculation ko dikhta hai, main ko nahi.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'inheritance'],
    },
    {
      id: 'cpp-oop-inheritance-l2-05-base-report',
      title: 'Summary Report',
      level: 2,
      seq: 15,
      type: 'coding',
      objective: 'Call a base implementation from an override.',
      concept: 'Qualified calls such as Report::heading() invoke the base version explicitly.',
      statement: `Define class Report with a protected title and virtual heading() returning "Report: <title>". Define SummaryReport overriding heading() to return the base heading followed by " (summary)". Read a title and print the summary heading.`,
      inputFormat: 'One title word.',
      outputFormat: 'One Report: line ending in (summary).',
      constraints: '1-30 characters',
      complexity: 'O(length of title)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

/* TODO: define Report and SummaryReport */

int main() {
    string title;
    cin >> title;

    /* TODO: construct a SummaryReport and print heading() */

    return 0;
}
`,
      examples: [
        { input: 'Sales', output: 'Report: Sales (summary)', explanation: 'The summary reuses the base heading and appends a suffix.' },
      ],
      tests: [
        { input: 'Sales', output: 'Report: Sales (summary)', hidden: false },
        { input: 'Budget', output: 'Report: Budget (summary)', hidden: true },
        { input: 'Audit', output: 'Report: Audit (summary)', hidden: true },
        { input: 'Plan', output: 'Report: Plan (summary)', hidden: true },
      ],
      hints: [
        `Call Report::heading() with the class qualifier.`,
        `Append " (summary)" to that result.`,
        `Mark heading virtual and the override with override.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

class Report {
protected:
    string title;
public:
    Report(const string& t) : title(t) {
    }
    virtual string heading() const {
        return "Report: " + title;
    }
    virtual ~Report() {
    }
};

class SummaryReport : public Report {
public:
    SummaryReport(const string& t) : Report(t) {
    }
    string heading() const override {
        return Report::heading() + " (summary)";
    }
};

int main() {
    string title;
    cin >> title;

    SummaryReport report(title);

    cout << report.heading() << endl;

    return 0;
}
`,
        explanationEn: 'The qualified base call avoids infinite recursion into the override.',
        explanationHi: 'qualified base call override me infinite recursion se bachati.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'inheritance'],
    },
    {
      id: 'cpp-oop-inheritance-l2-06-abstract-shipping',
      title: 'Abstract Shipping',
      level: 2,
      seq: 16,
      type: 'coding',
      objective: 'Use an abstract base class.',
      concept: 'A pure virtual function makes the base abstract and forces derived classes to implement it.',
      statement: `Define abstract class Shipping with pure virtual cost(weight). StandardShipping costs weight * 10 and ExpressShipping costs weight * 10 + 50. Read type (1 standard, 2 express) and weight, construct the chosen class and print:\nCost: <value>`,
      inputFormat: 'Type and weight separated by a space.',
      outputFormat: 'One Cost: line.',
      constraints: '0 <= weight <= 1000',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define abstract Shipping, StandardShipping and ExpressShipping */

int main() {
    int type, weight;
    cin >> type >> weight;

    /* TODO: construct the chosen shipping and print Cost: */

    return 0;
}
`,
      examples: [
        { input: '1 5', output: 'Cost: 50', explanation: 'Standard shipping charges ten per unit of weight.' },
      ],
      tests: [
        { input: '1 5', output: 'Cost: 50', hidden: false },
        { input: '2 5', output: 'Cost: 100', hidden: true },
        { input: '1 0', output: 'Cost: 0', hidden: true },
        { input: '2 0', output: 'Cost: 50', hidden: true },
      ],
      hints: [
        `Declare virtual int cost(int weight) const = 0;`,
        `Each derived class implements cost.`,
        `Shipping itself cannot be instantiated.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

class Shipping {
public:
    virtual int cost(int weight) const = 0;
    virtual ~Shipping() {
    }
};

class StandardShipping : public Shipping {
public:
    int cost(int weight) const override {
        return weight * 10;
    }
};

class ExpressShipping : public Shipping {
public:
    int cost(int weight) const override {
        return weight * 10 + 50;
    }
};

int main() {
    int type, weight;
    cin >> type >> weight;

    if (type == 1) {
        StandardShipping shipping;
        cout << "Cost: " << shipping.cost(weight) << endl;
    } else {
        ExpressShipping shipping;
        cout << "Cost: " << shipping.cost(weight) << endl;
    }

    return 0;
}
`,
        explanationEn: 'The pure virtual declaration defines the required interface without an implementation.',
        explanationHi: 'pure virtual declaration implementation ke bina required interface define karti.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'abstract'],
    },
    {
      id: 'cpp-oop-inheritance-l2-07-notification-array',
      title: 'Notification Array',
      level: 2,
      seq: 17,
      type: 'coding',
      objective: 'Store different derived objects through base pointers.',
      concept: 'An array of base pointers can hold mixed derived objects and dispatch virtually.',
      statement: `Define Notification with a protected message and virtual send(). EmailNotification returns "email: <message>"; SmsNotification returns "sms: <message>". Read n, then n pairs of type and message. Create the chosen objects with new, store them in a base-pointer array, print each send() in order, then delete them.`,
      inputFormat: 'n followed by n type/message pairs.',
      outputFormat: 'n lines, one per notification.',
      constraints: '1 <= n <= 15',
      complexity: 'O(n)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

/* TODO: define the notification classes */

int main() {
    int n;
    cin >> n;

    /* TODO: read pairs, store base pointers, print, delete */

    return 0;
}
`,
      examples: [
        { input: '3 2 hi 1 yo 2 ok', output: `sms: hi
email: yo
sms: ok`, explanation: 'Each pointer dispatches to the object it actually owns.' },
      ],
      tests: [
        { input: '3 2 hi 1 yo 2 ok', output: `sms: hi
email: yo
sms: ok`, hidden: false },
        { input: '1 1 hello', output: 'email: hello', hidden: true },
        { input: '2 2 a 1 b', output: `sms: a
email: b`, hidden: true },
        { input: '3 1 x 1 y 1 z', output: `email: x
email: y
email: z`, hidden: true },
      ],
      hints: [
        `Use Notification* items[15];`,
        `Allocate the chosen derived type with new.`,
        `Delete every pointer after printing.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

class Notification {
protected:
    string message;
public:
    Notification(const string& m) : message(m) {
    }
    virtual string send() const {
        return "generic: " + message;
    }
    virtual ~Notification() {
    }
};

class EmailNotification : public Notification {
public:
    EmailNotification(const string& m) : Notification(m) {
    }
    string send() const override {
        return "email: " + message;
    }
};

class SmsNotification : public Notification {
public:
    SmsNotification(const string& m) : Notification(m) {
    }
    string send() const override {
        return "sms: " + message;
    }
};

int main() {
    int n;
    cin >> n;

    Notification* items[15];
    for (int i = 0; i < n; ++i) {
        int type;
        string message;
        cin >> type >> message;
        if (type == 1) {
            items[i] = new EmailNotification(message);
        } else {
            items[i] = new SmsNotification(message);
        }
    }

    for (int i = 0; i < n; ++i) {
        cout << items[i]->send() << endl;
    }

    for (int i = 0; i < n; ++i) {
        delete items[i];
    }

    return 0;
}
`,
        explanationEn: 'The virtual destructor makes deleting through the base pointer safe.',
        explanationHi: 'virtual destructor base pointer se delete karna safe banata.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'polymorphism'],
    },
    {
      id: 'cpp-oop-inheritance-l2-08-laptop-base-args',
      title: 'Laptop Base Arguments',
      level: 2,
      seq: 18,
      type: 'coding',
      objective: 'Forward several arguments to a base constructor.',
      concept: 'The derived initializer list can pass multiple values to the base and initialise its own field.',
      statement: `Define class Device with a protected brand, year and info() returning "<brand> <year>". Define class Laptop : public Device with RAM. Its info() returns the base info followed by " RAM <ram>". Read brand, year and RAM, then print the laptop info.`,
      inputFormat: 'A brand, year and RAM separated by spaces.',
      outputFormat: 'One line: <brand> <year> RAM <ram>.',
      constraints: '1-20 characters; 1900 <= year <= 2100; 1 <= ram <= 256',
      complexity: 'O(length of brand)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

/* TODO: define Device and Laptop, forwarding brand and year */

int main() {
    string brand;
    int year, ram;
    cin >> brand >> year >> ram;

    /* TODO: construct a Laptop and print info() */

    return 0;
}
`,
      examples: [
        { input: 'Dell 2024 16', output: 'Dell 2024 RAM 16', explanation: 'The laptop reuses the device info and adds RAM.' },
      ],
      tests: [
        { input: 'Dell 2024 16', output: 'Dell 2024 RAM 16', hidden: false },
        { input: 'Apple 2023 8', output: 'Apple 2023 RAM 8', hidden: true },
        { input: 'Lenovo 2022 32', output: 'Lenovo 2022 RAM 32', hidden: true },
        { input: 'Asus 2020 4', output: 'Asus 2020 RAM 4', hidden: true },
      ],
      hints: [
        `Laptop's initializer list calls Device(b, y).`,
        `ram is a Laptop member.`,
        `info calls Device::info() and appends the RAM part.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

class Device {
protected:
    string brand;
    int year;
public:
    Device(const string& b, int y) : brand(b), year(y) {
    }
    virtual string info() const {
        return brand + " " + to_string(year);
    }
    virtual ~Device() {
    }
};

class Laptop : public Device {
private:
    int ram;
public:
    Laptop(const string& b, int y, int r) : Device(b, y), ram(r) {
    }
    string info() const override {
        return Device::info() + " RAM " + to_string(ram);
    }
};

int main() {
    string brand;
    int year, ram;
    cin >> brand >> year >> ram;

    Laptop laptop(brand, year, ram);

    cout << laptop.info() << endl;

    return 0;
}
`,
        explanationEn: 'Each constructor initialises only its own fields, while the base handles the inherited ones.',
        explanationHi: 'har constructor sirf apne fields initialize karta; base inherited fields handle karta.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'inheritance'],
    },
    {
      id: 'cpp-oop-inheritance-l2-09-festival-discount',
      title: 'Festival Discount',
      level: 2,
      seq: 19,
      type: 'coding',
      objective: 'Override a pricing method with the override specifier.',
      concept: 'The override keyword asks the compiler to verify that a virtual method is really being overridden.',
      statement: `Define class Discount with virtual apply(price) returning price unchanged. Define FestivalDiscount with a percent and apply(price) returning price - price * percent / 100. Read price and percent, then print:\nFinal: <value>`,
      inputFormat: 'Price and percent separated by a space.',
      outputFormat: 'One Final: line.',
      constraints: '0 <= price <= 100000; 0 <= percent <= 100',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define Discount and FestivalDiscount */

int main() {
    int price, percent;
    cin >> price >> percent;

    /* TODO: construct the discount and print Final: */

    return 0;
}
`,
      examples: [
        { input: '100 10', output: 'Final: 90', explanation: 'A ten percent discount removes ten from one hundred.' },
      ],
      tests: [
        { input: '100 10', output: 'Final: 90', hidden: false },
        { input: '250 20', output: 'Final: 200', hidden: true },
        { input: '99 10', output: 'Final: 90', hidden: true },
        { input: '500 0', output: 'Final: 500', hidden: true },
      ],
      hints: [
        `Mark apply virtual in Discount.`,
        `FestivalDiscount::apply uses override.`,
        `Integer arithmetic applies the percentage before subtracting.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

class Discount {
public:
    virtual int apply(int price) const {
        return price;
    }
    virtual ~Discount() {
    }
};

class FestivalDiscount : public Discount {
private:
    int percent;
public:
    FestivalDiscount(int p) : percent(p) {
    }
    int apply(int price) const override {
        return price - price * percent / 100;
    }
};

int main() {
    int price, percent;
    cin >> price >> percent;

    FestivalDiscount discount(percent);

    cout << "Final: " << discount.apply(price) << endl;

    return 0;
}
`,
        explanationEn: 'The compiler rejects override if the base signature does not match exactly.',
        explanationHi: 'agar base signature exactly match nahi karti to compiler override reject karta.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'inheritance'],
    },
    {
      id: 'cpp-oop-inheritance-l3-01-report-factory',
      title: 'Report Factory',
      level: 3,
      seq: 20,
      type: 'coding',
      objective: 'Return an abstract base pointer from a factory.',
      concept: 'A factory hides concrete classes behind an abstract interface and returns ownership via a base pointer.',
      statement: `Define abstract class Report with pure virtual render() and a virtual destructor. TextReport renders "text: <data>" and CsvReport renders "csv: <data>". Write makeReport(type, data) returning a Report*. Read type (1 text, 2 csv) and data, print the render result, then delete the report.`,
      inputFormat: 'Type and data separated by a space.',
      outputFormat: 'One text: or csv: line.',
      constraints: '1-30 characters',
      complexity: 'O(length of data)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

/* TODO: define abstract Report, TextReport, CsvReport and makeReport */

int main() {
    int type;
    string data;
    cin >> type >> data;

    /* TODO: create through the factory, print, delete */

    return 0;
}
`,
      examples: [
        { input: '1 hello', output: 'text: hello', explanation: 'Type one selects the text report.' },
      ],
      tests: [
        { input: '1 hello', output: 'text: hello', hidden: false },
        { input: '2 hello', output: 'csv: hello', hidden: true },
        { input: '1 sales', output: 'text: sales', hidden: true },
        { input: '2 data', output: 'csv: data', hidden: true },
      ],
      hints: [
        `render is pure virtual; the destructor must be virtual.`,
        `makeReport returns new TextReport or new CsvReport.`,
        `Call render through the base pointer and delete it.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

class Report {
public:
    virtual string render() const = 0;
    virtual ~Report() {
    }
};

class TextReport : public Report {
private:
    string data;
public:
    TextReport(const string& d) : data(d) {
    }
    string render() const override {
        return "text: " + data;
    }
};

class CsvReport : public Report {
private:
    string data;
public:
    CsvReport(const string& d) : data(d) {
    }
    string render() const override {
        return "csv: " + data;
    }
};

Report* makeReport(int type, const string& data) {
    if (type == 1) {
        return new TextReport(data);
    }
    return new CsvReport(data);
}

int main() {
    int type;
    string data;
    cin >> type >> data;

    Report* report = makeReport(type, data);
    cout << report->render() << endl;
    delete report;

    return 0;
}
`,
        explanationEn: 'The caller only knows Report, so adding another report type does not change the call site.',
        explanationHi: 'caller sirf Report jaanta; naya report type add karne se call site nahi badalti.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'abstract'],
    },
    {
      id: 'cpp-oop-inheritance-l3-02-object-slicing',
      title: 'Object Slicing',
      level: 3,
      seq: 21,
      type: 'coding',
      objective: 'Observe what happens when a derived object is copied by value into a base parameter.',
      concept: 'Copying by value keeps only the base subobject, so virtual dispatch uses the base version.',
      statement: `Define class Device with a protected name and virtual kind() returning "<name>: device". Define Phone overriding kind() to return "<name>: phone". Write show(Device d) that prints d.kind(). Read a name, create a Phone, call show(phone) and then print phone.kind() directly.`,
      inputFormat: 'One name word.',
      outputFormat: 'Two lines: <name>: device and <name>: phone.',
      constraints: '1-20 characters',
      complexity: 'O(length of name)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

/* TODO: define Device, Phone and show(Device) */

int main() {
    string name;
    cin >> name;

    /* TODO: call show(phone) then print phone.kind() */

    return 0;
}
`,
      examples: [
        { input: 'pixel', output: `pixel: device
pixel: phone`, explanation: 'The by-value parameter was sliced to Device, while the original Phone still dispatches to Phone.' },
      ],
      tests: [
        { input: 'pixel', output: `pixel: device
pixel: phone`, hidden: false },
        { input: 'nova', output: `nova: device
nova: phone`, hidden: true },
        { input: 'x', output: `x: device
x: phone`, hidden: true },
        { input: 'phone', output: `phone: device
phone: phone`, hidden: true },
      ],
      hints: [
        `show takes Device by value, not by reference.`,
        `The copy constructor creates a plain Device subobject.`,
        `The original Phone object is unchanged.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

class Device {
protected:
    string name;
public:
    Device(const string& n) : name(n) {
    }
    virtual string kind() const {
        return name + ": device";
    }
    virtual ~Device() {
    }
};

class Phone : public Device {
public:
    Phone(const string& n) : Device(n) {
    }
    string kind() const override {
        return name + ": phone";
    }
};

void show(Device device) {
    cout << device.kind() << endl;
}

int main() {
    string name;
    cin >> name;

    Phone phone(name);
    show(phone);
    cout << phone.kind() << endl;

    return 0;
}
`,
        explanationEn: 'Passing by value loses the derived part; passing by reference or pointer preserves polymorphism.',
        explanationHi: 'by value pass karne se derived part lost hota; reference ya pointer polymorphism bachate.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'polymorphism'],
    },
    {
      id: 'cpp-oop-inheritance-l3-03-virtual-destructor',
      title: 'Virtual Destructor',
      level: 3,
      seq: 22,
      type: 'coding',
      objective: 'Delete a derived object through a base pointer safely.',
      concept: 'A virtual base destructor ensures the derived destructor runs before the base destructor.',
      statement: `Define class Base with a protected label, a constructor storing it, and a virtual destructor printing "Base delete: <label>". Define Derived : public Base with a destructor printing "Derived delete: <label>". Read a label, allocate a Derived with new through a Base pointer, then delete it.`,
      inputFormat: 'One label word.',
      outputFormat: 'Two lines: Derived delete: <label>, Base delete: <label>.',
      constraints: '1-20 characters',
      complexity: 'O(length of label)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

/* TODO: define Base with a virtual destructor and Derived */

int main() {
    string label;
    cin >> label;

    /* TODO: Base* p = new Derived(label); delete p; */

    return 0;
}
`,
      examples: [
        { input: 'x', output: `Derived delete: x
Base delete: x`, explanation: 'The derived destructor runs first, then the base destructor.' },
      ],
      tests: [
        { input: 'x', output: `Derived delete: x
Base delete: x`, hidden: false },
        { input: 'alpha', output: `Derived delete: alpha
Base delete: alpha`, hidden: true },
        { input: 'node', output: `Derived delete: node
Base delete: node`, hidden: true },
        { input: 'z', output: `Derived delete: z
Base delete: z`, hidden: true },
      ],
      hints: [
        `Declare virtual ~Base().`,
        `Derived's destructor prints its own line.`,
        `delete through Base* calls both destructors when the base destructor is virtual.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

class Base {
protected:
    string label;
public:
    Base(const string& l) : label(l) {
    }
    virtual ~Base() {
        cout << "Base delete: " << label << endl;
    }
};

class Derived : public Base {
public:
    Derived(const string& l) : Base(l) {
    }
    ~Derived() {
        cout << "Derived delete: " << label << endl;
    }
};

int main() {
    string label;
    cin >> label;

    Base* pointer = new Derived(label);
    delete pointer;

    return 0;
}
`,
        explanationEn: 'Without virtual, deleting through Base* would skip the Derived destructor.',
        explanationHi: 'virtual ke bina Base* se delete karne par Derived destructor skip hota.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'inheritance'],
    },
    {
      id: 'cpp-oop-inheritance-l3-04-dynamic-cast-media',
      title: 'Dynamic Cast Media',
      level: 3,
      seq: 23,
      type: 'coding',
      objective: 'Recover a concrete type from a base pointer with dynamic_cast.',
      concept: 'dynamic_cast checks the runtime type and returns null when the cast is invalid.',
      statement: `Define abstract class Media with a protected title, pure virtual describe() and a virtual destructor. Song adds artist and describes as "Song: <title> by <artist>"; Podcast adds episodes and describes as "Podcast: <title> (<episodes> episodes)". Read type (1 song, 2 podcast), title and a string or episode count. Create the object through a Media* and use dynamic_cast to print the concrete description.`,
      inputFormat: 'Type, title, then artist (type 1) or episodes (type 2).',
      outputFormat: 'One Song: or Podcast: line.',
      constraints: '1-30 characters; 0 <= episodes <= 1000',
      complexity: 'O(length of title)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

/* TODO: define Media, Song and Podcast */

int main() {
    int type;
    string title;
    cin >> type >> title;

    /* TODO: read the extra field, create Media*, dynamic_cast, print, delete */

    return 0;
}
`,
      examples: [
        { input: '1 Hey Ada', output: 'Song: Hey by Ada', explanation: 'The title and artist are read from the Song after a successful cast.' },
      ],
      tests: [
        { input: '1 Hey Ada', output: 'Song: Hey by Ada', hidden: false },
        { input: '2 Tech 10', output: 'Podcast: Tech (10 episodes)', hidden: true },
        { input: '1 Ballad Bob', output: 'Song: Ballad by Bob', hidden: true },
        { input: '2 News 5', output: 'Podcast: News (5 episodes)', hidden: true },
      ],
      hints: [
        `The base must be polymorphic (it has virtual functions).`,
        `dynamic_cast<Song*>(media) returns null when the object is not a Song.`,
        `Check the cast result before calling Song-specific getters.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

class Media {
protected:
    string title;
public:
    Media(const string& t) : title(t) {
    }
    virtual string describe() const = 0;
    virtual ~Media() {
    }
};

class Song : public Media {
private:
    string artist;
public:
    Song(const string& t, const string& a) : Media(t), artist(a) {
    }
    string describe() const override {
        return "Song: " + title + " by " + artist;
    }
    string getArtist() const {
        return artist;
    }
};

class Podcast : public Media {
private:
    int episodes;
public:
    Podcast(const string& t, int e) : Media(t), episodes(e) {
    }
    string describe() const override {
        return "Podcast: " + title + " (" + to_string(episodes) + " episodes)";
    }
    int getEpisodes() const {
        return episodes;
    }
};

int main() {
    int type;
    string title;
    cin >> type >> title;

    Media* media;
    if (type == 1) {
        string artist;
        cin >> artist;
        media = new Song(title, artist);
    } else {
        int episodes;
        cin >> episodes;
        media = new Podcast(title, episodes);
    }

    if (Song* song = dynamic_cast<Song*>(media)) {
        cout << song->describe() << endl;
    } else if (Podcast* podcast = dynamic_cast<Podcast*>(media)) {
        cout << podcast->describe() << endl;
    }

    delete media;

    return 0;
}
`,
        explanationEn: 'dynamic_cast is a checked cast; a static_cast would be unchecked and unsafe here.',
        explanationHi: 'dynamic_cast checked cast hai; static_cast unchecked aur yahan unsafe hota.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'polymorphism'],
    },
    {
      id: 'cpp-oop-inheritance-l3-05-template-method-beverage',
      title: 'Beverage Template',
      level: 3,
      seq: 24,
      type: 'coding',
      objective: 'Use a template method with a pure virtual step.',
      concept: 'A non-virtual public method fixes the algorithm while derived classes supply one step.',
      statement: `Define abstract class Beverage with a public prepare() that prints boil, calls pure virtual brew(), then prints pour. Tea brews "steep tea"; Coffee brews "drip coffee". Read type (1 tea, 2 coffee), construct it and call prepare().`,
      inputFormat: 'One integer type.',
      outputFormat: 'Three lines: boil, the brew step, pour.',
      constraints: '1 <= type <= 2',
      complexity: 'O(1)',
      starterCode: `#include <iostream>
using namespace std;

/* TODO: define Beverage, Tea and Coffee */

int main() {
    int type;
    cin >> type;

    /* TODO: construct the chosen beverage and call prepare() */

    return 0;
}
`,
      examples: [
        { input: '1', output: `boil
steep tea
pour`, explanation: 'Tea supplies the steeping step while prepare fixes the surrounding steps.' },
      ],
      tests: [
        { input: '1', output: `boil
steep tea
pour`, hidden: false },
        { input: '2', output: `boil
drip coffee
pour`, hidden: true },
        { input: '1', output: `boil
steep tea
pour`, hidden: true },
        { input: '2', output: `boil
drip coffee
pour`, hidden: true },
      ],
      hints: [
        `prepare is non-virtual and calls brew().`,
        `brew is pure virtual and protected or public.`,
        `Tea and Coffee each override only brew.`,
      ],
      solution: {
        code: `#include <iostream>
using namespace std;

class Beverage {
public:
    void prepare() const {
        cout << "boil" << endl;
        brew();
        cout << "pour" << endl;
    }
    virtual ~Beverage() {
    }
protected:
    virtual void brew() const = 0;
};

class Tea : public Beverage {
protected:
    void brew() const override {
        cout << "steep tea" << endl;
    }
};

class Coffee : public Beverage {
protected:
    void brew() const override {
        cout << "drip coffee" << endl;
    }
};

int main() {
    int type;
    cin >> type;

    if (type == 1) {
        Tea tea;
        tea.prepare();
    } else {
        Coffee coffee;
        coffee.prepare();
    }

    return 0;
}
`,
        explanationEn: 'The algorithm is defined once; subclasses cannot accidentally reorder the steps.',
        explanationHi: 'algorithm ek baar define hota; subclasses steps ka order galti se nahi badal sakte.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'abstract'],
    },
    {
      id: 'cpp-oop-inheritance-l3-06-exporter-helper',
      title: 'Exporter Helper',
      level: 3,
      seq: 25,
      type: 'coding',
      objective: 'Share a protected helper between abstract implementations.',
      concept: 'An abstract base can provide concrete protected helpers alongside pure virtual operations.',
      statement: `Define abstract class Exporter with a protected label() returning "Export: " and pure virtual run(data). TextExporter prints label() followed by data. CsvExporter prints "CSV: " followed by data. Read type (1 text, 2 csv) and data, construct the chosen exporter, call run(data).`,
      inputFormat: 'Type and data separated by a space.',
      outputFormat: 'One Export: or CSV: line.',
      constraints: '1-30 characters',
      complexity: 'O(length of data)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

/* TODO: define abstract Exporter, TextExporter and CsvExporter */

int main() {
    int type;
    string data;
    cin >> type >> data;

    /* TODO: construct the chosen exporter and call run(data) */

    return 0;
}
`,
      examples: [
        { input: '1 hello', output: 'Export: hello', explanation: 'TextExporter uses the shared protected label.' },
      ],
      tests: [
        { input: '1 hello', output: 'Export: hello', hidden: false },
        { input: '2 hello', output: 'CSV: hello', hidden: true },
        { input: '1 sales', output: 'Export: sales', hidden: true },
        { input: '2 data', output: 'CSV: data', hidden: true },
      ],
      hints: [
        `label is protected and non-virtual.`,
        `run is pure virtual in Exporter.`,
        `TextExporter can call label(); CsvExporter prints its own prefix.`,
      ],
      solution: {
        code: `#include <iostream>
#include <string>
using namespace std;

class Exporter {
protected:
    string label() const {
        return "Export: ";
    }
public:
    virtual void run(const string& data) const = 0;
    virtual ~Exporter() {
    }
};

class TextExporter : public Exporter {
public:
    void run(const string& data) const override {
        cout << label() << data << endl;
    }
};

class CsvExporter : public Exporter {
public:
    void run(const string& data) const override {
        cout << "CSV: " << data << endl;
    }
};

int main() {
    int type;
    string data;
    cin >> type >> data;

    if (type == 1) {
        TextExporter exporter;
        exporter.run(data);
    } else {
        CsvExporter exporter;
        exporter.run(data);
    }

    return 0;
}
`,
        explanationEn: 'Concrete helpers in an abstract base reduce duplication without weakening the interface.',
        explanationHi: 'abstract base ke concrete helpers duplication kam karte bina interface weak kiye.',
      },
      edgeCases: [],
      tags: ['cpp', 'oop', 'abstract'],
    },
  ],
};
