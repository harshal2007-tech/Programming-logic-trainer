'use strict';
/* Reshape _specs_abstract.js: starterCode: { body: '...' } -> starterBody: '...' */
const fs = require('fs');
const p = 'data/bank/_gen/_specs_abstract.js';
let s = fs.readFileSync(p, 'utf8');
let n = 0;
const re = /starterCode: \{[\s\S]*?body: ('(?:[^'\\]|\\.)*')[\s\S]*?\},/g;
s = s.replace(re, (m, g1) => {
  n++;
  return 'starterBody: ' + g1 + ',';
});
fs.writeFileSync(p, s);
console.log('starterBody fixes:', n);
