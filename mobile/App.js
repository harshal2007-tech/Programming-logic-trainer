import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { api, setAuthToken } from './src/api';
import { clearSession, loadSession, saveSession } from './src/session';
import { colors } from './src/theme';
import AuthScreen from './src/screens/AuthScreen';
import HomeScreen from './src/screens/HomeScreen';
import LanguageScreen from './src/screens/LanguageScreen';
import TopicScreen from './src/screens/TopicScreen';
import QuestionScreen from './src/screens/QuestionScreen';
import QuizScreen from './src/screens/QuizScreen';
import CompareScreen from './src/screens/CompareScreen';

const HOME = { name: 'home', params: {} };

export default function App() {
  const [booting, setBooting] = useState(true);
  const [session, setSession] = useState(null);
  const [stack, setStack] = useState([HOME]);
  const loggingOut = useRef(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      const saved = await loadSession();
      if (saved?.token) {
        setAuthToken(saved.token);
        try {
          const me = await api('/auth/me', { timeoutMs: 15000 });
          if (me?.user) {
            if (alive) setSession({ ...saved, user: me.user });
          } else {
            setAuthToken(null);
            await clearSession();
          }
        } catch (err) {
          if (err.status === 401) {
            setAuthToken(null);
            await clearSession();
          } else if (alive) {
            // Keep the saved session when the network is unavailable; the
            // dashboard will show a retryable error instead of losing the user.
            setSession(saved);
          }
        }
      }
      if (alive) setBooting(false);
    })();
    return () => { alive = false; };
  }, []);

  const push = useCallback((name, params = {}) => {
    setStack((current) => [...current, { name, params }]);
  }, []);
  const pop = useCallback(() => {
    setStack((current) => (current.length > 1 ? current.slice(0, -1) : current));
  }, []);
  const reset = useCallback((name = 'home', params = {}) => {
    setStack([{ name, params }]);
  }, []);
  const nav = useMemo(() => ({ push, pop, reset }), [push, pop, reset]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (stack.length > 1) {
        setStack((current) => current.slice(0, -1));
        return true;
      }
      return false;
    });
    return () => subscription.remove();
  }, [stack.length]);

  const onAuthenticated = useCallback(async (token, user) => {
    const next = { token, user };
    setAuthToken(token);
    await saveSession(next);
    setSession(next);
    setStack([HOME]);
  }, []);

  const logout = useCallback(async () => {
    if (loggingOut.current) return;
    loggingOut.current = true;
    try {
      await api('/auth/mobile-logout', { method: 'POST', timeoutMs: 8000 });
    } catch {
      // Revoking a token is best-effort when offline; the local copy is still removed.
    }
    setAuthToken(null);
    await clearSession();
    setSession(null);
    setStack([HOME]);
    loggingOut.current = false;
  }, []);

  if (booting) {
    return (
      <View style={styles.splash}>
        <StatusBar style="light" />
        <View style={styles.splashMark}><Text style={styles.splashMarkText}>PLT</Text></View>
        <Text style={styles.splashTitle}>Programming Logic Trainer</Text>
        <Text style={styles.splashSub}>Restoring your secure session…</Text>
        <ActivityIndicator color={colors.accent} style={{ marginTop: 18 }} />
      </View>
    );
  }

  if (!session) {
    return <AuthScreen onAuthenticated={onAuthenticated} />;
  }

  const current = stack[stack.length - 1];
  let screen;
  switch (current.name) {
    case 'language':
      screen = <LanguageScreen nav={nav} languageId={current.params.languageId} name={current.params.name} />;
      break;
    case 'topic':
      screen = <TopicScreen nav={nav} topicId={current.params.topicId} name={current.params.name} languageId={current.params.languageId} />;
      break;
    case 'question':
      screen = <QuestionScreen nav={nav} questionId={current.params.questionId} />;
      break;
    case 'quiz':
      screen = <QuizScreen nav={nav} initialMode={current.params.mode || null} />;
      break;
    case 'compare':
      screen = <CompareScreen nav={nav} />;
      break;
    case 'home':
    default:
      screen = <HomeScreen session={session} nav={nav} onLogout={logout} />;
      break;
  }

  return <View style={styles.root}>{screen}</View>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  splash: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', padding: 24 },
  splashMark: { width: 64, height: 64, borderRadius: 18, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  splashMarkText: { color: '#06111f', fontSize: 19, fontWeight: '900', letterSpacing: -1 },
  splashTitle: { color: colors.text, fontSize: 20, fontWeight: '800', marginTop: 16, letterSpacing: -0.3 },
  splashSub: { color: colors.muted, fontSize: 13, marginTop: 4 },
});
