'use strict';
/* py-oop-classes specs — Python topic 14 of 14 (25 q: L1 x10, L2 x9, L3 x6).
   Backtick template literals carry real newlines; no \n escape discipline.
   Never put a backtick or ${ inside content.
   Deliberately distinct from java-oop-classes (speaker, point-info, rect-area,
   square-peri, vote counter, book, student, two-speed, birthday, accumulator,
   this-shadow, toString, two-objects, object-array, salary, static-ids,
   ctor-overload, guarded-account, area+peri, segment, team, equals, static-util,
   wallet, cart): this topic uses Python-native class mechanics. */

module.exports = {
  language: 'python',
  topic: {
    id: 'py-oop-classes',
    name: 'OOP: Classes',
    description: 'Python classes from the inside out: init fields and methods, per-instance counters, clamped mutations, method chaining that returns self, __str__ rendering, list-carrying objects, tolerance compares between two objects, state toggles, __add__ dunders, class-attribute pools, guarded operations with fault tallies, object composition, method overriding and a NotImplementedError base shape.',
    sort_order: 14,
  },
  questions: [
    {
      id: 'py-oop-classes-l1-01-cat-class',
      title: 'Cat Class',
      level: 1,
      seq: 1,
      type: 'coding',
      objective: 'Declare a class with __init__ and one method.',
      concept: 'The constructor stores the name on self; the method reads it back when called.',
      statement: `Define class Cat:

- __init__ takes one parameter name and stores it on the object.
- speak() prints exactly: Cat: <name> is ready

Read one word (the cat name) from input, build a Cat, and call speak().

Example: input Simba prints Cat: Simba is ready`,
      inputFormat: 'One word (1-15 chars, no spaces).',
      outputFormat: 'One Cat: line.',
      constraints: 'Name 1-15 chars',
      complexity: 'O(1)',
      starterBody: `name = input()

class Cat:
    def __init__(self, name):
        # TODO: store name on self
        pass

    def speak(self):
        # TODO: print Cat: <name> is ready
        pass

# TODO: build the Cat and call speak()
`,
      examples: [
        { input: 'Simba', output: 'Cat: Simba is ready', explanation: 'The constructor saves Simba; speak() reports it.' },
      ],
      tests: [
        { input: 'Simba', output: 'Cat: Simba is ready', hidden: false },
        { input: 'Manu', output: 'Cat: Manu is ready', hidden: true },
        { input: 'Whiskers', output: 'Cat: Whiskers is ready', hidden: true },
        { input: 'Tiger', output: 'Cat: Tiger is ready', hidden: true },
      ],
      hints: [
        "self.name = name inside __init__ is the whole storage job.",
        'speak() builds its line from self.name - not from any outer variable.',
        'Create the object with c = Cat(name) then call c.speak().',
      ],
      solution: {
        code: `name = input()

class Cat:
    def __init__(self, name):
        self.name = name

    def speak(self):
        print('Cat: ' + self.name + ' is ready')

c = Cat(name)
c.speak()`,
        explanationEn: 'The class carries no data itself; each instance owns its name after __init__ assigns it onto self.',
        explanationHi: 'self.name me naam save; speak() usi se chhapta.',
      },
      edgeCases: [],
      tags: ['oop', 'classes'],
    },
    {
      id: 'py-oop-classes-l1-02-bike-report',
      title: 'Bike Report',
      level: 1,
      seq: 2,
      type: 'coding',
      objective: 'Store two fields of different kinds.',
      concept: 'One __init__ saves a string and an int side by side; the method mixes both into one line.',
      statement: `Define class Bike:

- __init__ takes brand (a word) and kmph (an integer) and stores both.
- report() prints exactly: Bike <brand> runs <kmph> km/h

Read one line containing the brand and the speed, build the Bike, and call report().

Example: input Hero 60 prints Bike Hero runs 60 km/h`,
      inputFormat: 'One line: brand and kmph.',
      outputFormat: 'One Bike line.',
      constraints: 'Brand 1-12 chars; 0 <= kmph <= 200',
      complexity: 'O(1)',
      starterBody: `parts = input().split()

class Bike:
    def __init__(self, brand, kmph):
        # TODO: save both values on self
        pass

    def report(self):
        # TODO: print Bike <brand> runs <kmph> km/h
        pass

# TODO: build the Bike and call report()
`,
      examples: [
        { input: 'Hero 60', output: 'Bike Hero runs 60 km/h', explanation: 'Brand and speed both ride in one constructor call.' },
      ],
      tests: [
        { input: 'Hero 60', output: 'Bike Hero runs 60 km/h', hidden: false },
        { input: 'Splendor 70', output: 'Bike Splendor runs 70 km/h', hidden: true },
        { input: 'KTM 90', output: 'Bike KTM runs 90 km/h', hidden: true },
        { input: 'Jawa 80', output: 'Bike Jawa runs 80 km/h', hidden: true },
      ],
      hints: [
        'parts[0] is the brand; int(parts[1]) is the speed.',
        'Convert the speed to a string when the report glues it in.',
        'One constructor call passes both values in order.',
      ],
      solution: {
        code: `parts = input().split()

class Bike:
    def __init__(self, brand, kmph):
        self.brand = brand
        self.kmph = kmph

    def report(self):
        print('Bike ' + self.brand + ' runs ' + str(self.kmph) + ' km/h')

b = Bike(parts[0], int(parts[1]))
b.report()`,
        explanationEn: 'Two typed fields live together on one object; the report is just a formatted read-back.',
        explanationHi: 'Do fields (brand, kmph), report dono ko jodta.',
      },
      edgeCases: [],
      tags: ['oop', 'classes'],
    },
    {
      id: 'py-oop-classes-l1-03-stamp-counter',
      title: 'Stamp Counter',
      level: 1,
      seq: 3,
      type: 'coding',
      objective: 'Keep a per-object counter that grows on each call.',
      concept: 'The count starts at zero in __init__ and gains one per stamp() call - the object remembers its own history.',
      statement: `Define class Stamp:

- __init__ takes label and starts an internal count at 0.
- stamp() increases the count by one and prints: <label> #<count>

Read one line: a label (one word) and how many stamps k (1-8). Build the Stamp and call stamp() exactly k times.

Example: input Admit 2 prints two lines: Admit #1 then Admit #2`,
      inputFormat: 'One line: label and k.',
      outputFormat: 'k stamp lines.',
      constraints: 'Label 1-10 chars; 1 <= k <= 8',
      complexity: 'O(k)',
      starterBody: `parts = input().split()

class Stamp:
    def __init__(self, label):
        # TODO: save label; start count at 0
        pass

    def stamp(self):
        # TODO: bump count and print <label> #<count>
        pass

# TODO: build the object, then stamp k times
`,
      examples: [
        { input: 'Admit 2', output: 'Admit #1\nAdmit #2', explanation: 'The object counts for itself - no outside tally.' },
      ],
      tests: [
        { input: 'Admit 2', output: 'Admit #1\nAdmit #2', hidden: false },
        { input: 'SOLD 3', output: 'SOLD #1\nSOLD #2\nSOLD #3', hidden: true },
        { input: 'OK 1', output: 'OK #1', hidden: true },
        { input: 'Go 4', output: 'Go #1\nGo #2\nGo #3\nGo #4', hidden: true },
      ],
      hints: [
        'self.count = 0 happens once, in the constructor.',
        'Every stamp() does self.count += 1 BEFORE printing.', 
        'A plain for loop in main runs the method k times.',
      ],
      solution: {
        code: `parts = input().split()

class Stamp:
    def __init__(self, label):
        self.label = label
        self.count = 0

    def stamp(self):
        self.count += 1
        print(self.label + ' #' + str(self.count))

s = Stamp(parts[0])
for _ in range(int(parts[1])):
    s.stamp()`,
        explanationEn: 'State inside the object survives between calls - that persistence is what makes the numbering grow.',
        explanationHi: 'count object ke andar tikta hai; har stamp me badhta.',
      },
      edgeCases: [],
      tags: ['oop', 'state'],
    },
    {
      id: 'py-oop-classes-l1-04-robot-mode',
      title: 'Robot Mode',
      level: 1,
      seq: 4,
      type: 'coding',
      objective: 'Format an id with a prefix letter.',
      concept: 'The object stores its id and mode; the status line glues a capital R onto the id.',
      statement: `Define class Robot:

- __init__ takes rid (a word of digits like 7) and mode (a word) and stores both.
- status() prints exactly: R<rid>: <mode>

Read one line: the robot id and its mode. Build the Robot and call status().

Example: input 7 walk prints R7: walk`,
      inputFormat: 'One line: id and mode.',
      outputFormat: 'One R: line.',
      constraints: 'Id 1-3 digit chars; mode 1-10 chars',
      complexity: 'O(1)',
      starterBody: `parts = input().split()

class Robot:
    def __init__(self, rid, mode):
        # TODO: store both
        pass

    def status(self):
        # TODO: print R<rid>: <mode>
        pass

# TODO: build and call
`,
      examples: [
        { input: '7 walk', output: 'R7: walk', explanation: 'The R prefix concatenates onto the digit word.' },
      ],
      tests: [
        { input: '7 walk', output: 'R7: walk', hidden: false },
        { input: '3 sleep', output: 'R3: sleep', hidden: true },
        { input: '1 idle', output: 'R1: idle', hidden: true },
        { input: '9 charge', output: 'R9: charge', hidden: true },
      ],
      hints: [
        'Keeping rid as a WORD means no int conversion is needed at all.',
        'The line is glitch-free if built as R + rid + colon + space + mode.',
        'One space sits after the colon, before the mode.',
      ],
      solution: {
        code: `parts = input().split()

class Robot:
    def __init__(self, rid, mode):
        self.rid = rid
        self.mode = mode

    def status(self):
        print('R' + self.rid + ': ' + self.mode)

r = Robot(parts[0], parts[1])
r.status()`,
        explanationEn: 'Pure-string fields keep the formatting arithmetic-free; the prefix is ordinary concatenation.',
        explanationHi: 'R + rid + : + mode - seedha jod do.',
      },
      edgeCases: [],
      tags: ['oop', 'formatting'],
    },
    {
      id: 'py-oop-classes-l1-05-circle-circ',
      title: 'Circle Circumference',
      level: 1,
      seq: 5,
      type: 'coding',
      objective: 'Return a computed value from a method.',
      concept: 'The constructor stores the radius; the method computes from it and RETURNS the answer.',
      statement: `Define class Circle (import math for pi):

- __init__ takes radius and stores it.
- circumference() RETURNS 2 * math.pi * radius.

Read one integer radius (1-100). Build the Circle, call circumference(), and print with exactly TWO decimal digits: Circ: <value>

Example: radius 3 gives about 18.8495 - Circ: 18.85`,
      inputFormat: 'One integer r.',
      outputFormat: 'One Circ: line with two decimals.',
      constraints: '1 <= r <= 100',
      complexity: 'O(1)',
      starterBody: `import math

r = int(input())

class Circle:
    def __init__(self, radius):
        # TODO: store radius
        pass

    def circumference(self):
        # TODO: return 2 * math.pi * self.radius
        pass

# TODO: print Circ: with two decimals
`,
      examples: [
        { input: '3', output: 'Circ: 18.85', explanation: '2 times pi times 3, formatted down to two digits.' },
      ],
      tests: [
        { input: '3', output: 'Circ: 18.85', hidden: false },
        { input: '1', output: 'Circ: 6.28', hidden: true },
        { input: '5', output: 'Circ: 31.42', hidden: true },
        { input: '10', output: 'Circ: 62.83', hidden: true },
      ],
      hints: [
        'Grab pi from the math module: math.pi.',
        'The method returns the raw float; the .2f format shapes it at print time.',
        '2 * math.pi * self.radius is one line.',
      ],
      solution: {
        code: `import math

r = int(input())

class Circle:
    def __init__(self, radius):
        self.radius = radius

    def circumference(self):
        return 2 * math.pi * self.radius

c = Circle(r)
print('Circ: ' + f"{c.circumference():.2f}")`,
        explanationEn: 'Methods that return values stay reusable: the class computes, the caller formats.',
        explanationHi: 'Method value lake aata; print me .2f.',
      },
      edgeCases: [],
      tags: ['oop', 'math'],
    },
    {
      id: 'py-oop-classes-l1-06-team-goal',
      title: 'Team Goal',
      level: 1,
      seq: 6,
      type: 'coding',
      objective: 'Mutate a field through a method call.',
      concept: 'score(k) pushes the stored goals up by k; the report reflects the AFTER value.',
      statement: `Define class Team:

- __init__ takes name; goals start at 0.
- score(k) adds k to the goals.
- cheer() prints exactly: Team <name>: <goals>

Read one line: team name (one word) and k (0-10). Build the Team, call score(k) once, then cheer().

Example: input India 3 prints Team India: 3`,
      inputFormat: 'One line: name and k.',
      outputFormat: 'One Team: line.',
      constraints: 'Name 1-12 chars; 0 <= k <= 10',
      complexity: 'O(1)',
      starterBody: `parts = input().split()

class Team:
    def __init__(self, name):
        # TODO: store name; goals start at 0
        pass

    def score(self, k):
        # TODO: add k goals
        pass

    def cheer(self):
        # TODO: print Team <name>: <goals>
        pass

# TODO: build, score once, cheer
`,
      examples: [
        { input: 'India 3', output: 'Team India: 3', explanation: 'Three goals land before the cheer reads them.' },
      ],
      tests: [
        { input: 'India 3', output: 'Team India: 3', hidden: false },
        { input: 'NZ 2', output: 'Team NZ: 2', hidden: true },
        { input: 'Oz 1', output: 'Team Oz: 1', hidden: true },
        { input: 'SA 0', output: 'Team SA: 0', hidden: true },
      ],
      hints: [
        'Order matters: score BEFORE cheer, or the zero shows instead.',
        'Zero goals is still a valid final line.',
        'cheer converts the stored integer with str().',
      ],
      solution: {
        code: `parts = input().split()

class Team:
    def __init__(self, name):
        self.name = name
        self.goals = 0

    def score(self, k):
        self.goals += k

    def cheer(self):
        print('Team ' + self.name + ': ' + str(self.goals))

t = Team(parts[0])
t.score(int(parts[1]))
t.cheer()`,
        explanationEn: 'The object starts clean at zero and reaches its final state only through the methods.',
        explanationHi: 'Goals zero se shuru; score badhata, cheer dikhaata.',
      },
      edgeCases: [],
      tags: ['oop', 'mutation'],
    },
    {
      id: 'py-oop-classes-l1-07-alarm-snooze',
      title: 'Alarm Snoozes',
      level: 1,
      seq: 7,
      type: 'coding',
      objective: 'Let a method advance the object state.',
      concept: 'snooze() moves the hour up by one; ring() reports the CURRENT hour each time it runs.',
      statement: `Define class Alarm:

- __init__ takes hour.
- ring() prints: Ring at <hour>:00
- snooze() adds 1 to the hour.

Read one line: starting hour (0-23) and k (0-5) extra rings. Print the FIRST ring, then k times: snooze once, ring again.

Example: input 8 2 prints Ring at 8:00, Ring at 9:00, Ring at 10:00 (three lines)`,
      inputFormat: 'One line: hour and k.',
      outputFormat: 'One ring line per chime (k + 1 lines).',
      constraints: '0 <= hour <= 23; 0 <= k <= 5 (hour rounds past 23 freely)',
      complexity: 'O(k)',
      starterBody: `parts = input().split()

class Alarm:
    def __init__(self, hour):
        # TODO: store hour
        pass

    def ring(self):
        # TODO: print Ring at <hour>:00
        pass

    def snooze(self):
        # TODO: hour += 1
        pass

# TODO: first ring, then k snooze-ring pairs
`,
      examples: [
        { input: '8 2', output: 'Ring at 8:00\nRing at 9:00\nRing at 10:00', explanation: 'Each snooze nudges the stored hour before the next ring.' },
      ],
      tests: [
        { input: '8 2', output: 'Ring at 8:00\nRing at 9:00\nRing at 10:00', hidden: false },
        { input: '5 1', output: 'Ring at 5:00\nRing at 6:00', hidden: true },
        { input: '11 3', output: 'Ring at 11:00\nRing at 12:00\nRing at 13:00\nRing at 14:00', hidden: true },
        { input: '1 0', output: 'Ring at 1:00', hidden: true },
      ],
      hints: [
        'No wrap-time logic: the number may pass 23 freely (k is tiny).',
        'The loop body is exactly snooze() then ring().',
        'k = 0 means the very first ring is the entire output.',
      ],
      solution: {
        code: `parts = input().split()

class Alarm:
    def __init__(self, hour):
        self.hour = hour

    def ring(self):
        print('Ring at ' + str(self.hour) + ':00')

    def snooze(self):
        self.hour += 1

a = Alarm(int(parts[0]))
k = int(parts[1])
a.ring()
for _ in range(k):
    a.snooze()
    a.ring()`,
        explanationEn: 'One field advances step by step while the reporter re-reads it - the class is a tiny clock.',
        explanationHi: 'snooze ek ghanta aage; ring naya time chhapta.',
      },
      edgeCases: [],
      tags: ['oop', 'state'],
    },
    {
      id: 'py-oop-classes-l1-08-fahrenheit-class',
      title: 'Fahrenheit Object',
      level: 1,
      seq: 8,
      type: 'coding',
      objective: 'Wrap a value and convert through a method.',
      concept: 'The stored Fahrenheit reading feeds the to_c formula; the object holds it, nothing recomputes by hand outside.',
      statement: `Define class Temp:

- __init__ takes the Fahrenheit value f and stores it.
- to_c() RETURNS (f - 32) * 5 / 9.

Read one integer Fahrenheit value (-100 to 300). Build the Temp and print with exactly ONE decimal digit: C: <value>

Example: 212 converts exactly to 100 - C: 100.0`,
      inputFormat: 'One integer (Fahrenheit).',
      outputFormat: 'One C: line with one decimal digit.',
      constraints: '-100 <= f <= 300',
      complexity: 'O(1)',
      starterBody: `f = int(input())

class Temp:
    def __init__(self, f):
        # TODO: store f
        pass

    def to_c(self):
        # TODO: return (self.f - 32) * 5 / 9
        pass

# TODO: print C: with one decimal digit
`,
      examples: [
        { input: '212', output: 'C: 100.0', explanation: 'Boiling point: exactly one hundred on the Celsius side.' },
      ],
      tests: [
        { input: '212', output: 'C: 100.0', hidden: false },
        { input: '32', output: 'C: 0.0', hidden: true },
        { input: '98', output: 'C: 36.7', hidden: true },
        { input: '50', output: 'C: 10.0', hidden: true },
      ],
      hints: [
        'Division makes a float; .1f renders one decimal digit.',
        '98 maps to 36.666... which formats as 36.7.',
        'Freezing 32 maps to a clean 0.0.',
      ],
      solution: {
        code: `f = int(input())

class Temp:
    def __init__(self, f):
        self.f = f

    def to_c(self):
        return (self.f - 32) * 5 / 9

t = Temp(f)
print('C: ' + f"{t.to_c():.1f}")`,
        explanationEn: 'The unit converter hides inside the class; the call site only asks for the answer.',
        explanationHi: 'Class ke andar hi formula; C: print bahar.',
      },
      edgeCases: [],
      tags: ['oop', 'math'],
    },
    {
      id: 'py-oop-classes-l1-09-pin-vault',
      title: 'Pin Vault',
      level: 1,
      seq: 9,
      type: 'coding',
      objective: 'Let a method compare inputs against held state.',
      concept: 'The object keeps the secret private to itself; unlock() alone decides the verdict.',
      statement: `Define class Vault:

- __init__ takes secret (an integer) and stores it.
- unlock(attempt) prints Open when attempt EQUALS the secret, otherwise Locked.

Read one line: the secret and one attempt (both integers). Build the Vault and call unlock once.

Example: input 7 7 prints Open ; input 7 3 prints Locked`,
      inputFormat: 'One line: secret and attempt.',
      outputFormat: 'One line: Open or Locked.',
      constraints: '0 <= secret, attempt <= 9999',
      complexity: 'O(1)',
      starterBody: `parts = input().split()

class Vault:
    def __init__(self, secret):
        # TODO: store secret
        pass

    def unlock(self, attempt):
        # TODO: compare and print the verdict
        pass

# TODO: build the vault, then try the attempt
`,
      examples: [
        { input: '7 7', output: 'Open', explanation: 'Match means the door gives way.' },
      ],
      tests: [
        { input: '7 7', output: 'Open', hidden: false },
        { input: '7 3', output: 'Locked', hidden: true },
        { input: '12 12', output: 'Open', hidden: true },
        { input: '99 1', output: 'Locked', hidden: true },
      ],
      hints: [
        'The comparison happens INSIDE the method using self.secret.',
        'Exactly one of the two prints runs per call.',
        'No second attempt exists - one unlock call only.',
      ],
      solution: {
        code: `parts = input().split()

class Vault:
    def __init__(self, secret):
        self.secret = secret

    def unlock(self, attempt):
        if attempt == self.secret:
            print('Open')
        else:
            print('Locked')

v = Vault(int(parts[0]))
v.unlock(int(parts[1]))`,
        explanationEn: 'Encapsulation in miniature: the secret lives only on the object and travels nowhere else.',
        explanationHi: 'Secret object ke paas hai hi; match par Open.',
      },
      edgeCases: [],
      tags: ['oop', 'comparison'],
    },
    {
      id: 'py-oop-classes-l1-10-cake-blow',
      title: 'Cake Candles Clamp',
      level: 1,
      seq: 10,
      type: 'coding',
      objective: 'Reduce a field with a floor of zero.',
      concept: 'max(0, candles - blown) clamps the number so over-blowing can never make it negative.',
      statement: `Define class Cake:

- __init__ takes candles and stores it.
- blow(n) reduces candles by n but NEVER below zero (clamp with max).
- state() prints Gone when candles hit 0, otherwise Left: <candles>.

Read one line: starting candles (0-50) and blown k (0-50). Build the Cake, blow once, then state().

Example: input 5 2 prints Left: 3 ; input 3 4 still prints Gone (never negative)`,
      inputFormat: 'One line: candles and k.',
      outputFormat: 'One line: Gone or Left:.',
      constraints: '0 <= candles, k <= 50',
      complexity: 'O(1)',
      starterBody: `parts = input().split()

class Cake:
    def __init__(self, candles):
        # TODO: store candles
        pass

    def blow(self, n):
        # TODO: reduce with a zero floor
        pass

    def state(self):
        # TODO: Gone at zero, else Left: <candles>
        pass

# TODO: build, blow, state
`,
      examples: [
        { input: '5 2', output: 'Left: 3', explanation: 'Two of five candles vanish.' },
      ],
      tests: [
        { input: '5 2', output: 'Left: 3', hidden: false },
        { input: '5 5', output: 'Gone', hidden: true },
        { input: '3 4', output: 'Gone', hidden: true },
        { input: '0 0', output: 'Gone', hidden: true },
      ],
      hints: [
        'self.candles = max(0, self.candles - n) is the entire blow body.',
        'Blowing MORE than available still ends at exactly zero.',
        'A cake starting at zero is already Gone.',
      ],
      solution: {
        code: `parts = input().split()

class Cake:
    def __init__(self, candles):
        self.candles = candles

    def blow(self, n):
        self.candles = max(0, self.candles - n)

    def state(self):
        if self.candles == 0:
            print('Gone')
        else:
            print('Left: ' + str(self.candles))

c = Cake(int(parts[0]))
c.blow(int(parts[1]))
c.state()`,
        explanationEn: 'The clamp hides inside the mutator, so every outside caller gets a safe reduction for free.',
        explanationHi: 'max(0, ...) niche zero se neeche nahi jaane deta.',
      },
      edgeCases: [],
      tags: ['oop', 'mutation'],
    },
    {
      id: 'py-oop-classes-l2-01-chain-fluent',
      title: 'Fluent Chain',
      level: 2,
      seq: 11,
      type: 'coding',
      objective: 'Chain method calls by returning self.',
      concept: 'When a method returns self, calls glue into one chain: object.add(x).mul(2).add(b).',
      statement: `Define class Chain with a total that starts at 0:

- add(x) adds x to the total and RETURNS self.
- mul(k) multiplies the total by k and RETURNS self.

Read two integers a and b (each -50 to 50). Run this EXACT chain on one fresh object: add(a), then mul(2), then add(b). Print: Val: <total>

Example: a=3, b=5 gives 0+3=3, 3*2=6, 6+5=11 - Val: 11`,
      inputFormat: 'One line: a and b.',
      outputFormat: 'One Val: line.',
      constraints: '-50 <= a, b <= 50',
      complexity: 'O(1)',
      starterBody: `a, b = map(int, input().split())

class Chain:
    def __init__(self):
        # TODO: total starts at 0
        pass

    def add(self, x):
        # TODO: add x, return self
        pass

    def mul(self, k):
        # TODO: multiply by k, return self
        pass

# TODO: chain add(a).mul(2).add(b) then print Val:
`,
      examples: [
        { input: '3 5', output: 'Val: 11', explanation: 'The single chained statement runs all three steps in order.' },
      ],
      tests: [
        { input: '3 5', output: 'Val: 11', hidden: false },
        { input: '1 1', output: 'Val: 3', hidden: true },
        { input: '4 0', output: 'Val: 8', hidden: true },
        { input: '10 -6', output: 'Val: 14', hidden: true },
      ],
      hints: [
        'return self is what lets the NEXT call ride on the result.',
        'Order is fixed: add first, then doubling, then the second add.',
        'The total lives on the object; read it once at the end.',
      ],
      solution: {
        code: `a, b = map(int, input().split())

class Chain:
    def __init__(self):
        self.total = 0

    def add(self, x):
        self.total += x
        return self

    def mul(self, k):
        self.total *= k
        return self

c = Chain()
c.add(a).mul(2).add(b)
print('Val: ' + str(c.total))`,
        explanationEn: 'Fluent interfaces come free in Python: self handed back is the handle for the next call.',
        explanationHi: 'return self se chain judti rehti hai; aakhir me total.',
      },
      edgeCases: [],
      tags: ['oop', 'chaining'],
    },
    {
      id: 'py-oop-classes-l2-02-money-str',
      title: 'Money With __str__',
      level: 2,
      seq: 12,
      type: 'coding',
      objective: 'Print an object directly by defining __str__.',
      concept: 'When print(m) runs, Python asks m.__str__() for the text - define it once, print anywhere.',
      statement: `Define class Money:

- __init__ takes rupees (int) and paise (int 0-99) and stores both.
- __str__ RETURNS exactly: Rs. <rupees>.<two-digit paise>

Read one line: rupees and paise. Build the Money and print the OBJECT ITSELF with print(m) - no manual string building outside the class.

Example: input 5 50 prints Rs. 5.50 ; paise 5 shows as 05`,
      inputFormat: 'One line: rupees and paise.',
      outputFormat: 'One Rs. line.',
      constraints: '0 <= rupees <= 100000; 0 <= paise <= 99',
      complexity: 'O(1)',
      starterBody: `parts = input().split()

class Money:
    def __init__(self, rupees, paise):
        # TODO: store both
        pass

    def __str__(self):
        # TODO: return Rs. <r>.<paise as two digits>
        pass

# TODO: build and print(m)
`,
      examples: [
        { input: '5 50', output: 'Rs. 5.50', explanation: 'print(m) reaches into __str__ automatically.' },
      ],
      tests: [
        { input: '5 50', output: 'Rs. 5.50', hidden: false },
        { input: '12 5', output: 'Rs. 12.05', hidden: true },
        { input: '0 99', output: 'Rs. 0.99', hidden: true },
        { input: '100 0', output: 'Rs. 100.00', hidden: true },
      ],
      hints: [
        'The dunder is named __str__ and takes ONLY self.',
        'Format the paise with a width-two, zero-filled template like f"{self.paise:02d}".',
        'print(m) alone produces the whole line - that is the point of the dunder.',
      ],
      solution: {
        code: `parts = input().split()

class Money:
    def __init__(self, rupees, paise):
        self.rupees = rupees
        self.paise = paise

    def __str__(self):
        return 'Rs. ' + str(self.rupees) + '.' + f"{self.paise:02d}"

m = Money(int(parts[0]), int(parts[1]))
print(m)`,
        explanationEn: '__str__ is the class-run presentation layer: one definition serves every future print of that type.',
        explanationHi: '__str__ kuch aisa: print(m) khud use dhoondta.',
      },
      edgeCases: [],
      tags: ['oop', 'dunder'],
    },
    {
      id: 'py-oop-classes-l2-03-bag-items',
      title: 'Bag Of Items',
      level: 2,
      seq: 13,
      type: 'coding',
      objective: 'Grow a list the object owns.',
      concept: 'The list attribute starts empty in __init__; add() appends to THIS bag only.',
      statement: `Define class Bag:

- __init__ starts an empty items list.
- add(w) appends one word.
- show() prints: Bag: <items space-joined>

Read line 1: n (1-8). Read line 2: n words. Build ONE Bag, add every word in order, then show().

Example: n=3 with apple dog cat prints Bag: apple dog cat`,
      inputFormat: 'Line 1: n. Line 2: n words.',
      outputFormat: 'One Bag: line.',
      constraints: '1 to 8 words (no spaces in words)',
      complexity: 'O(n)',
      starterBody: `n = int(input())
words = input().split()

class Bag:
    def __init__(self):
        # TODO: items = []
        pass

    def add(self, w):
        # TODO: append the word
        pass

    def show(self):
        # TODO: print Bag: joined
        pass

# TODO: build, add all, show
`,
      examples: [
        { input: '3\napple dog cat', output: 'Bag: apple dog cat', explanation: 'Input order is the bag order.' },
      ],
      tests: [
        { input: '3\napple dog cat', output: 'Bag: apple dog cat', hidden: false },
        { input: '1\nkiwi', output: 'Bag: kiwi', hidden: true },
        { input: '4\na b c d', output: 'Bag: a b c d', hidden: true },
        { input: '2\nsun moon', output: 'Bag: sun moon', hidden: true },
      ],
      hints: [
        'The empty list begins INSIDE __init__, not outside the class.',
        'One clean loop in main feeds every word through add().',
        'A space join renders the stored list when show() runs.',
      ],
      solution: {
        code: `n = int(input())
words = input().split()

class Bag:
    def __init__(self):
        self.items = []

    def add(self, w):
        self.items.append(w)

    def show(self):
        print('Bag: ' + ' '.join(self.items))

b = Bag()
for w in words:
    b.add(w)
b.show()`,
        explanationEn: 'Object-owned collections grow exactly where the object puts them; methods are the only door.',
        explanationHi: 'List object ke andar; add se badhta, show se dikhta.',
      },
      edgeCases: [],
      tags: ['oop', 'lists'],
    },
    {
      id: 'py-oop-classes-l2-04-tolerance-compare',
      title: 'Tolerance Compare',
      level: 2,
      seq: 14,
      type: 'coding',
      objective: 'Pass one OBJECT into another method.',
      concept: 'Nothing special in the signature: method diff(self, other) reads BOTH objects fields.',
      statement: `Define class Therm:

- __init__ takes one Celsius reading and stores it.
- diff(other) RETURNS the absolute gap between the two readings: abs(self.c - other.c)

Read two integer readings a and b on one line. Build two Thermo objects, get d = t1.diff(t2), then print:
- Same  (when d is at most 1)
- Apart: <d>  (otherwise)

Example: 21 22 differ by 1 - Same ; 20 22 prints Apart: 2`,
      inputFormat: 'One line: a and b.',
      outputFormat: 'One line: Same or Apart:.',
      constraints: '-100 <= a, b <= 100',
      complexity: 'O(1)',
      starterBody: `a, b = map(int, input().split())

class Therm:
    def __init__(self, c):
        # TODO: store the reading
        pass

    def diff(self, other):
        # TODO: return abs(self.c - other.c)
        pass

# TODO: two objects, d = t1.diff(t2), print the verdict
`,
      examples: [
        { input: '21 22', output: 'Same', explanation: 'Within one degree counts as agreement.' },
      ],
      tests: [
        { input: '21 22', output: 'Same', hidden: false },
        { input: '20 20', output: 'Same', hidden: true },
        { input: '20 22', output: 'Apart: 2', hidden: true },
        { input: '5 9', output: 'Apart: 4', hidden: true },
      ],
      hints: [
        'other is a REAL object: use other.c just like self.c.',
        'abs() handles the direction so 5 vs 9 and 9 vs 5 match.',
        'The Same rule includes exactly-one-degree gaps.',
      ],
      solution: {
        code: `a, b = map(int, input().split())

class Therm:
    def __init__(self, c):
        self.c = c

    def diff(self, other):
        return abs(self.c - other.c)

t1 = Therm(a)
t2 = Therm(b)
d = t1.diff(t2)
if d <= 1:
    print('Same')
else:
    print('Apart: ' + str(d))`,
        explanationEn: 'Objects talk to objects through their public fields; the method body stays symmetric.',
        explanationHi: 'Ek method do object padhta: self aur other.',
      },
      edgeCases: [],
      tags: ['oop', 'comparison'],
    },
    {
      id: 'py-oop-classes-l2-05-video-trend',
      title: 'Video Trend',
      level: 2,
      seq: 15,
      type: 'coding',
      objective: 'Branch on the state the object reached.',
      concept: 'The method reads the SAME field it has been mutating - state decides the verdict.',
      statement: `Define class Video:

- __init__ starts views at 0.
- watch() adds one view.
- trend() RETURNS Hot when views reached 10 or more, else Cold.

Read one integer k (0-50). Build the Video and call watch() k times. Then print two lines:
Views: <views>
Trend: Hot|Cold

Example: k=10 prints Views: 10 then Trend: Hot`,
      inputFormat: 'One integer k.',
      outputFormat: 'Two lines: Views: then Trend:.',
      constraints: '0 <= k <= 50',
      complexity: 'O(k)',
      starterBody: `k = int(input())

class Video:
    def __init__(self):
        # TODO: views start at 0
        pass

    def watch(self):
        # TODO: one more view
        pass

    def trend(self):
        # TODO: Hot at 10+, else Cold
        pass

# TODO: watch k times, print Views: and Trend:
`,
      examples: [
        { input: '10', output: 'Views: 10\nTrend: Hot', explanation: 'Ten watches cross the hot line exactly.' },
      ],
      tests: [
        { input: '10', output: 'Views: 10\nTrend: Hot', hidden: false },
        { input: '9', output: 'Views: 9\nTrend: Cold', hidden: true },
        { input: '0', output: 'Views: 0\nTrend: Cold', hidden: true },
        { input: '25', output: 'Views: 25\nTrend: Hot', hidden: true },
      ],
      hints: [
        'The boundary sits AT ten: ten views are already Hot.',
        'Loops calling a zero-argument method fit this perfectly.',
        'Both report lines come AFTER all the watching is done.',
      ],
      solution: {
        code: `k = int(input())

class Video:
    def __init__(self):
        self.views = 0

    def watch(self):
        self.views += 1

    def trend(self):
        if self.views >= 10:
            return 'Hot'
        return 'Cold'

v = Video()
for _ in range(k):
    v.watch()
print('Views: ' + str(v.views))
print('Trend: ' + v.trend())`,
        explanationEn: 'The trend method is a pure read of accumulated behavior - no extra parameters needed.',
        explanationHi: 'Views badhte gaye; 10 par Hot warna Cold.',
      },
      edgeCases: [],
      tags: ['oop', 'state'],
    },
    {
      id: 'py-oop-classes-l2-06-box-compare',
      title: 'Box Volume Duel',
      level: 2,
      seq: 16,
      type: 'coding',
      objective: 'Compare two instances of the same class.',
      concept: 'One class, two independently built objects - each computes its own volume.',
      statement: `Define class Box:

- __init__ takes w, h, d and stores all three.
- volume() RETURNS w * h * d.

Read TWO lines, each with three integers (the two boxes). Build both, compute both volumes, and print:
- Same  (equal volumes)
- Bigger: <larger volume>  (otherwise)

Example: box (2 3 4)=24 vs (1 9 3)=27 gives Bigger: 27`,
      inputFormat: 'Line 1: w1 h1 d1. Line 2: w2 h2 d2.',
      outputFormat: 'One line: Same or Bigger:.',
      constraints: '1 <= dim <= 20',
      complexity: 'O(1)',
      starterBody: `parts1 = input().split()
parts2 = input().split()

class Box:
    def __init__(self, w, h, d):
        # TODO: store all three
        pass

    def volume(self):
        # TODO: return the product
        pass

# TODO: build both boxes, compare volumes, print the verdict
`,
      examples: [
        { input: '2 3 4\n1 9 3', output: 'Bigger: 27', explanation: '24 against 27 - the second box wins.' },
      ],
      tests: [
        { input: '2 3 4\n1 9 3', output: 'Bigger: 27', hidden: false },
        { input: '2 2 2\n2 2 2', output: 'Same', hidden: true },
        { input: '5 1 1\n2 2 2', output: 'Bigger: 8', hidden: true },
        { input: '1 1 10\n2 5 1', output: 'Same', hidden: true },
      ],
      hints: [
        'Build the class ONCE but call the constructor twice.',
        'max(v1, v2) picks the winner in one call.',
        'Equal volumes fall into the Same branch.',
      ],
      solution: {
        code: `parts1 = input().split()
parts2 = input().split()

class Box:
    def __init__(self, w, h, d):
        self.w = w
        self.h = h
        self.d = d

    def volume(self):
        return self.w * self.h * self.d

b1 = Box(int(parts1[0]), int(parts1[1]), int(parts1[2]))
b2 = Box(int(parts2[0]), int(parts2[1]), int(parts2[2]))
v1 = b1.volume()
v2 = b2.volume()
if v1 == v2:
    print('Same')
else:
    print('Bigger: ' + str(max(v1, v2)))`,
        explanationEn: 'Independent instances prove class definitions are templates: the same code, two private states.',
        explanationHi: 'Ek class, do object; volume alag-alag nikaale.',
      },
      edgeCases: [],
      tags: ['oop', 'comparison'],
    },
    {
      id: 'py-oop-classes-l2-07-fee-default',
      title: 'Class-Attribute Fee',
      level: 2,
      seq: 17,
      type: 'coding',
      objective: 'Share one value across ALL instances.',
      concept: 'A class attribute sits inside the class body (outside __init__) and is shared by every object built from it.',
      statement: `Define class Fee:

- A CLASS ATTRIBUTE rate = 0.05 lives in the class body (not inside __init__).
- __init__ takes hours and stores it.
- bill() RETURNS self.hours * Fee.rate.

Read one integer hours (0-200). Build the Fee and print with exactly TWO decimal digits: Fee: <bill>

Example: hours 10 gives 10 * 0.05 = 0.50 - Fee: 0.50`,
      inputFormat: 'One integer hours.',
      outputFormat: 'One Fee: line with two decimals.',
      constraints: '0 <= hours <= 200',
      complexity: 'O(1)',
      starterBody: `hours = int(input())

class Fee:
    # TODO: class attribute rate = 0.05
    def __init__(self, hours):
        # TODO: store hours
        pass

    def bill(self):
        # TODO: return self.hours * Fee.rate
        pass

# TODO: print Fee: with two decimals
`,
      examples: [
        { input: '10', output: 'Fee: 0.50', explanation: 'Ten hours at the shared five-paise-per-hour rate.' },
      ],
      tests: [
        { input: '10', output: 'Fee: 0.50', hidden: false },
        { input: '3', output: 'Fee: 0.15', hidden: true },
        { input: '40', output: 'Fee: 2.00', hidden: true },
        { input: '7', output: 'Fee: 0.35', hidden: true },
      ],
      hints: [
        'The rate line sits at the class-body level, aligned with def - NOT inside a method.',
        'Read it through the class name: Fee.rate.',
        'The .2f format keeps two digits even for whole outputs like 2.00.',
      ],
      solution: {
        code: `hours = int(input())

class Fee:
    rate = 0.05

    def __init__(self, hours):
        self.hours = hours

    def bill(self):
        return self.hours * Fee.rate

f = Fee(hours)
print('Fee: ' + f"{f.bill():.2f}")`,
        explanationEn: 'Class-level attributes are constants for the whole family of instances; one edit updates every object.',
        explanationHi: 'rate class ke level ka; sab objects wahi use karte.',
      },
      edgeCases: [],
      tags: ['oop', 'class-attribute'],
    },
    {
      id: 'py-oop-classes-l2-08-gate-toggle',
      title: 'Gate Toggles',
      level: 2,
      seq: 18,
      type: 'coding',
      objective: 'Flip a boolean field repeatedly.',
      concept: 'not is_open swaps the stored truth value; even flips cancel, odd flips decide.',
      statement: `Define class Gate:

- __init__ leaves the gate CLOSED (is_open starts False).
- toggle() flips the stored state once.

Read one integer k (0-50). Build the Gate, call toggle() k times, then print Open when the gate ended open, else Closed.

Example: k=1 ends open (Open); k=2 returns to closed (Closed)`,
      inputFormat: 'One integer k.',
      outputFormat: 'One line: Open or Closed.',
      constraints: '0 <= k <= 50',
      complexity: 'O(k)',
      starterBody: `k = int(input())

class Gate:
    def __init__(self):
        # TODO: is_open starts False
        pass

    def toggle(self):
        # TODO: flip the boolean
        pass

# TODO: toggle k times, print the final state
`,
      examples: [
        { input: '1', output: 'Open', explanation: 'One flip on a closed gate opens it.' },
      ],
      tests: [
        { input: '1', output: 'Open', hidden: false },
        { input: '2', output: 'Closed', hidden: true },
        { input: '0', output: 'Closed', hidden: true },
        { input: '7', output: 'Open', hidden: true },
      ],
      hints: [
        'self.is_open = not self.is_open is the whole toggle body.',
        'Closed start plus an even number of flips stays Closed.',
        'Zero flips never leaves the starting state.',
      ],
      solution: {
        code: `k = int(input())

class Gate:
    def __init__(self):
        self.is_open = False

    def toggle(self):
        self.is_open = not self.is_open

g = Gate()
for _ in range(k):
    g.toggle()
if g.is_open:
    print('Open')
else:
    print('Closed')`,
        explanationEn: 'Boolean state is the cleanest object field: the flip method and the read-back need nothing else.',
        explanationHi: 'not se ulat-te jao; sam tere par Closed, visham par Open.',
      },
      edgeCases: [],
      tags: ['oop', 'state'],
    },
    {
      id: 'py-oop-classes-l2-09-lamp-clamp',
      title: 'Lamp Brightness Clamp',
      level: 2,
      seq: 19,
      type: 'coding',
      objective: 'Clamp a field at BOTH ends through methods.',
      concept: 'bright() caps at 100, dim() floors at 0 - two mutators, one bounded field.',
      statement: `Define class Lamp:

- __init__ takes the starting brightness (an integer).
- bright(x) raises the brightness by x but NEVER above 100.
- dim(x) lowers it by x but NEVER below 0.

Read three integers on one line: start (0-100), raise amount a (0-200), lower amount d (0-200). Build the Lamp, call bright(a), then dim(d), then print: Bri: <v>

Example: start 50, bright 30, dim 20 ends at 60 - Bri: 60`,
      inputFormat: 'One line: start, a, d.',
      outputFormat: 'One Bri: line.',
      constraints: '0 <= start <= 100; 0 <= a, d <= 200',
      complexity: 'O(1)',
      starterBody: `parts = input().split()

class Lamp:
    def __init__(self, v):
        # TODO: store start
        pass

    def bright(self, x):
        # TODO: raise with a 100 ceiling
        pass

    def dim(self, x):
        # TODO: lower with a 0 floor
        pass

# TODO: build, bright, dim, print Bri:
`,
      examples: [
        { input: '50 30 20', output: 'Bri: 60', explanation: 'Up to 80, then down to 60 - no clamp hit.' },
      ],
      tests: [
        { input: '50 30 20', output: 'Bri: 60', hidden: false },
        { input: '50 60 20', output: 'Bri: 80', hidden: true },
        { input: '50 20 60', output: 'Bri: 10', hidden: true },
        { input: '50 60 60', output: 'Bri: 40', hidden: true },
      ],
      hints: [
        'Use min(100, ...) in bright and max(0, ...) in dim.',
        'Fifty plus sixty hits the ceiling; the dim STILL applies afterward.',
        'Both clamps share the same one-line shape with different bounds.',
      ],
      solution: {
        code: `parts = input().split()

class Lamp:
    def __init__(self, v):
        self.v = v

    def bright(self, x):
        self.v = min(100, self.v + x)

    def dim(self, x):
        self.v = max(0, self.v - x)

l = Lamp(int(parts[0]))
l.bright(int(parts[1]))
l.dim(int(parts[2]))
print('Bri: ' + str(l.v))`,
        explanationEn: 'Bounded attributes keep themselves legal no matter what the callers demand.',
        explanationHi: 'min/max dono taraf ki seema pakde.',
      },
      edgeCases: [],
      tags: ['oop', 'mutation'],
    },
    {
      id: 'py-oop-classes-l3-01-dunder-add',
      title: 'Adding Two Points With +',
      level: 3,
      seq: 20,
      type: 'coding',
      objective: 'Teach the + operator to your class.',
      concept: '__add__ lets p1 + p2 return a brand-new object built from the pair.',
      statement: `Define class Poi:

- __init__ takes x and y and stores both.
- __add__(self, other) RETURNS a NEW Poi whose x is self.x + other.x and y is self.y + other.y.
- coords() RETURNS the text (x, y) with a comma and one space inside.

Read two lines: x1 y1 and x2 y2. Build both points, compute p3 = p1 + p2 with the OPERATOR, then print: Sum: (x, y)

Example: (1 2) + (3 4) prints Sum: (4, 6)`,
      inputFormat: 'Line 1: x1 y1. Line 2: x2 y2.',
      outputFormat: 'One Sum: line with the joined point.',
      constraints: '-100 <= coords <= 100',
      complexity: 'O(1)',
      starterBody: `x1, y1 = map(int, input().split())
x2, y2 = map(int, input().split())

class Poi:
    def __init__(self, x, y):
        # TODO: store both
        pass

    def __add__(self, other):
        # TODO: return a NEW Poi of the sums
        pass

    def coords(self):
        # TODO: return (x, y) text
        pass

# TODO: p3 = p1 + p2, print Sum: <coords>
`,
      examples: [
        { input: '1 2\n3 4', output: 'Sum: (4, 6)', explanation: 'The plus sign silently calls __add__.' },
      ],
      tests: [
        { input: '1 2\n3 4', output: 'Sum: (4, 6)', hidden: false },
        { input: '0 0\n0 0', output: 'Sum: (0, 0)', hidden: true },
        { input: '5 5\n-2 2', output: 'Sum: (3, 7)', hidden: true },
        { input: '10 10\n1 1', output: 'Sum: (11, 11)', hidden: true },
      ],
      hints: [
        '__add__ must CONSTRUCT and return a new Poi - never modify self.',
        'Before and after the numbers there are ROUND brackets: (x, y).',
        'Exactly one space follows the comma in the coords text.',
      ],
      solution: {
        code: `x1, y1 = map(int, input().split())
x2, y2 = map(int, input().split())

class Poi:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __add__(self, other):
        return Poi(self.x + other.x, self.y + other.y)

    def coords(self):
        return '(' + str(self.x) + ', ' + str(self.y) + ')'

p1 = Poi(x1, y1)
p2 = Poi(x2, y2)
p3 = p1 + p2
print('Sum: ' + p3.coords())`,
        explanationEn: 'Operator overloading by __add__ keeps the math look natural while the class does the real work.',
        explanationHi: '__add__ se + naya Poi bana ke deta; overloading hi yeh.',
      },
      edgeCases: [],
      tags: ['oop', 'dunder'],
    },
    {
      id: 'py-oop-classes-l3-02-pool-total',
      title: 'Pooled Wallets',
      level: 3,
      seq: 21,
      type: 'coding',
      objective: 'Accumulate through a class attribute.',
      concept: 'Every __init__ nudges the SHARED class attribute - instances add into one common pot.',
      statement: `Define class Wallet:

- A class attribute pool starts at 0 (in the class body).
- __init__ takes name and balance, stores BOTH on the instance, and adds balance to Wallet.pool.

Read line 1: k (1-10). Then k lines: name (one word) and balance (0-10000). Build one Wallet per line, then print: Pool: <Wallet.pool>

Example: ann 500 and bob 750 pool to 1250 - Pool: 1250`,
      inputFormat: 'Line 1: k. Then k lines: name balance.',
      outputFormat: 'One Pool: line.',
      constraints: '1 <= k <= 10; 0 <= balance <= 10000',
      complexity: 'O(k)',
      starterBody: `k = int(input())

class Wallet:
    # TODO: pool = 0 in the class body
    def __init__(self, name, balance):
        # TODO: store name/balance, add balance to Wallet.pool
        pass

# TODO: build k wallets, then print Pool: <Wallet.pool>
`,
      examples: [
        { input: '2\nann 500\nbob 750', output: 'Pool: 1250', explanation: 'Two constructions, one shared pot.' },
      ],
      tests: [
        { input: '2\nann 500\nbob 750', output: 'Pool: 1250', hidden: false },
        { input: '1\nx 300', output: 'Pool: 300', hidden: true },
        { input: '3\na 10\nb 20\nc 30', output: 'Pool: 60', hidden: true },
        { input: '2\np 0\nq 0', output: 'Pool: 0', hidden: true },
      ],
      hints: [
        'The increment happens in __init__ - merely BUILDING a wallet raises the pool.',
        'Instance storage (self.name, self.balance) and the class pot are separate jobs.',
        'Read the final answer from the class itself: Wallet.pool.',
      ],
      solution: {
        code: `k = int(input())

class Wallet:
    pool = 0

    def __init__(self, name, balance):
        self.name = name
        self.balance = balance
        Wallet.pool += balance

for _ in range(k):
    parts = input().split()
    Wallet(parts[0], int(parts[1]))
print('Pool: ' + str(Wallet.pool))`,
        explanationEn: 'Class attributes act as club accounts: every construction makes its deposit while keeping private state too.',
        explanationHi: 'Wallet.pool sab mein common; har banaavat jod deti.',
      },
      edgeCases: [],
      tags: ['oop', 'class-attribute'],
    },
    {
      id: 'py-oop-classes-l3-03-guarded-vault',
      title: 'Guarded Vault Rules',
      level: 3,
      seq: 22,
      type: 'coding',
      objective: 'Enforce rules inside mutators and count violations.',
      concept: 'Deposits are bounded 1..1000 and withdrawals 1..balance; illegal calls never move the balance, only the fault counter.',
      statement: `Define class Vault with fields bal (starting balance) and faults (starting 0):

- dep(x): if x is between 1 and 1000 (inclusive) add it to bal; else count one fault.
- wd(x): if x is between 1 and the CURRENT balance (inclusive) subtract it; else count one fault.

Input: line 1 the starting balance (0-10000); line 2 the number of operations m (1-20); then m lines each either dep <x> or wd <x>. Run them in order, then print two lines:
Bal: <final balance>
Faults: <count>

Example: start 100, ops dep 200 / wd 50 / wd 9999 gives Bal: 250 then Faults: 1`,
      inputFormat: 'Line 1: start. Line 2: m. Then m operation lines.',
      outputFormat: 'Two lines: Bal: then Faults:.',
      constraints: '1 <= m <= 20; amounts 0-99999',
      complexity: 'O(m)',
      starterBody: `start = int(input())
m = int(input())

class Vault:
    def __init__(self, start):
        # TODO: bal and faults
        pass

    def dep(self, x):
        # TODO: guard 1..1000, else fault
        pass

    def wd(self, x):
        # TODO: guard 1..bal, else fault
        pass

# TODO: run the m ops, print Bal: and Faults:
`,
      examples: [
        { input: '100\n3\ndep 200\nwd 50\nwd 9999', output: 'Bal: 250\nFaults: 1', explanation: 'The giant withdrawal bounced once; the rest went through.' },
      ],
      tests: [
        { input: '100\n3\ndep 200\nwd 50\nwd 9999', output: 'Bal: 250\nFaults: 1', hidden: false },
        { input: '50\n2\ndep 150\nwd 75', output: 'Bal: 125\nFaults: 0', hidden: true },
        { input: '10\n3\nwd 20\ndep -1\nwd 10', output: 'Bal: 0\nFaults: 2', hidden: true },
        { input: '100\n2\ndep 0\ndep 1000', output: 'Bal: 1100\nFaults: 1', hidden: true },
      ],
      hints: [
        'A zero deposit is STILL a fault - the legal band starts at one.',
        'Withdrawals may never exceed the balance AT THAT MOMENT.',
        'Faults only count; balance and faults are independent.',
      ],
      solution: {
        code: `start = int(input())
m = int(input())

class Vault:
    def __init__(self, start):
        self.bal = start
        self.faults = 0

    def dep(self, x):
        if 1 <= x <= 1000:
            self.bal += x
        else:
            self.faults += 1

    def wd(self, x):
        if 1 <= x <= self.bal:
            self.bal -= x
        else:
            self.faults += 1

v = Vault(start)
for _ in range(m):
    parts = input().split()
    if parts[0] == 'dep':
        v.dep(int(parts[1]))
    else:
        v.wd(int(parts[1]))
print('Bal: ' + str(v.bal))
print('Faults: ' + str(v.faults))`,
        explanationEn: 'Validation lives inside the methods, so the balance is untouchable by any illegal path.',
        explanationHi: 'Guards method ke andar; galat call fault count.',
      },
      edgeCases: [],
      tags: ['oop', 'encapsulation'],
    },
    {
      id: 'py-oop-classes-l3-04-car-composition',
      title: 'Car With An Engine',
      level: 3,
      seq: 23,
      type: 'coding',
      objective: 'Compose one object inside another.',
      concept: 'The Car holds an Engine OBJECT; the report reaches through TWO dots to its hp field.',
      statement: `Define TWO classes:

- class Engine: __init__ takes hp and stores it.
- class Car: __init__ takes model and an engine OBJECT, storing both; run() prints exactly: Car <model> roars with <engine.hp> hp

Read one line: the model word and the hp (integer). Build the Engine FIRST, hand it to the Car constructor, then call run().

Example: input Thar 120 prints Car Thar roars with 120 hp`,
      inputFormat: 'One line: model and hp.',
      outputFormat: 'One Car line.',
      constraints: 'Model 1-12 chars; 1 <= hp <= 2000',
      complexity: 'O(1)',
      starterBody: `parts = input().split()

class Engine:
    def __init__(self, hp):
        # TODO: store hp
        pass

class Car:
    def __init__(self, model, engine):
        # TODO: store both
        pass

    def run(self):
        # TODO: print Car <model> roars with <hp> hp
        pass

# TODO: engine first, then Car, then run()
`,
      examples: [
        { input: 'Thar 120', output: 'Car Thar roars with 120 hp', explanation: 'The car never stores the number raw - it keeps the whole engine.' },
      ],
      tests: [
        { input: 'Thar 120', output: 'Car Thar roars with 120 hp', hidden: false },
        { input: 'Swift 90', output: 'Car Swift roars with 90 hp', hidden: true },
        { input: 'Bolero 80', output: 'Car Bolero roars with 80 hp', hidden: true },
        { input: 'Sedan 150', output: 'Car Sedan roars with 150 hp', hidden: true },
      ],
      hints: [
        'Two dots walk the chain: self.engine.hp.',
        'Create the Engine in its OWN statement before the Car line.',
        'str() wraps the hp integer for the print join.',
      ],
      solution: {
        code: `parts = input().split()

class Engine:
    def __init__(self, hp):
        self.hp = hp

class Car:
    def __init__(self, model, engine):
        self.model = model
        self.engine = engine

    def run(self):
        print('Car ' + self.model + ' roars with ' + str(self.engine.hp) + ' hp')

eng = Engine(int(parts[1]))
car = Car(parts[0], eng)
car.run()`,
        explanationEn: 'Composition mirrors reality: whole parts ride inside wholes, and fields are reached one hop at a time.',
        explanationHi: 'Engine pehle bana, Car me daala; engine.hp se kaam.',
      },
      edgeCases: [],
      tags: ['oop', 'composition'],
    },
    {
      id: 'py-oop-classes-l3-05-override-speak',
      title: 'Overriding The Voice',
      level: 3,
      seq: 24,
      type: 'coding',
      objective: 'Let subclasses replace a base method.',
      concept: 'Dog(Animal) and Cat(Animal) inherit everything, but each defines its OWN speak() - the child wins.',
      statement: `Define a tiny hierarchy:

- class Animal: speak() returns the text ... (three dots)
- class Dog(Animal): speak() returns Woof
- class Cat(Animal): speak() returns Meow

Read one line: kind (the word dog or cat) and name (one word). Build the matching subclass object, then print exactly:
<name>: <speak()> (<Kind>)

where <Kind> is Dog or Cat with a capital first letter.

Example: input dog Buddy prints Buddy: Woof (Dog)`,
      inputFormat: 'One line: kind and name.',
      outputFormat: 'One <name>: line.',
      constraints: 'kind is dog or cat; name 1-12 chars',
      complexity: 'O(1)',
      starterBody: `parts = input().split()

class Animal:
    def speak(self):
        # TODO: return the three-dot base text
        pass

class Dog(Animal):
    def speak(self):
        # TODO: override with Woof
        pass

class Cat(Animal):
    def speak(self):
        # TODO: override with Meow
        pass

# TODO: pick the class by kind, print <name>: <speak> (<Kind>)
`,
      examples: [
        { input: 'dog Buddy', output: 'Buddy: Woof (Dog)', explanation: 'The Dog version of speak() beats the inherited base.' },
      ],
      tests: [
        { input: 'dog Buddy', output: 'Buddy: Woof (Dog)', hidden: false },
        { input: 'cat Lucy', output: 'Lucy: Meow (Cat)', hidden: true },
        { input: 'dog Yolo', output: 'Yolo: Woof (Dog)', hidden: true },
        { input: 'cat Bello', output: 'Bello: Meow (Cat)', hidden: true },
      ],
      hints: [
        'The parentheses in the class header list the parent: class Dog(Animal).',
        'The kind word decides WHICH subclass to construct.',
        'Capitalize with kind[0].upper() + kind[1:] or build the label directly.',
      ],
      solution: {
        code: `parts = input().split()

class Animal:
    def speak(self):
        return '...'

class Dog(Animal):
    def speak(self):
        return 'Woof'

class Cat(Animal):
    def speak(self):
        return 'Meow'

kind, name = parts[0], parts[1]
if kind == 'dog':
    pet = Dog()
    label = 'Dog'
else:
    pet = Cat()
    label = 'Cat'
print(name + ': ' + pet.speak() + ' (' + label + ')')`,
        explanationEn: 'Same call, different voices: overriding is polymorphism in its smallest honest form.',
        explanationHi: 'Same call, alag aawaz; child apna speak() jeet gaya.',
      },
      edgeCases: [],
      tags: ['oop', 'inheritance'],
    },
    {
      id: 'py-oop-classes-l3-06-shape-hierarchy',
      title: 'Shape Family Areas',
      level: 3,
      seq: 25,
      type: 'coding',
      objective: 'Force subclasses to implement the base contract.',
      concept: 'The base raises NotImplementedError; Sq and Tri each answer area() their own way through the one shared call site.',
      statement: `Define the family:

- class Shape: area() RAISES NotImplementedError.
- class Sq(Shape): __init__ takes side; area() RETURNS side * side (an int).
- class Tri(Shape): __init__ takes base and height; area() RETURNS base * height / 2 (Python prints such floats with a .0 tail).

Read one line: shape spec. Two possible specs - sq <side> or tri <base> <height> (all integers; base*height is always EVEN so no .5 ever appears). Build the right shape and print: Area: <area() as Python prints it>

Example: sq 5 gives Area: 25 ; tri 6 4 gives Area: 12.0`,
      inputFormat: 'One line: sq <side> or tri <base> <height>.',
      outputFormat: 'One Area: line.',
      constraints: 'Side 1-100; base, height 1-100 with even product',
      complexity: 'O(1)',
      starterBody: `parts = input().split()

class Shape:
    def area(self):
        # TODO: raise NotImplementedError
        pass

class Sq(Shape):
    def __init__(self, side):
        # TODO: store side
        pass

    def area(self):
        # TODO: return side * side
        pass

class Tri(Shape):
    def __init__(self, base, height):
        # TODO: store both
        pass

    def area(self):
        # TODO: return base * height / 2
        pass

# TODO: build by spec, print Area: <str(area)>
`,
      examples: [
        { input: 'sq 5', output: 'Area: 25', explanation: 'Squares return plain ints.' },
      ],
      tests: [
        { input: 'sq 5', output: 'Area: 25', hidden: false },
        { input: 'tri 6 4', output: 'Area: 12.0', hidden: true },
        { input: 'sq 2', output: 'Area: 4', hidden: true },
        { input: 'tri 8 5', output: 'Area: 20.0', hidden: true },
      ],
      hints: [
        'raise NotImplementedError has no parentheses argument needed.',
        'The / division in area() makes Tri results floats - Python then shows 12.0.',
        'str() on the returned value reproduces exactly what Python would print.',
      ],
      solution: {
        code: `parts = input().split()

class Shape:
    def area(self):
        raise NotImplementedError

class Sq(Shape):
    def __init__(self, side):
        self.side = side

    def area(self):
        return self.side * self.side

class Tri(Shape):
    def __init__(self, base, height):
        self.base = base
        self.height = height

    def area(self):
        return self.base * self.height / 2

if parts[0] == 'sq':
    s = Sq(int(parts[1]))
    print('Area: ' + str(s.area()))
else:
    t = Tri(int(parts[1]), int(parts[2]))
    print('Area: ' + str(t.area()))`,
        explanationEn: 'The abstract base refuses to guess; every concrete subclass supplies its own formula through one uniform call.',
        explanationHi: 'Base mana karta; Sq aur Tri apna-apna area dete.',
      },
      edgeCases: [],
      tags: ['oop', 'inheritance', 'abstract'],
    },
  ],
};
