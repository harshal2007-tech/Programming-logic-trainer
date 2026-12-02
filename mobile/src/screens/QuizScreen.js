import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { api } from '../api';
import { colors, langMeta } from '../theme';
import {
  Badge, Button, Card, CodeBlock, ErrorNotice, LoadingView, Muted, ProgressBar, Row,
  Screen, SectionTitle, TopBar,
} from '../components/ui';

const LEVELS = [
  { id: 1, label: 'Fundamentals', hint: 'Types, operators, conditions, loops and strings.' },
  { id: 2, label: 'Logic Building', hint: 'Trace code, nested loops, dry runs and logical bugs.' },
  { id: 3, label: 'Intermediate', hint: 'Recursion, searching, sorting, OOP and small data structures.' },
];

const MODES = [
  { id: 'practice', label: 'Practice', hint: 'Check each answer and read the explanation immediately.', icon: '◎' },
  { id: 'test', label: 'Test', hint: 'Answers and explanations stay hidden until you submit.', icon: '▣' },
];

const LEGACY_MODES = {
  quick: { mode: 'practice', type: '' },
  predict: { mode: 'practice', type: 'predict_output' },
  bug: { mode: 'practice', type: 'find_bug' },
  timed: { mode: 'test', type: '' },
};

function modeMeta(id) {
  return MODES.find((mode) => mode.id === id) || MODES[0];
}

function typeLabel(catalog, id) {
  return catalog?.types?.[id]?.label || String(id || '').replaceAll('_', ' ');
}

export default function QuizScreen({ nav, initialMode = null }) {
  const legacy = LEGACY_MODES[initialMode] || null;
  const [stage, setStage] = useState('setup');
  const [catalog, setCatalog] = useState(null);
  const [stats, setStats] = useState(null);
  const [setup, setSetup] = useState({
    language: 'java',
    level: 1,
    topic: '',
    mode: legacy?.mode || 'practice',
    type: legacy?.type || '',
  });
  const [quiz, setQuiz] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);

  const loadSetup = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const [nextCatalog, nextStats] = await Promise.all([
        api('/quiz/catalog'),
        api('/quiz/stats').catch(() => null),
      ]);
      setCatalog(nextCatalog);
      setStats(nextStats);
      setSetup((current) => {
        const language = nextCatalog.languages.find((item) => item.id === current.language) || nextCatalog.languages[0];
        const level = [1, 2, 3].includes(Number(current.level)) ? Number(current.level) : 1;
        const topics = language.topics.filter((item) => Number(item.levels?.[level] || 0) > 0);
        const topic = topics.some((item) => item.id === current.topic) ? current.topic : '';
        const type = nextCatalog.types?.[current.type] ? current.type : '';
        return { ...current, language: language.id, level, topic, type };
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadSetup(); }, [loadSetup]);

  const languageRow = useMemo(
    () => catalog?.languages.find((item) => item.id === setup.language) || catalog?.languages?.[0] || null,
    [catalog, setup.language],
  );
  const levelRow = languageRow?.levels?.[setup.level] || null;
  const topics = useMemo(
    () => (languageRow?.topics || []).filter((item) => Number(item.levels?.[setup.level] || 0) > 0),
    [languageRow, setup.level],
  );
  const topicRow = topics.find((item) => item.id === setup.topic) || null;
  const available = topicRow
    ? Number(topicRow.levels[setup.level] || 0)
    : topics.reduce((sum, item) => sum + Number(item.levels[setup.level] || 0), 0);

  function chooseLanguage(language) {
    setSetup((current) => ({ ...current, language, topic: '' }));
  }

  function chooseLevel(level) {
    setSetup((current) => ({ ...current, level, topic: '' }));
  }

  function useRecommended() {
    const recommended = stats?.recommended;
    if (!recommended) return;
    setSetup((current) => ({
      ...current,
      language: recommended.language,
      level: recommended.level,
      topic: recommended.topic || '',
      mode: 'practice',
      type: '',
    }));
  }

  const startQuiz = useCallback(async () => {
    setError('');
    setResult(null);
    setStage('loading');
    try {
      const parts = [
        `mode=${encodeURIComponent(setup.mode)}`,
        `language=${encodeURIComponent(setup.language)}`,
        `level=${setup.level}`,
        'count=10',
      ];
      if (setup.topic) parts.push(`topic=${encodeURIComponent(setup.topic)}`);
      if (setup.type) parts.push(`type=${encodeURIComponent(setup.type)}`);
      const payload = await api(`/quiz/questions?${parts.join('&')}`);
      if (!payload.questions?.length) throw new Error('No questions match that setup yet. Try another topic.');
      setQuiz({
        ...payload,
        index: 0,
        answers: {},
        feedback: {},
        hints: {},
        marked: {},
        startedAt: Date.now(),
      });
      setStage('run');
    } catch (err) {
      setError(err.message);
      setStage('setup');
    }
  }, [setup]);

  async function chooseOption(index) {
    if (!quiz || checking) return;
    const question = quiz.questions[quiz.index];
    if (quiz.feedback[question.id]) return;
    setQuiz((current) => ({ ...current, answers: { ...current.answers, [question.id]: index } }));
    if (setup.mode !== 'practice') return;
    setChecking(true);
    try {
      const feedback = await api('/quiz/check', {
        method: 'POST',
        body: { questionId: question.id, answer: index, mode: 'practice' },
      });
      setQuiz((current) => (current
        ? { ...current, feedback: { ...current.feedback, [question.id]: feedback } }
        : current));
    } catch (err) {
      setError(err.message);
      setQuiz((current) => {
        if (!current) return current;
        const answers = { ...current.answers };
        delete answers[question.id];
        return { ...current, answers };
      });
    } finally {
      setChecking(false);
    }
  }

  async function toggleHint(question) {
    if (!quiz || setup.mode !== 'practice') return;
    if (quiz.hints[question.id]) {
      setQuiz((current) => ({ ...current, hints: { ...current.hints, [question.id]: '' } }));
      return;
    }
    try {
      const payload = await api(`/quiz/hint?questionId=${encodeURIComponent(question.id)}&mode=practice`);
      setQuiz((current) => (current
        ? { ...current, hints: { ...current.hints, [question.id]: payload.hint } }
        : current));
    } catch (err) {
      setError(err.message);
    }
  }

  function toggleMark(question) {
    setQuiz((current) => (current
      ? { ...current, marked: { ...current.marked, [question.id]: !current.marked[question.id] } }
      : current));
  }

  function requestSubmit() {
    if (!quiz) return;
    const answered = quiz.questions.filter((question) => quiz.answers[question.id] != null).length;
    const unanswered = quiz.questions.length - answered;
    const marked = Object.values(quiz.marked).filter(Boolean).length;
    Alert.alert(
      'Submit quiz?',
      `${answered} of ${quiz.questions.length} answered${unanswered ? ` · ${unanswered} unanswered` : ''}${marked ? ` · ${marked} marked for review` : ''}.\n\nYou cannot change your answers after submitting.`,
      [
        { text: 'Keep answering', style: 'cancel' },
        { text: 'Submit', onPress: doSubmit },
      ],
    );
  }

  async function doSubmit() {
    if (!quiz) return;
    setError('');
    setStage('loading');
    try {
      const answers = quiz.questions.map((question) => ({
        id: question.id,
        answer: quiz.answers[question.id] == null ? -1 : quiz.answers[question.id],
      }));
      const payload = await api('/quiz/submit', {
        method: 'POST',
        timeoutMs: 30000,
        body: {
          mode: setup.mode,
          language: setup.language,
          level: setup.level,
          topic: setup.topic,
          answers,
          durationMs: Date.now() - quiz.startedAt,
        },
      });
      setResult(payload);
      setStage('result');
      api('/quiz/stats').then(setStats).catch(() => {});
    } catch (err) {
      setError(err.message);
      setStage('run');
    }
  }

  function leaveQuiz() {
    if (stage === 'run') {
      const answered = Object.keys(quiz?.answers || {}).length;
      if (answered) {
        Alert.alert('Leave this quiz?', 'Your current answers will not be scored.', [
          { text: 'Keep answering', style: 'cancel' },
          {
            text: 'Leave',
            style: 'destructive',
            onPress: () => { setQuiz(null); setStage('setup'); },
          },
        ]);
        return;
      }
      setQuiz(null);
      setStage('setup');
      return;
    }
    if (stage === 'setup') {
      nav.pop();
      return;
    }
    setStage('setup');
    setQuiz(null);
    setResult(null);
  }

  if (loading && !catalog) return <Screen scroll={false}><LoadingView label="Loading the quiz catalog…" /></Screen>;
  if (stage === 'loading') return <Screen scroll={false}><LoadingView label="Preparing your quiz…" /></Screen>;

  if (!catalog) {
    return (
      <Screen>
        <TopBar title="Quiz arena" subtitle="Choose a language, level, topic and mode." onBack={() => nav.pop()} />
        <ErrorNotice message={error || 'The quiz catalog could not be loaded.'} onRetry={loadSetup} />
      </Screen>
    );
  }

  if (stage === 'run' && quiz) {
    const question = quiz.questions[quiz.index];
    const selected = quiz.answers[question.id];
    const feedback = quiz.feedback[question.id];
    const marked = Boolean(quiz.marked[question.id]);
    const hint = quiz.hints[question.id];
    const answered = Object.keys(quiz.answers).length;
    const mode = modeMeta(setup.mode);
    return (
      <Screen>
        <TopBar
          title={quiz.label}
          subtitle={`${mode.label} mode · Question ${quiz.index + 1} of ${quiz.questions.length}`}
          onBack={leaveQuiz}
        />
        <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <Row style={{ flexWrap: 'wrap' }}>
            <Badge label={question.typeLabel || typeLabel(catalog, question.type)} color={colors.accent} />
            <Badge label={question.levelLabel || `Level ${question.level}`} color={colors.muted} soft="rgba(148,163,184,.08)" />
            <Badge label={question.topicLabel || question.topic} color={colors.violet} />
          </Row>
          <Text style={styles.answered}>{answered}/{quiz.questions.length} answered</Text>
        </Row>
        <ProgressBar value={((quiz.index + 1) / quiz.questions.length) * 100} />
        <Card>
          <Row style={{ justifyContent: 'space-between' }}>
            <Text style={styles.qMeta}>{question.typeLabel || typeLabel(catalog, question.type)}</Text>
            <Text style={styles.qTopic} numberOfLines={1}>{question.topicLabel || question.topic}</Text>
          </Row>
          <Text style={styles.prompt}>{question.prompt}</Text>
          {question.code ? <CodeBlock style={{ marginTop: 10 }}>{question.code}</CodeBlock> : null}
          <View style={{ gap: 8, marginTop: 13 }}>
            {question.options.map((option, index) => {
              const isSelected = selected === index;
              const isCorrect = Boolean(feedback) && feedback.correctIndex === index;
              const isWrong = Boolean(feedback) && isSelected && !feedback.correct;
              return (
                <Pressable
                  key={`${question.id}-${index}`}
                  onPress={() => chooseOption(index)}
                  style={[
                    styles.option,
                    isSelected && !feedback && styles.optionSelected,
                    isCorrect && styles.optionCorrect,
                    isWrong && styles.optionWrong,
                  ]}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: isSelected, disabled: Boolean(feedback) }}
                >
                  <View style={[
                    styles.optionKey,
                    isSelected && !feedback && styles.optionKeySelected,
                    isCorrect && styles.optionKeyCorrect,
                    isWrong && styles.optionKeyWrong,
                  ]}
                  >
                    <Text style={[
                      styles.optionKeyText,
                      isSelected && !feedback && styles.optionKeyTextSelected,
                      (isCorrect || isWrong) && styles.optionKeyTextSelected,
                    ]}
                    >
                      {String.fromCharCode(65 + index)}
                    </Text>
                  </View>
                  <Text style={styles.optionText}>{option}</Text>
                  {isCorrect ? <Text style={styles.optionTag}>Correct</Text> : null}
                  {isWrong ? <Text style={[styles.optionTag, styles.optionTagWrong]}>Your answer</Text> : null}
                </Pressable>
              );
            })}
          </View>
          {setup.mode === 'practice' && !feedback ? (
            <View style={{ marginTop: 12 }}>
              <Button
                label={hint ? 'Hide hint' : 'Show hint'}
                variant="ghost"
                small
                onPress={() => toggleHint(question)}
                style={{ alignSelf: 'flex-start' }}
              />
              {hint ? (
                <View style={styles.hint}>
                  <Text style={styles.hintText}><Text style={styles.hintLabel}>Hint: </Text>{hint}</Text>
                </View>
              ) : null}
            </View>
          ) : null}
          {checking ? <Text style={styles.checking}>Checking your answer…</Text> : null}
          {feedback ? (
            <View style={[styles.feedback, feedback.correct ? styles.feedbackCorrect : styles.feedbackWrong]}>
              <Text style={styles.feedbackHead}>{feedback.correct ? '✓ Correct' : '✗ Not quite'}</Text>
              {!feedback.correct ? (
                <Text style={styles.feedbackText}><Text style={styles.feedbackLabel}>Correct answer: </Text>{feedback.correctOption}</Text>
              ) : null}
              {!feedback.correct && feedback.selectedFeedback ? (
                <Text style={styles.feedbackText}><Text style={styles.feedbackLabel}>Why your choice is not right: </Text>{feedback.selectedFeedback}</Text>
              ) : null}
              <Text style={styles.feedbackText}>{feedback.explanation}</Text>
              <Text style={styles.feedbackMuted}><Text style={styles.feedbackLabel}>Common misconception: </Text>{feedback.misconception}</Text>
            </View>
          ) : null}
        </Card>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dots}>
          {quiz.questions.map((item, index) => (
            <Pressable
              key={item.id}
              onPress={() => setQuiz((current) => ({ ...current, index }))}
              style={[
                styles.dot,
                quiz.answers[item.id] != null && styles.dotAnswered,
                quiz.marked[item.id] && styles.dotMarked,
                index === quiz.index && styles.dotActive,
              ]}
              accessibilityRole="button"
              accessibilityLabel={`Go to question ${index + 1}`}
            >
              <Text style={[styles.dotText, index === quiz.index && styles.dotTextActive]}>{index + 1}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <Row>
          <Button
            label="← Previous"
            variant="ghost"
            onPress={() => setQuiz((current) => ({ ...current, index: Math.max(0, current.index - 1) }))}
            disabled={quiz.index === 0}
            style={{ flex: 1 }}
          />
          {quiz.index < quiz.questions.length - 1 ? (
            <Button
              label="Next →"
              onPress={() => setQuiz((current) => ({ ...current, index: Math.min(current.questions.length - 1, current.index + 1) }))}
              style={{ flex: 1 }}
            />
          ) : (
            <Button label="Submit quiz ✓" variant="success" onPress={requestSubmit} style={{ flex: 1 }} />
          )}
        </Row>
        <Row style={{ justifyContent: 'space-between' }}>
          <Button
            label={marked ? '★ Marked for review' : '☆ Mark for review'}
            variant="ghost"
            small
            onPress={() => toggleMark(question)}
            style={{ flex: 1 }}
          />
          {quiz.index < quiz.questions.length - 1 ? (
            <Button label="Submit quiz" variant="ghost" small onPress={requestSubmit} style={{ flex: 1 }} />
          ) : null}
        </Row>
        {error ? <ErrorNotice message={error} onRetry={() => setError('')} /> : null}
        <Text style={styles.note}>
          {setup.mode === 'practice'
            ? 'Practice mode checks each answer immediately. Your final score is saved when you submit.'
            : 'Test mode keeps every answer and explanation hidden until you submit.'}
        </Text>
      </Screen>
    );
  }

  if (stage === 'result' && result) {
    const perfect = result.score === result.total;
    const weak = result.weakTopics || [];
    return (
      <Screen>
        <TopBar
          title="Quiz result"
          subtitle={result.label || quiz?.label || 'Quiz'}
          onBack={() => { setStage('setup'); setQuiz(null); setResult(null); }}
        />
        <Card style={perfect ? styles.perfect : undefined}>
          <Row style={{ gap: 14 }}>
            <View style={[styles.scoreRing, perfect && { borderColor: 'rgba(52,211,153,.5)' }]}>
              <Text style={styles.scorePct}>{result.percent}%</Text>
              <Text style={styles.scoreRaw}>{result.score}/{result.total}</Text>
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={styles.resultHead}>
                {perfect ? 'Perfect score.' : result.percent >= 70 ? 'Strong work.' : 'Keep practising.'}
              </Text>
              <Muted>{result.durationMs != null ? `${Math.round(result.durationMs / 1000)}s` : 'completed'} · saved to your account</Muted>
              <Row style={{ marginTop: 9, flexWrap: 'wrap' }}>
                <Button label="Play again" small onPress={startQuiz} />
                <Button
                  label="Change setup"
                  variant="ghost"
                  small
                  onPress={() => { setStage('setup'); setQuiz(null); setResult(null); }}
                />
              </Row>
            </View>
          </Row>
        </Card>

        {weak.length ? (
          <Card>
            <Text style={styles.cardTitle}>Topics to revisit</Text>
            <View style={{ gap: 8, marginTop: 8 }}>
              {weak.map((item) => (
                <View key={`${item.language}:${item.topic}`} style={styles.weakRow}>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={styles.weakTitle}>{item.topicLabel || item.topic}</Text>
                    <Muted>{item.score}/{item.total} correct · {item.accuracy}%</Muted>
                  </View>
                  {item.practiceTopicId ? (
                    <Button
                      label="Practice"
                      small
                      variant="ghost"
                      onPress={() => nav.push('topic', {
                        topicId: item.practiceTopicId,
                        name: item.topicLabel,
                        languageId: item.language,
                      })}
                    />
                  ) : null}
                </View>
              ))}
            </View>
          </Card>
        ) : null}

        <SectionTitle title="Review answers" sub="Every answer, with the reasoning behind it." />
        <View style={{ gap: 8 }}>
          {result.details.map((detail, index) => (
            <Card key={detail.id} style={{ borderLeftWidth: 3, borderLeftColor: detail.correct ? colors.green : colors.red }}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Text style={styles.reviewTitle}>Question {index + 1}</Text>
                <Badge label={detail.correct ? '✓ Correct' : '✗ Wrong'} color={detail.correct ? colors.green : colors.red} />
              </Row>
              <Text style={styles.reviewPrompt}>{detail.prompt}</Text>
              {detail.code ? <CodeBlock style={{ marginTop: 8 }}>{detail.code}</CodeBlock> : null}
              <Text style={styles.reviewAnswer}><Text style={styles.reviewLabel}>Correct answer: </Text>{detail.correctOption}</Text>
              {!detail.correct ? (
                <Text style={styles.reviewAnswer}>
                  <Text style={styles.reviewLabel}>Your answer: </Text>
                  {detail.selected != null && detail.selected >= 0 ? detail.options?.[detail.selected] : 'not answered'}
                </Text>
              ) : null}
              <View style={styles.explanation}><Text style={styles.explanationText}>{detail.explanation || ''}</Text></View>
              {detail.misconception ? (
                <Text style={styles.reviewMuted}><Text style={styles.reviewLabel}>Common misconception: </Text>{detail.misconception}</Text>
              ) : null}
            </Card>
          ))}
        </View>
        <Button label="Back to dashboard" variant="ghost" onPress={() => nav.reset('home')} />
      </Screen>
    );
  }

  return (
    <Screen>
      <TopBar
        title="Quiz arena"
        subtitle="Choose a language, level, topic and mode. Every attempt is scored on the server."
        onBack={() => nav.pop()}
      />
      {error ? <ErrorNotice message={error} onRetry={loadSetup} /> : null}

      <SectionTitle title="1. Language" sub="Each language has its own questions, examples and explanations." />
      <View style={styles.grid}>
        {catalog.languages.map((item) => {
          const selected = setup.language === item.id;
          const meta = langMeta[item.id] || { color: colors.accent, soft: 'rgba(96,165,250,.15)', mark: '?' };
          return (
            <Pressable
              key={item.id}
              onPress={() => chooseLanguage(item.id)}
              style={[styles.langCard, selected && styles.selected]}
              accessibilityRole="button"
              accessibilityState={{ selected }}
            >
              <View style={[styles.langMark, { backgroundColor: meta.soft, borderColor: `${meta.color}55` }]}>
                <Text style={[styles.langMarkText, { color: meta.color }]}>{meta.mark}</Text>
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.choiceTitle}>{item.name}</Text>
                <Text style={styles.choiceMeta}>{item.total} questions</Text>
              </View>
              {selected ? <Text style={styles.check}>✓</Text> : null}
            </Pressable>
          );
        })}
      </View>

      <SectionTitle title="2. Level" sub="Levels get harder gradually. You can change level at any time." />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cardsRow}>
        {LEVELS.map((level) => {
          const selected = setup.level === level.id;
          const row = languageRow?.levels?.[level.id];
          return (
            <Pressable
              key={level.id}
              onPress={() => chooseLevel(level.id)}
              style={[styles.levelCard, selected && styles.selected]}
              accessibilityRole="button"
              accessibilityState={{ selected }}
            >
              <Badge label={`Level ${level.id}`} color={selected ? colors.accent : colors.muted} />
              <Text style={styles.choiceTitle}>{row?.label || level.label}</Text>
              <Text style={styles.levelHint}>{level.hint}</Text>
              <Text style={styles.choiceMeta}>{row?.total || 0} questions</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <SectionTitle title="3. Topic" sub="Pick one topic for focused practice, or keep Mixed topics." />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        <Pressable
          onPress={() => setSetup((current) => ({ ...current, topic: '' }))}
          style={[styles.chip, !setup.topic && styles.chipSelected]}
          accessibilityRole="button"
          accessibilityState={{ selected: !setup.topic }}
        >
          <Text style={[styles.chipText, !setup.topic && styles.chipTextSelected]}>Mixed topics</Text>
          <Text style={styles.chipMeta}>{topics.reduce((sum, item) => sum + Number(item.levels[setup.level] || 0), 0)}</Text>
        </Pressable>
        {topics.map((item) => {
          const selected = setup.topic === item.id;
          return (
            <Pressable
              key={item.id}
              onPress={() => setSetup((current) => ({ ...current, topic: item.id }))}
              style={[styles.chip, selected && styles.chipSelected]}
              accessibilityRole="button"
              accessibilityState={{ selected }}
            >
              <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{item.label}</Text>
              <Text style={styles.chipMeta}>{item.levels[setup.level]}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <SectionTitle title="4. Question focus" sub="Optional. Leave All types for a mixed round." />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        <Pressable
          onPress={() => setSetup((current) => ({ ...current, type: '' }))}
          style={[styles.chip, !setup.type && styles.chipSelected]}
          accessibilityRole="button"
          accessibilityState={{ selected: !setup.type }}
        >
          <Text style={[styles.chipText, !setup.type && styles.chipTextSelected]}>All types</Text>
        </Pressable>
        {Object.entries(catalog.types).map(([id, item]) => {
          const selected = setup.type === id;
          return (
            <Pressable
              key={id}
              onPress={() => setSetup((current) => ({ ...current, type: id }))}
              style={[styles.chip, selected && styles.chipSelected]}
              accessibilityRole="button"
              accessibilityState={{ selected }}
            >
              <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{item.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <SectionTitle title="5. Mode" sub="Both modes are scored on the server and saved to your account." />
      <View style={{ gap: 9 }}>
        {MODES.map((item) => {
          const selected = setup.mode === item.id;
          return (
            <Pressable
              key={item.id}
              onPress={() => setSetup((current) => ({ ...current, mode: item.id }))}
              style={[styles.modeCard, selected && styles.selected]}
              accessibilityRole="button"
              accessibilityState={{ selected }}
            >
              <View style={styles.modeIcon}><Text style={styles.modeIconText}>{item.icon}</Text></View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.choiceTitle}>{item.label} mode</Text>
                <Text style={styles.modeHint}>{item.hint}</Text>
              </View>
              {selected ? <Text style={styles.check}>✓</Text> : <Text style={styles.arrow}>→</Text>}
            </Pressable>
          );
        })}
      </View>

      <Card style={styles.startCard}>
        <Text style={styles.startLabel}>Your quiz</Text>
        <Text style={styles.startSummary}>
          {languageRow?.name || 'Java'} · {levelRow?.label || LEVELS[setup.level - 1]?.label} · {topicRow?.label || 'Mixed topics'} · {setup.type ? typeLabel(catalog, setup.type) : 'All question types'} · {modeMeta(setup.mode).label}
        </Text>
        <Text style={styles.choiceMeta}>
          {Math.min(10, available)} questions or fewer · about {Math.max(2, Math.round(Math.min(10, available) * 0.8))} minutes
        </Text>
        <Button label="Start quiz →" onPress={startQuiz} style={{ marginTop: 10 }} />
      </Card>

      <SectionTitle
        title="Your record"
        sub={stats?.attempts ? `${stats.attempts} attempt${stats.attempts === 1 ? '' : 's'} · ${stats.accuracy}% accuracy` : 'No attempts yet'}
      />
      {stats?.attempts ? (
        <Card>
          <Row style={{ flexWrap: 'wrap' }}>
            <View style={styles.stat}><Text style={styles.statValue}>{stats.accuracy}%</Text><Text style={styles.statLabel}>Accuracy</Text></View>
            <View style={styles.stat}><Text style={styles.statValue}>{stats.uniqueQuestionsCorrect || 0}</Text><Text style={styles.statLabel}>Questions correct</Text></View>
            <View style={styles.stat}><Text style={styles.statValue}>{stats.attempts}</Text><Text style={styles.statLabel}>Attempts</Text></View>
            <View style={styles.stat}><Text style={styles.statValue}>{stats.best ? `${stats.best.score}/${stats.best.total}` : '—'}</Text><Text style={styles.statLabel}>Best</Text></View>
          </Row>
          <View style={{ gap: 7, marginTop: 11 }}>
            {(stats.byLanguage || []).map((row) => (
              <View key={row.language} style={styles.statRow}>
                <Text style={styles.statName}>{row.name || langMeta[row.language]?.name || row.language}</Text>
                <ProgressBar value={row.accuracy} color={langMeta[row.language]?.color || colors.accent} style={{ flex: 1 }} />
                <Text style={styles.statPct}>{row.accuracy}%</Text>
              </View>
            ))}
          </View>
        </Card>
      ) : (
        <Card>
          <Text style={styles.cardTitle}>Your first quiz is waiting</Text>
          <Muted style={{ marginTop: 3 }}>Your first score will be saved to this account and shown on the web progress dashboard too.</Muted>
        </Card>
      )}

      {stats?.recommended ? (
        <Card>
          <Text style={styles.cardTitle}>Recommended next</Text>
          <Muted style={{ marginTop: 3 }}>
            {stats.recommended.languageName} · {stats.recommended.levelLabel}
            {stats.recommended.topicLabel ? ` · ${stats.recommended.topicLabel}` : ''}
          </Muted>
          <Muted style={{ marginTop: 4 }}>{stats.recommended.reason}</Muted>
          <Button label="Use this setup" variant="ghost" small onPress={useRecommended} style={{ marginTop: 9, alignSelf: 'flex-start' }} />
        </Card>
      ) : null}

      <Text style={styles.note}>Questions come from a curated bank verified against real execution. The server never sends answers before you submit.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cardsRow: { gap: 9, paddingVertical: 2 },
  langCard: { flexDirection: 'row', alignItems: 'center', gap: 10, flexBasis: '48%', flexGrow: 1, minWidth: 150, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.panel, borderRadius: 12, padding: 11 },
  langMark: { width: 34, height: 34, borderRadius: 9, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  langMarkText: { fontSize: 11, fontWeight: '900' },
  selected: { borderColor: 'rgba(96,165,250,.6)', backgroundColor: 'rgba(96,165,250,.1)' },
  check: { color: colors.accent, fontSize: 14, fontWeight: '900' },
  choiceTitle: { color: colors.text, fontSize: 14, fontWeight: '800' },
  choiceMeta: { color: colors.muted, fontSize: 11.5, marginTop: 1 },
  levelCard: { width: 158, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.panel, borderRadius: 12, padding: 12, gap: 5 },
  levelHint: { color: colors.muted, fontSize: 11.5, lineHeight: 16, minHeight: 48 },
  chips: { gap: 7, paddingVertical: 2 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.panel, borderRadius: 999, paddingHorizontal: 11, paddingVertical: 7 },
  chipSelected: { borderColor: 'rgba(96,165,250,.6)', backgroundColor: 'rgba(96,165,250,.13)' },
  chipText: { color: colors.muted, fontSize: 12.5, fontWeight: '650' },
  chipTextSelected: { color: '#dbeafe' },
  chipMeta: { color: colors.muted2, fontSize: 10.5, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
  modeCard: { flexDirection: 'row', alignItems: 'center', gap: 11, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.panel, borderRadius: 12, padding: 13 },
  modeIcon: { width: 38, height: 38, borderRadius: 10, backgroundColor: 'rgba(96,165,250,.12)', alignItems: 'center', justifyContent: 'center' },
  modeIconText: { color: '#bfdbfe', fontSize: 17, fontWeight: '900' },
  modeHint: { color: colors.muted, fontSize: 12, lineHeight: 17, marginTop: 2 },
  arrow: { color: colors.muted2, fontSize: 16 },
  startCard: { borderColor: 'rgba(96,165,250,.3)', backgroundColor: 'rgba(96,165,250,.06)' },
  startLabel: { color: colors.muted, fontSize: 10.5, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.4 },
  startSummary: { color: colors.text, fontSize: 14.5, fontWeight: '800', lineHeight: 20, marginTop: 4 },
  answered: { color: colors.muted, fontSize: 11.5 },
  qMeta: { color: colors.muted, fontSize: 11.5, fontWeight: '700', flex: 1 },
  qTopic: { color: colors.muted2, fontSize: 10.5, maxWidth: 130 },
  prompt: { color: colors.text, fontSize: 18, lineHeight: 26, fontWeight: '700', letterSpacing: -0.2, marginTop: 10 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: colors.border, backgroundColor: 'rgba(17,28,51,.45)', borderRadius: 10, padding: 10 },
  optionSelected: { borderColor: colors.accent, backgroundColor: 'rgba(96,165,250,.12)' },
  optionCorrect: { borderColor: 'rgba(52,211,153,.55)', backgroundColor: 'rgba(52,211,153,.1)' },
  optionWrong: { borderColor: 'rgba(248,113,113,.5)', backgroundColor: 'rgba(248,113,113,.09)' },
  optionKey: { width: 27, height: 27, borderRadius: 7, backgroundColor: 'rgba(148,163,184,.1)', alignItems: 'center', justifyContent: 'center' },
  optionKeySelected: { backgroundColor: colors.accent },
  optionKeyCorrect: { backgroundColor: colors.green },
  optionKeyWrong: { backgroundColor: colors.red },
  optionKeyText: { color: colors.muted, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace', fontSize: 11, fontWeight: '800' },
  optionKeyTextSelected: { color: '#06111f' },
  optionText: { color: '#dbe7f5', fontSize: 14, lineHeight: 20, flex: 1 },
  optionTag: { color: '#6ee7b7', fontSize: 10, fontWeight: '900', backgroundColor: 'rgba(52,211,153,.14)', borderRadius: 5, paddingHorizontal: 6, paddingVertical: 2 },
  optionTagWrong: { color: '#fca5a5', backgroundColor: 'rgba(248,113,113,.14)' },
  hint: { marginTop: 9, borderWidth: 1, borderColor: 'rgba(251,191,36,.25)', backgroundColor: 'rgba(251,191,36,.06)', borderRadius: 8, padding: 10 },
  hintText: { color: '#fde68a', fontSize: 12.5, lineHeight: 18 },
  hintLabel: { fontWeight: '800' },
  checking: { color: colors.muted, fontSize: 12.5, marginTop: 10 },
  feedback: { marginTop: 13, borderWidth: 1, borderLeftWidth: 3, borderRadius: 9, padding: 11 },
  feedbackCorrect: { borderColor: 'rgba(52,211,153,.25)', borderLeftColor: colors.green, backgroundColor: 'rgba(52,211,153,.05)' },
  feedbackWrong: { borderColor: 'rgba(248,113,113,.25)', borderLeftColor: colors.red, backgroundColor: 'rgba(248,113,113,.05)' },
  feedbackHead: { color: colors.text, fontSize: 14, fontWeight: '800', marginBottom: 4 },
  feedbackText: { color: '#c7d5e8', fontSize: 12.5, lineHeight: 18, marginTop: 5 },
  feedbackMuted: { color: colors.muted, fontSize: 12, lineHeight: 17, marginTop: 7 },
  feedbackLabel: { color: colors.text, fontWeight: '700' },
  dots: { gap: 5, paddingVertical: 2 },
  dot: { width: 28, height: 28, borderRadius: 7, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  dotAnswered: { borderColor: 'rgba(52,211,153,.35)', backgroundColor: 'rgba(52,211,153,.09)' },
  dotMarked: { borderColor: 'rgba(251,191,36,.5)', backgroundColor: 'rgba(251,191,36,.08)' },
  dotActive: { borderColor: colors.accent, backgroundColor: 'rgba(96,165,250,.16)' },
  dotText: { color: colors.muted, fontSize: 10.5, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
  dotTextActive: { color: '#fff' },
  note: { color: colors.muted2, fontSize: 10.5, lineHeight: 15, textAlign: 'center' },
  cardTitle: { color: colors.text, fontSize: 15, fontWeight: '800' },
  stat: { flex: 1, minWidth: 70, backgroundColor: colors.bgSoft, borderWidth: 1, borderColor: colors.borderSoft, borderRadius: 9, padding: 9 },
  statValue: { color: colors.text, fontSize: 17, fontWeight: '800' },
  statLabel: { color: colors.muted, fontSize: 10, marginTop: 1 },
  statRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statName: { color: colors.muted, fontSize: 11.5, width: 54 },
  statPct: { color: colors.muted, fontSize: 10.5, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace', width: 36, textAlign: 'right' },
  perfect: { borderColor: 'rgba(52,211,153,.35)' },
  scoreRing: { width: 92, height: 92, borderRadius: 46, borderWidth: 5, borderColor: 'rgba(96,165,250,.3)', alignItems: 'center', justifyContent: 'center' },
  scorePct: { color: colors.text, fontSize: 23, fontWeight: '900', letterSpacing: -0.8 },
  scoreRaw: { color: colors.muted, fontSize: 10.5 },
  resultHead: { color: colors.text, fontSize: 20, fontWeight: '800', letterSpacing: -0.4 },
  weakRow: { flexDirection: 'row', alignItems: 'center', gap: 9, borderWidth: 1, borderColor: colors.borderSoft, backgroundColor: colors.bgSoft, borderRadius: 9, padding: 9 },
  weakTitle: { color: colors.text, fontSize: 13, fontWeight: '800' },
  reviewTitle: { color: colors.text, fontSize: 13, fontWeight: '800' },
  reviewPrompt: { color: '#dbe7f5', fontSize: 13.5, lineHeight: 19, marginTop: 7, fontWeight: '650' },
  reviewAnswer: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 5 },
  reviewLabel: { color: colors.text, fontWeight: '700' },
  reviewMuted: { color: colors.muted, fontSize: 11.5, lineHeight: 17, marginTop: 7 },
  explanation: { marginTop: 7, backgroundColor: 'rgba(96,165,250,.06)', borderRadius: 7, padding: 8 },
  explanationText: { color: '#c7d5e8', fontSize: 12, lineHeight: 18 },
});
