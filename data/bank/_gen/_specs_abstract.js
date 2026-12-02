'use strict';
module.exports = {
  topic: {
    "id": "java-oop-abstract",
    "name": "OOP: Abstract",
    "description": "Abstract classes and methods: forced overrides, shared constructors and fields, template methods, abstract-type references and arrays, factory functions returning the abstract type.",
    "sort_order": 15
  },
  questions: [
    {
      "id": "java-oop-abstract-l1-01-animal-one-child",
      "title": "Abstract Animal",
      "level": 1,
      "seq": 1,
      "type": "coding",
      "objective": "Implement an abstract method in a subclass.",
      "concept": "The abstract method has no body; every concrete subclass MUST override it.",
      "statement": "Write abstract class Animal: String field name (constructor stores it); an ABSTRACT method:\nString speak()\nWrite class Dog extending Animal: constructor calls super(name); OVERRIDES speak() returning the exact word Woof.\nRead a name word; build a Dog; print:\n<name> says Woof\nbuilt from the inherited field and the overridden method.",
      "inputFormat": "One word.",
      "outputFormat": "<name> says Woof",
      "constraints": "name 1-19 chars",
      "complexity": "O(1)",
      "starterBody": "        // abstract class Animal { String name; Animal(String n) {...} abstract String speak(); }\n        // class Dog extends Animal { Dog(String n) { super(n); } String speak() { return \"Woof\"; } }\n\n",
      "examples": [
        {
          "input": "Bruno",
          "output": "Bruno says Woof",
          "explanation": "speak() must be overridden; the parent part supplies the name."
        }
      ],
      "tests": [
        {
          "input": "Bruno",
          "output": "Bruno says Woof",
          "hidden": false
        },
        {
          "input": "Rex",
          "output": "Rex says Woof",
          "hidden": true
        },
        {
          "input": "a",
          "output": "a says Woof",
          "hidden": true
        }
      ],
      "hints": [
        "Mark the class abstract AND the method abstract.",
        "The method returns a String here, not void.",
        "super(name) fills the shared field; speak() just returns Woof."
      ],
      "solution": {
        "code": "import java.util.Scanner;\n\nabstract class Animal {\n    String name;\n    Animal(String n) {\n        name = n;\n    }\n    abstract String speak();\n}\n\nclass Dog extends Animal {\n    Dog(String n) {\n        super(n);\n    }\n    String speak() {\n        return \"Woof\";\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String name = sc.next();\n        Dog d = new Dog(name);\n        System.out.println(d.name + \" says \" + d.speak());\n        sc.close();\n    }\n}",
        "explanationEn": "The abstract method is a promise: the child must fill in speak(), while the abstract parent stores what every animal has.",
        "explanationHi": "Abstract method ko child pura karta hai; naam parent ka."
      },
      "edgeCases": [],
      "tags": [
        "oop",
        "abstract"
      ]
    },
    {
      "id": "java-oop-abstract-l1-02-square-area-impl",
      "title": "Abstract Area",
      "level": 1,
      "seq": 2,
      "type": "coding",
      "objective": "Force a shape formula through an abstract method.",
      "concept": "Abstract classes cannot be built; a subclass implements the method.",
      "statement": "Write abstract class Shape with one ABSTRACT method:\nint area()\nWrite class Square extending Shape: int field side (constructor stores it); OVERRIDES area() returning side*side.\nRead one integer (side); build a Square; print:\nArea: <area()>",
      "inputFormat": "One integer.",
      "outputFormat": "Area: <v>",
      "constraints": "side 1 to 1000",
      "complexity": "O(1)",
      "starterBody": "        // abstract class Shape { abstract int area(); }\n        // class Square extends Shape { int side; Square(int s) {...} int area() { return side*side; } }\n\n",
      "examples": [
        {
          "input": "5",
          "output": "Area: 25",
          "explanation": "The override supplies the formula the parent only promised."
        }
      ],
      "tests": [
        {
          "input": "5",
          "output": "Area: 25",
          "hidden": false
        },
        {
          "input": "3",
          "output": "Area: 9",
          "hidden": true
        },
        {
          "input": "12",
          "output": "Area: 144",
          "hidden": true
        }
      ],
      "hints": [
        "A concrete child must override area() with the same signature.",
        "Numbers: 5*5=25, 3*3=9, 12*12=144.",
        "Only new Square(...) appears in main; no new Shape()."
      ],
      "solution": {
        "code": "import java.util.Scanner;\n\nabstract class Shape {\n    abstract int area();\n}\n\nclass Square extends Shape {\n    int side;\n    Square(int s) {\n        side = s;\n    }\n    int area() {\n        return side * side;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int side = sc.nextInt();\n        Square s = new Square(side);\n        System.out.println(\"Area: \" + s.area());\n        sc.close();\n    }\n}",
        "explanationEn": "The parent names the duty, the child does the maths; the compiler enforces it.",
        "explanationHi": "Formula child me tha; abstract ne promise pakda."
      },
      "edgeCases": [],
      "tags": [
        "oop",
        "abstract"
      ]
    },
    {
      "id": "java-oop-abstract-l1-03-bike-shared-field",
      "title": "Wheels Count",
      "level": 1,
      "seq": 3,
      "type": "coding",
      "objective": "Combine a shared field with an abstract method.",
      "concept": "The abstract class holds common state; children implement behaviour.",
      "statement": "Write abstract class Vehicle: String field id (constructor stores it); ABSTRACT method:\nint wheels()\nWrite class Bike extending Vehicle: constructor calls super(id); OVERRIDES wheels() returning 2.\nRead id; build a Bike; print:\nId: <id>\nWheels: <wheels()>",
      "inputFormat": "One word.",
      "outputFormat": "Id line then Wheels line.",
      "constraints": "id 1-19 chars",
      "complexity": "O(1)",
      "starterBody": "        // abstract class Vehicle { String id; Vehicle(String i) {...} abstract int wheels(); }\n\n",
      "examples": [
        {
          "input": "B1",
          "output": "Id: B1\nWheels: 2",
          "explanation": "id comes from the parent; wheels() from the override."
        }
      ],
      "tests": [
        {
          "input": "B1",
          "output": "Id: B1\nWheels: 2",
          "hidden": false
        },
        {
          "input": "R2",
          "output": "Id: R2\nWheels: 2",
          "hidden": true
        },
        {
          "input": "T3",
          "output": "Id: T3\nWheels: 2",
          "hidden": true
        }
      ],
      "hints": [
        "wheels() always returns 2 for a bike.",
        "Print two lines; the first uses the inherited field.",
        "The abstract method has no body at all."
      ],
      "solution": {
        "code": "import java.util.Scanner;\n\nabstract class Vehicle {\n    String id;\n    Vehicle(String i) {\n        id = i;\n    }\n    abstract int wheels();\n}\n\nclass Bike extends Vehicle {\n    Bike(String i) {\n        super(i);\n    }\n    int wheels() {\n        return 2;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String id = sc.next();\n        Bike b = new Bike(id);\n        System.out.println(\"Id: \" + b.id);\n        System.out.println(\"Wheels: \" + b.wheels());\n        sc.close();\n    }\n}",
        "explanationEn": "Common data lives once in the abstract base; only the variable behaviour is delegated to children.",
        "explanationHi": "id parent me; pahiye child bata raha hai."
      },
      "edgeCases": [],
      "tags": [
        "oop",
        "abstract"
      ]
    },
    {
      "id": "java-oop-abstract-l1-04-add3-calc",
      "title": "Add Three Solver",
      "level": 1,
      "seq": 4,
      "type": "coding",
      "objective": "Use abstract parent state inside the child override.",
      "concept": "A stored parent field feeds the child formula.",
      "statement": "Write abstract class Calc: int field v (constructor stores it); ABSTRACT method:\nint calc()\nWrite class Add3 extending Calc: constructor calls super(v); OVERRIDES calc() returning v + 3.\nRead one integer; build Add3; print:\nCalc: <calc()>",
      "inputFormat": "One integer.",
      "outputFormat": "Calc: <v>",
      "constraints": "-1000 to 1000",
      "complexity": "O(1)",
      "starterBody": "        // abstract class Calc { int v; Calc(int v) {...} abstract int calc(); }\n        // class Add3 extends Calc { Add3(int v) { super(v); } int calc() { return v + 3; } }\n\n",
      "examples": [
        {
          "input": "10",
          "output": "Calc: 13",
          "explanation": "calc() adds 3 to the stored value."
        }
      ],
      "tests": [
        {
          "input": "10",
          "output": "Calc: 13",
          "hidden": false
        },
        {
          "input": "0",
          "output": "Calc: 3",
          "hidden": true
        },
        {
          "input": "-5",
          "output": "Calc: -2",
          "hidden": true
        }
      ],
      "hints": [
        "Inside calc() the bare name v refers to the inherited field.",
        "10+3=13, 0+3=3, -5+3=-2.",
        "super(v) passes the value to the parent constructor."
      ],
      "solution": {
        "code": "import java.util.Scanner;\n\nabstract class Calc {\n    int v;\n    Calc(int v) {\n        this.v = v;\n    }\n    abstract int calc();\n}\n\nclass Add3 extends Calc {\n    Add3(int v) {\n        super(v);\n    }\n    int calc() {\n        return v + 3;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int v = sc.nextInt();\n        Add3 c = new Add3(v);\n        System.out.println(\"Calc: \" + c.calc());\n        sc.close();\n    }\n}",
        "explanationEn": "Abstract classes may carry fields and constructors: every child shares that stored state.",
        "explanationHi": "v me store hua; calc ne +3 lagaya."
      },
      "edgeCases": [],
      "tags": [
        "oop",
        "abstract"
      ]
    },
    {
      "id": "java-oop-abstract-l1-05-shape-pick-area",
      "title": "Circle Or Square",
      "level": 1,
      "seq": 5,
      "type": "coding",
      "objective": "Dispatch through one abstract parent type.",
      "concept": "Different subclasses answer the same abstract method.",
      "statement": "Write abstract class Shape: ABSTRACT method:\nint area()\nWrite class Square extending Shape: int side (constructor); OVERRIDES area() returning side*side.\nWrite class Circle extending Shape: int r (constructor); OVERRIDES area() returning 3*r*r (integer pi).\nRead code (0 means circle, 1 square) then the dimension. Build the matching one BUT keep the object in a Shape variable; print:\nArea: <sh.area()>",
      "inputFormat": "Code then integer.",
      "outputFormat": "Area: <v>",
      "constraints": "dims 1 to 1000",
      "complexity": "O(1)",
      "starterBody": "        // Shape sh; if (code == 0) sh = new Circle(r); else sh = new Square(s); sh.area();\n\n",
      "examples": [
        {
          "input": "1 5",
          "output": "Area: 25",
          "explanation": "A Shape variable holds a Square object; its override runs."
        }
      ],
      "tests": [
        {
          "input": "1 5",
          "output": "Area: 25",
          "hidden": false
        },
        {
          "input": "0 4",
          "output": "Area: 48",
          "hidden": true
        },
        {
          "input": "1 9",
          "output": "Area: 81",
          "hidden": true
        }
      ],
      "hints": [
        "pi 3 keeps integers: radius 4 gives 3*16=48.",
        "One abstract-type variable replaces two code paths.",
        "9*9=81 for the square."
      ],
      "solution": {
        "code": "import java.util.Scanner;\n\nabstract class Shape {\n    abstract int area();\n}\n\nclass Square extends Shape {\n    int side;\n    Square(int s) {\n        side = s;\n    }\n    int area() {\n        return side * side;\n    }\n}\n\nclass Circle extends Shape {\n    int r;\n    Circle(int rr) {\n        r = rr;\n    }\n    int area() {\n        return 3 * r * r;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int code = sc.nextInt();\n        int dim = sc.nextInt();\n        Shape sh;\n        if (code == 0) {\n            sh = new Circle(dim);\n        } else {\n            sh = new Square(dim);\n        }\n        System.out.println(\"Area: \" + sh.area());\n        sc.close();\n    }\n}",
        "explanationEn": "The never-built parent anchors both children; whichever object lands in sh answers with its own formula.",
        "explanationHi": "Shape variable me jo aaya, uska area."
      },
      "edgeCases": [],
      "tags": [
        "oop",
        "abstract",
        "dispatch"
      ]
    },
    {
      "id": "java-oop-abstract-l1-06-notifier-msg",
      "title": "Choose the Messenger",
      "level": 1,
      "seq": 6,
      "type": "coding",
      "objective": "Implement an abstract method taking a parameter.",
      "concept": "Abstract signatures can carry parameters like any method.",
      "statement": "Write abstract class Messenger: ABSTRACT method:\nvoid send(String msg)\nWrite class Sms extending Messenger: OVERRIDES send printing:\nSMS: <msg>\nWrite class Mail extending Messenger: OVERRIDES send printing:\nMail: <msg>\nRead code (0 or 1) and the message word; store the right subclass in a Messenger variable; call send(msg) once.",
      "inputFormat": "Code then one word.",
      "outputFormat": "One line.",
      "constraints": "msg 1-29 chars",
      "complexity": "O(1)",
      "starterBody": "        // Messenger m = (code == 0) ? new Sms() : new Mail(); m.send(msg);\n\n",
      "examples": [
        {
          "input": "0 urgent",
          "output": "SMS: urgent",
          "explanation": "The Sms override prints the SMS prefix."
        }
      ],
      "tests": [
        {
          "input": "0 urgent",
          "output": "SMS: urgent",
          "hidden": false
        },
        {
          "input": "1 hi",
          "output": "Mail: hi",
          "hidden": true
        },
        {
          "input": "0 a",
          "output": "SMS: a",
          "hidden": true
        }
      ],
      "hints": [
        "The parameter msg is available inside both overrides.",
        "Prefixes exactly: SMS and Mail, each followed by colon space.",
        "Only one send call happens per run."
      ],
      "solution": {
        "code": "import java.util.Scanner;\n\nabstract class Messenger {\n    abstract void send(String msg);\n}\n\nclass Sms extends Messenger {\n    void send(String msg) {\n        System.out.println(\"SMS: \" + msg);\n    }\n}\n\nclass Mail extends Messenger {\n    void send(String msg) {\n        System.out.println(\"Mail: \" + msg);\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int code = sc.nextInt();\n        String msg = sc.next();\n        Messenger m;\n        if (code == 0) {\n            m = new Sms();\n        } else {\n            m = new Mail();\n        }\n        m.send(msg);\n        sc.close();\n    }\n}",
        "explanationEn": "Abstract methods may take arguments: the contract covers how the child must behave, arguments included.",
        "explanationHi": "msg child tak chala gaya; prefix apna."
      },
      "edgeCases": [],
      "tags": [
        "oop",
        "abstract"
      ]
    },
    {
      "id": "java-oop-abstract-l1-07-unit-cost",
      "title": "Units Pricing",
      "level": 1,
      "seq": 7,
      "type": "coding",
      "objective": "Return computed values from an abstract method.",
      "concept": "The override owns a formula over its parameter.",
      "statement": "Write abstract class Machine: ABSTRACT method:\nint cost(int units)\nWrite class Pricer extending Machine: OVERRIDES cost returning units * 2.\nRead units; build a Pricer; print:\nCost: <cost(units)>",
      "inputFormat": "One integer.",
      "outputFormat": "Cost: <v>",
      "constraints": "units 0 to 100000",
      "complexity": "O(1)",
      "starterBody": "        // class Pricer extends Machine { int cost(int units) { return units * 2; } }\n\n",
      "examples": [
        {
          "input": "5",
          "output": "Cost: 10",
          "explanation": "Two per unit."
        }
      ],
      "tests": [
        {
          "input": "5",
          "output": "Cost: 10",
          "hidden": false
        },
        {
          "input": "12",
          "output": "Cost: 24",
          "hidden": true
        },
        {
          "input": "0",
          "output": "Cost: 0",
          "hidden": true
        }
      ],
      "hints": [
        "The method needs no fields, only its parameter.",
        "5*2=10, 12*2=24, 0*2=0.",
        "Keep abstract on BOTH the class and the method."
      ],
      "solution": {
        "code": "import java.util.Scanner;\n\nabstract class Machine {\n    abstract int cost(int units);\n}\n\nclass Pricer extends Machine {\n    int cost(int units) {\n        return units * 2;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int units = sc.nextInt();\n        Pricer p = new Pricer();\n        System.out.println(\"Cost: \" + p.cost(units));\n        sc.close();\n    }\n}",
        "explanationEn": "A stateless abstract parent still enforces a shape on every subclass.",
        "explanationHi": "Bina data ka abstract bhi kaam karta hai."
      },
      "edgeCases": [],
      "tags": [
        "oop",
        "abstract"
      ]
    },
    {
      "id": "java-oop-abstract-l1-08-book-describe",
      "title": "Kind of Book",
      "level": 1,
      "seq": 8,
      "type": "coding",
      "objective": "Return words from an abstract override.",
      "concept": "A tiny abstract contract plus stored label.",
      "statement": "Write abstract class Item: String label (constructor stores it); ABSTRACT method:\nString kind()\nWrite class Book extending Item: constructor calls super(label); OVERRIDES kind() returning the exact string Book.\nRead label; build a Book; print:\nBook: <label>\n(build the line from kind() and the label field)",
      "inputFormat": "One word.",
      "outputFormat": "Book: <label>",
      "constraints": "label 1-29 chars",
      "complexity": "O(1)",
      "starterBody": "        // kind() in Book returns \"Book\"; main prints kind + \": \" + label\n\n",
      "examples": [
        {
          "input": "HP",
          "output": "Book: HP",
          "explanation": "kind() from the child; label from the parent."
        }
      ],
      "tests": [
        {
          "input": "HP",
          "output": "Book: HP",
          "hidden": false
        },
        {
          "input": "C",
          "output": "Book: C",
          "hidden": true
        },
        {
          "input": "Java",
          "output": "Book: Java",
          "hidden": true
        }
      ],
      "hints": [
        "Compose the line from the method and the field.",
        "Any label works; kind always says Book.",
        "The String kind() override has no parameters."
      ],
      "solution": {
        "code": "import java.util.Scanner;\n\nabstract class Item {\n    String label;\n    Item(String l) {\n        label = l;\n    }\n    abstract String kind();\n}\n\nclass Book extends Item {\n    Book(String l) {\n        super(l);\n    }\n    String kind() {\n        return \"Book\";\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String label = sc.next();\n        Book b = new Book(label);\n        System.out.println(b.kind() + \": \" + b.label);\n        sc.close();\n    }\n}",
        "explanationEn": "Two cooperating members: the child answers kind, the parent stores label.",
        "explanationHi": "kind child se; label parent se."
      },
      "edgeCases": [],
      "tags": [
        "oop",
        "abstract"
      ]
    },
    {
      "id": "java-oop-abstract-l1-09-bird-cry",
      "title": "Crow Or Parrot",
      "level": 1,
      "seq": 9,
      "type": "coding",
      "objective": "Two implementations behind one abstract declaration.",
      "concept": "The abstract method unifies; each subclass answers differently.",
      "statement": "Write abstract class Bird: ABSTRACT method:\nString cry()\nWrite class Crow extending Bird: OVERRIDES cry() returning the word Caw.\nWrite class Parrot extending Bird: OVERRIDES cry() returning the word Hello.\nRead code (0 or 1): 0 builds a Crow into a Bird variable, 1 builds a Parrot; then print cry() alone.",
      "inputFormat": "One integer (0 or 1).",
      "outputFormat": "One line.",
      "constraints": "code in 0..1",
      "complexity": "O(1)",
      "starterBody": "        // Bird b = (code == 0) ? new Crow() : new Parrot(); println(b.cry());\n\n",
      "examples": [
        {
          "input": "0",
          "output": "Caw",
          "explanation": "The Crow implementation answered."
        }
      ],
      "tests": [
        {
          "input": "0",
          "output": "Caw",
          "hidden": false
        },
        {
          "input": "1",
          "output": "Hello",
          "hidden": true
        },
        {
          "input": "1",
          "output": "Hello",
          "hidden": true
        }
      ],
      "hints": [
        "Both subclass methods return plain words, no labels.",
        "Use one Bird variable and one cry() call.",
        "Spellings exactly: Caw and Hello."
      ],
      "solution": {
        "code": "import java.util.Scanner;\n\nabstract class Bird {\n    abstract String cry();\n}\n\nclass Crow extends Bird {\n    String cry() {\n        return \"Caw\";\n    }\n}\n\nclass Parrot extends Bird {\n    String cry() {\n        return \"Hello\";\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int code = sc.nextInt();\n        Bird b;\n        if (code == 0) {\n            b = new Crow();\n        } else {\n            b = new Parrot();\n        }\n        System.out.println(b.cry());\n        sc.close();\n    }\n}",
        "explanationEn": "Two children, one promise: the parent type guarantees every bird can cry, each its own way.",
        "explanationHi": "Dono birds ke bal alag; promise ek hi."
      },
      "edgeCases": [],
      "tags": [
        "oop",
        "abstract"
      ]
    },
    {
      "id": "java-oop-abstract-l1-10-pet-legs",
      "title": "Legs Teller",
      "level": 1,
      "seq": 10,
      "type": "coding",
      "objective": "Implement int-returning abstract methods per pet.",
      "concept": "Constant per-subclass answers to a shared question.",
      "statement": "Write abstract class Pet: ABSTRACT method:\nint legs()\nWrite class DogP extending Pet: OVERRIDES legs() returning 4.\nWrite class DuckP extending Pet: OVERRIDES legs() returning 2.\nRead code (0 or 1): 0 DogP, 1 DuckP into a Pet variable; print:\nLegs: <value>",
      "inputFormat": "One integer (0 or 1).",
      "outputFormat": "Legs: <v>",
      "constraints": "code in 0..1",
      "complexity": "O(1)",
      "starterBody": "        // Pet p = (code == 0) ? new DogP() : new DuckP(); println(\"Legs: \" + p.legs());\n\n",
      "examples": [
        {
          "input": "0",
          "output": "Legs: 4",
          "explanation": "Dogs have four legs, ducks two."
        }
      ],
      "tests": [
        {
          "input": "0",
          "output": "Legs: 4",
          "hidden": false
        },
        {
          "input": "1",
          "output": "Legs: 2",
          "hidden": true
        },
        {
          "input": "0",
          "output": "Legs: 4",
          "hidden": true
        }
      ],
      "hints": [
        "Only the numbers differ: 4 versus 2.",
        "Class names DogP and DuckP avoid clashes with common names.",
        "One Legs line per run."
      ],
      "solution": {
        "code": "import java.util.Scanner;\n\nabstract class Pet {\n    abstract int legs();\n}\n\nclass DogP extends Pet {\n    int legs() {\n        return 4;\n    }\n}\n\nclass DuckP extends Pet {\n    int legs() {\n        return 2;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int code = sc.nextInt();\n        Pet p;\n        if (code == 0) {\n            p = new DogP();\n        } else {\n            p = new DuckP();\n        }\n        System.out.println(\"Legs: \" + p.legs());\n        sc.close();\n    }\n}",
        "explanationEn": "Two pet species satisfy the same contract with constant answers.",
        "explanationHi": "4 aur 2; dono ne kabha paya."
      },
      "edgeCases": [],
      "tags": [
        "oop",
        "abstract"
      ]
    },
    {
      "id": "java-oop-abstract-l2-01-bird-array",
      "title": "Bird Chorus",
      "level": 2,
      "seq": 11,
      "type": "coding",
      "objective": "Iterate an array of abstract-typed references.",
      "concept": "The array stores different subclasses; cry() resolves per element.",
      "statement": "Write abstract class Bird: ABSTRACT method:\nString cry()\nWrite class Crow extending Bird: OVERRIDES cry() returning Caw.\nWrite class Parrot extending Bird: OVERRIDES cry() returning Hello.\nRead one line of codes (0 crow, 1 parrot) separated by spaces, in order. Fill ONE Bird[] array with matching subclasses. Then loop the array and print each cry on its own line.",
      "inputFormat": "One line of codes 0/1.",
      "outputFormat": "One cry line per element.",
      "constraints": "1 to 20 birds",
      "complexity": "O(n)",
      "starterBody": "        // Bird[] choir = new Bird[codes.length];\n        // fill per code (0 -> Crow, 1 -> Parrot); then for (Bird b : choir) println(b.cry());\n\n",
      "examples": [
        {
          "input": "0 1 0",
          "output": "Caw\nHello\nCaw",
          "explanation": "Same call, three birds, two words."
        }
      ],
      "tests": [
        {
          "input": "0 1 0",
          "output": "Caw\nHello\nCaw",
          "hidden": false
        },
        {
          "input": "1 1",
          "output": "Hello\nHello",
          "hidden": true
        },
        {
          "input": "0 1 1 0",
          "output": "Caw\nHello\nHello\nCaw",
          "hidden": true
        }
      ],
      "hints": [
        "A Bird array happily holds Crows and Parrots.",
        "Parse tokens with trim().split(\" \").",
        "One println inside the loop, using b.cry()."
      ],
      "solution": {
        "code": "import java.util.Scanner;\n\nabstract class Bird {\n    abstract String cry();\n}\n\nclass Crow extends Bird {\n    String cry() {\n        return \"Caw\";\n    }\n}\n\nclass Parrot extends Bird {\n    String cry() {\n        return \"Hello\";\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String[] codes = sc.nextLine().trim().split(\" \");\n        Bird[] choir = new Bird[codes.length];\n        for (int i = 0; i < codes.length; i++) {\n            if (codes[i].equals(\"0\")) {\n                choir[i] = new Crow();\n            } else {\n                choir[i] = new Parrot();\n            }\n        }\n        for (Bird b : choir) {\n            System.out.println(b.cry());\n        }\n        sc.close();\n    }\n}",
        "explanationEn": "The abstract type of the array element guarantees a cry(); the concrete subclass picks the word at run time.",
        "explanationHi": "Ek array, har bird apna bal."
      }
    },
    {
      "id": "java-oop-abstract-l2-02-drink-template",
      "title": "Template Price",
      "level": 2,
      "seq": 12,
      "type": "coding",
      "objective": "Call an abstract method from a concrete template method.",
      "concept": "The parent defines price() ONCE using abstract base(); children only set numbers.",
      "statement": "Write abstract class Drink: ABSTRACT method:\nint base()\nplus a CONCRETE method price() that returns base() + 10.\nWrite class Tea extending Drink: OVERRIDES base() returning 15.\nWrite class Coffee extending Drink: OVERRIDES base() returning 20.\nRead code (0 tea, 1 coffee) into a Drink variable; print:\nPrice: <d.price()>",
      "inputFormat": "One integer (0 or 1).",
      "outputFormat": "Price: <v>",
      "constraints": "code in 0..1",
      "complexity": "O(1)",
      "starterBody": "        // Drink d = (code == 0) ? new Tea() : new Coffee(); println(\"Price: \" + d.price());\n\n",
      "examples": [
        {
          "input": "0",
          "output": "Price: 25",
          "explanation": "Tea base 15 + template 10."
        }
      ],
      "tests": [
        {
          "input": "0",
          "output": "Price: 25",
          "hidden": false
        },
        {
          "input": "1",
          "output": "Price: 30",
          "hidden": true
        },
        {
          "input": "1",
          "output": "Price: 30",
          "hidden": true
        }
      ],
      "hints": [
        "price() is NOT abstract: it lives in the parent and calls the abstract one.",
        "Tea: 15+10=25; Coffee: 20+10=30.",
        "Subclasses never mention price()."
      ],
      "solution": {
        "code": "import java.util.Scanner;\n\nabstract class Drink {\n    abstract int base();\n    int price() {\n        return base() + 10;\n    }\n}\n\nclass Tea extends Drink {\n    int base() {\n        return 15;\n    }\n}\n\nclass Coffee extends Drink {\n    int base() {\n        return 20;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int code = sc.nextInt();\n        Drink d;\n        if (code == 0) {\n            d = new Tea();\n        } else {\n            d = new Coffee();\n        }\n        System.out.println(\"Price: \" + d.price());\n        sc.close();\n    }\n}",
        "explanationEn": "Template method: the fixed procedure sits in the abstract parent and leans on the abstract gap its children fill.",
        "explanationHi": "price() ekk parent me; base child deta hai."
      }
    },
    {
      "id": "java-oop-abstract-l2-03-doc-exporter",
      "title": "Choose the Exporter",
      "level": 2,
      "seq": 13,
      "type": "coding",
      "objective": "Two implementations of a parameterised abstract method.",
      "concept": "One contract, two output formats.",
      "statement": "Write abstract class Exporter: ABSTRACT method:\nString fmt(String name)\nWrite class Pdf extending Exporter: OVERRIDES fmt returning PDF: <name>.\nWrite class Html extending Exporter: OVERRIDES fmt returning HTML: <name>.\nRead code (0 pdf, 1 html) and the name word; keep the object in an Exporter variable; print fmt(name) alone.",
      "inputFormat": "Code then one word.",
      "outputFormat": "One line.",
      "constraints": "name 1-19 chars",
      "complexity": "O(1)",
      "starterBody": "        // Exporter e = (code == 0) ? new Pdf() : new Html(); println(e.fmt(name));\n\n",
      "examples": [
        {
          "input": "0 report",
          "output": "PDF: report",
          "explanation": "The Pdf override prefixed the format."
        }
      ],
      "tests": [
        {
          "input": "0 report",
          "output": "PDF: report",
          "hidden": false
        },
        {
          "input": "1 page",
          "output": "HTML: page",
          "hidden": true
        },
        {
          "input": "0 a",
          "output": "PDF: a",
          "hidden": true
        }
      ],
      "hints": [
        "Return strings built from the parameter.",
        "Prefixes exactly: PDF and HTML with colon space.",
        "One variable of the abstract type, one call."
      ],
      "solution": {
        "code": "import java.util.Scanner;\n\nabstract class Exporter {\n    abstract String fmt(String name);\n}\n\nclass Pdf extends Exporter {\n    String fmt(String name) {\n        return \"PDF: \" + name;\n    }\n}\n\nclass Html extends Exporter {\n    String fmt(String name) {\n        return \"HTML: \" + name;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int code = sc.nextInt();\n        String name = sc.next();\n        Exporter e;\n        if (code == 0) {\n            e = new Pdf();\n        } else {\n            e = new Html();\n        }\n        System.out.println(e.fmt(name));\n        sc.close();\n    }\n}",
        "explanationEn": "Formats swap cleanly because the caller only speaks the abstract contract.",
        "explanationHi": "PDF ya HTML: caller ko farak nahi."
      }
    },
    {
      "id": "java-oop-abstract-l2-04-no-new-abstract",
      "title": "Never New Abstract",
      "level": 2,
      "seq": 14,
      "type": "coding",
      "objective": "Model the guard against instantiating the abstract class.",
      "concept": "new on an abstract type is a compile error; only subclasses can exist.",
      "statement": "Write abstract class Animal: ABSTRACT method:\nvoid speak()\nWrite class Dog extending Animal: OVERRIDES speak() printing Woof.\nRead integer n on the first token. If n is 0, print:\nNo new on abstract\n(otherwise a name word follows on the same line); for any other n, read that name, build Dog(name) in an Animal variable and call speak().",
      "inputFormat": "One integer; a name word when the integer is not 0.",
      "outputFormat": "One line.",
      "constraints": "n 0 to 9",
      "complexity": "O(1)",
      "starterBody": "        // int n = sc.nextInt();\n        // if n==0 -> println(\"No new on abstract\"); else read name, new Dog(name), speak();\n\n",
      "examples": [
        {
          "input": "0",
          "output": "No new on abstract",
          "explanation": "The abstract class itself can never be constructed."
        }
      ],
      "tests": [
        {
          "input": "0",
          "output": "No new on abstract",
          "hidden": false
        },
        {
          "input": "1 Rex",
          "output": "Woof",
          "hidden": true
        },
        {
          "input": "2 Tom",
          "output": "Woof",
          "hidden": true
        }
      ],
      "hints": [
        "Read n first; only continue reading when n is not 0.",
        "The abstract NEW is impossible in Java; your program merely prints a message for that case.",
        "speak() prints Woof with no prefix."
      ],
      "solution": {
        "code": "import java.util.Scanner;\n\nabstract class Animal {\n    abstract void speak();\n}\n\nclass Dog extends Animal {\n    String name;\n    Dog(String n) {\n        name = n;\n    }\n    void speak() {\n        System.out.println(\"Woof\");\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        if (n == 0) {\n            System.out.println(\"No new on abstract\");\n        } else {\n            String name = sc.next();\n            Dog d = new Dog(name);\n            d.speak();\n        }\n        sc.close();\n    }\n}",
        "explanationEn": "The abstract type exists for contracts, not instances; programs never new it.",
        "explanationHi": "new abstract se nahi hota; sirf child."
      }
    },
    {
      "id": "java-oop-abstract-l2-05-three-level-f",
      "title": "Three Levels Deep",
      "level": 2,
      "seq": 15,
      "type": "coding",
      "objective": "Re-override an implemented abstract method.",
      "concept": "A child may implement the abstract promise; a grandchild may replace that answer.",
      "statement": "Write abstract class A: ABSTRACT method:\nint f()\nWrite class B extending A: OVERRIDES f() returning 5.\nWrite class C extending B: OVERRIDES f() again, now returning 9.\nRead code (1 or 2): 1 builds B in an A variable, 2 builds C; print:\nF: <value>",
      "inputFormat": "One integer (1 or 2).",
      "outputFormat": "F: <v>",
      "constraints": "code in 1..2",
      "complexity": "O(1)",
      "starterBody": "        // A x = (code == 1) ? new B() : new C(); println(\"F: \" + x.f());\n\n",
      "examples": [
        {
          "input": "1",
          "output": "F: 5",
          "explanation": "B handled its own implementation."
        }
      ],
      "tests": [
        {
          "input": "1",
          "output": "F: 5",
          "hidden": false
        },
        {
          "input": "2",
          "output": "F: 9",
          "hidden": true
        },
        {
          "input": "2",
          "output": "F: 9",
          "hidden": true
        }
      ],
      "hints": [
        "C does not extend the abstract class directly; it inherits B.",
        "The deepest override for C is 9.",
        "Print exactly F: followed by the value."
      ],
      "solution": {
        "code": "import java.util.Scanner;\n\nabstract class A {\n    abstract int f();\n}\n\nclass B extends A {\n    int f() {\n        return 5;\n    }\n}\n\nclass C extends B {\n    int f() {\n        return 9;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int code = sc.nextInt();\n        A x;\n        if (code == 1) {\n            x = new B();\n        } else {\n            x = new C();\n        }\n        System.out.println(\"F: \" + x.f());\n        sc.close();\n    }\n}",
        "explanationEn": "Once the promise is filled, later generations remain free to disagree.",
        "explanationHi": "B ne pura kiya; C ne badal diya."
      }
    },
    {
      "id": "java-oop-abstract-l2-06-girth-area",
      "title": "Shared and Custom",
      "level": 2,
      "seq": 16,
      "type": "coding",
      "objective": "Mix a concrete parent method with an abstract one.",
      "concept": "Common behaviour in the abstract class; variable behaviour in children.",
      "statement": "Write abstract class Shape: ABSTRACT method:\nint area()\nplus a CONCRETE method girth() that always returns 4.\nWrite class Square extending Shape: int side (constructor); OVERRIDES area() returning side*side.\nRead side; build a Square; print:\nArea: <area()>\nGirth: <girth()>",
      "inputFormat": "One integer.",
      "outputFormat": "Two lines.",
      "constraints": "side 1 to 1000",
      "complexity": "O(1)",
      "starterBody": "        // println(\"Area: \" + s.area());\n        // println(\"Girth: \" + s.girth());\n\n",
      "examples": [
        {
          "input": "5",
          "output": "Area: 25\nGirth: 4",
          "explanation": "Custom area; shared girth."
        }
      ],
      "tests": [
        {
          "input": "5",
          "output": "Area: 25\nGirth: 4",
          "hidden": false
        },
        {
          "input": "3",
          "output": "Area: 9\nGirth: 4",
          "hidden": true
        },
        {
          "input": "10",
          "output": "Area: 100\nGirth: 4",
          "hidden": true
        }
      ],
      "hints": [
        "area() is abstract; girth() is regular and lives in the abstract class.",
        "25/9/100 with girth 4 in every run.",
        "Both calls happen through the Square object."
      ],
      "solution": {
        "code": "import java.util.Scanner;\n\nabstract class Shape {\n    abstract int area();\n    int girth() {\n        return 4;\n    }\n}\n\nclass Square extends Shape {\n    int side;\n    Square(int s) {\n        side = s;\n    }\n    int area() {\n        return side * side;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int side = sc.nextInt();\n        Square s = new Square(side);\n        System.out.println(\"Area: \" + s.area());\n        System.out.println(\"Girth: \" + s.girth());\n        sc.close();\n    }\n}",
        "explanationEn": "Abstract classes split a job: shared parts coded once, variable parts deferred.",
        "explanationHi": "Girth sab ka maths wahin; area child ka."
      }
    },
    {
      "id": "java-oop-abstract-l2-07-people-adult-count",
      "title": "Crowd Census",
      "level": 2,
      "seq": 17,
      "type": "coding",
      "objective": "Classify rows through an abstract method and count.",
      "concept": "Per-row subclass choice, then aggregation.",
      "statement": "Write abstract class Human: ABSTRACT method:\nString status()\nWrite class Worker extending Human: OVERRIDES status() returning Adult.\nWrite class Kid extending Human: OVERRIDES status() returning Kid.\nInput: n, then n rows of two words: type (W or K) and name.\nBuild a Human[] in order; track counts while building. After filling, print one line per person:\n<name>: <status()>\nthen:\nAdults: <x>\nKids: <y>",
      "inputFormat": "n, then n rows type + name.",
      "outputFormat": "Status lines, then counts.",
      "constraints": "1 to 100 rows; names 1-19 chars",
      "complexity": "O(n)",
      "starterBody": "        // Human[] all = new Human[n];\n        // per row: type = sc.next(); name = sc.next(); build Worker/Kid; count\n        // print name + status; finally Adults/Kids lines\n\n",
      "examples": [
        {
          "input": "3\nW Ana\nK Bo\nW Cy",
          "output": "Ana: Adult\nBo: Kid\nCy: Adult\nAdults: 2\nKids: 1",
          "explanation": "Status per person first; counts last."
        }
      ],
      "tests": [
        {
          "input": "1\nK Z",
          "output": "Z: Kid\nAdults: 0\nKids: 1",
          "hidden": false
        },
        {
          "input": "4\nK a\nK b\nW c\nW d",
          "output": "a: Kid\nb: Kid\nc: Adult\nd: Adult\nAdults: 2\nKids: 2",
          "hidden": true
        }
      ],
      "hints": [
        "Read type first, then the name.",
        "W builds a Worker, K builds a Kid; increment matching tally right away.",
        "Count lines order: Adults then Kids, even when 0."
      ],
      "solution": {
        "code": "import java.util.Scanner;\n\nabstract class Human {\n    String name;\n    Human(String n) {\n        name = n;\n    }\n    abstract String status();\n}\n\nclass Worker extends Human {\n    Worker(String n) {\n\n        super(n);\n    }\n    String status() {\n        return \"Adult\";\n    }\n}\n\nclass Kid extends Human {\n    Kid(String n) {\n        super(n);\n    }\n    String status() {\n        return \"Kid\";\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        Human[] all = new Human[n];\n        int adults = 0, kids = 0;\n        for (int i = 0; i < n; i++) {\n            String type = sc.next();\n            String name = sc.next();\n            if (type.equals(\"W\")) {\n                all[i] = new Worker(name);\n                adults++;\n            } else {\n                all[i] = new Kid(name);\n                kids++;\n            }\n        }\n        for (int i = 0; i < n; i++) {\n            System.out.println(all[i].name + \": \" + all[i].status());\n        }\n        System.out.println(\"Adults: \" + adults);\n        System.out.println(\"Kids: \" + kids);\n        sc.close();\n    }\n}",
        "explanationEn": "Census patterns pair subclass selection with counters; the abstract method keeps the wording uniform.",
        "explanationHi": "Type se bana status; counts neechme."
      }
    },
    {
      "id": "java-oop-abstract-l2-08-op-factory",
      "title": "Operation Factory",
      "level": 2,
      "seq": 18,
      "type": "coding",
      "objective": "Build subclasses from codes through a factory.",
      "concept": "make() returns the abstract type; elements differ by code.",
      "statement": "Write abstract class Op: ABSTRACT method:\nint run(int x)\nWrite class Add5 extending Op: OVERRIDES run returning x + 5.\nWrite class Mul2 extending Op: OVERRIDES run returning x * 2.\nInput: n, then n pairs code x (0 Add5, 1 Mul2).\nThrough a static make(code) that returns the right subclass as Op, fill an Op[] in order; then loop it printing per element:\nOut: <run(x)>\n(store x per element too — easiest is to keep int[] xs parallel to ops) and finally:\nTotal: <sum of all run(x) values>",
      "inputFormat": "n, then n pairs code and x.",
      "outputFormat": "Out lines, then Total.",
      "constraints": "1 to 50 pairs; x -1000 to 1000",
      "complexity": "O(n)",
      "starterBody": "        // static Op make(int code) { code==0 ? new Add5() : new Mul2() }\n        // ops[i] = make(code); xs[i] = x;\n        // loop: println(\"Out: \" + ops[i].run(xs[i]));\n\n",
      "examples": [
        {
          "input": "3\n0 3 1 4 0 10",
          "output": "Out: 8\nOut: 8\nOut: 15\nTotal: 31",
          "explanation": "3+5, 4*2, 10+5; sum 31."
        }
      ],
      "tests": [
        {
          "input": "2\n1 5 0 2",
          "output": "Out: 10\nOut: 7\nTotal: 17",
          "hidden": false
        },
        {
          "input": "1\n0 0",
          "output": "Out: 5\nTotal: 5",
          "hidden": true
        }
      ],
      "hints": [
        "The factory produces the abstract type, so main stays uniform.",
        "Keep paired arrays: op objects hold nothing; x lives beside them.",
        "Total adds every run(x): 8+8+15=31; 10+7=17; 5."
      ],
      "solution": {
        "code": "import java.util.Scanner;\n\nabstract class Op {\n    abstract int run(int x);\n}\n\nclass Add5 extends Op {\n    int run(int x) {\n        return x + 5;\n    }\n}\n\nclass Mul2 extends Op {\n    int run(int x) {\n        return x * 2;\n    }\n}\n\npublic class Main {\n    static Op make(int code) {\n        if (code == 0) {\n            return new Add5();\n        }\n        return new Mul2();\n    }\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        Op[] ops = new Op[n];\n        int[] xs = new int[n];\n        for (int i = 0; i < n; i++) {\n            int code = sc.nextInt();\n            xs[i] = sc.nextInt();\n            ops[i] = make(code);\n        }\n        int total = 0;\n        for (int i = 0; i < n; i++) {\n            System.out.println(\"Out: \" + ops[i].run(xs[i]));\n            total = total + ops[i].run(xs[i]);\n        }\n        System.out.println(\"Total: \" + total);\n        sc.close();\n    }\n}",
        "explanationEn": "A factory centralizes construction; consumers see only the abstract type.",
        "explanationHi": "make() ne chuna; run() har op ka apna."
      }
    },
    {
      "id": "java-oop-abstract-l2-09-cook-pair-array",
      "title": "Breakfast Pair",
      "level": 2,
      "seq": 19,
      "type": "coding",
      "objective": "Fill a small abstract-type array and loop it.",
      "concept": "Abstract arrays hold mixed subclasses in order.",
      "statement": "Write abstract class Breakfast: ABSTRACT method:\nString cook()\nWrite class Egg extending Breakfast: OVERRIDES cook() returning Fried.\nWrite class Pancake extending Breakfast: OVERRIDES cook() returning Flipped.\nRead TWO codes on one line (each 0 egg, 1 pancake), fill a Breakfast[] in order, then print each cook() on its own line.",
      "inputFormat": "Two integers on one line.",
      "outputFormat": "Two lines.",
      "constraints": "codes in 0..1",
      "complexity": "O(1)",
      "starterBody": "        // Breakfast[] tray = new Breakfast[2];\n        // fill from two codes; loop println(k.cook());\n\n",
      "examples": [
        {
          "input": "0 1",
          "output": "Fried\nFlipped",
          "explanation": "Egg first, pancake second."
        }
      ],
      "tests": [
        {
          "input": "0 1",
          "output": "Fried\nFlipped",
          "hidden": false
        },
        {
          "input": "1 0",
          "output": "Flipped\nFried",
          "hidden": true
        },
        {
          "input": "1 1",
          "output": "Flipped\nFlipped",
          "hidden": true
        }
      ],
      "hints": [
        "Read two integers nextInt() twice.",
        "The loop prints k.cook() for each element.",
        "Order matters: fill in input order."
      ],
      "solution": {
        "code": "import java.util.Scanner;\n\nabstract class Breakfast {\n    abstract String cook();\n}\n\nclass Egg extends Breakfast {\n    String cook() {\n        return \"Fried\";\n    }\n}\n\nclass Pancake extends Breakfast {\n    String cook() {\n        return \"Flipped\";\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        Breakfast[] tray = new Breakfast[2];\n        for (int i = 0; i < 2; i++) {\n            int code = sc.nextInt();\n            if (code == 0) {\n                tray[i] = new Egg();\n            } else {\n                tray[i] = new Pancake();\n            }\n        }\n        for (Breakfast k : tray) {\n            System.out.println(k.cook());\n        }\n        sc.close();\n    }\n}",
        "explanationEn": "A fixed-size abstract array: same slots, different cooks.",
        "explanationHi": "Do codes, do banaye."
      }
    },
    {
      "id": "java-oop-abstract-l3-01-shape-census",
      "title": "Shape Survey",
      "level": 3,
      "seq": 20,
      "type": "coding",
      "objective": "Aggregate over a mixed abstract-type collection.",
      "concept": "Two abstract methods (area, label) plus counting across kinds.",
      "statement": "Write abstract class Shape: ABSTRACT methods:\nint area()\nString label()\nWrite class Circle extending Shape: int r (constructor); area() returns 3*r*r; label() returns Circle.\nWrite class Square extending Shape: int side (constructor); area() returns side*side; label() returns Square.\nInput: n, then n rows: letter C or S then the dimension (radius for C, side for S).\nBuild one Shape[]; count circles and squares while building. Then one loop prints:\n<label>: <area>\nFinally print:\nCircles: <x>\nSquares: <y>\nTotal: <sum of all areas>",
      "inputFormat": "n, then rows C/S with a dimension.",
      "outputFormat": "Label lines, then counts, then Total.",
      "constraints": "1 to 50 shapes; dims 1 to 1000",
      "complexity": "O(n)",
      "starterBody": "        // Shape[] all = new Shape[n];\n        // per row: letter then int; build Circle or Square; tally\n        // loop println(label + \": \" + area); then counts + Total\n\n",
      "examples": [
        {
          "input": "3\nC 1\nS 2\nC 3",
          "output": "Circle: 3\nSquare: 4\nCircle: 27\nCircles: 2\nSquares: 1\nTotal: 34",
          "explanation": "3+4+27=34; two circles, one square."
        }
      ],
      "tests": [
        {
          "input": "1\nC 2",
          "output": "Circle: 12\nCircles: 1\nSquares: 0\nTotal: 12",
          "hidden": false
        },
        {
          "input": "4\nS 1 S 1 C 1 S 3",
          "output": "Square: 1\nSquare: 1\nCircle: 3\nSquare: 9\nCircles: 1\nSquares: 3\nTotal: 14",
          "hidden": true
        }
      ],
      "hints": [
        "Area of a circle radius r is 3*r*r (whole pi).",
        "Tallies plus one total, all integer.",
        "Count lines come before Total, even when a count is 0."
      ],
      "solution": {
        "code": "import java.util.Scanner;\n\nabstract class Shape {\n    abstract int area();\n    abstract String label();\n}\n\nclass Circle extends Shape {\n    int r;\n    Circle(int rr) {\n        r = rr;\n    }\n    int area() {\n        return 3 * r * r;\n    }\n    String label() {\n        return \"Circle\";\n    }\n}\n\nclass Square extends Shape {\n    int side;\n    Square(int s) {\n        side = s;\n    }\n    int area() {\n        return side * side;\n    }\n    String label() {\n        return \"Square\";\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        Shape[] all = new Shape[n];\n        int circles = 0, squares = 0;\n        for (int i = 0; i < n; i++) {\n            String kind = sc.next();\n            int dim = sc.nextInt();\n            if (kind.equals(\"C\")) {\n                all[i] = new Circle(dim);\n                circles++;\n            } else {\n                all[i] = new Square(dim);\n                squares++;\n            }\n        }\n        int total = 0;\n        for (int i = 0; i < n; i++) {\n            System.out.println(all[i].label() + \": \" + all[i].area());\n            total = total + all[i].area();\n        }\n        System.out.println(\"Circles: \" + circles);\n        System.out.println(\"Squares: \" + squares);\n        System.out.println(\"Total: \" + total);\n        sc.close();\n    }\n}",
        "explanationEn": "Two abstract promises keep every shape uniform enough for one aggregate loop.",
        "explanationHi": "Census ke saath total: sab abstract se."
      }
    },
    {
      "id": "java-oop-abstract-l3-02-vending-ticket",
      "title": "Ticket Machine",
      "level": 3,
      "seq": 21,
      "type": "coding",
      "objective": "Let a concrete method call TWO abstract methods.",
      "concept": "Template output assembles name and price supplied by children.",
      "statement": "Write abstract class Vending: ABSTRACT methods:\nint price()\nString name()\nplus a CONCRETE method ticket() that prints:\n<name()>: Rs <price()>\nWrite class Kids extending Vending: OVERRIDES price() returning 25 and name() returning Kids.\nWrite class Work extending Vending: OVERRIDES price() returning 40 and name() returning Work.\nRead code (0 kids, 1 work) into a Vending variable; call ticket() once.",
      "inputFormat": "One integer (0 or 1).",
      "outputFormat": "One line.",
      "constraints": "code in 0..1",
      "complexity": "O(1)",
      "starterBody": "        // Vending v = (code == 0) ? new Kids() : new Work(); v.ticket();\n\n",
      "examples": [
        {
          "input": "0",
          "output": "Kids: Rs 25",
          "explanation": "Name and price both come from the child."
        }
      ],
      "tests": [
        {
          "input": "0",
          "output": "Kids: Rs 25",
          "hidden": false
        },
        {
          "input": "1",
          "output": "Work: Rs 40",
          "hidden": true
        },
        {
          "input": "0",
          "output": "Kids: Rs 25",
          "hidden": true
        }
      ],
      "hints": [
        "ticket() lives in the abstract parent and calls both abstract methods.",
        "Rs price format: name, colon, space, Rs, space, number.",
        "Kids: Rs 25; Work: Rs 40."
      ],
      "solution": {
        "code": "import java.util.Scanner;\n\nabstract class Vending {\n    abstract int price();\n    abstract String name();\n    void ticket() {\n        System.out.println(name() + \": Rs \" + price());\n    }\n}\n\nclass Kids extends Vending {\n    int price() {\n        return 25;\n    }\n    String name() {\n        return \"Kids\";\n    }\n}\n\nclass Work extends Vending {\n    int price() {\n        return 40;\n    }\n    String name() {\n        return \"Work\";\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int code = sc.nextInt();\n        Vending v;\n        if (code == 0) {\n            v = new Kids();\n        } else {\n            v = new Work();\n        }\n        v.ticket();\n        sc.close();\n    }\n}",
        "explanationEn": "One template method stitches many abstract gaps: printing logic never repeats.",
        "explanationHi": "Naam aur rate child se; line parent se."
      }
    },
    {
      "id": "java-oop-abstract-l3-03-tax-slabs",
      "title": "Tax Slabs",
      "level": 3,
      "seq": 22,
      "type": "coding",
      "objective": "Apply abstract tax logic over pairs of inputs.",
      "concept": "Two formulas behind one abstract on(int).",
      "statement": "Write abstract class Tax: ABSTRACT method:\nint on(int amt)\nWrite class Low extending Tax: OVERRIDES on returning amt / 10.\nWrite class High extending Tax: OVERRIDES on returning amt / 5.\nInput: n, then n pairs code amt (0 low, 1 high).\nFill a Tax[] with a factory; per pair print:\nTax: <on(amt)>\nthen finally:\nTotal: <sum of all taxes>",
      "inputFormat": "n, then pairs code amt.",
      "outputFormat": "Tax lines, then Total.",
      "constraints": "1 to 50 pairs; amt 0 to 1000000",
      "complexity": "O(n)",
      "starterBody": "        // Tax[] slabs = new Tax[n]; int[] amts = new int[n];\n        // make(code): 0 -> new Low(); else new High();\n        // loop: Tax: + on(amt); add to total\n\n",
      "examples": [
        {
          "input": "3\n0 1000 1 2000 0 90",
          "output": "Tax: 100\nTax: 400\nTax: 9\nTotal: 509",
          "explanation": "Tenth for low, fifth for high; sum 509."
        }
      ],
      "tests": [
        {
          "input": "2\n1 100 0 55",
          "output": "Tax: 20\nTax: 5\nTotal: 25",
          "hidden": false
        },
        {
          "input": "1\n0 99",
          "output": "Tax: 9\nTotal: 9",
          "hidden": true
        }
      ],
      "hints": [
        "Integer division floors: 90/10=9.",
        "Factory returns the abstract type; slab maths stays in subclasses.",
        "Total 100+400+9=509; 20+5=25; 9."
      ],
      "solution": {
        "code": "import java.util.Scanner;\n\nabstract class Tax {\n    abstract int on(int amt);\n}\n\nclass Low extends Tax {\n    int on(int amt) {\n        return amt / 10;\n    }\n}\n\nclass High extends Tax {\n    int on(int amt) {\n        return amt / 5;\n    }\n}\n\npublic class Main {\n    static Tax make(int code) {\n        if (code == 0) {\n            return new Low();\n        }\n        return new High();\n    }\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        Tax[] slabs = new Tax[n];\n        int[] amts = new int[n];\n        for (int i = 0; i < n; i++) {\n            int code = sc.nextInt();\n            amts[i] = sc.nextInt();\n            slabs[i] = make(code);\n        }\n        int total = 0;\n        for (int i = 0; i < n; i++) {\n            System.out.println(\"Tax: \" + slabs[i].on(amts[i]));\n            total = total + slabs[i].on(amts[i]);\n        }\n        System.out.println(\"Total: \" + total);\n        sc.close();\n    }\n}",
        "explanationEn": "Formulas swap as objects: the loop line never mentions which slab it is paying.",
        "explanationHi": "Slab hisaab child me; caller sirf on() bole."
      }
    },
    {
      "id": "java-oop-abstract-l3-04-media-count",
      "title": "Media Minutes",
      "level": 3,
      "seq": 23,
      "type": "coding",
      "objective": "Combine per-item output with kind-based totals.",
      "concept": "Two abstract methods feed a play line and minute aggregates.",
      "statement": "Write abstract class Media: String field title (constructor stores it); ABSTRACT methods:\nint minutes()\nString kind()\nWrite class Audio extending Media: OVERRIDES minutes() returning 3 and kind() returning A.\nWrite class Video extending Media: OVERRIDES minutes() returning 5 and kind() returning V.\nInput: n, then n rows: letter A or V then the title word.\nFill a Media[]; count each kind while building. Then one loop prints per item:\n<title> playing\nFinally print:\nAudioMin: <3 per audio, summed>\nVideoMin: <5 per video, summed>",
      "inputFormat": "n, then rows A/V with a title.",
      "outputFormat": "Playing lines, then minute totals.",
      "constraints": "1 to 50 items; titles 1-19 chars",
      "complexity": "O(n)",
      "starterBody": "        // Media[] all = new Media[n];\n        // per row: letter, title; build Audio/Video; tally\n        // loop println(title + \" playing\"); then AudioMin / VideoMin\n\n",
      "examples": [
        {
          "input": "2\nA One\nV Two",
          "output": "One playing\nTwo playing\nAudioMin: 3\nVideoMin: 5",
          "explanation": "Each item plays once; minutes multiply per kind count."
        }
      ],
      "tests": [
        {
          "input": "1\nV X",
          "output": "X playing\nAudioMin: 0\nVideoMin: 5",
          "hidden": false
        },
        {
          "input": "3\nA a A b V c",
          "output": "a playing\nb playing\nc playing\nAudioMin: 6\nVideoMin: 5",
          "hidden": true
        }
      ],
      "hints": [
        "kind() times the count: minutes summed as count times minutes().",
        "3 minutes per audio, 5 per video.",
        "Zero kind still prints that line with 0."
      ],
      "solution": {
        "code": "import java.util.Scanner;\n\nabstract class Media {\n    String title;\n    Media(String t) {\n        title = t;\n    }\n    abstract int minutes();\n    abstract String kind();\n}\n\nclass Audio extends Media {\n    Audio(String t) {\n        super(t);\n    }\n    int minutes() {\n        return 3;\n    }\n    String kind() {\n        return \"A\";\n    }\n}\n\nclass Video extends Media {\n    Video(String t) {\n        super(t);\n    }\n    int minutes() {\n        return 5;\n    }\n    String kind() {\n        return \"V\";\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        Media[] all = new Media[n];\n        int audioMin = 0, videoMin = 0;\n        for (int i = 0; i < n; i++) {\n            String kind = sc.next();\n            String title = sc.next();\n            if (kind.equals(\"A\")) {\n                Media m = new Audio(title);\n                all[i] = m;\n                audioMin = audioMin + m.minutes();\n            } else {\n                Media m = new Video(title);\n                all[i] = m;\n                videoMin = videoMin + m.minutes();\n            }\n        }\n        for (Media m : all) {\n            System.out.println(m.title + \" playing\");\n        }\n        System.out.println(\"AudioMin: \" + audioMin);\n        System.out.println(\"VideoMin: \" + videoMin);\n        sc.close();\n    }\n}",
        "explanationEn": "Per-item behaviour flows through the abstract methods; totals accumulate inside the same loop.",
        "explanationHi": "Minute kind ke hisaab se; title har ek ka."
      }
    },
    {
      "id": "java-oop-abstract-l3-05-slot-mix",
      "title": "Slot Mix",
      "level": 3,
      "seq": 24,
      "type": "coding",
      "objective": "Deterministic pseudo-random across abstract slots.",
      "concept": "Two formulas over x behind one spin(int).",
      "statement": "Write abstract class Slot: ABSTRACT method:\nint spin(int x)\nWrite class Regular extending Slot: OVERRIDES spin returning (x*7 + 3) % 10.\nWrite class Wild extending Slot: OVERRIDES spin returning (x*3 + 5) % 10.\nInput: n, then n pairs code x (0 regular, 1 wild).\nFill a Slot[] through a factory; per pair print:\nSlot: <spin(x)>\nthen:\nTotal: <sum of all spins>",
      "inputFormat": "n, then pairs code x.",
      "outputFormat": "Slot lines, then Total.",
      "constraints": "1 to 50 pairs; x 0 to 1000",
      "complexity": "O(n)",
      "starterBody": "        // Slot[] rows = new Slot[n]; int[] xs = new int[n];\n        // make(code): 0 -> new Regular(); else new Wild();\n        // loop rows[i].spin(xs[i]); compte total\n\n",
      "examples": [
        {
          "input": "3\n1 0 1 1 0 2",
          "output": "Slot: 5\nSlot: 8\nSlot: 7\nTotal: 20",
          "explanation": "Wild(0)=5, Wild(1)=8, Regular(2)=17%10=7; sum 20."
        }
      ],
      "tests": [
        {
          "input": "2\n0 0 0 1",
          "output": "Slot: 3\nSlot: 0\nTotal: 3",
          "hidden": false
        },
        {
          "input": "1\n1 5",
          "output": "Slot: 0\nTotal: 0",
          "hidden": true
        }
      ],
      "hints": [
        "Regular: (x*7+3) % 10 — mind the modulus last.",
        "Wild: (x*3+5) % 10. Wild(5) is (20) % 10 = 0.",
        "Sum spins across pairs."
      ],
      "solution": {
        "code": "import java.util.Scanner;\n\nabstract class Slot {\n    abstract int spin(int x);\n}\n\nclass Regular extends Slot {\n    int spin(int x) {\n        return (x * 7 + 3) % 10;\n    }\n}\n\nclass Wild extends Slot {\n    int spin(int x) {\n        return (x * 3 + 5) % 10;\n    }\n}\n\npublic class Main {\n    static Slot make(int code) {\n        if (code == 0) {\n            return new Regular();\n        }\n        return new Wild();\n    }\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        Slot[] rows = new Slot[n];\n        int[] xs = new int[n];\n        for (int i = 0; i < n; i++) {\n            int code = sc.nextInt();\n            xs[i] = sc.nextInt();\n            rows[i] = make(code);\n        }\n        int total = 0;\n        for (int i = 0; i < n; i++) {\n            System.out.println(\"Slot: \" + rows[i].spin(xs[i]));\n            total = total + rows[i].spin(xs[i]);\n        }\n        System.out.println(\"Total: \" + total);\n        sc.close();\n    }\n}",
        "explanationEn": "Abstract spin() keeps slot maths swappable; results stay deterministic for tests.",
        "explanationHi": "Formula alag, sawal ek."
      }
    },
    {
      "id": "java-oop-abstract-l3-06-hotel-bill",
      "title": "Room Bill",
      "level": 3,
      "seq": 25,
      "type": "coding",
      "objective": "Template method over abstract pricing.",
      "concept": "bill() multiplies stored nights by the abstract rate() implemented per room.",
      "statement": "Write abstract class Room: int nights (constructor stores it); ABSTRACT method:\nint rate()\nplus CONCRETE bill() returning rate() * nights.\nWrite class Std extending Room: OVERRIDES rate() returning 100.\nWrite class Deluxe extending Room: OVERRIDES rate() returning 150.\nWrite class Suite extending Room: OVERRIDES rate() returning 200.\nRead code (0 Std, 1 Deluxe, 2 Suite) and nights; build into a Room variable; print:\nBill: <bill()>",
      "inputFormat": "Code and nights.",
      "outputFormat": "Bill: <v>",
      "constraints": "nights 0 to 365",
      "complexity": "O(1)",
      "starterBody": "        // Room r = per code; println(\"Bill: \" + r.bill());\n\n",
      "examples": [
        {
          "input": "2 3",
          "output": "Bill: 600",
          "explanation": "Suite rate 200 times 3 nights."
        }
      ],
      "tests": [
        {
          "input": "2 3",
          "output": "Bill: 600",
          "hidden": false
        },
        {
          "input": "1 5",
          "output": "Bill: 750",
          "hidden": true
        },
        {
          "input": "0 0",
          "output": "Bill: 0",
          "hidden": true
        }
      ],
      "hints": [
        "bill() lives in the abstract parent and calls the abstract rate().",
        "Rates 100, 150, 200 in code order.",
        "Zero nights gives a zero bill."
      ],
      "solution": {
        "code": "import java.util.Scanner;\n\nabstract class Room {\n    int nights;\n    Room(int n) {\n        nights = n;\n    }\n    abstract int rate();\n    int bill() {\n        return rate() * nights;\n    }\n}\n\nclass Std extends Room {\n    Std(int n) {\n        super(n);\n    }\n    int rate() {\n        return 100;\n    }\n}\n\nclass Deluxe extends Room {\n    Deluxe(int n) {\n        super(n);\n    }\n    int rate() {\n        return 150;\n    }\n}\n\nclass Suite extends Room {\n    Suite(int n) {\n        super(n);\n    }\n    int rate() {\n        return 200;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int code = sc.nextInt();\n        int nights = sc.nextInt();\n        Room r;\n        if (code == 1) {\n            r = new Deluxe(nights);\n        } else if (code == 2) {\n            r = new Suite(nights);\n        } else {\n            r = new Std(nights);\n        }\n        System.out.println(\"Bill: \" + r.bill());\n        sc.close();\n    }\n}",
        "explanationEn": "The abstract gap (rate) plus stored state (nights) yields one reusable bill() computation.",
        "explanationHi": "Rate child se, nights upar se; bill multiply."
      }
    }
  ]
};
