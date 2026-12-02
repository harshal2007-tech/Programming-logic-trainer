'use strict';
/* Compute exact expected lines for the py-io alignment question:
   name.ljust(12) + number.rjust(5) per record. */
const rows = {
  t1: [['Hi', '7'], ['Everything', '12345'], ['ab', '100']],
  t2: [['Water_Melon', '55'], ['x', '-4'], ['abc', '9']],
  t3: [['Two', '77'], ['Ok', '10000'], ['z', '1']],
  t4: [['ab', '-10'], ['cd', '12'], ['efgh', '321']],
};
for (const [k, list] of Object.entries(rows)) {
  const line = list.map((r) => r[0].padEnd(12, ' ') + r[1].padStart(5, ' ')).join('\n');
  console.log(k + ': ' + JSON.stringify(line));
}
