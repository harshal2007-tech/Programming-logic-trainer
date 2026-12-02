'use strict';
/* One-off repair: escape raw newlines inside solution `code:` strings of generator files. */
const fs = require('fs');
const files = process.argv.slice(2);
let touched = 0;
for (const f of files) {
  let s = fs.readFileSync(f, 'utf8');
  const before = s;
  s = s.replace(/code: '([\s\S]*?)' ?,\n    explanation/g, (m, g) => {
    const fixed = g.replace(/\r?\n/g, '\\n');
    return "code: '" + fixed + "',\n    explanation";
  });
  if (s !== before) {
    fs.writeFileSync(f, s, 'utf8');
    touched++;
    console.log('repaired', f);
  } else {
    console.log('clean', f);
  }
}
console.log('files repaired:', touched);
