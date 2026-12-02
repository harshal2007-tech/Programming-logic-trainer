'use strict';
/* Generator for data/bank/java/oop-classes.json — classes: fields, constructors, instance methods, this, static, toString, composition. */
const fs = require('fs');
const path = require('path');
const START = "import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n";
const END = "        sc.close();\n    }\n}";
function starter(body) { return START + body + END; }
const questions = [];
function q(spec) { questions.push(spec); }

q({
  id: 'java-oop-classes-l1-01-speaker-class', title: 'First Class', level: 1, seq: 1, type: 'coding',
  objective: 'Create a class, field, constructor and method.', concept: 'A class packages state (word) with behaviour (speak).',
  statement: 'Write class Printer: a String field word, a constructor that stores it, and a void method speak() that prints: I say: <word>\nRead one word (1-20 chars), build a Printer and call speak().',
  inputFormat: 'One word.', outputFormat: 'I say: <word>', constraints: 'as stated', complexity: 'O(1)',
  starterCode: starter('        // class Printer { String word; Printer(String w) {...} void speak() {...} }\n\n'),
  examples: [{ input: 'hi', output: 'I say: hi', explanation: 'State speaks back.' }],
  tests: [
    { input: 'hi', output: 'I say: hi', hidden: false },
    { input: 'hello', output: 'I say: hello', hidden: true },
    { input: 'a', output: 'I say: a', hidden: true }
  ],
  hints: [ 'The constructor has NO return type and matches the class name.', 'speak() reads the field without any parameter.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Printer {\n    String word;\n    Printer(String w) {\n        word = w;\n    }\n    void speak() {\n        System.out.println("I say: " + word);\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String w = sc.next();\n        Printer p = new Printer(w);\n        p.speak();\n        sc.close();\n    }\n}',
    explanationEn: 'new Printer(w) runs the constructor, filling the fresh object\'s field; p.speak() runs its behaviour.',
    explanationHi: 'new se constructor chalta hai; object.method() se behaviour.'
  },
  edgeCases: [], tags: ['oop', 'classes', 'basics']
});

q({
  id: 'java-oop-classes-l1-02-point-info', title: 'Point Object', level: 1, seq: 2, type: 'coding',
  objective: 'Carry two fields through a constructor.', concept: 'Multiple fields = richer state.',
  statement: 'Write class Point: int fields x and y; constructor Point(x, y); method info() that prints: Point(<x>,<y>)  — example: Point(3,4)\nRead two integers and print via the object.',
  inputFormat: 'Two integers on one line.', outputFormat: 'Point(<x>,<y>)', constraints: '-100 to 100', complexity: 'O(1)',
  starterCode: starter('        // Point p = new Point(x, y); p.info();\n\n'),
  examples: [{ input: '3 4', output: 'Point(3,4)', explanation: 'State rendered as text.' }],
  tests: [
    { input: '3 4', output: 'Point(3,4)', hidden: false },
    { input: '0 0', output: 'Point(0,0)', hidden: true },
    { input: '-2 7', output: 'Point(-2,7)', hidden: true }
  ],
  hints: [ 'The exact format has NO space after the comma.', 'info() prints from the stored fields, not from parameters.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Point {\n    int x, y;\n    Point(int px, int py) {\n        x = px;\n        y = py;\n    }\n    void info() {\n        System.out.println("Point(" + x + "," + y + ")");\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int x = sc.nextInt(), y = sc.nextInt();\n        Point p = new Point(x, y);\n        p.info();\n        sc.close();\n    }\n}',
    explanationEn: 'Two fields make an object a real-world record, not just one value.',
    explanationHi: 'Do field = poora object state.'
  },
  edgeCases: [], tags: ['oop', 'classes', 'fields']
});

q({
  id: 'java-oop-classes-l1-03-rect-area', title: 'Rectangle Area Method', level: 1, seq: 3, type: 'coding',
  objective: 'Return a value computed from fields.', concept: 'Instance methods compute from stored state.',
  statement: 'Write class Rect: fields w, h; constructor; int method area() returning w * h. Read w and h (1-1000) and print:\nArea: <w*h>',
  inputFormat: 'Two integers on one line.', outputFormat: 'Area: <v>', constraints: '1-1000', complexity: 'O(1)',
  starterCode: starter('        // int area() { return w * h; }\n\n'),
  examples: [{ input: '5 3', output: 'Area: 15', explanation: 'Method multiplies its own fields.' }],
  tests: [
    { input: '5 3', output: 'Area: 15', hidden: false },
    { input: '1 1', output: 'Area: 1', hidden: true },
    { input: '100 200', output: 'Area: 20000', hidden: true }
  ],
  hints: [ 'area() takes no parameters — the state is already inside.', 'Return int from the method, print in main.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Rect {\n    int w, h;\n    Rect(int pw, int ph) {\n        w = pw;\n        h = ph;\n    }\n    int area() {\n        return w * h;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int w = sc.nextInt(), h = sc.nextInt();\n        Rect r = new Rect(w, h);\n        System.out.println("Area: " + r.area());\n        sc.close();\n    }\n}',
    explanationEn: 'Behaviour on the object uses its own fields — no parameter duplication needed.',
    explanationHi: 'Method ko params ki zarurat nahi; fields already hain.'
  },
  edgeCases: [], tags: ['oop', 'classes', 'methods']
});

q({
  id: 'java-oop-classes-l1-04-square-peri', title: 'Square Perimeter', level: 1, seq: 4, type: 'coding',
  objective: 'One field, derived behaviour.', concept: 'perim() = 4 * side.',
  statement: 'Write class Square: int field side; constructor; int method peri() returning 4 * side. Read side (1-500) and print:\nPeri: <4*side>',
  inputFormat: 'One integer.', outputFormat: 'Peri: <v>', constraints: '1-500', complexity: 'O(1)',
  starterCode: starter('        // int peri() { return 4 * side; }\n\n'),
  examples: [{ input: '7', output: 'Peri: 28', explanation: 'Four sides of 7.' }],
  tests: [
    { input: '7', output: 'Peri: 28', hidden: false },
    { input: '1', output: 'Peri: 4', hidden: true },
    { input: '500', output: 'Peri: 2000', hidden: true }
  ],
  hints: [ 'A single field still gives real behaviour.', 'Multiply inside the method.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Square {\n    int side;\n    Square(int s) {\n        side = s;\n    }\n    int peri() {\n        return 4 * side;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int s = sc.nextInt();\n        Square sq = new Square(s);\n        System.out.println("Peri: " + sq.peri());\n        sc.close();\n    }\n}',
    explanationEn: 'Even one field scales into behaviour — the class is the unit of meaning.',
    explanationHi: 'Ek field ke bhi methods ban sakte hain.'
  },
  edgeCases: [], tags: ['oop', 'classes']
});

q({
  id: 'java-oop-classes-l1-05-vote-counter', title: 'Voting Counter', level: 1, seq: 5, type: 'coding',
  objective: 'Let a method change the object\'s state.', concept: 'vote() mutates the count field; show() reports it.',
  statement: 'Write class Vote: int field count starting at 0; void method vote() that adds 1; void show() printing: Count: <count>\nRead k (0-100): call vote() k times, then show().',
  inputFormat: 'One integer.', outputFormat: 'Count: <v>', constraints: '0-100', complexity: 'O(k)',
  starterCode: starter('        // Vote v = new Vote(); loop v.vote(); v.show();\n\n'),
  examples: [{ input: '3', output: 'Count: 3', explanation: 'Three votes registered.' }],
  tests: [
    { input: '3', output: 'Count: 3', hidden: false },
    { input: '0', output: 'Count: 0', hidden: true },
    { input: '10', output: 'Count: 10', hidden: true }
  ],
  hints: [ 'Methods can ASSIGN to fields — that is how objects remember.', 'The constructor can leave count at its default 0.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Vote {\n    int count = 0;\n    void vote() {\n        count++;\n    }\n    void show() {\n        System.out.println("Count: " + count);\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int k = sc.nextInt();\n        Vote v = new Vote();\n        for (int i = 0; i < k; i++) v.vote();\n        v.show();\n        sc.close();\n    }\n}',
    explanationEn: 'Mutation methods grow the state; reader methods expose it — the essence of object memory.',
    explanationHi: 'vote() state badhata hai; show() batata hai.'
  },
  edgeCases: [], tags: ['oop', 'state', 'mutation']
});

q({
  id: 'java-oop-classes-l1-06-book-title', title: 'Book Getter', level: 1, seq: 6, type: 'coding',
  objective: 'Return a String field.', concept: 'Getter methods expose stored state.',
  statement: 'Write class Book: String field title; constructor; String method getTitle() returning it. Read a title word (1-30 chars) and print:\nTitle: <t>',
  inputFormat: 'One word.', outputFormat: 'Title: <t>', constraints: '1-30 chars', complexity: 'O(1)',
  starterCode: starter('        // String getTitle() { return title; }\n\n'),
  examples: [{ input: 'Philosophy', output: 'Title: Philosophy', explanation: 'Straight passthrough.' }],
  tests: [
    { input: 'Philosophy', output: 'Title: Philosophy', hidden: false },
    { input: 'X', output: 'Title: X', hidden: true },
    { input: 'JavaRocks', output: 'Title: JavaRocks', hidden: true }
  ],
  hints: [ 'The getter just returns the field.', 'Print with the label in main.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Book {\n    String title;\n    Book(String t) {\n        title = t;\n    }\n    String getTitle() {\n        return title;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String t = sc.next();\n        Book b = new Book(t);\n        System.out.println("Title: " + b.getTitle());\n        sc.close();\n    }\n}',
    explanationEn: 'Getters create a stable interface to fields, even before access modifiers enter the picture.',
    explanationHi: 'Getter field det karta hai.'
  },
  edgeCases: [], tags: ['oop', 'getters']
});

q({
  id: 'java-oop-classes-l1-07-student-record', title: 'Student Record', level: 1, seq: 7, type: 'coding',
  objective: 'Mix a String and an int field.', concept: 'info() formats two different field types.',
  statement: 'Write class Student: String name; int marks; constructor stores both; void info() prints: <name>: <marks>\nRead the name (one word) on line 1 and marks (0-100) on line 2, then call info().',
  inputFormat: 'Line 1: name. Line 2: marks.', outputFormat: '<name>: <marks>', constraints: 'as stated', complexity: 'O(1)',
  starterCode: starter('        // constructor(String n, int m); info prints both\n\n'),
  examples: [{ input: 'Asha\n85', output: 'Asha: 85', explanation: 'Two fields, one record.' }],
  tests: [
    { input: 'Asha\n85', output: 'Asha: 85', hidden: false },
    { input: 'Rahul\n40', output: 'Rahul: 40', hidden: true },
    { input: 'Z\n0', output: 'Z: 0', hidden: true }
  ],
  hints: [ 'The exact separator between name and marks is a colon and one space.', 'The constructor signature has two parameters of different types.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Student {\n    String name;\n    int marks;\n    Student(String n, int m) {\n        name = n;\n        marks = m;\n    }\n    void info() {\n        System.out.println(name + ": " + marks);\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String name = sc.next();\n        int marks = sc.nextInt();\n        Student s = new Student(name, marks);\n        s.info();\n        sc.close();\n    }\n}',
    explanationEn: 'Objects bundle heterogeneous data — text and numbers in one coherent record.',
    explanationHi: 'String + int ek record me.'
  },
  edgeCases: [], tags: ['oop', 'records']
});

q({
  id: 'java-oop-classes-l1-08-car-multi', title: 'Two-Speed Control', level: 1, seq: 8, type: 'coding',
  objective: 'Support two mutating methods.', concept: 'accelerate adds to speed; brake subtracts, floored at zero.',
  statement: 'Write class Car: int field speed (starts 0); accelerate(by) adds by; brake(by) subtracts by but never below 0. Read three integers s a b on one line. Build the car, then call accelerate(s), then accelerate(a), then brake(b) in that order. Print final:\nSpeed: <v>',
  inputFormat: 'Three integers on one line (s, a, b; each 0-200).', outputFormat: 'Speed: <final>', constraints: 'as stated', complexity: 'O(1)',
  starterCode: starter('        // accelerate(a): speed += a; brake(b): speed = max(0, speed - b)\n\n'),
  examples: [{ input: '50 20 40', output: 'Speed: 30', explanation: '50 + 20 = 70; 70 - 40 = 30.' }],
  tests: [
    { input: '50 20 40', output: 'Speed: 30', hidden: false },
    { input: '10 5 60', output: 'Speed: 0', hidden: true },
    { input: '0 0 0', output: 'Speed: 0', hidden: true }
  ],
  hints: [ 'brake must clamp: if the subtract would go negative, stop at 0.', 'Three calls, in order, on one object.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Car {\n    int speed = 0;\n    void accelerate(int by) {\n        speed += by;\n    }\n    void brake(int by) {\n        speed = Math.max(0, speed - by);\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int s = sc.nextInt(), a = sc.nextInt(), b = sc.nextInt();\n        Car c = new Car();\n        c.accelerate(s);\n        c.accelerate(a);\n        c.brake(b);\n        System.out.println("Speed: " + c.speed);\n        sc.close();\n    }\n}',
    explanationEn: 'State machines live in objects: separate mutators with domain rules (like the floor at zero).',
    explanationHi: 'brake me floor 0; Math.max trick.'
  },
  edgeCases: [], tags: ['oop', 'state', 'mutation']
});

q({
  id: 'java-oop-classes-l1-09-birthday', title: 'Birthday Method', level: 1, seq: 9, type: 'coding',
  objective: 'Increment through an object.', concept: 'birthday() adds exactly 1 to age.',
  statement: 'Write class Person: int field age; constructor stores it; void birthday() that adds 1. Read age (0-120) and print after ONE birthday call:\nAge: <age+1>',
  inputFormat: 'One integer.', outputFormat: 'Age: <v>', constraints: '0-120', complexity: 'O(1)',
  starterCode: starter('        // void birthday() { age++; }\n\n'),
  examples: [{ input: '19', output: 'Age: 20', explanation: 'One year added by the method.' }],
  tests: [
    { input: '19', output: 'Age: 20', hidden: false },
    { input: '0', output: 'Age: 1', hidden: true },
    { input: '119', output: 'Age: 120', hidden: true }
  ],
  hints: [ '++, or age = age + 1 — whichever reads better to you.', 'Call birthday once before printing.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Person {\n    int age;\n    Person(int a) {\n        age = a;\n    }\n    void birthday() {\n        age++;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt();\n        Person p = new Person(a);\n        p.birthday();\n        System.out.println("Age: " + p.age);\n        sc.close();\n    }\n}',
    explanationEn: 'Real-world verbs (birthday!) map naturally onto mutation methods.',
    explanationHi: 'Method hi = real-world ka kadam.'
  },
  edgeCases: [], tags: ['oop', 'mutation']
});

q({
  id: 'java-oop-classes-l1-10-accumulator-class', title: 'Object as Accumulator', level: 1, seq: 10, type: 'coding',
  objective: 'Total inputs through an object.', concept: 'add(x) grows the total field; getTotal() returns it.',
  statement: 'Write class Calc: int field total (starts 0); void add(int x) grows total; int getTotal() returns total. Read three integers a b c (each 0-1000) on one line: call add on each in order, then print:\nSum: <total>',
  inputFormat: 'Three integers on one line.', outputFormat: 'Sum: <total>', constraints: 'each 0-1000', complexity: 'O(1)',
  starterCode: starter('        // Calc c = new Calc(); c.add(a); c.add(b); c.add(c2); print c.getTotal()\n\n'),
  examples: [{ input: '10 20 30', output: 'Sum: 60', explanation: 'The object remembers.' }],
  tests: [
    { input: '10 20 30', output: 'Sum: 60', hidden: false },
    { input: '0 0 0', output: 'Sum: 0', hidden: true },
    { input: '1000 1000 1000', output: 'Sum: 3000', hidden: true }
  ],
  hints: [ 'Three add calls feed the single object.', 'Never print inside add() — separate computing from reporting.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Calc {\n    int total = 0;\n    void add(int x) {\n        total += x;\n    }\n    int getTotal() {\n        return total;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt(), b = sc.nextInt(), c = sc.nextInt();\n        Calc k = new Calc();\n        k.add(a);\n        k.add(b);\n        k.add(c);\n        System.out.println("Sum: " + k.getTotal());\n        sc.close();\n    }\n}',
    explanationEn: 'The object IS the accumulator: its field persists across method calls.',
    explanationHi: 'Object hi accumulator hai.'
  },
  edgeCases: [], tags: ['oop', 'accumulator']
});

q({
  id: 'java-oop-classes-l2-01-this-shadow', title: 'this Rescues the Field', level: 2, seq: 11, type: 'coding',
  objective: 'Disambiguate a shadowed field.', concept: 'this.size = size when local parameter hides the field.',
  statement: 'Write class Box with int field size and constructor Box(int size) that MUST use this.size = size (names clash). Read size (1-1000) and print after construction:\nSize: <v>',
  inputFormat: 'One integer.', outputFormat: 'Size: <v>', constraints: '1-1000', complexity: 'O(1)',
  starterCode: starter('        // Box(int size) { this.size = size; }\n\n'),
  examples: [{ input: '5', output: 'Size: 5', explanation: 'this picks the field over the local.' }],
  tests: [
    { input: '5', output: 'Size: 5', hidden: false },
    { input: '1000', output: 'Size: 1000', hidden: true },
    { input: '1', output: 'Size: 1', hidden: true }
  ],
  hints: [ 'Inside the constructor, plain "size" means the parameter.', 'this.size points at the field.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Box {\n    int size;\n    Box(int size) {\n        this.size = size;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int s = sc.nextInt();\n        Box b = new Box(s);\n        System.out.println("Size: " + b.size);\n        sc.close();\n    }\n}',
    explanationEn: 'Shadowing is legal; this is the escape hatch that reaches the field instead of the parameter.',
    explanationHi: 'this.size field; bina this ka size param.'
  },
  edgeCases: [], tags: ['oop', 'this', 'shadowing']
});

q({
  id: 'java-oop-classes-l2-02-tostring-override', title: 'toString Override', level: 2, seq: 12, type: 'coding',
  objective: 'Override String rendering.', concept: 'println(object) calls toString() — giving it a real body beats the default hash text.',
  statement: 'Write class Tag with int code field and constructor; OVERRIDE public String toString() to return: Tag(<code>)\nRead code (0-9999) and println(new Tag(code)) directly. Output: Tag(<code>)',
  inputFormat: 'One integer.', outputFormat: 'Tag(<code>)', constraints: '0-9999', complexity: 'O(1)',
  starterCode: starter('        // public String toString() { return "Tag(" + code + ")"; }\n\n'),
  examples: [{ input: '42', output: 'Tag(42)', explanation: 'Custom rendering.' }],
  tests: [
    { input: '42', output: 'Tag(42)', hidden: false },
    { input: '0', output: 'Tag(0)', hidden: true },
    { input: '9999', output: 'Tag(9999)', hidden: true }
  ],
  hints: [ 'The signature must be exactly: public String toString() — with public and no parameters.', 'println(t) auto-calls it.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Tag {\n    int code;\n    Tag(int c) {\n        code = c;\n    }\n    public String toString() {\n        return "Tag(" + code + ")";\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int c = sc.nextInt();\n        System.out.println(new Tag(c));\n        sc.close();\n    }\n}',
    explanationEn: 'Every class inherits toString from Object; overriding customises how the object prints itself.',
    explanationHi: 'println(object) -> toString() call hota hai.'
  },
  edgeCases: [], tags: ['oop', 'toString']
});

q({
  id: 'java-oop-classes-l2-03-two-objects', title: 'Independent Objects', level: 2, seq: 13, type: 'coding',
  objective: 'Keep two objects\' state separate.', concept: 'Each instance carries its own fields.',
  statement: 'Use the Car pattern (field speed = 0; accelerate adds). Read four integers s1 a1 s2 a2. Build car1: accelerate(s1) then accelerate(a1). Build car2: accelerate(s2) then accelerate(a2). Print:\nCar 1: <v1>\nCar 2: <v2>',
  inputFormat: 'Four integers on one line.', outputFormat: 'Two labelled lines.', constraints: '0-200 each', complexity: 'O(1)',
  starterCode: starter('        // two Car objects; calls do not leak between them\n\n'),
  examples: [{ input: '50 20 10 5', output: 'Car 1: 70\nCar 2: 15', explanation: 'Separate objects, separate speeds.' }],
  tests: [
    { input: '50 20 10 5', output: 'Car 1: 70\nCar 2: 15', hidden: false },
    { input: '0 0 0 0', output: 'Car 1: 0\nCar 2: 0', hidden: true },
    { input: '200 40 3 7', output: 'Car 1: 240\nCar 2: 10', hidden: true }
  ],
  hints: [ 'One class, several instances — each has private-by-isolation state.', 'Call the methods on the right reference: car1.accelerate(...)' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Car {\n    int speed = 0;\n    void accelerate(int by) {\n        speed += by;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int s1 = sc.nextInt(), a1 = sc.nextInt(), s2 = sc.nextInt(), a2 = sc.nextInt();\n        Car c1 = new Car();\n        c1.accelerate(s1);\n        c1.accelerate(a1);\n        Car c2 = new Car();\n        c2.accelerate(s2);\n        c2.accelerate(a2);\n        System.out.println("Car 1: " + c1.speed);\n        System.out.println("Car 2: " + c2.speed);\n        sc.close();\n    }\n}',
    explanationEn: 'Instances do not share ordinary fields: car1\'s speed lives somewhere entirely separate from car2\'s.',
    explanationHi: 'Object alag -> state alag.'
  },
  edgeCases: [], tags: ['oop', 'instances']
});

q({
  id: 'java-oop-classes-l2-04-object-array', title: 'Array of Objects', level: 2, seq: 14, type: 'coding',
  objective: 'Manage many objects at once.', concept: 'Point[] holds references; each element is a real object.',
  statement: 'Read n (1-20), then n pairs of integers x y (each pair on its own line). Create a Point class (fields x, y; constructor; method info() that prints Point(<x>,<y>) on its own line). Build an array of Point and call info() for each in order.',
  inputFormat: 'Line 1: n. Then n lines of two integers.', outputFormat: 'n lines: Point(<x>,<y>).', constraints: 'x,y each -100 to 100', complexity: 'O(n)',
  starterCode: starter('        // Point[] ps = new Point[n]; ps[i] = new Point(x, y);\n\n'),
  examples: [{ input: '2\n1 2\n3 4', output: 'Point(1,2)\nPoint(3,4)', explanation: 'Each element an independent object.' }],
  tests: [
    { input: '2\n1 2\n3 4', output: 'Point(1,2)\nPoint(3,4)', hidden: false },
    { input: '1\n0 0', output: 'Point(0,0)', hidden: true },
    { input: '3\n5 -1\n0 7\n-2 -3', output: 'Point(5,-1)\nPoint(0,7)\nPoint(-2,-3)', hidden: true }
  ],
  hints: [ 'new Point[n] creates empty slots; new Point(x, y) fills them.', 'Loop again to render each.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Point {\n    int x, y;\n    Point(int px, int py) {\n        x = px;\n        y = py;\n    }\n    void info() {\n        System.out.println("Point(" + x + "," + y + ")");\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        Point[] ps = new Point[n];\n        for (int i = 0; i < n; i++) {\n            int x = sc.nextInt(), y = sc.nextInt();\n            ps[i] = new Point(x, y);\n        }\n        for (int i = 0; i < n; i++) ps[i].info();\n        sc.close();\n    }\n}',
    explanationEn: 'An array of references: construction and rendering are two distinct passes over the collection.',
    explanationHi: 'Pehle bharo, phir render karo.'
  },
  edgeCases: [], tags: ['oop', 'arrays-of-objects']
});

q({
  id: 'java-oop-classes-l2-05-employee-raise', title: 'Salary Raise', level: 2, seq: 15, type: 'coding',
  objective: 'Mutate and report via one method.', concept: 'raise() updates the field AND returns the new value.',
  statement: 'Write class Employee: int field salary; constructor stores it; int method raise(int percent) that increases salary by percent (integer math: salary += salary * percent / 100) and returns the NEW salary. Read salary (0-100000) and percent (0-50) on one line; print:\nPay: <new salary>',
  inputFormat: 'Two integers on one line.', outputFormat: 'Pay: <v>', constraints: 'as stated', complexity: 'O(1)',
  starterCode: starter('        // int raise(int p) { salary += salary * p / 100; return salary; }\n\n'),
  examples: [{ input: '400 25', output: 'Pay: 500', explanation: '400 + 100 = 500.' }],
  tests: [
    { input: '400 25', output: 'Pay: 500', hidden: false },
    { input: '500 0', output: 'Pay: 500', hidden: true },
    { input: '333 33', output: 'Pay: 442', hidden: true }
  ],
  hints: [ 'Update first, return the updated field.', 'Integer division rounds the increase down.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Employee {\n    int salary;\n    Employee(int s) {\n        salary = s;\n    }\n    int raise(int percent) {\n        salary += salary * percent / 100;\n        return salary;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int s = sc.nextInt(), p = sc.nextInt();\n        Employee e = new Employee(s);\n        System.out.println("Pay: " + e.raise(p));\n        sc.close();\n    }\n}',
    explanationEn: 'State change with feedback: the method both commits and reports.',
    explanationHi: 'Field badlo aur wahi return karo.'
  },
  edgeCases: [], tags: ['oop', 'mutation', 'money']
});

q({
  id: 'java-oop-classes-l2-06-static-ids', title: 'Automatic IDs', level: 2, seq: 16, type: 'coding',
  objective: 'Share one counter across instances.', concept: 'A static field belongs to the class, not to any object.',
  statement: 'Write class Chip: static int next = 1; int id; constructor: id = next++; Read k (1-20); create that many Chip objects in order and print per object:\nID: <id>\nThe ids must come out 1, 2, 3, ...',
  inputFormat: 'One integer.', outputFormat: 'k lines: ID: 1 / ID: 2 ..', constraints: '1-20', complexity: 'O(k)',
  starterCode: starter('        // static int next = 1; Chip() { id = next++; }\n\n'),
  examples: [{ input: '3', output: 'ID: 1\nID: 2\nID: 3', explanation: 'Shared counter across all objects.' }],
  tests: [
    { input: '3', output: 'ID: 1\nID: 2\nID: 3', hidden: false },
    { input: '1', output: 'ID: 1', hidden: true },
    { input: '5', output: 'ID: 1\nID: 2\nID: 3\nID: 4\nID: 5', hidden: true }
  ],
  hints: [ 'static = one copy for the whole class.', 'next++ hands out the value THEN increments — that is post-increment.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Chip {\n    static int next = 1;\n    int id;\n    Chip() {\n        id = next++;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int k = sc.nextInt();\n        Chip[] chips = new Chip[k];\n        for (int i = 0; i < k; i++) {\n            chips[i] = new Chip();\n            System.out.println("ID: " + chips[i].id);\n        }\n        sc.close();\n    }\n}',
    explanationEn: 'Class-level state persists across all instances — the shared ledger behind unique ids.',
    explanationHi: 'static next sab objects ke beech shared.'
  },
  edgeCases: [], tags: ['oop', 'static']
});

q({
  id: 'java-oop-classes-l2-07-ctor-overload', title: 'Constructor Overloading', level: 2, seq: 17, type: 'coding',
  objective: 'Offer two construction paths.', concept: 'Default (no-arg) and parameterized constructors coexist.',
  statement: 'Write class Pos: int x, y. Constructor Pos() sets both to 0; constructor Pos(x, y) stores inputs. Read two integers; construct BOTH a default Pos and a custom one; print:\nDefault: Pos(0,0)\nCustom: Pos(<x>,<y>)',
  inputFormat: 'Two integers on one line.', outputFormat: 'Lines: Default and Custom.', constraints: '-100 to 100', complexity: 'O(1)',
  starterCode: starter('        // Pos() { x = 0; y = 0; }  Pos(int a, int b) { x = a; y = b; }\n\n'),
  examples: [{ input: '4 9', output: 'Default: Pos(0,0)\nCustom: Pos(4,9)', explanation: 'Same class, two construction styles.' }],
  tests: [
    { input: '4 9', output: 'Default: Pos(0,0)\nCustom: Pos(4,9)', hidden: false },
    { input: '0 0', output: 'Default: Pos(0,0)\nCustom: Pos(0,0)', hidden: true },
    { input: '-5 12', output: 'Default: Pos(0,0)\nCustom: Pos(-5,12)', hidden: true }
  ],
  hints: [ 'Both constructors share the class name; the compiler matches argument counts.', 'A printing helper void show(String tag) can reduce repetition.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Pos {\n    int x, y;\n    Pos() {\n        x = 0;\n        y = 0;\n    }\n    Pos(int a, int b) {\n        x = a;\n        y = b;\n    }\n    String text() {\n        return "Pos(" + x + "," + y + ")";\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt(), b = sc.nextInt();\n        Pos d = new Pos();\n        Pos c = new Pos(a, b);\n        System.out.println("Default: " + d.text());\n        System.out.println("Custom: " + c.text());\n        sc.close();\n    }\n}',
    explanationEn: 'Overloaded constructors give users the choice between zero defaults and full customisation.',
    explanationHi: 'Do constructors: default aur custom.'
  },
  edgeCases: [], tags: ['oop', 'constructor-overload']
});

q({
  id: 'java-oop-classes-l2-08-bank-account', title: 'Guarded Bank Account', level: 2, seq: 18, type: 'coding',
  objective: 'Encode a business rule inside methods.', concept: 'withdraw() is refused when funds are insufficient.',
  statement: 'Write class Account: int field balance; constructor stores it; void deposit(int d) adds d; void withdraw(int w) subtracts ONLY if w <= balance (otherwise ignore the request). Read balance (0-100000), then deposit d (0-100000), then withdraw w (0-100000) on one line. Print:\nBalance: <final>',
  inputFormat: 'Three integers on one line.', outputFormat: 'Balance: <v>', constraints: 'as stated', complexity: 'O(1)',
  starterCode: starter('        // if (w <= balance) balance -= w;\n\n'),
  examples: [{ input: '100 50 30', output: 'Balance: 120', explanation: '100 + 50 - 30.' }],
  tests: [
    { input: '100 50 30', output: 'Balance: 120', hidden: false },
    { input: '100 0 500', output: 'Balance: 100', hidden: true },
    { input: '0 500 200', output: 'Balance: 300', hidden: true }
  ],
  hints: [ 'The guard lives inside withdraw, not in main.', 'An ignored withdrawal leaves everything unchanged.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Account {\n    int balance;\n    Account(int b) {\n        balance = b;\n    }\n    void deposit(int d) {\n        balance += d;\n    }\n    void withdraw(int w) {\n        if (w <= balance) balance -= w;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int b = sc.nextInt(), d = sc.nextInt(), w = sc.nextInt();\n        Account a = new Account(b);\n        a.deposit(d);\n        a.withdraw(w);\n        System.out.println("Balance: " + a.balance);\n        sc.close();\n    }\n}',
    explanationEn: 'Objects protect their own invariants — withdraw silently prevents overdrafts.',
    explanationHi: 'Method ka guard hi rule enforce karta hai.'
  },
  edgeCases: [], tags: ['oop', 'invariants']
});

q({
  id: 'java-oop-classes-l2-09-rect-two-methods', title: 'Area and Perimeter', level: 2, seq: 19, type: 'coding',
  objective: 'Two behaviours on one state.', concept: 'Both methods derive from the same fields.',
  statement: 'Write class Rect (fields w, h; constructor; int area() = w*h; int peri() = 2*(w+h)). Read w, h (1-1000) and print:\nArea: <v1>\nPeri: <v2>',
  inputFormat: 'Two integers on one line.', outputFormat: 'Two labelled lines.', constraints: '1-1000', complexity: 'O(1)',
  starterCode: starter('        // two methods, one state\n\n'),
  examples: [{ input: '4 7', output: 'Area: 28\nPeri: 22', explanation: 'Both derived values.' }],
  tests: [
    { input: '4 7', output: 'Area: 28\nPeri: 22', hidden: false },
    { input: '1 1', output: 'Area: 1\nPeri: 4', hidden: true },
    { input: '10 10', output: 'Area: 100\nPeri: 40', hidden: true }
  ],
  hints: [ 'Perimeter of rectangle: 2*(w + h).', 'One object answers both queries.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Rect {\n    int w, h;\n    Rect(int pw, int ph) {\n        w = pw;\n        h = ph;\n    }\n    int area() {\n        return w * h;\n    }\n    int peri() {\n        return 2 * (w + h);\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int w = sc.nextInt(), h = sc.nextInt();\n        Rect r = new Rect(w, h);\n        System.out.println("Area: " + r.area());\n        System.out.println("Peri: " + r.peri());\n        sc.close();\n    }\n}',
    explanationEn: 'Rich objects expose many derived facts from one coherent state.',
    explanationHi: 'Ek state, kai derived answers.'
  },
  edgeCases: [], tags: ['oop', 'methods']
});

q({
  id: 'java-oop-classes-l3-01-segment-composition', title: 'Segment of Points', level: 3, seq: 20, type: 'coding',
  objective: 'Compose objects inside objects.', concept: 'A Segment OWNS two Point references.',
  statement: 'Write class Pt (fields x, y; constructor). Write class Seg: two Pt fields a and b; constructor Seg(Pt p, Pt q); int len() returning Manhattan length |a.x-b.x| + |a.y-b.y|. Read four integers; build two Pt then one Seg; print:\nLen: <v>',
  inputFormat: 'Four integers on one line.', outputFormat: 'Len: <v>', constraints: '-1000 to 1000', complexity: 'O(1)',
  starterCode: starter('        // Seg holds two Pt references; len uses both\n\n'),
  examples: [{ input: '0 0 3 4', output: 'Len: 7', explanation: 'Main class owns two sub-objects.' }],
  tests: [
    { input: '0 0 3 4', output: 'Len: 7', hidden: false },
    { input: '2 2 2 2', output: 'Len: 0', hidden: true },
    { input: '-5 -5 5 5', output: 'Len: 20', hidden: true }
  ],
  hints: [ 'Build the Points first, then hand them to Seg\'s constructor.', 'Inside Seg, a.x and b.y reach through the stored references.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Pt {\n    int x, y;\n    Pt(int px, int py) {\n        x = px;\n        y = py;\n    }\n}\n\nclass Seg {\n    Pt a, b;\n    Seg(Pt p, Pt q) {\n        a = p;\n        b = q;\n    }\n    int len() {\n        return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int x1 = sc.nextInt(), y1 = sc.nextInt(), x2 = sc.nextInt(), y2 = sc.nextInt();\n        Seg s = new Seg(new Pt(x1, y1), new Pt(x2, y2));\n        System.out.println("Len: " + s.len());\n        sc.close();\n    }\n}',
    explanationEn: 'Composition: complex objects assemble simpler ones and delegate the math through the references.',
    explanationHi: 'Seg ke andar do Pt — composition.'
  },
  edgeCases: [], tags: ['oop', 'composition']
});

q({
  id: 'java-oop-classes-l3-02-team-scores', title: 'Team With Scores', level: 3, seq: 21, type: 'coding',
  objective: 'Hold an array inside an object.', concept: 'Aggregation: the field itself is a collection.',
  statement: 'Write class Team: int[] field scores; constructor Team(int[] s) storing the reference; int total() looping over the array and summing. Read n (1-50) and n integers on one line; build the array, build the Team, print:\nTotal: <sum>',
  inputFormat: 'Line 1: n. Line 2: n integers.', outputFormat: 'Total: <sum>', constraints: 'values -1000..1000', complexity: 'O(n)',
  starterCode: starter('        // Team(int[] s) { scores = s; }  total loops scores\n\n'),
  examples: [{ input: '4\n1 2 3 4', output: 'Total: 10', explanation: 'The whole array lives inside the object.' }],
  tests: [
    { input: '4\n1 2 3 4', output: 'Total: 10', hidden: false },
    { input: '1\n-7', output: 'Total: -7', hidden: true },
    { input: '3\n0 0 0', output: 'Total: 0', hidden: true }
  ],
  hints: [ 'Storing the reference is enough — Java arrays are objects.', 'Use scores.length in the loop, not n.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Team {\n    int[] scores;\n    Team(int[] s) {\n        scores = s;\n    }\n    int total() {\n        int sum = 0;\n        for (int v : scores) sum += v;\n        return sum;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] arr = new int[n];\n        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();\n        Team t = new Team(arr);\n        System.out.println("Total: " + t.total());\n        sc.close();\n    }\n}',
    explanationEn: 'Aggregation lets an object carry a full collection and expose behaviour over it.',
    explanationHi: 'Object ke andar array; total() us par loop.'
  },
  edgeCases: [], tags: ['oop', 'aggregation', 'arrays']
});

q({
  id: 'java-oop-classes-l3-03-same-points', title: 'Value Equality', level: 3, seq: 22, type: 'coding',
  objective: 'Compare objects by content, not identity.', concept: 'Two different objects can hold equal values; == would fail here.',
  statement: 'Write class Pt with int fields x, y; constructor; boolean sameAs(Pt o) returning x == o.x && y == o.y. Read four integers (two points) and print: Same when equal-by-value, otherwise Diff.',
  inputFormat: 'Four integers on one line.', outputFormat: 'Same or Diff.', constraints: '-1000 to 1000', complexity: 'O(1)',
  starterCode: starter('        // return x == o.x && y == o.y;\n\n'),
  examples: [{ input: '1 2 1 2', output: 'Same', explanation: 'Different objects, equal values.' }],
  tests: [
    { input: '1 2 1 2', output: 'Same', hidden: false },
    { input: '1 2 1 3', output: 'Diff', hidden: true },
    { input: '-5 -5 -5 -5', output: 'Same', hidden: true }
  ],
  hints: [ '== on objects checks references; you need field-wise comparison.', 'Both conditions must hold at once.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Pt {\n    int x, y;\n    Pt(int px, int py) {\n        x = px;\n        y = py;\n    }\n    boolean sameAs(Pt o) {\n        return x == o.x && y == o.y;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int x1 = sc.nextInt(), y1 = sc.nextInt(), x2 = sc.nextInt(), y2 = sc.nextInt();\n        Pt p = new Pt(x1, y1);\n        Pt q = new Pt(x2, y2);\n        System.out.println(p.sameAs(q) ? "Same" : "Diff");\n        sc.close();\n    }\n}',
    explanationEn: 'Value equality is defined by you — Java\'s == never inspects fields for objects.',
    explanationHi: 'Value equality: field-to-field compare.'
  },
  edgeCases: [], tags: ['oop', 'equality']
});

q({
  id: 'java-oop-classes-l3-04-static-utility', title: 'Static Utility', level: 3, seq: 23, type: 'coding',
  objective: 'Use a static method with no object.', concept: 'Static members belong to the class — call them via the class name.',
  statement: 'Write class MathUtil with a static method maxOf3(int a, int b, int c) returning the largest. Read three integers (each -1000000 to 1000000, distinct values only) and call MathUtil.maxOf3 directly (no object) to print:\nMax: <v>',
  inputFormat: 'Three integers on one line.', outputFormat: 'Max: <v>', constraints: 'distinct values', complexity: 'O(1)',
  starterCode: starter('        // static int maxOf3(...) { ... } call MathUtil.maxOf3(a, b, c)\n\n'),
  examples: [{ input: '3 9 1', output: 'Max: 9', explanation: 'No object needed.' }],
  tests: [
    { input: '3 9 1', output: 'Max: 9', hidden: false },
    { input: '-5 -2 -9', output: 'Max: -2', hidden: true },
    { input: '0 1000 -1000', output: 'Max: 1000', hidden: true }
  ],
  hints: [ 'No new MathUtil() — static lives on the class itself.', 'Two Math.max calls chain nicely, or two ifs.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass MathUtil {\n    static int maxOf3(int a, int b, int c) {\n        return Math.max(a, Math.max(b, c));\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt(), b = sc.nextInt(), c = sc.nextInt();\n        System.out.println("Max: " + MathUtil.maxOf3(a, b, c));\n        sc.close();\n    }\n}',
    explanationEn: 'Static tools need no state: MathUtil.maxOf3(...) runs straight from the class name.',
    explanationHi: 'static = class-level; object nahi banana padta.'
  },
  edgeCases: [], tags: ['oop', 'static']
});

q({
  id: 'java-oop-classes-l3-05-wallet-encapsulated', title: 'Encapsulated Wallet', level: 3, seq: 24, type: 'coding',
  objective: 'Hide fields behind methods.', concept: 'private field + public load()/peek() = controlled access.',
  statement: 'Write class Wallet: private int rupees; public void load(int r) adds r; public int peek() returns rupees. Read r (0-100000), build the wallet, load r, then print:\nWallet: <peek()>\n(The private keyword is required on rupees.)',
  inputFormat: 'One integer.', outputFormat: 'Wallet: <v>', constraints: '0-100000', complexity: 'O(1)',
  starterCode: starter('        // private int rupees; load adds; peek returns\n\n'),
  examples: [{ input: '250', output: 'Wallet: 250', explanation: 'Only methods touch the money.' }],
  tests: [
    { input: '250', output: 'Wallet: 250', hidden: false },
    { input: '0', output: 'Wallet: 0', hidden: true },
    { input: '99999', output: 'Wallet: 99999', hidden: true }
  ],
  hints: [ 'private stops direct field access from main — you MUST use the methods.', 'peek() is the read-door, load() the write-door.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Wallet {\n    private int rupees = 0;\n    public void load(int r) {\n        rupees += r;\n    }\n    public int peek() {\n        return rupees;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int r = sc.nextInt();\n        Wallet w = new Wallet();\n        w.load(r);\n        System.out.println("Wallet: " + w.peek());\n        sc.close();\n    }\n}',
    explanationEn: 'Encapsulation: state is private, behaviour is public — every access goes through a controlled method.',
    explanationHi: 'private field; methods hi darwaze.'
  },
  edgeCases: [], tags: ['oop', 'encapsulation']
});

q({
  id: 'java-oop-classes-l3-06-shopping-cart', title: 'Shopping Cart', level: 3, seq: 25, type: 'coding',
  objective: 'Track multiple statistics in one object.', concept: 'add() updates two fields coherently.',
  statement: 'Write class Cart: int fields count (0) and total (0); void add(int price) does count++ AND total += price; void report() prints two lines: Items: <count> then Total: <total>. Read three prices (1-5000) on one line; add all three; call report().',
  inputFormat: 'Three integers on one line.', outputFormat: 'Items and Total lines.', constraints: '1-5000 each', complexity: 'O(1)',
  starterCode: starter('        // add updates BOTH fields; report prints both\n\n'),
  examples: [{ input: '100 200 50', output: 'Items: 3\nTotal: 350', explanation: 'Two facts, one coherent object.' }],
  tests: [
    { input: '100 200 50', output: 'Items: 3\nTotal: 350', hidden: false },
    { input: '7 7 7', output: 'Items: 3\nTotal: 21', hidden: true },
    { input: '5000 1 2', output: 'Items: 3\nTotal: 5003', hidden: true }
  ],
  hints: [ 'add() must keep count and total consistent TOGETHER.', 'report() never does math — only prints.' ],
  solution: {
    code: 'import java.util.Scanner;\n\nclass Cart {\n    int count = 0;\n    int total = 0;\n    void add(int price) {\n        count++;\n        total += price;\n    }\n    void report() {\n        System.out.println("Items: " + count);\n        System.out.println("Total: " + total);\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        Cart cart = new Cart();\n        for (int i = 0; i < 3; i++) cart.add(sc.nextInt());\n        cart.report();\n        sc.close();\n    }\n}',
    explanationEn: 'Multi-field coherence is why methods belong to objects: one add() keeps every statistic in step.',
    explanationHi: 'add() dono field ekk saath update karta hai.'
  },
  edgeCases: [], tags: ['oop', 'state', 'cart']
});

/* ---------- emit ---------- */
const data = {
  language: 'java',
  topic: { id: 'java-oop-classes', name: 'OOP: Classes', description: 'Classes and objects: fields, constructors and overloading, instance/static members, this, toString, composition, encapsulation basics.', sort_order: 13 },
  questions
};
const out = path.join(__dirname, '..', 'java', 'oop-classes.json');
fs.writeFileSync(out, JSON.stringify(data, null, 1));
const counts = {};
questions.forEach((x) => { counts[x.level] = (counts[x.level] || 0) + 1; });
console.log('WROTE', out, '| questions:', questions.length, '| by level:', JSON.stringify(counts));
