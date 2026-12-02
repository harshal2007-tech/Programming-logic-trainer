import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { api } from '../api';
import { colors, langMeta } from '../theme';
import { Badge, EmptyState, ErrorNotice, LoadingView, Screen, TopBar } from '../components/ui';

const LEVELS = [
  { level: 1, name: 'Level 1 · Foundations', hint: 'Syntax, input/output and simple logic' },
  { level: 2, name: 'Level 2 · Applied', hint: 'Loops, conditions and functions' },
  { level: 3, name: 'Level 3 · Challenge', hint: 'Harder combinations and edge cases' },
];

export default function TopicScreen({ nav, topicId, name, languageId }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      setData(await api(`/topics/${encodeURIComponent(topicId)}`));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [topicId]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <Screen scroll={false}><LoadingView label="Loading exercises…" /></Screen>;

  const topic = data?.topic;
  const language = data?.language;
  const questions = data?.questions || [];
  const meta = langMeta[language?.id || languageId] || { color: colors.accent };
  const grouped = LEVELS.map((level) => ({
    ...level,
    questions: questions.filter((q) => Number(q.level) === level.level),
  })).filter((group) => group.questions.length);

  return (
    <Screen>
      <TopBar
        title={topic?.name || name || 'Topic'}
        subtitle={`${language?.name || ''}${language?.name ? ' · ' : ''}${questions.length} exercises`}
        onBack={() => nav.pop()}
      />
      {error ? <ErrorNotice message={error} onRetry={load} /> : null}

      {grouped.length ? grouped.map((group) => (
        <View key={group.level} style={{ gap: 8 }}>
          <View style={styles.levelHead}>
            <Text style={styles.levelTitle}>{group.name}</Text>
            <Text style={styles.levelHint}>{group.hint}</Text>
          </View>
          {group.questions.map((q) => (
            <Pressable
              key={q.id}
              style={({ pressed }) => [styles.qRow, pressed && { opacity: 0.86 }]}
              onPress={() => nav.push('question', { questionId: q.id })}
              accessibilityRole="button"
            >
              <View style={[styles.seq, { backgroundColor: `${meta.color}18`, borderColor: `${meta.color}44` }]}>
                <Text style={[styles.seqText, { color: meta.color }]}>{String(q.seq).padStart(2, '0')}</Text>
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.qTitle} numberOfLines={2}>{q.title}</Text>
                <View style={styles.qMeta}>
                  <Badge label={String(q.type || 'coding').replaceAll('_', ' ')} color={colors.muted} soft="rgba(148,163,184,.08)" />
                </View>
              </View>
              <Text style={styles.arrow}>→</Text>
            </Pressable>
          ))}
        </View>
      )) : (
        <EmptyState title="No exercises yet" body="This topic has no published exercises." />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  levelHead: { marginTop: 4 },
  levelTitle: { color: colors.text, fontSize: 15, fontWeight: '800' },
  levelHint: { color: colors.muted2, fontSize: 11.5, marginTop: 1 },
  qRow: { flexDirection: 'row', alignItems: 'center', gap: 11, borderWidth: 1, borderColor: colors.borderSoft, backgroundColor: colors.panel, borderRadius: 11, padding: 11 },
  seq: { width: 34, height: 34, borderRadius: 9, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  seqText: { fontSize: 11, fontWeight: '800' },
  qTitle: { color: colors.text, fontSize: 14, fontWeight: '700', lineHeight: 19 },
  qMeta: { flexDirection: 'row', marginTop: 5 },
  arrow: { color: colors.muted2, fontSize: 16 },
});
