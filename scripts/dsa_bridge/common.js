'use strict';
/**
 * Shared helpers for the original DSA-bridge question set.
 *
 * The questions in scripts/dsa_bridge/*.js are written for Programming Logic
 * Trainer. Only the public topic sequence of Striver's A2Z sheet is used as
 * internal inspiration metadata; no problem text, editorial or solution is
 * copied. The generated JSON stays inside data/bank and is imported by the
 * normal idempotent importer.
 */

const SOURCE_URL = 'https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2/';

const GROUPS = {
  arrays: {
    label: 'Arrays',
    inspiration: 'Striver A2Z DSA Sheet - Arrays',
    java: { file: 'arrays', topicId: 'java-arrays', topicSlug: 'arrays', prefix: 'java' },
    python: { file: 'lists', topicId: 'py-lists', topicSlug: 'lists', prefix: 'py' },
    c: { file: 'arrays-1d', topicId: 'c-arrays-1d', topicSlug: 'arrays-1d', prefix: 'c' },
    cpp: { file: 'arrays', topicId: 'cpp-arrays', topicSlug: 'arrays', prefix: 'cpp' },
  },
  strings: {
    label: 'Strings',
    inspiration: 'Striver A2Z DSA Sheet - Strings (Basic and Medium)',
    java: { file: 'strings', topicId: 'java-strings', topicSlug: 'strings', prefix: 'java' },
    python: { file: 'strings', topicId: 'py-strings', topicSlug: 'strings', prefix: 'py' },
    c: { file: 'strings', topicId: 'c-strings', topicSlug: 'strings', prefix: 'c' },
    cpp: { file: 'strings', topicId: 'cpp-strings', topicSlug: 'strings', prefix: 'cpp' },
  },
  functions: {
    label: 'Functions',
    inspiration: 'Striver A2Z DSA Sheet - Maths and Functions',
    java: { file: 'methods', topicId: 'java-methods', topicSlug: 'methods', prefix: 'java' },
    python: { file: 'functions', topicId: 'py-functions', topicSlug: 'functions', prefix: 'py' },
    c: { file: 'functions', topicId: 'c-functions', topicSlug: 'functions', prefix: 'c' },
    cpp: { file: 'functions', topicId: 'cpp-functions', topicSlug: 'functions', prefix: 'cpp' },
  },
  recursion: {
    label: 'Recursion',
    inspiration: 'Striver A2Z DSA Sheet - Recursion',
    java: { file: 'recursion', topicId: 'java-recursion', topicSlug: 'recursion', prefix: 'java' },
    python: { file: 'recursion', topicId: 'py-recursion', topicSlug: 'recursion', prefix: 'py' },
    c: { file: 'recursion', topicId: 'c-recursion', topicSlug: 'recursion', prefix: 'c' },
    cpp: { file: 'recursion', topicId: 'cpp-recursion', topicSlug: 'recursion', prefix: 'cpp' },
  },
  patterns: {
    label: 'Patterns',
    inspiration: 'Striver A2Z DSA Sheet - Patterns and Loop Fundamentals',
    java: { file: 'patterns', topicId: 'java-patterns', topicSlug: 'patterns', prefix: 'java' },
    python: { file: 'patterns', topicId: 'py-patterns', topicSlug: 'patterns', prefix: 'py' },
    c: { file: 'patterns', topicId: 'c-patterns', topicSlug: 'patterns', prefix: 'c' },
    cpp: { file: 'patterns', topicId: 'cpp-patterns', topicSlug: 'patterns', prefix: 'cpp' },
  },
};

const STARTERS = {
  java: (problem) => `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        // TODO: ${problem.starter || 'read the input and print the required output'}
        sc.close();
    }
}`,
  python: (problem) => `# TODO: ${problem.starter || 'read the input and print the required output'}
`,
  c: (problem) => `#include <stdio.h>

int main(void) {
    /* TODO: ${problem.starter || 'read the input and print the required output'} */
    return 0;
}`,
  cpp: (problem) => `#include <iostream>
using namespace std;

int main() {
    // TODO: ${problem.starter || 'read the input and print the required output'}
    return 0;
}`,
};

function sourceFor(groupKey) {
  const group = GROUPS[groupKey];
  return {
    kind: 'original',
    generator: 'dsa-bridge-v1',
    inspiration: group.inspiration,
    url: SOURCE_URL,
    note: 'Original practice question written for Programming Logic Trainer. Only the public topic sequence inspired this exercise; no problem statement, editorial or solution was copied. Programming Logic Trainer is not affiliated with Take U Forward.',
  };
}

function makeQuestion(lang, groupKey, problem, seq) {
  const target = GROUPS[groupKey][lang];
  if (!target) throw new Error(`No target for ${groupKey}/${lang}`);
  const level = Number(problem.level);
  const id = `${target.prefix}-${target.topicSlug}-l${level}-${String(seq).padStart(2, '0')}-${problem.slug}`;
  return {
    id,
    title: problem.title,
    level,
    seq,
    type: 'coding',
    objective: problem.objective,
    concept: problem.concept,
    statement: problem.statement,
    inputFormat: problem.inputFormat,
    outputFormat: problem.outputFormat,
    constraints: problem.constraints,
    complexity: problem.complexity,
    starterCode: STARTERS[lang](problem),
    examples: problem.examples.map((example) => ({
      input: example.input,
      output: example.output,
      explanation: example.explanation || '',
    })),
    tests: problem.tests.map((test) => ({
      input: test.input,
      output: test.output,
      hidden: Boolean(test.hidden),
    })),
    hints: problem.hints.slice(),
    solution: {
      code: problem.sol[lang],
      explanationEn: problem.explanation,
      explanationHi: problem.hindi || 'Boundary cases aur base case ko dry run karke check karo.',
    },
    edgeCases: [],
    tags: problem.tags.slice(),
    source: sourceFor(groupKey),
  };
}

module.exports = { GROUPS, SOURCE_URL, makeQuestion, sourceFor };
