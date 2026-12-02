'use strict';
/* Generator for data/bank/java/oop-inheritance.json extends, super (ctor/method/field), overriding, dynamic dispatch, polymorphic arrays. */
const fs = require('fs');
const path = require('path');
const START = "import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n";
const END = "        sc.close();\n    }\n}";
function starter(body) { return START + body + END; }
const questions = [];
function q(spec) { questions.push(spec); }

/* ---------- L1 (seq 1-10) ---------- */

q({
  id: 'java-oop-inheritance-l1-01-car-extends', title: 'First Subclass', level: 1, seq: 1, type: 'coding',
  objective: 'Extend a class and use its members.', concept: 'Car inherits field brand and method info() from Vehicle.',
  statement: 'Write class Vehicle: field brand (String), constructor Vehicle(brand), method info() printing:\nVehicle: <brand>\nWrite class Car extending Vehicle: field speed (int); constructor Car(brand, speed) that calls super(brand) then stores speed; method drive() printing:\nSpeed: <speed>\nRead a brand word and a speed integer; build one Car; call info() then drive() on it.',
  inputFormat: 'One word, one integer.', outputFormat: 'Vehicle line then Speed line.', constraints: 'speed 0 to 500', complexity: 'O(1)',
  starterCode: starter('        // class Vehicle { String brand; Vehicle(String b) {...} void info() {...} }\n        // class Car extends Vehicle { int speed; Car(String b, int s) { super(b); ... } void drive() {...} }\n\n'),
  examples: [{ input: 'Maruti 80', output: 'Vehicle: Maruti\nSpeed: 80', explanation: 'One Car object carries the parent field and its own field.' }],
  tests: [
    { input: 'Maruti 80', output: 'Vehicle: Maruti\nSpeed: 80', hidden: false },
    { input: 'Audi 200', output: 'Vehicle: Audi\nSpeed: 200', hidden: true },
    { input: 'Tata 45', output: 'Vehicle: Tata\nSpeed: 45', hidden: true }
  ],
  hints: [ 'extends Vehicle gives Car a brand field and an info() method for free.', 'super(brand) fills the inherited part from the child constructor.', 'drive() prints the Car field; info() prints the Vehicle field. Order: info first.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Vehicle {\n    String brand;\n    Vehicle(String b) {\n        brand = b;\n    }\n    void info() {\n        System.out.println("Vehicle: " + brand);\n    }\n}\n\nclass Car extends Vehicle {\n    int speed;\n    Car(String b, int s) {\n        super(b);\n        speed = s;\n    }\n    void drive() {\n        System.out.println("Speed: " + speed);\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String brand = sc.next();\n        int speed = sc.nextInt();\n        Car c = new Car(brand, speed);\n        c.info();\n        c.drive();\n        sc.close();\n    }\n}',
    explanationEn: 'extends makes Car a Vehicle: one object holds the inherited brand plus its own speed, and both methods run on it.',
    explanationHi: 'Car ke paas Vehicle ka brand bhi aaya aur apna speed bhi.'
  },
  edgeCases: [], tags: ['oop', 'inheritance']
});

q({
  id: 'java-oop-inheritance-l1-02-colored-box', title: 'Colored Box', level: 1, seq: 2, type: 'coding',
  objective: 'Call the parent constructor with super(...).', concept: 'super(w, h) forwards construction work to Box.',
  statement: 'Write class Box: fields w, h; constructor Box(w, h); method area() returning w*h as int.\nWrite class ColoredBox extending Box: field color (String); constructor ColoredBox(w, h, color) that calls super(w, h) then stores color.\nRead w, h and color; build a ColoredBox; print:\nArea: <w*h>\nColor: <color>\nTake the area from the inherited area() method.',
  inputFormat: 'Two integers then one word.', outputFormat: 'Area line then Color line.', constraints: 'sizes 1 to 1000', complexity: 'O(1)',
  starterCode: starter('        // class ColoredBox extends Box { String color; ColoredBox(int w, int h, String c) { super(w, h); color = c; } }\n\n'),
  examples: [{ input: '4 5 red', output: 'Area: 20\nColor: red', explanation: 'The super constructor fills w and h; color sits on top.' }],
  tests: [
    { input: '4 5 red', output: 'Area: 20\nColor: red', hidden: false },
    { input: '3 3 blue', output: 'Area: 9\nColor: blue', hidden: true },
    { input: '10 12 green', output: 'Area: 120\nColor: green', hidden: true }
  ],
  hints: [ 'The first statement inside the ColoredBox constructor must be super(w, h).', 'area() is defined in Box but callable through a ColoredBox object.', 'Arithmetic check: 4*5=20, 3*3=9, 10*12=120.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Box {\n    int w, h;\n    Box(int pw, int ph) {\n        w = pw;\n        h = ph;\n    }\n    int area() {\n        return w * h;\n    }\n}\n\nclass ColoredBox extends Box {\n    String color;\n    ColoredBox(int pw, int ph, String c) {\n        super(pw, ph);\n        color = c;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int w = sc.nextInt();\n        int h = sc.nextInt();\n        String color = sc.next();\n        ColoredBox b = new ColoredBox(w, h, color);\n        System.out.println("Area: " + b.area());\n        System.out.println("Color: " + b.color);\n        sc.close();\n    }\n}',
    explanationEn: 'A subclass constructor first finishes the parent part via super(...), then adds its own fields on top.',
    explanationHi: 'Pehle super se box, phir color upar.'

  },
  edgeCases: [], tags: ['oop', 'inheritance', 'super-constructor']
});

q({
  id: 'java-oop-inheritance-l1-03-counter-extends', title: 'Counter With Reset', level: 1, seq: 3, type: 'coding',
  objective: 'Mix inherited and own methods on one object.', concept: 'inc() comes from the parent, reset() from the child; both run on the same object.',
  statement: 'Write class Counter: int field count starting at 0; method inc() that increases count by 1.\nWrite class ResetCounter extending Counter: method reset() that sets count back to 0.\nRead one line of operations separated by single spaces and process left to right: i calls inc(), r calls reset(), p prints:\nCount: <count>',
  inputFormat: 'One line of tokens i / r / p.', outputFormat: 'One line per p.', constraints: 'up to 50 ops', complexity: 'O(ops)',
  starterCode: starter('        // String[] ops = sc.nextLine().trim().split(" ");\n        // for each: "i" -> c.inc(); "r" -> c.reset(); "p" -> print Count: <count>\n\n'),
  examples: [{ input: 'i i i p r i p', output: 'Count: 3\nCount: 1', explanation: 'Three inc() calls, print 3; reset clears; one inc; print 1.' }],
  tests: [
    { input: 'i i i p r i p', output: 'Count: 3\nCount: 1', hidden: false },
    { input: 'i p', output: 'Count: 1', hidden: true },
    { input: 'i i i i r p i i p', output: 'Count: 0\nCount: 2', hidden: true }
  ],
  hints: [ 'split(" ") turns the line into an array of single-character tokens.', 'The ResetCounter object offers both inc() and reset() to your code.', 'Each p prints the value right now; r jumps it back to 0.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Counter {\n    int count = 0;\n    void inc() {\n        count++;\n    }\n}\n\nclass ResetCounter extends Counter {\n    void reset() {\n        count = 0;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String[] ops = sc.nextLine().trim().split(" ");\n        ResetCounter c = new ResetCounter();\n        for (String op : ops) {\n            if (op.equals("i")) {\n                c.inc();\n            } else if (op.equals("r")) {\n                c.reset();\n            } else if (op.equals("p")) {\n                System.out.println("Count: " + c.count);\n            }\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'One object, two homes for behaviour: the shared parent holds inc() and the count, the child adds reset().',
    explanationHi: 'inc() parent se, reset() child se — ek hi object.'
  },
  edgeCases: [], tags: ['oop', 'inheritance']
});

q({
  id: 'java-oop-inheritance-l1-04-greeter-override', title: 'Override the Greeting', level: 1, seq: 4, type: 'coding',
  objective: 'Replace an inherited method.', concept: 'The child re-declares speak(); its object runs the child copy.',
  statement: 'Write class Greeter: method speak() printing:\nHello from Greeter\nWrite class FriendlyGreeter extending Greeter that OVERRIDES speak() to print instead:\nHello, I am friendly\nRead integer n. If n is 1 build a Greeter and call speak(); otherwise build a FriendlyGreeter and call speak(). Exactly one line is printed per run.',
  inputFormat: 'One integer (1 or 2).', outputFormat: 'One of the two greeting lines.', constraints: 'n is 1 or 2', complexity: 'O(1)',
  starterCode: starter('        // int n = sc.nextInt();\n        // n 1 -> new Greeter(); else new FriendlyGreeter(); call speak();\n\n'),
  examples: [{ input: '2', output: 'Hello, I am friendly', explanation: 'The override fully replaced the parent text.' }],
  tests: [
    { input: '1', output: 'Hello from Greeter', hidden: false },
    { input: '2', output: 'Hello, I am friendly', hidden: true },
    { input: '1', output: 'Hello from Greeter', hidden: true }
  ],
  hints: [ 'An override keeps the same name, return type and empty parameter list.', 'No super call here: the parent text is fully replaced.', 'Only one speak() call happens, right after choosing the class.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Greeter {\n    void speak() {\n        System.out.println("Hello from Greeter");\n    }\n}\n\nclass FriendlyGreeter extends Greeter {\n    void speak() {\n        System.out.println("Hello, I am friendly");\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        if (n == 1) {\n            Greeter g = new Greeter();\n            g.speak();\n        } else {\n            FriendlyGreeter g = new FriendlyGreeter();\n            g.speak();\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'Two same-named methods; the object that gets built decides which copy runs.',
    explanationHi: 'FriendlyGreeter ne speak() ka text badal diya.'
  },
  edgeCases: [], tags: ['oop', 'inheritance', 'overriding']
});

q({
  id: 'java-oop-inheritance-l1-05-report-super-show', title: 'Extend, Then Add', level: 1, seq: 5, type: 'coding',
  objective: 'Reuse the parent method inside an override.', concept: 'super.show() runs the original first; the override adds a second line.',
  statement: 'Write class Report: String field title; constructor Report(title); method show() printing:\nReport: <title>\nWrite class DetailedReport extending Report: int field items; constructor DetailedReport(title, items) that calls super(title); OVERRIDES show() so it FIRST calls super.show() and THEN prints:\nDetails: <items> items\nRead a title word and an items integer; build a DetailedReport; call show().',
  inputFormat: 'One word, one integer.', outputFormat: 'Report line then Details line.', constraints: 'items 0 to 100', complexity: 'O(1)',
  starterCode: starter('        // child show(): super.show(); System.out.println("Details: " + items + " items");\n\n'),
  examples: [{ input: 'alpha 3', output: 'Report: alpha\nDetails: 3 items', explanation: 'super.show() ran the original, then the override added its own line.' }],
  tests: [
    { input: 'alpha 3', output: 'Report: alpha\nDetails: 3 items', hidden: false },
    { input: 'beta 12', output: 'Report: beta\nDetails: 12 items', hidden: true },
    { input: 'z 0', output: 'Report: z\nDetails: 0 items', hidden: true }
  ],
  hints: [ 'super.show() and show() are different calls: only the first targets the parent copy.', 'Order is fixed: report line first, details line second.', 'items 0 still prints the full Details line.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Report {\n    String title;\n    Report(String t) {\n        title = t;\n    }\n    void show() {\n        System.out.println("Report: " + title);\n    }\n}\n\nclass DetailedReport extends Report {\n    int items;\n    DetailedReport(String t, int items) {\n        super(t);\n        this.items = items;\n    }\n    void show() {\n        super.show();\n        System.out.println("Details: " + items + " items");\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String title = sc.next();\n        int items = sc.nextInt();\n        DetailedReport r = new DetailedReport(title, items);\n        r.show();\n        sc.close();\n    }\n}',
    explanationEn: 'Overriding does not mean deleting: super.method() lets the subclass build on top of inherited behaviour.',
    explanationHi: 'super.show(): parent wali line bhi, phir extra line.'
  },
  edgeCases: [], tags: ['oop', 'inheritance', 'super-method']
});

q({
  id: 'java-oop-inheritance-l1-06-student-person', title: 'Student Is a Person', level: 1, seq: 6, type: 'coding',
  objective: 'Model an is-a relationship.', concept: 'Student extends Person: all parent fields plus a roll number.',
  statement: 'Write class Person: fields name (String), age (int); constructor Person(name, age); method bio() printing:\nI am <name>, age <age>\nWrite class Student extending Person: field roll (int); constructor Student(name, age, roll) that calls super(name, age) then stores roll.\nRead name, age, roll; build a Student; call bio(), then print:\nRoll: <roll>',
  inputFormat: 'A word, then two integers.', outputFormat: 'Bio line then Roll line.', constraints: 'age 5 to 100, roll 1 to 9999', complexity: 'O(1)',
  starterCode: starter('        // class Student extends Person { int roll; Student(String n, int a, int r) { super(n, a); roll = r; } }\n\n'),
  examples: [{ input: 'Amit 20 5', output: 'I am Amit, age 20\nRoll: 5', explanation: 'bio() is inherited and speaks with the parent fields.' }],
  tests: [
    { input: 'Amit 20 5', output: 'I am Amit, age 20\nRoll: 5', hidden: false },
    { input: 'Sara 19 101', output: 'I am Sara, age 19\nRoll: 101', hidden: true },
    { input: 'Joy 21 9', output: 'I am Joy, age 21\nRoll: 9', hidden: true }
  ],
  hints: [ 'The parent part is filled by super(name, age); roll is the only new field.', 'bio() needs no re-declaring: it already prints name and age.', 'Print the Roll line from main.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Person {\n    String name;\n    int age;\n    Person(String name, int age) {\n        this.name = name;\n        this.age = age;\n    }\n    void bio() {\n        System.out.println("I am " + name + ", age " + age);\n    }\n}\n\nclass Student extends Person {\n    int roll;\n    Student(String name, int age, int roll) {\n        super(name, age);\n        this.roll = roll;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String name = sc.next();\n        int age = sc.nextInt();\n        int roll = sc.nextInt();\n        Student s = new Student(name, age, roll);\n        s.bio();\n        System.out.println("Roll: " + s.roll);\n        sc.close();\n    }\n}',
    explanationEn: 'A student IS a person: inheritance models it by reusing everything a Person already has.',
    explanationHi: 'Student IS-A Person; naya sirf roll.'
  },
  edgeCases: [], tags: ['oop', 'inheritance']
});

q({
  id: 'java-oop-inheritance-l1-07-employee-manager-pay', title: 'Two Pay Formulae', level: 1, seq: 7, type: 'coding',
  objective: 'Run both the parent and overridden implementations.', concept: 'Employee.pay() and Manager.pay() are separate copies; each object uses its own.',
  statement: 'Write class Employee: int field base; constructor Employee(base); method pay() returning base.\nWrite class Manager extending Employee: int field bonus; constructor Manager(base, bonus) calls super(base); OVERRIDES pay() returning base + bonus.\nRead base and bonus. Build one Employee(base) and one Manager(base, bonus). Print:\nEmployee: <e.pay()>\nManager: <m.pay()>',
  inputFormat: 'Two integers.', outputFormat: 'Two lines in the order shown.', constraints: 'values 0 to 100000', complexity: 'O(1)',
  starterCode: starter('        // Employee e = new Employee(base); Manager m = new Manager(base, bonus);\n        // println("Employee: " + e.pay()); println("Manager: " + m.pay());\n\n'),
  examples: [{ input: '4000 500', output: 'Employee: 4000\nManager: 4500', explanation: 'Same base; the manager adds a bonus.' }],
  tests: [
    { input: '4000 500', output: 'Employee: 4000\nManager: 4500', hidden: false },
    { input: '100 20', output: 'Employee: 100\nManager: 120', hidden: true },
    { input: '7500 2500', output: 'Employee: 7500\nManager: 10000', hidden: true }
  ],
  hints: [ 'Manager.pay() can be return base + bonus; or super.pay() + bonus.', 'Two separate variables, two separate calls.', 'Arithmetic: 4000+500, 100+20, 7500+2500.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Employee {\n    int base;\n    Employee(int base) {\n        this.base = base;\n    }\n    int pay() {\n        return base;\n    }\n}\n\nclass Manager extends Employee {\n    int bonus;\n    Manager(int base, int bonus) {\n        super(base);\n        this.bonus = bonus;\n    }\n    int pay() {\n        return base + bonus;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int base = sc.nextInt();\n        int bonus = sc.nextInt();\n        Employee e = new Employee(base);\n        Manager m = new Manager(base, bonus);\n        System.out.println("Employee: " + e.pay());\n        System.out.println("Manager: " + m.pay());\n        sc.close();\n    }\n}',
    explanationEn: 'e.pay() finds no override in Employee; m.pay() finds one in Manager. Same method name, two results.',
    explanationHi: 'Employee simple, Manager bonus add karta hai.'
  },
  edgeCases: [], tags: ['oop', 'inheritance', 'overriding']
});

q({
  id: 'java-oop-inheritance-l1-08-transitive-inherit', title: 'Ping Pong Two Levels Up', level: 1, seq: 8, type: 'coding',
  objective: 'See that inheritance is transitive.', concept: 'A method from the grandparent is callable on a grandchild object.',
  statement: 'Write class Base: method ping() printing:\nping from Base\nWrite class Middle extending Base; it adds NOTHING (an empty body is fine).\nWrite class Top extending Middle: method pong() printing:\npong from Top\nRead integers n1 and n2 (each 1 or 2). Build ONE Top object. For n1: call ping() if 1, else pong(). For n2: repeat on the SAME object. Each call prints one line, in order.',
  inputFormat: 'Two integers (1 or 2).', outputFormat: 'Two lines, one per call.', constraints: 'values 1 or 2', complexity: 'O(1)',
  starterCode: starter('        // Top t = new Top();\n        // 1 -> t.ping(); 2 -> t.pong(); twice\n\n'),
  examples: [{ input: '1 2', output: 'ping from Base\npong from Top', explanation: 'The grandchild reaches ping() through Middle.' }],
  tests: [
    { input: '1 2', output: 'ping from Base\npong from Top', hidden: false },
    { input: '2 2', output: 'pong from Top\npong from Top', hidden: true },
    { input: '2 1', output: 'pong from Top\nping from Base', hidden: true }
  ],
  hints: [ 'Top has no ping of its own; the compiler searches two levels up.', 'Keep one Top variable and call it twice.', '1 means ping, 2 means pong.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Base {\n    void ping() {\n        System.out.println("ping from Base");\n    }\n}\n\nclass Middle extends Base {\n}\n\nclass Top extends Middle {\n    void pong() {\n        System.out.println("pong from Top");\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n1 = sc.nextInt();\n        int n2 = sc.nextInt();\n        Top t = new Top();\n        if (n1 == 1) {\n            t.ping();\n        } else {\n            t.pong();\n        }\n        if (n2 == 1) {\n            t.ping();\n        } else {\n            t.pong();\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'Members flow down every extends link, so the grandchild can use whatever any ancestor defined.',
    explanationHi: 'Do level bhi nahi rokte: grandparent ka method milta hai.'
  },
  edgeCases: [], tags: ['oop', 'inheritance']
});

q({
  id: 'java-oop-inheritance-l1-09-protected-coins', title: 'Protected Pocket', level: 1, seq: 9, type: 'coding',
  objective: 'Mutate a protected field from the child.', concept: 'protected means the subclass can read and write the inherited field.',
  statement: 'Write class Wallet: protected int field coins; constructor Wallet(coins).\nWrite class SpendWallet extending Wallet: constructor calling super(coins); method spendTwo() that does coins = coins - 2.\nRead the starting coins; build a SpendWallet; call spendTwo() once; print:\nCoins: <coins>',
  inputFormat: 'One integer.', outputFormat: 'Coins: <v>', constraints: 'coins 3 to 100000', complexity: 'O(1)',
  starterCode: starter('        // in SpendWallet: void spendTwo() { coins = coins - 2; }  // coins is inherited+protected\n\n'),
  examples: [{ input: '10', output: 'Coins: 8', explanation: '10-2=8.' }],
  tests: [
    { input: '10', output: 'Coins: 8', hidden: false },
    { input: '7', output: 'Coins: 5', hidden: true },
    { input: '3', output: 'Coins: 1', hidden: true }
  ],
  hints: [ 'private would lock the child out; protected invites it in.', 'Inside spendTwo() the bare name coins already refers to the inherited field.', 'Subtract 2 from each input: 8, 5, 1.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Wallet {\n    protected int coins;\n    Wallet(int coins) {\n        this.coins = coins;\n    }\n}\n\nclass SpendWallet extends Wallet {\n    SpendWallet(int coins) {\n        super(coins);\n    }\n    void spendTwo() {\n        coins = coins - 2;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int coins = sc.nextInt();\n        SpendWallet w = new SpendWallet(coins);\n        w.spendTwo();\n        System.out.println("Coins: " + w.coins);\n        sc.close();\n    }\n}',
    explanationEn: 'protected gives family access: subclasses read and even write the field, while unrelated classes cannot.',
    explanationHi: 'protected: child ke liye khula.'
  },
  edgeCases: [], tags: ['oop', 'inheritance', 'protected']
});

q({
  id: 'java-oop-inheritance-l1-10-shape-blank', title: 'Default and Override', level: 1, seq: 10, type: 'coding',
  objective: 'Contrast the default implementation with an override.', concept: 'The parent has a neutral area(); Square replaces it.',
  statement: 'Write class Shape: method area() returning 0.\nWrite class Square extending Shape: int field side; constructor Square(side); OVERRIDES area() returning side*side.\nRead one side integer. Build a Square AND a plain Shape. Print:\nSquare: <sq.area()>\nBlank: <plain.area()>\nThe second number is always 0.',
  inputFormat: 'One integer.', outputFormat: 'Two lines.', constraints: 'side 1 to 1000', complexity: 'O(1)',
  starterCode: starter('        // Shape p = new Shape(); Square s = new Square(side);\n        // println("Square: " + s.area()); println("Blank: " + p.area());\n\n'),
  examples: [{ input: '4', output: 'Square: 16\nBlank: 0', explanation: 'Override changes Square; the plain shape knows nothing about sides.' }],
  tests: [
    { input: '4', output: 'Square: 16\nBlank: 0', hidden: false },
    { input: '7', output: 'Square: 49\nBlank: 0', hidden: true },
    { input: '10', output: 'Square: 100\nBlank: 0', hidden: true }
  ],
  hints: [ 'Two implementations exist; each object answers via its own class.', 'Squares: 4^2=16, 7^2=49, 10^2=100.', 'Print order: Square first, Blank second.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Shape {\n    int area() {\n        return 0;\n    }\n}\n\nclass Square extends Shape {\n    int side;\n    Square(int side) {\n        this.side = side;\n    }\n    int area() {\n        return side * side;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int side = sc.nextInt();\n        Shape p = new Shape();\n        Square s = new Square(side);\n        System.out.println("Square: " + s.area());\n        System.out.println("Blank: " + p.area());\n        sc.close();\n    }\n}',
    explanationEn: 'A default implementation is legitimate: subclasses override only where they improve the answer.',
    explanationHi: 'Parent 0 bolta hai; Square apna formula bolta hai.'
  },
  edgeCases: [], tags: ['oop', 'inheritance', 'overriding']
});

/* ---------- L2 (seq 11-19) ---------- */

q({
  id: 'java-oop-inheritance-l2-01-ctor-chain-order', title: 'Constructor Chain Order', level: 2, seq: 11, type: 'coding',
  objective: 'Predict constructor execution order.', concept: 'Building a child always runs the parent constructor first.',
  statement: 'Write class Base: constructor Base() printing exactly:\nBase built\nWrite class Special extending Base: constructor Special() printing:\nSpecial built\nNothing else is printed. Read integer n. If n is greater than 0, build one Special; otherwise build one Base.',
  inputFormat: 'One integer.', outputFormat: 'One or two lines from constructors only.', constraints: '-100 to 100', complexity: 'O(1)',
  starterCode: starter('        // n > 0 -> new Special(); else new Base();  constructors print by themselves\n\n'),
  examples: [{ input: '5', output: 'Base built\nSpecial built', explanation: 'Super first, then the child: subclass construction starts at the top of the chain.' }],
  tests: [
    { input: '5', output: 'Base built\nSpecial built', hidden: false },
    { input: '99', output: 'Base built\nSpecial built', hidden: true },
    { input: '0', output: 'Base built', hidden: true }
  ],
  hints: [ 'Java inserts a hidden super() call as the first line of any constructor lacking one.', 'n <= 0 builds a plain Base, so only one line prints.', 'The order is never reversed, even with no explicit super().'],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Base {\n    Base() {\n        System.out.println("Base built");\n    }\n}\n\nclass Special extends Base {\n    Special() {\n        System.out.println("Special built");\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        if (n > 0) {\n            Special s = new Special();\n        } else {\n            Base b = new Base();\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'new Special() triggers super() before the child body, so lines print top-down through the chain.',
    explanationHi: 'Bacha banne se pehle pita banta hai.'
  },
  edgeCases: [], tags: ['oop', 'inheritance', 'constructors']
});

q({
  id: 'java-oop-inheritance-l2-02-parent-ref-dispatch', title: 'Speak Through the Parent', level: 2, seq: 12, type: 'coding',
  objective: 'Call an override through a superclass reference.', concept: 'Variable type Shape, object Bell: the child copy wins.',
  statement: 'Write class Shape: method sound() printing:\nShape sound\nWrite class Bell extending Shape: OVERRIDES sound() printing:\nBell rings\nRead integer n. Keep exactly ONE variable declared as Shape. If n is 1 assign it a new Shape; otherwise assign a new Bell. Then call v.sound() ONCE; the correct line prints by itself.',
  inputFormat: 'One integer (1 or 2).', outputFormat: 'One line, chosen by the actual object.', constraints: 'n is 1 or 2', complexity: 'O(1)',
  starterCode: starter('        // Shape v; if (n == 1) v = new Shape(); else v = new Bell(); v.sound();\n\n'),
  examples: [{ input: '2', output: 'Bell rings', explanation: 'Parent reference holding a child object.' }],
  tests: [
    { input: '2', output: 'Bell rings', hidden: false },
    { input: '1', output: 'Shape sound', hidden: true },
    { input: '2', output: 'Bell rings', hidden: true }
  ],
  hints: [ 'Declare one variable of type Shape; both if-branches assign into it.', 'There is exactly one call: v.sound(), after the assignment.', 'The method looked up follows the OBJECT, not the variable type.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Shape {\n    void sound() {\n        System.out.println("Shape sound");\n    }\n}\n\nclass Bell extends Shape {\n    void sound() {\n        System.out.println("Bell rings");\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        Shape v;\n        if (n == 1) {\n            v = new Shape();\n        } else {\n            v = new Bell();\n        }\n        v.sound();\n        sc.close();\n    }\n}',
    explanationEn: 'The variable states what it CAN hold; the object decides WHAT RUNS. That pairing is dynamic dispatch.',
    explanationHi: 'Variable Shape hai, object Bell: override jeet gaya.'
  },
  edgeCases: [], tags: ['oop', 'inheritance', 'dispatch']
});

q({
  id: 'java-oop-inheritance-l2-03-shape-menu-refs', title: 'Shape Menu Dispatch', level: 2, seq: 13, type: 'coding',
  objective: 'Dispatch across several subclasses.', concept: 'One shared method name; each subclass answers its way.',
  statement: 'Write class Shape: method name() printing:\nUnknown shape\nWrite class Ring extending Shape: OVERRIDES name() printing:\nRing\nWrite class Box extending Shape: OVERRIDES name() printing:\nBox\nProcess two queries, each an integer q (0, 1 or 2): 0 builds a plain Shape, 1 a Ring, 2 a Box. For each query hold the object in a Shape variable and call name() once.',
  inputFormat: 'Two integers.', outputFormat: 'Two lines, one per query.', constraints: 'each q in 0..2', complexity: 'O(1)',
  starterCode: starter('        // Shape sh = new Shape();\n        // per query: replace sh by subclass per code, call sh.name();\n\n'),
  examples: [{ input: '1\n2', output: 'Ring\nBox', explanation: 'Each query builds its own subclass object.' }],
  tests: [
    { input: '1\n2', output: 'Ring\nBox', hidden: false },
    { input: '0\n0', output: 'Unknown shape\nUnknown shape', hidden: true },
    { input: '2\n0', output: 'Box\nUnknown shape', hidden: true }
  ],
  hints: [ 'Reuse one Shape variable sh for both queries.', 'Three subclasses, one method name, three texts.', 'Unknown shape comes only from the parent itself.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Shape {\n    void name() {\n        System.out.println("Unknown shape");\n    }\n}\n\nclass Ring extends Shape {\n    void name() {\n        System.out.println("Ring");\n    }\n}\n\nclass Box extends Shape {\n    void name() {\n        System.out.println("Box");\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt();\n        Shape sh = new Shape();\n        if (a == 1) {\n            sh = new Ring();\n        } else if (a == 2) {\n            sh = new Box();\n        }\n        sh.name();\n        int b = sc.nextInt();\n        if (b == 1) {\n            sh = new Ring();\n        } else if (b == 2) {\n            sh = new Box();\n        } else {\n            sh = new Shape();\n        }\n        sh.name();\n        sc.close();\n    }\n}',
    explanationEn: 'Assigning different subclasses to one parent-typed variable and calling the same method is dispatch in miniature.',
    explanationHi: 'Ek hi variable, teen jawab.'
  },
  edgeCases: [], tags: ['oop', 'inheritance', 'dispatch']
});

q({
  id: 'java-oop-inheritance-l2-04-animal-sounds-array', title: 'Animal Sound Lineup', level: 2, seq: 14, type: 'coding',
  objective: 'Loop an array of parent-typed references.', concept: 'Polymorphic array: one loop line, many behaviours.',
  statement: 'Write class Animal: method speak() printing:\nSome sound\nWrite class Dog extending Animal: OVERRIDES speak() printing:\nWoof\nWrite class Cat extending Animal: OVERRIDES speak() printing:\nMeow\nRead one line of d / c letters separated by spaces, in order. Build one Animal array: a Dog for every d and a Cat for every c, same order. Then loop the array calling speak() on every element.',
  inputFormat: 'd and c letters separated by spaces.', outputFormat: 'One speak line per animal, in order.', constraints: '1 to 20 animals', complexity: 'O(n)',
  starterCode: starter('        // String[] parts = sc.nextLine().trim().split(" ");\n        // Animal[] zoo = new Animal[parts.length]; Fill; loop speak();\n\n'),
  examples: [{ input: 'd c d', output: 'Woof\nMeow\nWoof', explanation: 'Three objects, two behaviours, one loop.' }],
  tests: [
    { input: 'd c d', output: 'Woof\nMeow\nWoof', hidden: false },
    { input: 'c c', output: 'Meow\nMeow', hidden: true },
    { input: 'd c c d d c', output: 'Woof\nMeow\nMeow\nWoof\nWoof\nMeow', hidden: true }
  ],
  hints: [ 'Animal arrays may hold Dogs and Cats because both IS-A Animal.', 'One a.speak() line inside the loop covers everything.', '"d c d".trim().split(" ") gives [d, c, d].' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Animal {\n    void speak() {\n        System.out.println("Some sound");\n    }\n}\n\nclass Dog extends Animal {\n    void speak() {\n        System.out.println("Woof");\n    }\n}\n\nclass Cat extends Animal {\n    void speak() {\n        System.out.println("Meow");\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String[] parts = sc.nextLine().trim().split(" ");\n        Animal[] zoo = new Animal[parts.length];\n        for (int i = 0; i < parts.length; i++) {\n            if (parts[i].equals("d")) {\n                zoo[i] = new Dog();\n            } else {\n                zoo[i] = new Cat();\n            }\n        }\n        for (Animal a : zoo) {\n            a.speak();\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'The loop text is always a.speak(); Java picks the right override per element at run time.',
    explanationHi: 'Loop same, sound alag.'
  },
  edgeCases: [], tags: ['oop', 'inheritance', 'polymorphism', 'array']
});

q({
  id: 'java-oop-inheritance-l2-05-super-vs-this-fields', title: 'Two Fields, One Name', level: 2, seq: 15, type: 'coding',
  objective: 'Tell shadowed fields apart with super.', concept: 'The child re-declares value; both copies coexist.',
  statement: 'Write class ScoreKeeper: protected int field value; constructor ScoreKeeper(v).\nWrite class FancyScore extending ScoreKeeper: an INT FIELD named value (shadowing); constructor FancyScore(parentValue, childValue) calls super(parentValue) and stores childValue in the CHILD value; method getParentValue() returning super.value.\nRead parentValue then childValue; build FancyScore(pv, cv). Print:\nChild: <fs.value>\nParent: <fs.getParentValue()>',
  inputFormat: 'Two integers.', outputFormat: 'Child line then Parent line.', constraints: '-1000 to 1000', complexity: 'O(1)',
  starterCode: starter('        // int getParentValue() { return super.value; } inside FancyScore\n        // println("Child: " + fs.value); println("Parent: " + fs.getParentValue());\n\n'),
  examples: [{ input: '3 5', output: 'Child: 5\nParent: 3', explanation: 'Child field holds 5 (childValue); parent copy holds 3.' }],
  tests: [
    { input: '3 5', output: 'Child: 5\nParent: 3', hidden: false },
    { input: '-2 9', output: 'Child: 9\nParent: -2', hidden: true },
    { input: '8 8', output: 'Child: 8\nParent: 8', hidden: true }
  ],
  hints: [ 'The bare name fs.value is the CHILD field because FancyScore re-declared value.', 'super.value inside FancyScore reaches the shadowed parent copy.', 'Parent gets the FIRST input, child gets the SECOND.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass ScoreKeeper {\n    protected int value;\n    ScoreKeeper(int value) {\n        this.value = value;\n    }\n}\n\nclass FancyScore extends ScoreKeeper {\n    int value;\n    FancyScore(int parentValue, int childValue) {\n        super(parentValue);\n        value = childValue;\n    }\n    int getParentValue() {\n        return super.value;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int pv = sc.nextInt();\n        int cv = sc.nextInt();\n        FancyScore fs = new FancyScore(pv, cv);\n        System.out.println("Child: " + fs.value);\n        System.out.println("Parent: " + fs.getParentValue());\n        sc.close();\n    }\n}',
    explanationEn: 'Field shadowing is legal but confusing: regular access sticks to the child, super.value digs the parent copy out.',
    explanationHi: 'Bare name = child; super.value = parent.'
  },
  edgeCases: [], tags: ['oop', 'inheritance', 'shadowing']
});

q({
  id: 'java-oop-inheritance-l2-06-savings-interest', title: 'Savings Extension', level: 2, seq: 16, type: 'coding',
  objective: 'Add a new operation on inherited state.', concept: 'Interest lives in the child; deposit and balance are inherited.',
  statement: 'Write class Account: protected int balance; constructor Account(b); method deposit(a) that adds a (no checks).\nWrite class Savings extending Account: constructor Savings(b) calls super(b); method addMonthlyInterest() adding balance*3/100 to balance (integer floor).\nInput: start balance, then one line of ops left to right: D x deposits x, I adds interest once, P prints:\nBalance: <balance>',
  inputFormat: 'One integer; then one line of D x, I, P tokens.', outputFormat: 'One line per P.', constraints: 'values 0 to 100000', complexity: 'O(ops)',
  starterCode: starter('        // D -> s.deposit(x); I -> s.addMonthlyInterest(); P -> println("Balance: " + s.balance);\n\n'),
  examples: [{ input: '1000\nD 500 P I P', output: 'Balance: 1500\nBalance: 1545', explanation: '1500 + 3% floor 45.' }],
  tests: [
    { input: '1000\nD 500 P I P', output: 'Balance: 1500\nBalance: 1545', hidden: false },
    { input: '500\nP I P', output: 'Balance: 500\nBalance: 515', hidden: true },
    { input: '10\nD 90 P', output: 'Balance: 100', hidden: true }
  ],
  hints: [ 'deposit() is inherited and already correct.', 'Interest: balance = balance + balance*3/100 using integer maths (floor).', 'Token D is followed by its amount as the next token.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Account {\n    protected int balance;\n    Account(int b) {\n        balance = b;\n    }\n    void deposit(int a) {\n        balance = balance + a;\n    }\n}\n\nclass Savings extends Account {\n    Savings(int b) {\n        super(b);\n    }\n    void addMonthlyInterest() {\n        balance = balance + balance * 3 / 100;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int start = sc.nextInt();\n        sc.nextLine();\n        String[] parts = sc.nextLine().trim().split(" ");\n        Savings s = new Savings(start);\n        for (int i = 0; i < parts.length; i++) {\n            if (parts[i].equals("D")) {\n                int amount = Integer.parseInt(parts[i + 1]);\n                s.deposit(amount);\n                i++;\n            } else if (parts[i].equals("I")) {\n                s.addMonthlyInterest();\n            } else if (parts[i].equals("P")) {\n                System.out.println("Balance: " + s.balance);\n            }\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'The child composes new behaviour (interest) around inherited members (deposit, balance) without rewriting the core.',
    explanationHi: 'Interest child me, deposit parent se mila.'
  },
  edgeCases: [], tags: ['oop', 'inheritance', 'state']
});

q({
  id: 'java-oop-inheritance-l2-07-fuel-consumers', title: 'Fuel Consumers', level: 2, seq: 17, type: 'coding',
  objective: 'Give subclasses their own consumption formula.', concept: 'Same drive(km) call, different subtraction per subclass.',
  statement: 'Write class Vehicle: protected int fuel; constructor Vehicle(f); method drive(int km) subtracting km from fuel.\nWrite class Truck extending Vehicle: constructor via super; OVERRIDES drive(km) to subtract 2*km.\nWrite class Motorbike extending Vehicle: OVERRIDES drive(km) to subtract km/2 (integer division).\nRead f (start fuel), km (distance), c (0 vehicle, 1 truck, 2 bike) in that order. Build the matching subclass ones into a Vehicle variable, call drive(km) once, print:\nLeft: <fuel>',
  inputFormat: 'Three integers.', outputFormat: 'Left: <v>', constraints: 'fuel 0 to 100000, km 0 to 5000', complexity: 'O(1)',
  starterCode: starter('        // Truck.drive: { fuel -= 2 * km; }  Motorbike.drive: { fuel -= km / 2; }\n\n'),
  examples: [{ input: '100 10 1', output: 'Left: 80', explanation: 'Truck burns 2*10=20.' }],
  tests: [
    { input: '100 10 1', output: 'Left: 80', hidden: false },
    { input: '100 10 0', output: 'Left: 90', hidden: true },
    { input: '99 7 2', output: 'Left: 96', hidden: true }
  ],
  hints: [ 'fuel is protected, so each subclass body may write it directly.', 'Base subtracts km; truck 2*km; bike km/2 (7/2=3).', '99 - 3 = 96 for the bike.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Vehicle {\n    protected int fuel;\n    Vehicle(int f) {\n        fuel = f;\n    }\n    void drive(int km) {\n        fuel -= km;\n    }\n}\n\nclass Truck extends Vehicle {\n    Truck(int f) {\n        super(f);\n    }\n    void drive(int km) {\n        fuel -= 2 * km;\n    }\n}\n\nclass Motorbike extends Vehicle {\n    Motorbike(int f) {\n        super(f);\n    }\n    void drive(int km) {\n        fuel -= km / 2;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int f = sc.nextInt();\n        int km = sc.nextInt();\n        int c = sc.nextInt();\n        Vehicle v;\n        if (c == 1) {\n            v = new Truck(f);\n        } else if (c == 2) {\n            v = new Motorbike(f);\n        } else {\n            v = new Vehicle(f);\n        }\n        v.drive(km);\n        System.out.println("Left: " + v.fuel);\n        sc.close();\n    }\n}',
    explanationEn: 'One drive(km) contract, three costs: overriding lets each vehicle price its own travel.',
    explanationHi: 'Har vehicle ka apna petrol kharcha.'
  },
  edgeCases: [], tags: ['oop', 'inheritance', 'overriding']
});

q({
  id: "java-oop-inheritance-l2-08-graduate-chain", title: "Three-Level Speak", level: 2, seq: 18, type: 'coding',
  objective: "Follow an override down a three-level chain.", concept: "Each level may re-override; the deepest class of the actual object answers.",
  statement: "Write class Person: method speak() printing:\nHello\nWrite class Student extending Person: OVERRIDES speak() to print:\nHello, studying\nWrite class Grad extending Student: OVERRIDES speak() to print:\nResearching\nRead integer t (0, 1 or 2). Build Person for 0, Student for 1, Grad for 2, but ALWAYS keep the object in a Person variable. Call speak() on it once; exactly one line prints.",
  inputFormat: "One integer (0, 1 or 2).", outputFormat: "Exactly one line.", constraints: "t in 0..2", complexity: "O(1)",
  starterCode: starter("        // Person p = new Person();\n        // if (t == 1) p = new Student(); if (t == 2) p = new Grad(); p.speak();\n\n"),
  examples: [{ input: "2", output: "Researching", explanation: "The most specific override wins." }],
  tests: [
    { input: "2", output: "Researching", hidden: false },
    { input: "0", output: "Hello", hidden: true },
    { input: "1", output: "Hello, studying", hidden: true },
  ],
  hints: [ "speak has three versions across the chain; the object class picks one.", "Declaring p as Person does not mute the overrides.", "Texts differ exactly: plain Hello, then Hello, studying, then Researching." ],
  solution: {
    code: "import java.util.Scanner;\n\nclass Person {\n    void speak() {\n        System.out.println(\"Hello\");\n    }\n}\n\nclass Student extends Person {\n    void speak() {\n        System.out.println(\"Hello, studying\");\n    }\n}\n\nclass Grad extends Student {\n    void speak() {\n        System.out.println(\"Researching\");\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int t = sc.nextInt();\n        Person p;\n        if (t == 1) {\n            p = new Student();\n        } else if (t == 2) {\n            p = new Grad();\n        } else {\n            p = new Person();\n        }\n        p.speak();\n        sc.close();\n    }\n}",
    explanationEn: "Chained overrides still resolve to the lowest class that redefines the method for that actual object.",
    explanationHi: "Grad ne phir se override kiya, wahi bola."
  },
  edgeCases: [], tags: ["oop","inheritance","overriding"]
});

q({
  id: "java-oop-inheritance-l2-09-ctor-parameters", title: "Family Portrait", level: 2, seq: 19, type: 'coding',
  objective: "Thread constructor data up three levels.", concept: "Each super(...) call passes the upper tuple upward.",
  statement: "Write class A: protected int a; constructor A(x).\nWrite class B extending A: protected int b; constructor B(x, y) calls super(x).\nWrite class C extending B: int c; constructor C(x, y, z) calls super(x, y); method show() prints:\nA: <a>\nB: <b>\nC: <c>\nRead integers x y z; build C(x, y, z); call show().",
  inputFormat: "Three integers.", outputFormat: "Three lines: A, B, C.", constraints: "-1000 to 1000", complexity: "O(1)",
  starterCode: starter("        // class B extends A { protected int b; B(int x, int y) { super(x); b = y; } }\n\n"),
  examples: [{ input: "1 2 3", output: "A: 1\nB: 2\nC: 3", explanation: "Each constructor hands the smaller tuple upward." }],
  tests: [
    { input: "1 2 3", output: "A: 1\nB: 2\nC: 3", hidden: false },
    { input: "-4 0 12", output: "A: -4\nB: 0\nC: 12", hidden: true },
    { input: "7 7 7", output: "A: 7\nB: 7\nC: 7", hidden: true },
  ],
  hints: [ "protected lets show() inside C read a and b directly.", "super(x) sits in B; super(x, y) sits in C.", "Values are stored during construction, then printed top-down." ],
  solution: {
    code: "import java.util.Scanner;\n\nclass A {\n    protected int a;\n    A(int x) {\n        a = x;\n    }\n}\n\nclass B extends A {\n    protected int b;\n    B(int x, int y) {\n        super(x);\n        b = y;\n    }\n}\n\nclass C extends B {\n    int c;\n    C(int x, int y, int z) {\n        super(x, y);\n        c = z;\n    }\n    void show() {\n        System.out.println(\"A: \" + a);\n        System.out.println(\"B: \" + b);\n        System.out.println(\"C: \" + c);\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int x = sc.nextInt();\n        int y = sc.nextInt();\n        int z = sc.nextInt();\n        C c = new C(x, y, z);\n        c.show();\n        sc.close();\n    }\n}",
    explanationEn: "Three constructors cooperate: each fills its own field and lets super(...) finish the upper levels first.",
    explanationHi: "Teen constructor milke data upar pahunchate hain."
  },
  edgeCases: [], tags: ["oop","inheritance","constructors"]
});

q({
  id: "java-oop-inheritance-l3-01-zoo-census", title: "Zoo Census", level: 3, seq: 20, type: 'coding',
  objective: "Manage a polymorphic collection and aggregate counts.", concept: "One Animal array; counts tracked while building, no instanceof needed.",
  statement: "Write class Animal: String field name (constructor stores it); method speak() printing:\n<name> says unknown\nWrite class Dog extending Animal (constructor calls super): OVERRIDES speak() to print:\n<name> says Woof\nWrite class Cat extending Animal: OVERRIDES speak() to print:\n<name> says Meow\nInput: n, then n animals on lines of exactly two words: kind (dog or cat) then name.\nBuild ONE Animal[] in order; count dogs and cats while building. Then loop the array calling speak() on every element; after the loop print:\nDogs: <nDogs>\nCats: <nCats>",
  inputFormat: "n, then n rows of two words.", outputFormat: "n speak lines, then two count lines.", constraints: "1 to 200 animals; names 1-19 chars", complexity: "O(n)",
  starterCode: starter("        // int n = sc.nextInt(); Animal[] zoo = new Animal[n];\n        // per row: kind = sc.next(); name = sc.next(); build Dog/Cat; count\n        // then a second loop: zoo[i].speak(); finally print Dogs/Cats\n\n"),
  examples: [{ input: "3\ndog Buddy\ncat Muffin\ndog Rocky", output: "Buddy says Woof\nMuffin says Meow\nRocky says Woof\nDogs: 2\nCats: 1", explanation: "Speak lines in array order; census printed after." }],
  tests: [
    { input: "3\ndog Buddy\ncat Muffin\ndog Rocky", output: "Buddy says Woof\nMuffin says Meow\nRocky says Woof\nDogs: 2\nCats: 1", hidden: false },
    { input: "1\ncat Muffin", output: "Muffin says Meow\nDogs: 0\nCats: 1", hidden: true },
    { input: "2\ndog A\ndog B", output: "A says Woof\nB says Woof\nDogs: 2\nCats: 0", hidden: true },
  ],
  hints: [ "sc.next() reads word by word and skips line breaks, so rows need no special handling.", "Increment the correct tally inside the fill loop based on the kind word.", "Dogs line first, then Cats, even when a count is 0." ],
  solution: {
    code: "import java.util.Scanner;\n\nclass Animal {\n    String name;\n    Animal(String n) {\n        name = n;\n    }\n    void speak() {\n        System.out.println(name + \" says unknown\");\n    }\n}\n\nclass Dog extends Animal {\n    Dog(String n) {\n        super(n);\n    }\n    void speak() {\n        System.out.println(name + \" says Woof\");\n    }\n}\n\nclass Cat extends Animal {\n    Cat(String n) {\n        super(n);\n    }\n    void speak() {\n        System.out.println(name + \" says Meow\");\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        Animal[] zoo = new Animal[n];\n        int dogs = 0, cats = 0;\n        for (int i = 0; i < n; i++) {\n            String kind = sc.next();\n            String nm = sc.next();\n            if (kind.equals(\"dog\")) {\n                zoo[i] = new Dog(nm);\n                dogs++;\n            } else {\n                zoo[i] = new Cat(nm);\n                cats++;\n            }\n        }\n        for (Animal a : zoo) {\n            a.speak();\n        }\n        System.out.println(\"Dogs: \" + dogs);\n        System.out.println(\"Cats: \" + cats);\n        sc.close();\n    }\n}",
    explanationEn: "Fill and count together, then one speak() pass covers every species: the array holds different subclasses side by side.",
    explanationHi: "Bharate waqt count; speak loop sab pe chalta hai."
  },
  edgeCases: [], tags: ["oop","inheritance","polymorphism","array"]
});

q({
  id: "java-oop-inheritance-l3-02-total-area", title: "Shape Area Survey", level: 3, seq: 21, type: 'coding',
  objective: "Sum results via polymorphic dispatch and find the max.", concept: "Parent-reference array; each element answers area() and label() its own way.",
  statement: "Write class Shape: method area() returning 0; method label() returning the string Unknown.\nWrite class Square extending Shape: int side (constructor); OVERRIDES area() returning side*side; OVERRIDES label() returning the string Square.\nWrite class Rect extending Shape: int w, h (constructor); OVERRIDES area() returning w*h; OVERRIDES label() returning the string Rect.\nInput: n, then n shape specs kind-first: s <side> means a Square, r <w> <h> means a Rect.\nBuild one Shape[] preserving order. Print one line per shape:\n<label>: <area>\nusing the area() and label() overrides. Then print:\nTotal: <sum of all areas>\nBig: <label of the largest area, first wins ties>",
  inputFormat: "n, then specs (s side or r w h).", outputFormat: "Label lines, then Total, then Big.", constraints: "1 to 50 shapes; sides 1 to 1000", complexity: "O(n)",
  starterCode: starter("        // Shape[] all = new Shape[n];\n        // per spec: \"s\" -> one int; \"r\" -> two ints; build Square or Rect\n        // second loop: print label + area; track total, best index (strict >)\n\n"),
  examples: [{ input: "5\ns 3 r 2 5 s 4 r 1 1 s 2", output: "Square: 9\nRect: 10\nSquare: 16\nRect: 1\nSquare: 4\nTotal: 40\nBig: Square", explanation: "9+10+16+1+4=40; Square 16 is the first max." }],
  tests: [
    { input: "1\nr 1 1", output: "Rect: 1\nTotal: 1\nBig: Rect", hidden: false },
    { input: "3\ns 2 r 10 1 s 1", output: "Square: 4\nRect: 10\nSquare: 1\nTotal: 15\nBig: Rect", hidden: true },
    { input: "4\ns 5 s 5 r 3 20 s 6", output: "Square: 25\nSquare: 25\nRect: 60\nSquare: 36\nTotal: 146\nBig: Rect", hidden: true },
  ],
  hints: [ "One loop prints label + area; a second pass (or same loop) adds to the total.", "Keep the running maximum: strict greater-than keeps the FIRST max on ties.", "Area sums: 9+10+16+1+4=40; 4+10+1=15; 25+25+60+36=146." ],
  solution: {
    code: "import java.util.Scanner;\n\nclass Shape {\n    int area() {\n        return 0;\n    }\n    String label() {\n        return \"Unknown\";\n    }\n}\n\nclass Square extends Shape {\n    int side;\n    Square(int side) {\n        this.side = side;\n    }\n    int area() {\n        return side * side;\n    }\n    String label() {\n        return \"Square\";\n    }\n}\n\nclass Rect extends Shape {\n    int w, h;\n    Rect(int w, int h) {\n        this.w = w;\n        this.h = h;\n    }\n    int area() {\n        return w * h;\n    }\n    String label() {\n        return \"Rect\";\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        Shape[] all = new Shape[n];\n        for (int i = 0; i < n; i++) {\n            String kind = sc.next();\n            if (kind.equals(\"s\")) {\n                int side = sc.nextInt();\n                all[i] = new Square(side);\n            } else {\n                int w = sc.nextInt();\n                int h = sc.nextInt();\n                all[i] = new Rect(w, h);\n            }\n        }\n        int total = 0, best = -1, bi = 0;\n        for (int i = 0; i < n; i++) {\n            System.out.println(all[i].label() + \": \" + all[i].area());\n            total = total + all[i].area();\n            if (all[i].area() > best) {\n                best = all[i].area();\n                bi = i;\n            }\n        }\n        System.out.println(\"Total: \" + total);\n        System.out.println(\"Big: \" + all[bi].label());\n        sc.close();\n    }\n}",
    explanationEn: "One loop line covers both formulas thanks to dispatch; the labels ride along as overridden methods instead of instanceof checks.",
    explanationHi: "label() aur area() dono override se aate hain."
  },
  edgeCases: [], tags: ["oop","inheritance","polymorphism","aggregation"]
});

q({
  id: "java-oop-inheritance-l3-03-account-ledger", title: "Mixed Ledger", level: 3, seq: 22, type: 'coding',
  objective: "Drive one transaction list through overriding methods.", concept: "Two accounts answer the SAME withdraw() name differently.",
  statement: "Write class Account: protected int balance; constructor Account(b); method add(a) that adds a; method withdraw(a) that subtracts ONLY when a <= balance, otherwise the op is ignored.\nWrite class FeeAccount extending Account: int fee; constructor FeeAccount(b, fee) calls super(b); OVERRIDES withdraw(a) so it subtracts a + fee but ONLY when a + fee <= balance, else ignored.\nRead fee, then balanceA, then balanceS. Build a FeeAccount for A and a plain Account for S.\nRead n, then n ops: each op is D x, W x, or P (op tokens come one after another).\nD x adds x to BOTH; W x withdraws x from BOTH by their own rules; P prints:\nA: <balanceA>\nS: <balanceS>",
  inputFormat: "fee, balanceA, balanceS, n, then n ops (D/W carry an amount token).", outputFormat: "Two lines per P.", constraints: "all values 0 to 100000", complexity: "O(n)",
  starterCode: starter("        // Account a = new FeeAccount(ba, fee); Account s = new Account(bs);\n        // loop n ops: D -> a.add(x); s.add(x); W -> a.withdraw(x); s.withdraw(x);\n        // P -> println(\"A: \" + a.balance); println(\"S: \" + s.balance);\n\n"),
  examples: [{ input: "20\n1000\n1000\n5\nD 100 W 500 P W 600 P", output: "A: 580\nS: 600\nA: 580\nS: 0", explanation: "A pays 520 per withdrawal (fee 20); S pays plain. Last W600: A needs 620 > 580 so ignored; S hits exactly 0." }],
  tests: [
    { input: "20\n1000\n1000\n5\nD 100 W 500 P W 600 P", output: "A: 580\nS: 600\nA: 580\nS: 0", hidden: false },
    { input: "10\n50\n50\n4\nW 40 P D 5 P", output: "A: 0\nS: 10\nA: 5\nS: 15", hidden: true },
    { input: "5\n100\n100\n2\nW 96 P", output: "A: 100\nS: 4", hidden: true },
  ],
  hints: [ "Both accounts sit in Account variables; the override handles the fee automatically.", "Fee guard: a + fee must fit under the balance, else nothing changes.", "Work each op on paper before trusting totals." ],
  solution: {
    code: "import java.util.Scanner;\n\nclass Account {\n    protected int balance;\n    Account(int b) {\n        balance = b;\n    }\n    void add(int a) {\n        balance = balance + a;\n    }\n    void withdraw(int a) {\n        if (a <= balance) {\n            balance = balance - a;\n        }\n    }\n}\n\nclass FeeAccount extends Account {\n    int fee;\n    FeeAccount(int b, int fee) {\n        super(b);\n        this.fee = fee;\n    }\n    void withdraw(int a) {\n        if (a + fee <= balance) {\n            balance = balance - a - fee;\n        }\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int fee = sc.nextInt();\n        int ba = sc.nextInt();\n        int bs = sc.nextInt();\n        int n = sc.nextInt();\n        Account a = new FeeAccount(ba, fee);\n        Account s = new Account(bs);\n        for (int i = 0; i < n; i++) {\n            String op = sc.next();\n            if (op.equals(\"D\")) {\n                int x = sc.nextInt();\n                a.add(x);\n                s.add(x);\n            } else if (op.equals(\"W\")) {\n                int x = sc.nextInt();\n                a.withdraw(x);\n                s.withdraw(x);\n            } else if (op.equals(\"P\")) {\n                System.out.println(\"A: \" + a.balance);\n                System.out.println(\"S: \" + s.balance);\n            }\n        }\n        sc.close();\n    }\n}",
    explanationEn: "The main loop never branches on account type: polymorphic withdraw() keeps fee logic in exactly one place.",
    explanationHi: "A par fee; S simple — withdraw() override ne kaam sambhala."
  },
  edgeCases: [], tags: ["oop","inheritance","state","dispatch"]
});

q({
  id: "java-oop-inheritance-l3-04-widget-factory", title: "Widget Factory", level: 3, seq: 23, type: 'coding',
  objective: "Create subclasses through a factory returning the parent type.", concept: "make() builds different children behind one parent-typed return.",
  statement: "Write class Widget: int value (constructor stores it); method tag() returning 0.\nWrite class Cog extending Widget (constructor calls super): OVERRIDES tag() returning 1.\nWrite class Bolt extending Widget: OVERRIDES tag() returning 2.\nInside Main write a static factory:\nstatic Widget make(int code, int v) — returns a new Cog when code is 1, a new Bolt when code is 2, else a plain new Widget.\nInput: n, then n pairs: code v.\nBuild one Widget[] in order by repeated make(code, v) calls. Then print one line per widget:\nGot: <tag()>\nthen finally:\nTotal: <sum of all tag values>",
  inputFormat: "n, then n pairs of code and value.", outputFormat: "Got lines, then Total.", constraints: "1 to 50 widgets; code 0..2; value 1 to 100", complexity: "O(n)",
  starterCode: starter("        // static Widget make(int code, int v) { ... }\n        // loop n pairs: all[i] = make(code, v);\n        // second loop: println(\"Got: \" + w.tag()); add to total\n\n"),
  examples: [{ input: "3\n1 10 2 20 0 5", output: "Got: 1\nGot: 2\nGot: 0\nTotal: 3", explanation: "The factory built Cog, Bolt and Widget; tag dispatch on each." }],
  tests: [
    { input: "3\n1 10 2 20 0 5", output: "Got: 1\nGot: 2\nGot: 0\nTotal: 3", hidden: false },
    { input: "2\n2 7 2 9", output: "Got: 2\nGot: 2\nTotal: 4", hidden: true },
    { input: "1\n0 1", output: "Got: 0\nTotal: 0", hidden: true },
  ],
  hints: [ "make returns Widget, but the actual object is decided at run time by the code.", "The printing loop is identical for all three widget kinds.", "Tags: 0 plain, 1 cog, 2 bolt; total adds 1+2+0." ],
  solution: {
    code: "import java.util.Scanner;\n\nclass Widget {\n    int value;\n    Widget(int v) {\n        value = v;\n    }\n    int tag() {\n        return 0;\n    }\n}\n\nclass Cog extends Widget {\n    Cog(int v) {\n        super(v);\n    }\n    int tag() {\n        return 1;\n    }\n}\n\nclass Bolt extends Widget {\n    Bolt(int v) {\n        super(v);\n    }\n    int tag() {\n        return 2;\n    }\n}\n\npublic class Main {\n    static Widget make(int code, int v) {\n        if (code == 1) {\n            return new Cog(v);\n        }\n        if (code == 2) {\n            return new Bolt(v);\n        }\n        return new Widget(v);\n    }\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        Widget[] all = new Widget[n];\n        int total = 0;\n        for (int i = 0; i < n; i++) {\n            int code = sc.nextInt();\n            int v = sc.nextInt();\n            all[i] = make(code, v);\n        }\n        for (Widget w : all) {\n            System.out.println(\"Got: \" + w.tag());\n            total = total + w.tag();\n        }\n        System.out.println(\"Total: \" + total);\n        sc.close();\n    }\n}",
    explanationEn: "The caller never names the concrete classes: the factory centralizes construction and hands back the widest type.",
    explanationHi: "make() ne object banaya; tag apne aap nikla."
  },
  edgeCases: [], tags: ["oop","inheritance","factory","dispatch"]
});

q({
  id: "java-oop-inheritance-l3-05-payroll-top", title: "Payroll Totals", level: 3, seq: 24, type: 'coding',
  objective: "Aggregate payroll over subclass objects.", concept: "One shared pay() call; managers add bonus via overriding.",
  statement: "Write class Worker: String name; int base; constructor stores both; method pay() returning base.\nWrite class Manager extending Worker: int bonus; constructor Manager(name, base, bonus) calls super(name, base); OVERRIDES pay() returning base + bonus.\nInput: n, then n rows: M <name> <base> <bonus> builds a Manager; W <name> <base> builds a Worker.\nBuild ONE Worker[] in order (a Manager IS a Worker). Print one line per person:\n<name>: <pay>\nthen:\nTotal: <sum of all pays>\nTop: <name of the highest paid, first wins ties>",
  inputFormat: "n, then rows of 4 tokens (M) or 3 tokens (W).", outputFormat: "Pay lines, then Total, then Top.", constraints: "1 to 200 staff; values 0 to 1000000", complexity: "O(n)",
  starterCode: starter("        // read kind first: \"M\" -> 4 tokens; \"W\" -> 3 tokens\n        // fill Worker[]; loop: name + \": \" + pay(); track total, top (strict >)\n\n"),
  examples: [{ input: "3\nM Raj 5000 1500\nW Amit 4000\nM Sneha 6000 1000", output: "Raj: 6500\nAmit: 4000\nSneha: 7000\nTotal: 17500\nTop: Sneha", explanation: "6500+4000+7000=17500; Sneha leads with 7000." }],
  tests: [
    { input: "3\nM Raj 5000 1500\nW Amit 4000\nM Sneha 6000 1000", output: "Raj: 6500\nAmit: 4000\nSneha: 7000\nTotal: 17500\nTop: Sneha", hidden: false },
    { input: "1\nW Solo 250", output: "Solo: 250\nTotal: 250\nTop: Solo", hidden: true },
    { input: "2\nW A 100\nW B 100", output: "A: 100\nB: 100\nTotal: 200\nTop: A", hidden: true },
  ],
  hints: [ "Branch on the kind word BEFORE reading the rest of the row (bonus exists only for M).", "One pay() call answers right whether the element is a Worker or a Manager.", "strictly-greater comparison keeps the first name on ties." ],
  solution: {
    code: "import java.util.Scanner;\n\nclass Worker {\n    String name;\n    int base;\n    Worker(String n, int b) {\n        name = n;\n        base = b;\n    }\n    int pay() {\n        return base;\n    }\n}\n\nclass Manager extends Worker {\n    int bonus;\n    Manager(String n, int b, int bo) {\n        super(n, b);\n        bonus = bo;\n    }\n    int pay() {\n        return base + bonus;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        Worker[] staff = new Worker[n];\n        for (int i = 0; i < n; i++) {\n            String kind = sc.next();\n            String name = sc.next();\n            int base = sc.nextInt();\n            if (kind.equals(\"M\")) {\n                int bonus = sc.nextInt();\n                staff[i] = new Manager(name, base, bonus);\n            } else {\n                staff[i] = new Worker(name, base);\n            }\n        }\n        int total = 0, best = -1;\n        String topName = \"\";\n        for (int i = 0; i < n; i++) {\n            int pay = staff[i].pay();\n            System.out.println(staff[i].name + \": \" + pay);\n            total = total + pay;\n            if (pay > best) {\n                best = pay;\n                topName = staff[i].name;\n            }\n        }\n        System.out.println(\"Total: \" + total);\n        System.out.println(\"Top: \" + topName);\n        sc.close();\n    }\n}",
    explanationEn: "A mixed Worker array pays everyone with the same call; the override carries the bonus maths.",
    explanationHi: "Total aur Top ek hi loop me nikle."
  },
  edgeCases: [], tags: ["oop","inheritance","polymorphism","aggregation"]
});

q({
  id: 'java-oop-inheritance-l3-06-rule-power', title: 'Rule and Power', level: 3, seq: 25, type: 'coding',
  objective: 'Combine inheritance with parameters.',
  concept: 'Two compute(int) implementations driven by stored coefficients.',
  statement: 'Write class Rule: int k; constructor Rule(k); method compute(int x) returning k + x.\nWrite class Power extends Rule: constructor Power(k) calls super(k); OVERRIDES compute so it returns k * x.\nRead k1, k2, x on one line; build Rule r = new Rule(k1) and Power p = new Power(k2).\nBuild an array Rule[] boxes holding BOTH objects, then print, in order:\nRule: <boxes[0].compute(x)>\nPower: <boxes[1].compute(x)>',
  inputFormat: 'Three integers.', outputFormat: 'Two lines.', constraints: '-100 to 100', complexity: 'O(1)',
  starterCode: starter('        // Rule[] boxes = { new Rule(k1), new Power(k2) };\n        // println("Rule: " + boxes[0].compute(x)); println("Power: " + boxes[1].compute(x));\n\n'),
  examples: [{ input: '3 4 5', output: 'Rule: 8\nPower: 20', explanation: 'k+x for Rule; k*x for Power.' }],
  tests: [
    { input: '3 4 5', output: 'Rule: 8\nPower: 20', hidden: false },
    { input: '10 2 4', output: 'Rule: 14\nPower: 8', hidden: true },
    { input: '-1 5 -2', output: 'Rule: -3\nPower: -10', hidden: true }
  ],
  hints: [ 'Rule adds x to its k; Power multiplies its k by x.', 'Parent-typed array can hold both objects.', 'Checks: 3+5=8; 4*5=20, 10+4=14; 2*4=8, -1-2=-3; 5*-2=-10.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Rule {\n    int k;\n    Rule(int k) {\n        this.k = k;\n    }\n    int compute(int x) {\n        return k + x;\n    }\n}\n\nclass Power extends Rule {\n    Power(int k) {\n        super(k);\n    }\n    int compute(int x) {\n        return k * x;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int k1 = sc.nextInt();\n        int k2 = sc.nextInt();\n        int x = sc.nextInt();\n        Rule[] boxes = { new Rule(k1), new Power(k2) };\n        System.out.println("Rule: " + boxes[0].compute(x));\n        System.out.println("Power: " + boxes[1].compute(x));\n        sc.close();\n    }\n}',
    explanationEn: 'Two compute forms coexist under one parent type; each object applies its own formula to the same x.',
    explanationHi: 'Rule jodta hai, Power gunata hai.'
  },
  edgeCases: [], tags: ['oop', 'inheritance', 'polymorphism']
});

const topic = {
  id: 'java-oop-inheritance',
  name: 'OOP: Inheritance',
  description: 'extends, super constructors and super methods, protected fields, overriding, dynamic dispatch through parent references, polymorphic arrays, three-level hierarchies.',
  sort_order: 14
};

const outPath = path.join(__dirname, '..', 'java', 'oop-inheritance.json');
fs.writeFileSync(outPath, JSON.stringify({ language: 'java', topic, questions }, null, 2));
console.log('WROTE ' + outPath + ' | questions: ' + questions.length + ' | by level: ' + JSON.stringify(questions.reduce((m, x) => { m[x.level] = (m[x.level] || 0) + 1; return m; }, {})));
