'use strict';
/**
 * e2e_language_service.js — browser proof that Monaco uses the real language
 * engines for completion and same-file go-to-definition.
 *
 * It types a real prefix and checks that the completion popup contains members
 * returned by javac/Jedi/clangd, then triggers reveal-definition and checks the
 * cursor moved to the declaration. No hardcoded suggestion list is used by the
 * app for these items; the API is verified separately in tests/unit and the
 * completion HTTP calls.
 *
 * Run: node tests/e2e_language_service.js
 */
const { chromium } = require('@playwright/test');

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const CHROME = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const stamp = Date.now().toString().slice(-8);
let checks = 0;

function check(condition, label) {
  if (!condition) throw new Error(`FAIL: ${label}`);
  checks += 1;
  console.log(`ok ${checks} - ${label}`);
}

const CASES = [
  {
    name: 'Java',
    url: '/q/java-variables-l1-03-sum-of-two',
    engine: /javac|JDK/i,
    code: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        sc.next\n    }\n}',
    suggestLine: 6,
    suggestColumn: 16,
    expected: /nextInt/,
    definition: 'public class Main {\n    public static void main(String[] args) {\n        int total = 5;\n        System.out.println(total);\n    }\n}',
    definitionLine: 4,
    definitionColumn: 28,
    targetLine: 3,
  },
  {
    name: 'Python',
    url: '/q/py-conditionals-l1-01-sign-of-n',
    engine: /jedi/i,
    code: 's = "Ada"\ns.cap',
    suggestLine: 2,
    suggestColumn: 6,
    expected: /capitalize/,
    definition: 'name = "Ada"\nprint(name)',
    definitionLine: 2,
    definitionColumn: 8,
    targetLine: 1,
  },
  {
    name: 'C',
    url: '/q/c-arrays-1d-l1-01-array-echo',
    engine: /clangd/i,
    code: '#include <stdio.h>\n\nint main(void) {\n    pri\n    return 0;\n}',
    suggestLine: 4,
    suggestColumn: 8,
    expected: /printf/,
    definition: '#include <stdio.h>\n\nint main(void) {\n    int total = 5;\n    printf("%d\\n", total);\n    return 0;\n}',
    definitionLine: 5,
    definitionColumn: 20,
    targetLine: 4,
  },
  {
    name: 'C++',
    url: '/q/cpp-arrays-l1-01-average',
    engine: /clangd/i,
    code: '#include <iostream>\n#include <vector>\n\nint main() {\n    std::vector<int> v;\n    v.push\n    return 0;\n}',
    suggestLine: 6,
    suggestColumn: 11,
    expected: /push_back/,
    definition: '#include <iostream>\n\nint main() {\n    int total = 5;\n    std::cout << total << "\\n";\n    return 0;\n}',
    definitionLine: 5,
    definitionColumn: 18,
    targetLine: 4,
  },
];

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    extraHTTPHeaders: { 'x-forwarded-for': `198.51.100.${1 + Math.floor(Math.random() * 200)}` },
  });
  const page = await context.newPage();
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', (err) => pageErrors.push(String(err)));
  page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });

  try {
    await page.goto(`${BASE}/register`, { waitUntil: 'networkidle' });
    await page.fill('#username', `lang${stamp}`);
    await page.fill('#email', `lang${stamp}@example.com`);
    await page.fill('#password', 'LangPass123!');
    await Promise.all([page.waitForURL('**/dashboard'), page.click('#auth-submit')]);

    for (const testCase of CASES) {
      await page.goto(`${BASE}${testCase.url}`, { waitUntil: 'networkidle' });
      await page.waitForSelector('.monaco-editor', { timeout: 45000 });
      await page.waitForFunction(() => {
        const badge = document.querySelector('#lang-service');
        return badge && !/checking/i.test(badge.textContent || '');
      }, null, { timeout: 20000 });
      const badgeText = await page.locator('#lang-service').innerText();
      check(testCase.engine.test(badgeText), `${testCase.name}: status badge reports the real engine (${badgeText})`);

      await page.evaluate((code) => {
        window.monaco.editor.getEditors()[0].getModel().setValue(code);
      }, testCase.code);
      await page.evaluate(({ line, column }) => {
        const editor = window.monaco.editor.getEditors()[0];
        editor.focus();
        editor.setPosition({ lineNumber: line, column });
        editor.trigger('e2e', 'editor.action.triggerSuggest', {});
      }, { line: testCase.suggestLine, column: testCase.suggestColumn });
      await page.waitForFunction((source) => {
        const widget = document.querySelector('.suggest-widget');
        if (!widget || !widget.classList.contains('visible')) return false;
        return new RegExp(source).test(widget.innerText || '');
      }, testCase.expected.source, { timeout: 20000 });
      const suggestions = await page.locator('.suggest-widget').innerText();
      check(testCase.expected.test(suggestions), `${testCase.name}: completion popup contains ${testCase.expected}`);
      await page.keyboard.press('Escape');

      await page.evaluate((code) => {
        window.monaco.editor.getEditors()[0].getModel().setValue(code);
      }, testCase.definition);
      await page.evaluate(({ line, column }) => {
        const editor = window.monaco.editor.getEditors()[0];
        editor.focus();
        editor.setPosition({ lineNumber: line, column });
        editor.trigger('e2e', 'editor.action.revealDefinition', {});
      }, { line: testCase.definitionLine, column: testCase.definitionColumn });
      await page.waitForFunction((targetLine) => {
        const editor = window.monaco.editor.getEditors()[0];
        return editor.getPosition()?.lineNumber === targetLine;
      }, testCase.targetLine, { timeout: 20000 });
      check(true, `${testCase.name}: Ctrl+click/F12 navigation reaches the declaration on line ${testCase.targetLine}`);
    }

    check(pageErrors.length === 0, `no page errors (${pageErrors.slice(0, 2).join(' | ')})`);
    check(consoleErrors.length === 0, `no console errors (${consoleErrors.slice(0, 2).join(' | ')})`);
    console.log(`\n${checks} language-service browser checks passed.`);
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err.stack || err);
  process.exit(1);
});
