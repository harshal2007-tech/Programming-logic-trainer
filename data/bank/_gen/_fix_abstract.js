'use strict';
/* Value-space fixes for _specs_abstract.js, then rewrite the file from the module state. */
const fs = require('fs');
const N = String.fromCharCode(10);
const FILE = 'data/bank/_gen/_specs_abstract.js';
const mod = require('./' + '_specs_abstract.js');

function fixCode(id, oldSeg, newSeg) {
  const q = mod.questions.find((x) => x.id.includes(id));
  if (!q) { console.log('MISS q', id); return false; }
  if (!q.solution.code.includes(oldSeg)) { console.log('MISS seg', id); return false; }
  q.solution.code = q.solution.code.replace(oldSeg, newSeg);
  return true;
}

let ok = true;

/* l2-04: Dog gains the name constructor (statement says build Dog(name)). */
ok = fixCode(
  'l2-04-no-new-abstract',
  'class Dog extends Animal {' + N + '    void speak() {',
  'class Dog extends Animal {' + N + '    String name;' + N + '    Dog(String n) {' + N + '        name = n;' + N + '    }' + N + '    void speak() {'
) && ok;

/* l2-07: Human gains the name field + constructor; subclasses forward it. */
ok = fixCode(
  'l2-07-people-adult-count',
  'abstract class Human {' + N + '    abstract String status();' + N + '}' + N + N + 'class Worker extends Human {' + N + '    String status() {',
  'abstract class Human {' + N + '    String name;' + N + '    Human(String n) {' + N + '        name = n;' + N + '    }' + N + '    abstract String status();' + N + '}' + N + N + 'class Worker extends Human {' + N + '    Worker(String n) {' + N + N + '        super(n);' + N + '    }' + N + '    String status() {'
) && ok;

const q7 = mod.questions.find((x) => x.id.includes('l2-07-people-adult-count'));
if (q7) {
  q7.solution.code = q7.solution.code.replace('class Kid extends Human {' + N + '    String status() {',
    'class Kid extends Human {' + N + '    Kid(String n) {' + N + '        super(n);' + N + '    }' + N + '    String status() {');
  q7.solution.code = q7.solution.code.replace('            if (type.equals("W")) {' + N + '                all[i] = new Worker();' + N + '                adults++;' + N + '            } else {' + N + '                all[i] = new Kid();' + N + '                kids++;' + N + '            }' + N + '            all[i].name = name;' + N,
    '            if (type.equals("W")) {' + N + '                all[i] = new Worker(name);' + N + '                adults++;' + N + '            } else {' + N + '                all[i] = new Kid(name);' + N + '                kids++;' + N + '            }' + N);
}

/* l3-01: hidden test count order must match the statement (Circles before Squares). */
const q3 = mod.questions.find((x) => x.id.includes('l3-01-shape-census'));
if (q3) {
  const t = q3.tests.find((x) => x.input === '4\nS 1 S 1 C 1 S 3');
  if (t) {
    t.output = 'Square: 1\nSquare: 1\nCircle: 3\nSquare: 9\nCircles: 1\nSquares: 3\nTotal: 14';
    console.log('l3-01 test order fixed');
  } else { console.log('MISS l3-01 test'); ok = false; }
} else { ok = false; console.log('MISS l3-01'); }

/* Rewrite the whole specs file from the (fixed) module values. */
const header = "'use strict';" + N + 'module.exports = {' + N;
const topicJson = '  topic: ' + JSON.stringify(mod.topic, null, 2).split(N).join(N + '  ') + ',' + N;
const items = mod.questions.map((q) => '    ' + JSON.stringify(q, null, 2).split(N).join(N + '    '));
const body = '  questions: [' + N + items.join(',' + N) + N + '  ]' + N + '};' + N;
fs.writeFileSync(FILE, header + topicJson + body);
console.log('rewrote specs; fixes applied:', ok);
