'use strict';
/* Multi-language spec-driven generator: node _gen_from_specs_ml.js <specsModule.js>
   The module must export { language, topic, questions } where language is one of
   'java' | 'python' | 'c' | 'cpp'. Strings carry real newlines; JSON.stringify
   at write time handles all escaping, so no source-level \n discipline needed.
   starterBody is wrapped per language into a full starterCode:
     java   -> Scanner + Main class wrapper
     python -> starterBody used as-is
     c      -> #include <stdio.h> + int main(void){ } wrapper
     cpp    -> iostream + int main(){ } wrapper
   Output: data/bank/<language>/<shortId>.json where shortId = topic.id minus the
   language prefix (java- / py- / c- / cpp-). Top-level language key is emitted;
   backend/src/import.js REQUIRES it. */
const fs = require('fs');
const path = require('path');

const PREFIX = { java: 'java-', python: 'py-', c: 'c-', cpp: 'cpp-' };
const WRAP = {
  java: {
    start: "import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n",
    end: "        sc.close();\n    }\n}",
  },
  python: { start: '', end: '' },
  c: {
    start: '#include <stdio.h>\n\nint main(void) {\n',
    end: '    return 0;\n}\n',
  },
  cpp: {
    start: '#include <iostream>\nusing namespace std;\n\nint main() {\n',
    end: '    return 0;\n}\n',
  },
};

const modulePath = path.resolve(process.argv[2]);
const mod = require(modulePath);
if (!mod.language || !PREFIX[mod.language]) {
  console.error("specs module must export language: 'java'|'python'|'c'|'cpp'");
  process.exit(1);
}
if (!mod.topic || !Array.isArray(mod.questions)) {
  console.error('specs module must export { topic, questions }');
  process.exit(1);
}

const lang = mod.language;
const wrap = WRAP[lang];
const questions = mod.questions.map((q) => Object.assign({}, q, {
  // A spec may provide a complete starterCode (needed when learners must add
  // file-scope helpers, e.g. C functions/recursion); otherwise wrap starterBody.
  starterCode: q.starterCode ? q.starterCode : wrap.start + q.starterBody + wrap.end,
}));

const topic = Object.assign({}, mod.topic);
const shortId = topic.id.replace(new RegExp('^' + PREFIX[lang]), '');
const outDir = path.join(__dirname, '..', lang);
fs.mkdirSync(outDir, { recursive: true });
const outPath = path.join(outDir, shortId + '.json');
fs.writeFileSync(outPath, JSON.stringify({ language: lang, topic, questions }, null, 2));
const byLevel = questions.reduce((m, x) => { m[x.level] = (m[x.level] || 0) + 1; return m; }, {});
console.log('WROTE ' + outPath + ' | language: ' + lang + ' | questions: ' + questions.length + ' | by level: ' + JSON.stringify(byLevel));
