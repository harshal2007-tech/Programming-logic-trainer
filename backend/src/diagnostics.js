'use strict';
/**
 * diagnostics.js — turn raw compiler stderr into structured diagnostics.
 *
 * The API returns these so the Monaco editor can put a real marker on the
 * failing line and the console can show `line:column`. Parsing is deliberately
 * conservative: when the compiler output does not match a known format we
 * return an empty array and the raw stderr is still shown, so nothing is lost.
 *
 * No test data is involved: this module is only called for compilation errors,
 * which happen before any test case is executed.
 */

const MAX_DIAGNOSTICS = 20;

function clampLine(value) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

function clampColumn(value) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

/** Column of the first caret on a javac/python caret line, or 1. */
function caretColumn(line) {
  if (!line) return 1;
  const index = line.indexOf('^');
  return index >= 0 ? index + 1 : 1;
}

function cleanMessage(text) {
  return String(text || '').replace(/\s+/g, ' ').trim().slice(0, 500);
}

/**
 * javac:
 *   Main.java:5: error: cannot find symbol
 *           System.out.println(total);
 *                              ^
 *     symbol:   variable total
 *     location: class Main
 */
function parseJava(stderr) {
  const lines = String(stderr || '').replace(/\r\n/g, '\n').split('\n');
  const out = [];
  const header = /^(.*?\.java):(\d+):\s*(error|warning):\s*(.*)$/;
  for (let i = 0; i < lines.length && out.length < MAX_DIAGNOSTICS; i++) {
    const match = lines[i].match(header);
    if (!match) continue;
    const details = [];
    let caretLine = '';
    for (let j = i + 1; j < Math.min(i + 8, lines.length); j++) {
      if (header.test(lines[j])) break;
      if (/^\s*\^+\s*$/.test(lines[j])) {
        caretLine = lines[j];
        continue;
      }
      if (/^\s+(symbol|location|required|found):/.test(lines[j])) {
        details.push(lines[j].trim());
      }
    }
    const message = [match[4], ...details].filter(Boolean).join(' ');
    out.push({
      file: match[1].split(/[\\/]/).pop(),
      line: clampLine(match[2]),
      column: caretColumn(caretLine),
      severity: match[3] === 'warning' ? 'warning' : 'error',
      message: cleanMessage(message) || 'Compilation error',
      source: 'javac',
    });
  }
  return out;
}

/**
 * Python tracebacks:
 *   File "/tmp/.../main.py", line 3, in <module>
 *     print(total)
 * NameError: name 'total' is not defined
 * SyntaxError caret lines are handled the same way.
 */
function parsePython(stderr) {
  const lines = String(stderr || '').replace(/\r\n/g, '\n').split('\n');
  const fileLine = /^\s*File "(.*?)", line (\d+)(?:, in (.*))?\s*$/;
  const errorLine = /^([A-Za-z_][\w.]*(?:Error|Exception|Interrupt|Exit)|SyntaxError|IndentationError|TabError|NameError|TypeError|ValueError|ZeroDivisionError|IndexError|KeyError|AttributeError|ImportError|ModuleNotFoundError|RecursionError|RuntimeError):?\s*(.*)$/;
  let pending = null;
  let caret = '';
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const fileMatch = lines[i].match(fileLine);
    if (fileMatch) {
      pending = { file: fileMatch[1].split(/[\\/]/).pop(), line: clampLine(fileMatch[2]), context: fileMatch[3] || '' };
      caret = '';
      continue;
    }
    if (pending) {
      const caretMatch = lines[i].match(/^\s*(\^+)\s*$/);
      if (caretMatch && !caret) {
        caret = lines[i];
        continue;
      }
    }
    const errorMatch = lines[i].match(errorLine);
    if (errorMatch && pending) {
      out.push({
        file: pending.file,
        line: pending.line,
        column: caretColumn(caret),
        severity: 'error',
        message: cleanMessage(`${errorMatch[1]}: ${errorMatch[2]}`) || 'Python error',
        source: 'python',
      });
      pending = null;
      caret = '';
      if (out.length >= MAX_DIAGNOSTICS) break;
    }
  }
  return out;
}

/**
 * gcc / g++:
 *   main.c:3:5: error: 'total' undeclared (first use in this function)
 * Linker errors have no line/column and are intentionally skipped for markers;
 * the raw linker output remains visible in the console.
 */
function parseGcc(stderr) {
  const lines = String(stderr || '').replace(/\r\n/g, '\n').split('\n');
  const out = [];
  const header = /^(.*?\.[A-Za-z]+):(\d+):(\d+):\s*(fatal error|error|warning|note):\s*(.*)$/;
  for (const line of lines) {
    if (out.length >= MAX_DIAGNOSTICS) break;
    const match = line.match(header);
    if (!match) continue;
    const severity = match[4] === 'warning' ? 'warning' : match[4] === 'note' ? 'info' : 'error';
    out.push({
      file: match[1].split(/[\\/]/).pop(),
      line: clampLine(match[2]),
      column: clampColumn(match[3]),
      severity,
      message: cleanMessage(match[5]) || 'Compilation error',
      source: match[1].toLowerCase().endsWith('.cpp') || match[1].toLowerCase().endsWith('.cc') || match[1].toLowerCase().endsWith('.cxx')
        ? 'g++' : 'gcc',
    });
  }
  return out;
}

/**
 * @param {'java'|'python'|'c'|'cpp'} languageId
 * @param {string} stderr raw compiler output
 * @returns {Array<{file:string,line:number,column:number,severity:string,message:string,source:string}>}
 */
function parseDiagnostics(languageId, stderr) {
  try {
    if (!stderr || typeof stderr !== 'string') return [];
    if (languageId === 'java') return parseJava(stderr);
    if (languageId === 'python') return parsePython(stderr);
    if (languageId === 'c' || languageId === 'cpp') return parseGcc(stderr);
    return [];
  } catch (_) {
    // Diagnostics are an enhancement; never let a parser bug break grading.
    return [];
  }
}

module.exports = { parseDiagnostics, parseJava, parsePython, parseGcc, MAX_DIAGNOSTICS };
