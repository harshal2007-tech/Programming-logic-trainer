'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {
  validatePath, validateContent, javaPublicType, initialPathFor, LANGUAGE_RULES, validateSnapshot,
} = require('../../backend/src/workspace');

test('each language accepts its own source extensions and rejects others', () => {
  assert.equal(validatePath('java', 'Main.java').ok, true);
  assert.equal(validatePath('python', 'main.py').ok, true);
  assert.equal(validatePath('c', 'main.c').ok, true);
  assert.equal(validatePath('c', 'lib/helper.h').ok, true);
  assert.equal(validatePath('cpp', 'main.cpp').ok, true);
  assert.equal(validatePath('cpp', 'util.hpp').ok, true);
  assert.equal(validatePath('java', 'main.py').ok, false);
  assert.equal(validatePath('python', 'main.java').ok, false);
  assert.equal(validatePath('c', 'main.cpp').ok, false);
  assert.equal(validatePath('cpp', 'main.c').ok, false);
});

test('unsafe or malformed paths are rejected with beginner-friendly errors', () => {
  const cases = [
    ['java', ''],
    ['java', '   '],
    ['java', '../Main.java'],
    ['java', '/etc/Main.java'],
    ['java', 'C:/tmp/Main.java'],
    ['java', 'lib\\Main.java'],
    ['java', 'lib//Main.java'],
    ['java', 'con.java'],
    ['java', 'Main.java.'],
    ['java', 'bad:name.java'],
    ['java', 'a'.repeat(70) + '.java'],
    ['java', 'x'.repeat(170) + '.java'],
  ];
  for (const [language, value] of cases) {
    const result = validatePath(language, value);
    assert.equal(result.ok, false, `${language} should reject ${JSON.stringify(value)}`);
    assert.ok(result.error && result.error.length > 5, 'error text should explain the problem');
  }
});

test('nested project paths are normalised and keep their file name', () => {
  const result = validatePath('java', 'lib/Helper.java');
  assert.equal(result.ok, true);
  assert.equal(result.path, 'lib/Helper.java');
  assert.equal(result.name, 'Helper.java');
  assert.equal(result.extension, '.java');
});

test('Java public type must match the file name', () => {
  const matching = validateContent('java', 'Main.java', 'public class Main { }');
  assert.equal(matching.ok, true);
  const mismatch = validateContent('java', 'Main.java', 'public class Different { }');
  assert.equal(mismatch.ok, false);
  assert.equal(mismatch.publicType, 'Different');
  assert.equal(mismatch.expectedName, 'Different.java');
  assert.match(mismatch.error, /file name to match the public class/i);

  // A non-public helper class may live in any correctly named file.
  assert.equal(validateContent('java', 'Main.java', 'class Helper { }').ok, true);
  // Comments and strings must not create false public types.
  assert.equal(validateContent('java', 'Main.java', '// public class Wrong {}\npublic class Main {}').ok, true);
  assert.equal(validateContent('java', 'Main.java', 'class Main { String s = "public class Wrong"; }').ok, true);
});

test('Java public type detection handles annotations, modifiers and records', () => {
  assert.equal(javaPublicType('public final class Box {}'), 'Box');
  assert.equal(javaPublicType('@Deprecated public sealed class Old permits Kid {}'), 'Old');
  assert.equal(javaPublicType('public record Point(int x, int y) {}'), 'Point');
  assert.equal(javaPublicType('public interface Runner {}'), 'Runner');
  assert.equal(javaPublicType('/* public class Fake {} */ class Real {}'), null);
});

test('content validation rejects NUL bytes and oversized files', () => {
  assert.equal(validateContent('python', 'main.py', 'print(1)').ok, true);
  assert.equal(validateContent('python', 'main.py', 'a\u0000b').ok, false);
  const huge = 'x'.repeat(70 * 1024);
  assert.equal(validateContent('python', 'main.py', huge).ok, false);
});

test('execution snapshots must match the workspace file set exactly', () => {
  const workspace = {
    languageId: 'java',
    files: [{ path: 'Main.java' }, { path: 'Helper.java' }],
  };
  const valid = validateSnapshot(workspace, [
    { path: 'Main.java', content: 'public class Main { }' },
    { path: 'Helper.java', content: 'class Helper { }' },
  ]);
  assert.equal(valid.ok, true);
  assert.equal(valid.files.length, 2);

  const missing = validateSnapshot(workspace, [
    { path: 'Main.java', content: 'public class Main { }' },
  ]);
  assert.equal(missing.ok, false);
  assert.match(missing.error, /out of date/i);

  const unknown = validateSnapshot(workspace, [
    { path: 'Main.java', content: 'public class Main { }' },
    { path: 'Helper.java', content: 'class Helper { }' },
    { path: 'Other.java', content: 'class Other { }' },
  ]);
  assert.equal(unknown.ok, false);
  assert.match(unknown.error, /unknown file/i);

  const unsafe = validateSnapshot(workspace, [
    { path: '../Main.java', content: 'public class Main { }' },
    { path: 'Helper.java', content: 'class Helper { }' },
  ]);
  assert.equal(unsafe.ok, false);

  const duplicate = validateSnapshot(workspace, [
    { path: 'Main.java', content: 'public class Main { }' },
    { path: 'Main.java', content: 'public class Main { }' },
  ]);
  assert.equal(duplicate.ok, false);
  assert.match(duplicate.error, /twice/i);

  const nul = validateSnapshot(workspace, [
    { path: 'Main.java', content: 'public class Main {\u0000}' },
    { path: 'Helper.java', content: 'class Helper { }' },
  ]);
  assert.equal(nul.ok, false);
  assert.match(nul.error, /NUL/i);
});

test('initial file names follow language rules and the Java public type', () => {
  assert.equal(initialPathFor('java', 'public class Solution {}'), 'Solution.java');
  assert.equal(initialPathFor('java', 'class Main {}'), 'Main.java');
  assert.equal(initialPathFor('python', 'print(1)'), 'main.py');
  assert.equal(initialPathFor('c', 'int main(void) {}'), 'main.c');
  assert.equal(initialPathFor('cpp', 'int main() {}'), 'main.cpp');
  assert.equal(initialPathFor('java', ''), 'Main.java');
  assert.equal(LANGUAGE_RULES.java.entryExtension, '.java');
  assert.deepEqual(LANGUAGE_RULES.cpp.extensions.includes('.cc'), true);
});
