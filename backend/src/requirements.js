'use strict';
/**
 * requirements.js — opt-in structural requirements for questions whose
 * statement explicitly demands a construct (recursion, a while loop, a switch,
 * a method/class, or forbids a specific built-in).
 *
 * Behavioral tests remain the primary grader. These checks only run after the
 * program has already passed every public and hidden test, so they can never
 * turn a failing program into an accepted one. A requirement failure is reported
 * as Wrong Answer with a precise explanation, never as a fake pass.
 */

const RULES = {
  recursion: {
    label: 'recursion',
    message: 'This question requires a recursive solution: a function/method that calls itself.',
  },
  no_loops: {
    label: 'no loops',
    message: 'This question requires a loop-free solution; use recursion instead.',
  },
  while_loop: {
    label: 'a while loop',
    message: 'This question explicitly requires a while loop.',
  },
  for_loop: {
    label: 'a for loop',
    message: 'This question explicitly requires a for loop.',
  },
  switch: {
    label: 'a switch',
    message: 'This question explicitly requires a switch statement.',
  },
  method: {
    label: 'a method/function',
    message: 'This question requires you to define and use a method/function (not only main).',
  },
  class: {
    label: 'a class',
    message: 'This question requires you to define a class.',
  },
  pow: {
    label: 'no built-in pow()',
    message: 'This question forbids built-in power functions; compute the power yourself.',
  },
  strlen: {
    label: 'no strlen()',
    message: 'This question forbids strlen(); count the characters yourself.',
  },
  min_max: {
    label: 'no min()/max()',
    message: 'This question forbids min()/max(); write the comparison yourself.',
  },
  math_abs: {
    label: 'no Math.abs()',
    message: 'This question forbids Math.abs(); write the branch yourself.',
  },
  size: {
    label: 'no .size()',
    message: 'This question forbids .size(); compute the length yourself.',
  },
  popcount: {
    label: 'no library popcount',
    message: 'This question forbids library bit counting; count the set bits yourself.',
  },
  this_assignment: {
    label: 'this.field = parameter',
    message: 'This question requires assigning through this (this.field = parameter) because the parameter hides the field.',
  },
  conversion_builtins: {
    label: 'no built-in conversions',
    message: 'This question forbids library conversion functions; convert the digits yourself.',
  },
};

/** Remove comments and string/char literals so keywords in prose do not count. */
function stripNonCode(code, language) {
  let s = String(code || '');
  if (language === 'python') {
    // Triple-quoted strings can contain arbitrary prose (including keywords).
    s = s.replace(/'''[\s\S]*?'''/g, '""').replace(/"""[\s\S]*?"""/g, '""');
  } else {
    // Java text blocks and C/C++ block comments.
    s = s.replace(/"""[\s\S]*?"""/g, '""');
    s = s.replace(/\/\*[\s\S]*?\*\//g, ' ');
  }
  // Line comments
  s = language === 'python'
    ? s.replace(/#[^\n]*/g, ' ')
    : s.replace(/\/\/[^\n]*/g, ' ');
  // Strings and chars (handles common escapes; good enough for keyword checks).
  s = s.replace(/"(?:\\.|[^"\\])*"/g, '""');
  s = s.replace(/'(?:\\.|[^'\\])*'/g, "''");
  return s;
}

/** Extract named function/method bodies for the supported brace/indent styles. */
function functionBodies(code, language) {
  const bodies = [];
  if (language === 'python') {
    const lines = String(code || '').split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const m = lines[i].match(/^(\s*)def\s+([A-Za-z_]\w*)\s*\(/);
      if (!m) continue;
      const baseIndent = m[1].length;
      const body = [lines[i]];
      for (let j = i + 1; j < lines.length; j++) {
        const line = lines[j];
        if (!line.trim()) { body.push(line); continue; }
        const indent = line.match(/^\s*/)[0].length;
        if (indent <= baseIndent) break;
        body.push(line);
      }
      bodies.push({ name: m[2], text: body.join('\n') });
    }
    return bodies;
  }
  // Java / C / C++: locate a function header, then match its braces.
  // Annotations (`@Override`), access modifiers and generic method parameters
  // (`public static <T> T f(...)`) are common in real student code, so they
  // must not hide a recursive method from the requirement checker.
  const header = /(?:^|\n)\s*(?:@[A-Za-z_]\w*(?:\s*\([^)]*\))?\s*)*(?:(?:public|private|protected|static|final|abstract|synchronized|native|strictfp|inline|constexpr|virtual|override|const|unsigned|signed|noexcept)\s+)*(?:<[^<>{}]+>\s*)?(?:[\w:<>,\[\]*&?.]+\s+)+([A-Za-z_]\w*)\s*\([^;{}]*\)\s*(?:const\s*)?(?:noexcept\s*)?(?:throws\s+[\w.,\s]+)?\{/g;
  let m;
  while ((m = header.exec(code)) !== null) {
    const name = m[1];
    if (['if', 'for', 'while', 'switch', 'catch', 'synchronized'].includes(name)) continue;
    let i = header.lastIndex - 1; // at '{'
    let depth = 0;
    for (let j = i; j < code.length; j++) {
      if (code[j] === '{') depth++;
      else if (code[j] === '}') {
        depth--;
        if (depth === 0) { bodies.push({ name, text: code.slice(i, j + 1) }); break; }
      }
    }
  }
  return bodies;
}

function stripForRequirementCheck(code, language) {
  // Remove string content but keep the code structure (comments/strings removed).
  return stripNonCode(code, language);
}

/**
 * Derive requirements from the trusted question text. Conservative: only
 * phrases that clearly require/forbid a construct are mapped. Returns
 * { constructs: string[], forbidden: string[] }.
 */
function deriveRequirements(question = {}) {
  // Use the problem statement only. Objective/concept often *describe* a topic
  // without making it a hard requirement, so they must not trigger enforcement.
  const text = String(question.statement || '');
  const constructs = new Set();
  const forbidden = new Set();

  const recursionOptional = /\brecursi(?:on|ve|vely)\b[^.]*\b(?:not required|optional|not necessary|unnecessary)\b/i.test(text);
  if (/\b(using recursion|with recursion|recursive|recursively|recurse)\b/i.test(text) && !recursionOptional) {
    constructs.add('recursion');
  }
  // A statement can mention loops while explicitly saying they are optional
  // ("No loops are needed for this one"). That is prose, not a hard ban.
  const loopsOptional = /\bno loops?\b[^.]{0,30}\b(?:is|are)?\s*(?:not\s+)?(?:needed|required|necessary)\b/i.test(text) &&
    !/\bno loops?\b[^.]{0,20}\b(?:at all|anywhere)\b/i.test(text);
  if (/\b(no loops?|without (using )?loops?|do not use (a )?loop|loop-free)\b/i.test(text) && !loopsOptional) {
    // "no loops in the wrapper" explicitly allows a loop in a helper.
    if (!/\bwrapper\b/i.test(text) || /\bno loops? (anywhere|at all)\b/i.test(text)) {
      constructs.add('no_loops');
    }
  }
  if (/\b(using|with) (a )?while loop\b/i.test(text)) constructs.add('while_loop');
  if (/\b(using|with) (a )?for loop\b/i.test(text)) constructs.add('for_loop');
  if (/\b(using|with) (a )?switch\b|\bswitch statement\b|\bswitch inside\b|\bswitch on\b/i.test(text)) {
    constructs.add('switch');
  }
  // References to calling/using a built-in function are not a requirement to
  // author one. Only "write/define/implement ... function" counts.
  const methodText = text
    .replace(/\b(?:call(?:s|ed|ing)?|us(?:e|es|ed|ing))\s+(?:the\s+)?(?:built-in\s+|library\s+|standard\s+)?(?:method|function)\b/gi, ' ')
    .replace(/\b(?:built-in|library|standard library|predefined)\s+(?:method|function)s?\b/gi, ' ');
  if (/\b(write|define|implement|create) (a |the )?(recursive )?(method|function)\b/i.test(methodText) ||
      /\bdefine (a )?method\b/i.test(methodText) ||
      /\b(?:write|define|implement|create|build)\b[^.]{0,48}\b(?:method|function)\b/i.test(methodText) ||
      /\b(?:static\s+)?(?:method|function)\s+[A-Za-z_]\w*\s*\(/i.test(methodText)) {
    constructs.add('method');
  }
  if (/\b(write|define|create) (a |the )?class\b|\bdefine (a )?class\b/i.test(text)) constructs.add('class');

  if (/\b(?:without|no|do not use|don't use)\s+(?:using\s+)?(?:the\s+)?(?:built-in\s+)?(?:math\.)?pow\b|\bwithout pow\b/i.test(text)) forbidden.add('pow');
  if (/\b(?:without|no|do not use|don't use)\s+(?:using\s+)?(?:the\s+)?(?:c\s+)?strlen\b|\bwithout calling strlen\b/i.test(text)) forbidden.add('strlen');
  if (/\b(?:do not use|don't use|without(?:\s+using)?)\s+(?:the\s+)?(?:built-?in\s+)?(?:min|max)\s*\(\s*\)/i.test(text)) forbidden.add('min_max');
  if (/\bdo not use math\.abs\b|\bwithout math\.abs\b/i.test(text)) forbidden.add('math_abs');
  if (/\bwithout using \.size\(\)\b|\bwithout using [A-Za-z_]\w*\.size\(\)/i.test(text)) forbidden.add('size');
  if (/\bwithout (using )?(a )?library popcount\b|\bwithout (using )?__builtin_popcount\b/i.test(text)) forbidden.add('popcount');
  if (/\bmust use this\.[A-Za-z_]\w*\s*=/i.test(text)) constructs.add('this_assignment');
  if (/\bwithout using library (conversion )?functions?\b|\bwithout library conversion\b/i.test(text)) forbidden.add('conversion_builtins');

  return { constructs: [...constructs], forbidden: [...forbidden] };
}

function isRecursive(code, language) {
  const clean = stripNonCode(code, language);
  for (const { name, text } of functionBodies(clean, language)) {
    // Brace-language bodies start at '{', so a single self-call is enough.
    // Python bodies include the `def` line, hence two occurrences (def + call).
    const calls = text.match(new RegExp(`\\b${name}\\s*\\(`, 'g')) || [];
    if (calls.length >= (language === 'python' ? 2 : 1)) return true;
  }
  return false;
}

function hasNonMainFunction(code, language) {
  const clean = stripNonCode(code, language);
  return functionBodies(clean, language).some((f) => f.name !== 'main');
}

/**
 * Check requirements against submitted source. Returns an array of
 * { rule, label, message } failures (empty when everything is satisfied).
 */
function checkRequirements(language, code, requirements) {
  if (!requirements) return [];
  const constructs = requirements.constructs || [];
  const forbidden = requirements.forbidden || [];
  const clean = stripNonCode(code, language);
  const failures = [];
  const fail = (rule) => failures.push({ rule, label: RULES[rule].label, message: RULES[rule].message });

  if (constructs.includes('recursion') && !isRecursive(code, language)) fail('recursion');
  if (constructs.includes('no_loops')) {
    const loopRe = language === 'python' ? /\b(for|while)\b/ : /\b(for|while|do)\b/;
    if (loopRe.test(clean)) fail('no_loops');
  }
  if (constructs.includes('while_loop')) {
    const re = language === 'python' ? /\bwhile\b/ : /\bwhile\s*\(/;
    if (!re.test(clean)) fail('while_loop');
  }
  if (constructs.includes('for_loop')) {
    const re = language === 'python' ? /\bfor\b/ : /\bfor\s*\(/;
    if (!re.test(clean)) fail('for_loop');
  }
  if (constructs.includes('switch')) {
    if (language === 'python' || !/\bswitch\s*\(/.test(clean)) fail('switch');
  }
  if (constructs.includes('method') && !hasNonMainFunction(code, language)) fail('method');
  if (constructs.includes('class') && !/\bclass\s+[A-Za-z_]\w*/.test(clean)) fail('class');
  if (constructs.includes('this_assignment') && !/\bthis\s*\.\s*[A-Za-z_]\w*\s*=/.test(clean)) fail('this_assignment');

  if (forbidden.includes('pow') && /\b(?:pow|Math\.pow)\s*\(/.test(clean)) fail('pow');
  if (forbidden.includes('strlen') && /\bstrlen\s*\(/.test(clean)) fail('strlen');
  if (forbidden.includes('min_max') && /\b(?:std::)?(?:min|max)\s*\(/.test(clean)) fail('min_max');
  if (forbidden.includes('math_abs') && /\bMath\.abs\s*\(/.test(clean)) fail('math_abs');
  if (forbidden.includes('size') && /\.size\s*\(/.test(clean)) fail('size');
  if (forbidden.includes('popcount') && /__builtin_popcount|\bpopcount\s*\(|\.count\s*\(/.test(clean)) fail('popcount');
  if (forbidden.includes('conversion_builtins') &&
      /\b(?:stoi|stol|stoul|strtol|strtoul|atoi|atol|Integer\.parseInt|Integer\.valueOf|Long\.parseLong|int\s*\([^)]*,\s*2\)|bin\s*\()/.test(clean)) {
    fail('conversion_builtins');
  }

  return failures;
}

function describeRequirements(requirements) {
  if (!requirements) return [];
  return [
    ...(requirements.constructs || []).map((r) => RULES[r]?.label || r),
    ...(requirements.forbidden || []).map((r) => RULES[r]?.label || r),
  ];
}

module.exports = {
  deriveRequirements, checkRequirements, describeRequirements, isRecursive, RULES,
  stripNonCode, functionBodies,
};
