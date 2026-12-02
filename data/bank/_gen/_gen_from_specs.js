'use strict';
/* Generic spec-driven generator: node _gen_from_specs.js <specsModule.js>
   The module exports { topic, questions } with plain strings (real newlines are fine);
   this runner JSON.stringify's everything, so no source-level escaping is needed. */
const fs = require('fs');
const path = require('path');

const START = "import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n";
const END = "        sc.close();\n    }\n}";
function starter(body) { return START + body + END; }

const modulePath = path.resolve(process.argv[2]);
const mod = require(modulePath);
if (!mod.topic || !Array.isArray(mod.questions)) {
  console.error('specs module must export { topic, questions }');
  process.exit(1);
}

const questions = mod.questions.map((q) => Object.assign({}, q, {
  starterCode: starter(q.starterBody)
}));

const topic = Object.assign({}, mod.topic);
const shortId = topic.id.replace(/^java-/, '');
const outPath = path.join(__dirname, '..', 'java', shortId + '.json');
fs.writeFileSync(outPath, JSON.stringify({ language: 'java', topic, questions }, null, 2));
const byLevel = questions.reduce((m, x) => { m[x.level] = (m[x.level] || 0) + 1; return m; }, {});
console.log('WROTE ' + outPath + ' | questions: ' + questions.length + ' | by level: ' + JSON.stringify(byLevel));
