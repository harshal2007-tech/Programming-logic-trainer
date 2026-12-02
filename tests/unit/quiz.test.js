'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const quiz = require('../../backend/src/quiz');
const { db, ready } = require('../../backend/src/db');

const LANGUAGES = ['java', 'python', 'c', 'cpp'];
const TYPES = [
  'predict_output', 'find_bug', 'choose_logic', 'complete_code', 'arrange_steps',
  'mcq', 'dry_run', 'edge_case', 'algorithm_design', 'spot_mistake',
];

test('the active bank has 120 questions, 30 per language and 10 per level', () => {
  const summary = quiz.bankSummary();
  assert.equal(summary.total, 120);
  for (const language of LANGUAGES) {
    const row = summary.languages[language];
    assert.equal(row.total, 30, `${language} must have 30 questions`);
    for (const level of [1, 2, 3]) {
      assert.equal(row.levels[level], 10, `${language} level ${level} must have 10 questions`);
    }
    for (const type of TYPES) {
      assert.ok(row.types[type] > 0, `${language} must cover ${type}`);
    }
  }
});

test('the catalog exposes four languages, three levels, ten types and real topics', () => {
  const catalog = quiz.catalog();
  assert.equal(catalog.version, 2);
  assert.equal(catalog.total, 120);
  assert.equal(catalog.languages.length, 4);
  assert.deepEqual(catalog.languages.map((row) => row.id), LANGUAGES);
  assert.deepEqual(Object.keys(catalog.levels), ['1', '2', '3']);
  assert.equal(Object.keys(catalog.types).length, 10);
  for (const language of catalog.languages) {
    assert.equal(language.total, 30);
    assert.ok(language.topics.length >= 5, `${language.id} should expose its topics`);
    for (const level of [1, 2, 3]) {
      assert.equal(language.levels[level].total, 10);
      assert.ok(language.levels[level].topics > 0);
    }
    for (const topic of language.topics) {
      assert.ok(topic.id && topic.label && topic.practiceTopicId);
      assert.ok(topic.total >= 1);
      assert.equal(topic.total, Object.values(topic.levels).reduce((sum, count) => sum + count, 0));
    }
  }
});

test('correct answer positions are balanced across A/B/C/D', () => {
  for (const language of LANGUAGES) {
    const counts = [0, 0, 0, 0];
    for (const question of require(`../../data/quiz/${language}.json`)) {
      counts[question.answer] += 1;
    }
    assert.ok(Math.max(...counts) - Math.min(...counts) <= 1, `${language} answers: ${counts.join('/')}`);
  }
});

test('every question carries a defensible answer, explanation, misconception and hint', async () => {
  await ready;
  const topicIds = new Set(db.prepare('SELECT id FROM topics').all().map((row) => row.id));
  for (const language of LANGUAGES) {
    const bank = require(`../../data/quiz/${language}.json`);
    assert.equal(bank.length, 30);
    for (const question of bank) {
      assert.equal(question.language, language);
      assert.ok([1, 2, 3].includes(question.level));
      assert.ok(TYPES.includes(question.type));
      assert.equal(question.options.length, 4);
      assert.equal(new Set(question.options).size, 4);
      assert.ok(Number.isInteger(question.answer) && question.answer >= 0 && question.answer <= 3);
      assert.ok(question.explanation.length >= 40, `${question.id} needs a real explanation`);
      assert.ok(question.misconception.length >= 20, `${question.id} needs a misconception`);
      assert.ok(question.hint.length >= 15, `${question.id} needs a useful hint`);
      assert.ok(Number(question.estimatedSeconds) >= 10 && Number(question.estimatedSeconds) <= 600);
      assert.ok(topicIds.has(question.practiceTopicId), `${question.id} links to a real practice topic`);
      if (['predict_output', 'find_bug', 'complete_code', 'spot_mistake', 'dry_run'].includes(question.type)) {
        assert.ok(typeof question.code === 'string' && question.code.trim().length >= 5);
      }
    }
  }
});

test('language, level, topic and type filters never leak across scope', () => {
  for (const language of LANGUAGES) {
    for (const level of [1, 2, 3]) {
      const payload = quiz.getQuestions({ mode: 'practice', language, level, count: 10 });
      assert.equal(payload.questions.length, 10);
      assert.equal(payload.totalAvailable, 10);
      for (const question of payload.questions) {
        assert.equal(question.language, language);
        assert.equal(question.level, level);
      }
    }
  }

  const catalog = quiz.catalog();
  for (const language of catalog.languages) {
    for (const topic of language.topics) {
      const payload = quiz.getQuestions({ mode: 'practice', language: language.id, topic: topic.id, count: 20 });
      assert.ok(payload.questions.length >= 1);
      assert.equal(payload.questions.length, topic.total);
      for (const question of payload.questions) {
        assert.equal(question.language, language.id);
        assert.equal(question.topic, topic.id);
      }
    }
  }

  const focused = quiz.getQuestions({ mode: 'practice', language: 'java', types: ['predict_output'], count: 20 });
  assert.equal(focused.questions.length, 4);
  for (const question of focused.questions) assert.equal(question.type, 'predict_output');
});

test('practice questions expose hints but never answers or explanations', () => {
  const payload = quiz.getQuestions({ mode: 'practice', language: 'python', level: 2, count: 10 });
  assert.equal(payload.mode, 'practice');
  assert.equal(payload.seconds, 0);
  for (const question of payload.questions) {
    assert.equal(typeof question.hint, 'string');
    assert.ok(question.hint.length > 10);
    for (const hidden of ['answer', 'explanation', 'misconception', 'optionFeedback', 'expectedOutput', 'selectedFeedback']) {
      assert.equal(Object.hasOwn(question, hidden), false, `${hidden} must stay on the server`);
    }
    assert.equal(question.options.length, 4);
    assert.ok(question.prompt.length > 0);
  }
});

test('test mode withholds hints as well as answers', () => {
  const payload = quiz.getQuestions({ mode: 'test', language: 'c', level: 1, count: 10 });
  assert.equal(payload.mode, 'test');
  for (const question of payload.questions) {
    assert.equal(question.hint, null);
    for (const hidden of ['answer', 'explanation', 'misconception', 'optionFeedback', 'expectedOutput']) {
      assert.equal(Object.hasOwn(question, hidden), false);
    }
  }
});

test('checkAnswer grades in practice mode and refuses to reveal answers in test mode', () => {
  const question = require('../../data/quiz/java.json').find((item) => item.type === 'mcq');
  const correct = quiz.checkAnswer({ questionId: question.id, answer: question.answer, mode: 'practice' });
  assert.equal(correct.correct, true);
  assert.equal(correct.correctIndex, question.answer);
  assert.equal(correct.correctOption, question.options[question.answer]);
  assert.ok(correct.explanation && correct.misconception);

  const wrongIndex = (question.answer + 1) % 4;
  const wrong = quiz.checkAnswer({ questionId: question.id, answer: wrongIndex, mode: 'practice' });
  assert.equal(wrong.correct, false);
  assert.equal(wrong.selected, wrongIndex);
  assert.equal(wrong.correctIndex, question.answer);
  assert.ok(wrong.selectedFeedback, 'a wrong choice explains why it is wrong');
  assert.ok(wrong.explanation && wrong.misconception);

  assert.match(quiz.checkAnswer({ questionId: question.id, answer: question.answer, mode: 'test' }).error, /Practice/i);
  assert.match(quiz.checkAnswer({ questionId: 'missing-question', answer: 0, mode: 'practice' }).error, /not found/i);
  assert.match(quiz.checkAnswer({ questionId: question.id, answer: 99, mode: 'practice' }).error, /Choose an answer/i);
});

test('hints are only available in practice mode', () => {
  const question = require('../../data/quiz/cpp.json')[0];
  const hint = quiz.hintFor({ questionId: question.id, mode: 'practice' });
  assert.equal(hint.hint, question.hint);
  assert.match(quiz.hintFor({ questionId: question.id, mode: 'test' }).error, /Practice/i);
  assert.match(quiz.hintFor({ questionId: 'missing', mode: 'practice' }).error, /not found/i);
});

test('legacy quiz modes still map to focused question types', () => {
  const expectations = {
    quick: ['mcq'],
    predict: ['predict_output'],
    bug: ['find_bug', 'spot_mistake'],
    timed: TYPES,
  };
  for (const [mode, types] of Object.entries(expectations)) {
    const payload = quiz.getQuestions({ mode, count: 10 });
    assert.equal(payload.mode, 'test', 'legacy rounds stay server-scored like a test');
    assert.equal(payload.legacyMode, mode);
    assert.ok(payload.questions.length > 0);
    assert.equal(payload.questions.length, Math.min(10, payload.totalAvailable));
    for (const question of payload.questions) {
      assert.ok(types.includes(question.type), `${mode} returned ${question.type}`);
      assert.equal(question.hint, null);
      assert.equal(Object.hasOwn(question, 'answer'), false);
    }
  }
  assert.equal(quiz.getQuestions({ mode: 'timed', count: 10 }).seconds, 300);
  assert.equal(quiz.getQuestions({ mode: 'predict', count: 10 }).label, 'Predict the Output');
});

test('scope labels and errors are explicit', () => {
  const java = quiz.getQuestions({ mode: 'practice', language: 'java', level: 2, count: 5 });
  assert.equal(java.label, 'Java · Logic Building');
  assert.equal(java.languageName, 'Java');
  assert.equal(java.level, 2);
  assert.equal(java.levelLabel, 'Logic Building');
  assert.equal(java.description.length > 10, true);

  const topic = quiz.getQuestions({ mode: 'practice', language: 'python', level: 3, topic: 'dictionaries', count: 5 });
  assert.equal(topic.label, 'Python · Intermediate Problem Solving · Dictionaries and counting');

  const missing = quiz.getQuestions({ mode: 'practice', language: 'ruby', count: 5 });
  assert.match(missing.error, /No questions/i);
});

test('a round never repeats a question and honours the count cap', () => {
  const payload = quiz.getQuestions({ mode: 'practice', language: 'java', count: 50 });
  assert.equal(payload.questions.length, 20);
  assert.equal(new Set(payload.questions.map((question) => question.id)).size, 20);
});
