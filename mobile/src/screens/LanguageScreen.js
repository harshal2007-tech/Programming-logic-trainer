import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { api } from '../api';
import { colors, langMeta } from '../theme';
import { Badge, Card, EmptyState, ErrorNotice, LoadingView, Screen, TopBar } from '../components/ui';

export default function LanguageScreen({ nav, languageId, name }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      setData(await api(`/languages/${encodeURIComponent(languageId)}`));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [languageId]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <Screen scroll={false}><LoadingView label="Loading topics…" /></Screen>;

  const meta = langMeta[languageId] || { mark: '?', color: colors.accent, soft: 'rgba(96,165,250,.15)' };
  const language = data?.language;
  const topics = data?.topics || [];

  return (
    <Screen>
      <TopBar
        title={language?.name || name || 'Language'}
        subtitle={`${topics.length} topics · pick a topic to see its exercises`}
        onBack={() => nav.pop()}
      />
      {error ? <ErrorNotice message={error} onRetry={load} /> : null}

      <Card style={styles.heroCard}>
        <View style={styles.heroRow}>
          <View style={[styles.mark, { backgroundColor: meta.soft, borderColor: `${meta.color}55` }]}>
            <Text style={[styles.markText, { color: meta.color }]}>{meta.mark}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroTitle}>{language?.name || name}</Text>
            <Text style={styles.heroBody}>{language?.description || 'Choose a topic below.'}</Text>
          </View>
        </View>
      </Card>

      {topics.length ? topics.map((topic, index) => (
        <Pressable
          key={topic.id}
          style={({ pressed }) => [styles.topicRow, pressed && { opacity: 0.86 }]}
          onPress={() => nav.push('topic', { topicId: topic.id, name: topic.name, languageId })}
          accessibilityRole="button"
        >
          <View style={styles.topicIndex}><Text style={styles.topicIndexText}>{String(index + 1).padStart(2, '0')}</Text></View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.topicName}>{topic.name}</Text>
            <Text style={styles.topicDesc} numberOfLines={2}>{topic.description}</Text>
            <View style={styles.topicMeta}>
              <Badge label={`${topic.questionCount} exercises`} color={meta.color} />
              <Text style={styles.verified}>{topic.verifiedCount}/{topic.questionCount} verified</Text>
            </View>
          </View>
          <Text style={styles.arrow}>→</Text>
        </Pressable>
      )) : (
        <EmptyState title="No topics yet" body="This language has no published topics. Try another language." />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroCard: { backgroundColor: colors.panel2 },
  heroRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  mark: { width: 44, height: 44, borderRadius: 11, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  markText: { fontSize: 14, fontWeight: '900' },
  heroTitle: { color: colors.text, fontSize: 20, fontWeight: '800', letterSpacing: -0.3 },
  heroBody: { color: colors.muted, fontSize: 13, lineHeight: 19, marginTop: 3 },
  topicRow: { flexDirection: 'row', alignItems: 'center', gap: 11, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.panel, borderRadius: 12, padding: 12 },
  topicIndex: { width: 31, height: 31, borderRadius: 8, backgroundColor: 'rgba(148,163,184,.08)', alignItems: 'center', justifyContent: 'center' },
  topicIndexText: { color: colors.muted2, fontSize: 11, fontWeight: '800' },
  topicName: { color: colors.text, fontSize: 15, fontWeight: '800' },
  topicDesc: { color: colors.muted, fontSize: 12, lineHeight: 17, marginTop: 2 },
  topicMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 7 },
  verified: { color: colors.muted2, fontSize: 10.5 },
  arrow: { color: colors.muted2, fontSize: 16 },
});
