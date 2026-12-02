import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { api } from '../api';
import { colors, langMeta, statusOf } from '../theme';
import {
  Badge, Button, Card, ErrorNotice, LoadingView, Muted, ProgressBar, Row, Screen, SectionTitle, StatCard,
} from '../components/ui';

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function timeAgo(value) {
  const ts = Number(value) || 0;
  if (!ts) return '';
  const diff = Math.max(0, Date.now() - ts);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(ts).toLocaleDateString();
}

function pct(part, total) {
  return total > 0 ? Math.round((Number(part) / Number(total)) * 100) : 0;
}

export default function HomeScreen({ session, nav, onLogout }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (isRefresh = false) => {
    setError('');
    if (isRefresh) setRefreshing(true);
    try {
      const [profile, stats, quiz] = await Promise.all([
        api('/profile'),
        api('/stats'),
        api('/quiz/stats').catch(() => null),
      ]);
      setData({ profile, stats, quiz });
    } catch (err) {
      if (err.status === 401) { onLogout(); return; }
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [onLogout]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <Screen scroll={false}><LoadingView label="Loading your dashboard…" /></Screen>;

  const profile = data?.profile;
  const stats = data?.stats;
  const quiz = data?.quiz;
  const total = profile?.totalQuestions || stats?.totals?.questions || 0;
  const completed = profile?.completed || 0;
  const byLang = new Map((profile?.byLanguage || []).map((row) => [row.language, row]));
  const languages = stats?.languages || [];
  const recent = (profile?.recent || []).slice(0, 4);

  return (
    <Screen
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={colors.accent} colors={[colors.accent]} />}
    >
      <View style={styles.headerRow}>
        <View style={styles.brand}>
          <View style={styles.brandMark}><Text style={styles.brandMarkText}>PLT</Text></View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.brandName} numberOfLines={1}>Programming Logic Trainer</Text>
            <Text style={styles.brandSub} numberOfLines={1}>@{session.user.username}</Text>
          </View>
        </View>
        <Button label="Sign out" variant="ghost" small onPress={onLogout} />
      </View>

      <View style={styles.hero}>
        <Text style={styles.heroTitle}>{greeting()}, {session.user.username}.</Text>
        <Text style={styles.heroBody}>Pick up where you left off, or start a short quiz to warm up.</Text>
      </View>

      <ErrorNotice message={error} onRetry={() => load()} />

      <View style={styles.statRow}>
        <StatCard value={`${completed}/${total}`} label="Exercises complete" color={colors.green} />
        <StatCard value={`${pct(completed, total)}%`} label="Overall progress" color={colors.accent} />
        <StatCard value={quiz?.attempts ? `${quiz.accuracy}%` : '—'} label="Quiz accuracy" color={colors.violet} />
      </View>

      <View style={styles.quickRow}>
        <Pressable style={styles.quickCard} onPress={() => nav.push('quiz')} accessibilityRole="button">
          <Text style={styles.quickIcon}>?</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.quickTitle}>Quiz arena</Text>
            <Text style={styles.quickBody}>Java, Python, C and C++ · practice or test</Text>
          </View>
          <Text style={styles.arrow}>→</Text>
        </Pressable>
        <Pressable style={styles.quickCard} onPress={() => nav.push('compare')} accessibilityRole="button">
          <Text style={styles.quickIcon}>⇄</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.quickTitle}>Compare languages</Text>
            <Text style={styles.quickBody}>One idea in Java, Python, C and C++</Text>
          </View>
          <Text style={styles.arrow}>→</Text>
        </Pressable>
      </View>

      <SectionTitle title="Your languages" sub="Progress is shared with the web app" />
      <View style={styles.langGrid}>
        {languages.map((lang) => {
          const meta = langMeta[lang.id] || { name: lang.name, mark: '?', color: colors.accent, soft: 'rgba(96,165,250,.15)' };
          const done = Number(byLang.get(lang.id)?.completed || 0);
          const percent = pct(done, lang.questions || 0);
          return (
            <Pressable
              key={lang.id}
              style={({ pressed }) => [styles.langCard, pressed && { opacity: 0.85 }]}
              onPress={() => nav.push('language', { languageId: lang.id, name: lang.name })}
              accessibilityRole="button"
              accessibilityLabel={`Open ${lang.name}`}
            >
              <View style={[styles.langMark, { backgroundColor: meta.soft, borderColor: `${meta.color}55` }]}>
                <Text style={[styles.langMarkText, { color: meta.color }]}>{meta.mark}</Text>
              </View>
              <Text style={styles.langName}>{lang.name}</Text>
              <Text style={styles.langMeta}>{done} of {lang.questions} done</Text>
              <ProgressBar value={percent} color={meta.color} style={{ marginTop: 8 }} />
              <Text style={styles.langPercent}>{percent}%</Text>
            </Pressable>
          );
        })}
      </View>

      {quiz?.attempts ? (
        <Card>
          <Row style={{ justifyContent: 'space-between' }}>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>Quiz performance</Text>
              <Muted>{quiz.attempts} attempt{quiz.attempts === 1 ? '' : 's'} · {quiz.score}/{quiz.questions} correct</Muted>
            </View>
            <Badge label={quiz.best ? `Best ${quiz.best.score}/${quiz.best.total}` : 'Server scored'} color={colors.violet} />
          </Row>
          <View style={{ gap: 7, marginTop: 11 }}>
            {(quiz.byMode || []).map((row) => (
              <View key={row.mode} style={styles.modeRow}>
                <Text style={styles.modeName} numberOfLines={1}>{row.mode === 'practice' ? 'Practice mode' : 'Test mode'}</Text>
                <ProgressBar value={row.accuracy} color={colors.violet} style={{ flex: 1 }} />
                <Text style={styles.modePct}>{row.accuracy}%</Text>
              </View>
            ))}
          </View>
        </Card>
      ) : (
        <Card>
          <Text style={styles.cardTitle}>Your first quiz is waiting</Text>
          <Muted style={{ marginTop: 3 }}>Choose a language, level and topic. Practice explains each answer; Test keeps answers hidden until you submit.</Muted>
          <Button label="Start a quiz" onPress={() => nav.push('quiz')} style={{ marginTop: 11 }} />
        </Card>
      )}

      <SectionTitle title="Jump back in" sub="Recent submissions, newest first" />
      {recent.length ? (
        <View style={{ gap: 8 }}>
          {recent.map((row) => {
            const status = statusOf(row.status);
            return (
              <Pressable
                key={row.id}
                style={({ pressed }) => [styles.recentRow, pressed && { opacity: 0.85 }]}
                onPress={() => nav.push('question', { questionId: row.questionId })}
                accessibilityRole="button"
              >
                <View style={[styles.recentIcon, { backgroundColor: `${status.color}22` }]}>
                  <Text style={{ color: status.color, fontWeight: '800' }}>{status.icon}</Text>
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={styles.recentTitle} numberOfLines={1}>{row.title}</Text>
                  <Text style={styles.recentSub} numberOfLines={1}>{status.label} · {row.passed}/{row.total} tests · {timeAgo(row.createdAt)}</Text>
                </View>
                <Text style={styles.arrow}>→</Text>
              </Pressable>
            );
          })}
        </View>
      ) : (
        <Card>
          <Text style={styles.cardTitle}>No submissions yet</Text>
          <Muted style={{ marginTop: 3 }}>Open a language, choose a topic and run your first program. Progress appears here immediately.</Muted>
          {languages[0] ? (
            <Button label={`Start ${languages[0].name}`} onPress={() => nav.push('language', { languageId: languages[0].id, name: languages[0].name })} style={{ marginTop: 11 }} />
          ) : null}
        </Card>
      )}

      <Text style={styles.footer}>Signed in as {session.user.email || session.user.username}. Session stored in Android SecureStore.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brand: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 9, minWidth: 0 },
  brandMark: { width: 38, height: 38, borderRadius: 10, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  brandMarkText: { color: '#06111f', fontSize: 12, fontWeight: '900' },
  brandName: { color: colors.text, fontSize: 14, fontWeight: '800' },
  brandSub: { color: colors.muted, fontSize: 11.5 },
  hero: { gap: 4, marginTop: 2 },
  heroTitle: { color: colors.text, fontSize: 27, fontWeight: '800', letterSpacing: -0.6 },
  heroBody: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  statRow: { flexDirection: 'row', gap: 8 },
  quickRow: { gap: 8 },
  quickCard: { flexDirection: 'row', alignItems: 'center', gap: 11, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.panel, borderRadius: 12, padding: 12 },
  quickIcon: { width: 34, height: 34, borderRadius: 9, backgroundColor: 'rgba(96,165,250,.14)', color: '#bfdbfe', textAlign: 'center', lineHeight: 34, fontWeight: '900', overflow: 'hidden' },
  quickTitle: { color: colors.text, fontSize: 14, fontWeight: '800' },
  quickBody: { color: colors.muted, fontSize: 11.5, marginTop: 1 },
  arrow: { color: colors.muted2, fontSize: 16 },
  langGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  langCard: { width: '48.7%', borderWidth: 1, borderColor: colors.border, backgroundColor: colors.panel, borderRadius: 12, padding: 12 },
  langMark: { width: 34, height: 34, borderRadius: 9, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  langMarkText: { fontSize: 12, fontWeight: '900' },
  langName: { color: colors.text, fontSize: 15, fontWeight: '800', marginTop: 8 },
  langMeta: { color: colors.muted, fontSize: 11, marginTop: 1 },
  langPercent: { color: colors.muted2, fontSize: 10, marginTop: 4, textAlign: 'right' },
  cardTitle: { color: colors.text, fontSize: 16, fontWeight: '800', letterSpacing: -0.2 },
  modeRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  modeName: { color: colors.muted, fontSize: 11.5, width: 108 },
  modePct: { color: colors.muted2, fontSize: 10.5, width: 34, textAlign: 'right' },
  recentRow: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: colors.borderSoft, backgroundColor: colors.panel, borderRadius: 11, padding: 11 },
  recentIcon: { width: 28, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  recentTitle: { color: colors.text, fontSize: 13, fontWeight: '700' },
  recentSub: { color: colors.muted, fontSize: 11, marginTop: 1 },
  footer: { color: colors.muted2, fontSize: 10.5, textAlign: 'center', lineHeight: 15, marginTop: 6 },
});
