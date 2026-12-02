import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { api, setAuthToken, API_BASE } from '../api';
import { API_SOURCE, IS_DEV_FALLBACK } from '../config';
import { colors } from '../theme';
import { Button, Card, ErrorNotice, Screen } from '../components/ui';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthScreen({ onAuthenticated, initialError = '' }) {
  const [mode, setMode] = useState('login');
  const [identifier, setIdentifier] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(initialError);

  const registering = mode === 'register';

  function switchMode(next) {
    setMode(next);
    setError('');
  }

  async function submit() {
    setError('');
    const id = identifier.trim();
    if (!id || !password) {
      setError('Enter your username/email and password.');
      return;
    }
    if (registering) {
      if (id.length < 3 || id.length > 24) {
        setError('Username must be 3–24 characters: letters, digits, dot, dash or underscore.');
        return;
      }
      if (!EMAIL_RE.test(email.trim())) {
        setError('Enter a valid email address.');
        return;
      }
      if (password.length < 8) {
        setError('Password must be at least 8 characters.');
        return;
      }
    }
    setBusy(true);
    try {
      if (registering) {
        await api('/auth/register', {
          method: 'POST',
          body: { username: id, email: email.trim().toLowerCase(), password },
        });
      }
      const result = await api('/auth/mobile-login', {
        method: 'POST',
        body: { usernameOrEmail: id, password, label: 'expo-android' },
      });
      setAuthToken(result.token);
      await onAuthenticated(result.token, result.user);
    } catch (err) {
      setAuthToken(null);
      setError(err.message || 'Sign-in failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen scroll={false} contentContainerStyle={styles.page}>
      <StatusBar style="light" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.brandRow}>
            <View style={styles.brandMark}><Text style={styles.brandMarkText}>PLT</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.brandTitle}>Programming Logic Trainer</Text>
              <Text style={styles.brandSub}>Build logic · master basics</Text>
            </View>
          </View>

          <View style={styles.hero}>
            <Text style={styles.heroTitle}>{registering ? 'Create your account' : 'Welcome back'}</Text>
            <Text style={styles.heroBody}>
              {registering
                ? 'Your files, progress and quiz scores are saved to your account and shared with the web app.'
                : 'Sign in to open your saved workspaces, keep your progress and practise on the go.'}
            </Text>
          </View>

          <Card>
            <View style={styles.tabs}>
              <Pressable onPress={() => switchMode('login')} style={[styles.tab, !registering && styles.tabActive]} accessibilityRole="tab" accessibilityState={{ selected: !registering }}>
                <Text style={[styles.tabText, !registering && styles.tabTextActive]}>Sign in</Text>
              </Pressable>
              <Pressable onPress={() => switchMode('register')} style={[styles.tab, registering && styles.tabActive]} accessibilityRole="tab" accessibilityState={{ selected: registering }}>
                <Text style={[styles.tabText, registering && styles.tabTextActive]}>Create account</Text>
              </Pressable>
            </View>

            <View style={styles.form}>
              <Text style={styles.label}>{registering ? 'Username' : 'Username or email'}</Text>
              <TextInput
                value={identifier}
                onChangeText={setIdentifier}
                placeholder={registering ? 'e.g. ada_lovelace' : 'username or you@example.com'}
                placeholderTextColor={colors.muted2}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="username"
                style={styles.input}
                returnKeyType="next"
              />

              {registering ? (
                <>
                  <Text style={styles.label}>Email</Text>
                  <TextInput
                    value={email}
                    onChangeText={setEmail}
                    placeholder="you@example.com"
                    placeholderTextColor={colors.muted2}
                    autoCapitalize="none"
                    autoCorrect={false}
                    keyboardType="email-address"
                    autoComplete="email"
                    style={styles.input}
                    returnKeyType="next"
                  />
                </>
              ) : null}

              <Text style={styles.label}>Password</Text>
              <View style={styles.passwordWrap}>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder={registering ? 'At least 8 characters' : 'Your password'}
                  placeholderTextColor={colors.muted2}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoComplete={registering ? 'new-password' : 'current-password'}
                  style={[styles.input, styles.passwordInput]}
                  returnKeyType="go"
                  onSubmitEditing={submit}
                />
                <Pressable
                  onPress={() => setShowPassword((value) => !value)}
                  accessibilityRole="button"
                  accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                  hitSlop={8}
                  style={styles.showBtn}
                >
                  <Text style={styles.showText}>{showPassword ? 'Hide' : 'Show'}</Text>
                </Pressable>
              </View>

              <ErrorNotice message={error} />
              <Button label={registering ? 'Create account' : 'Sign in'} onPress={submit} loading={busy} />
              <Text style={styles.legal}>
                {registering
                  ? 'By creating an account you agree to use the trainer for learning. No payment is required.'
                  : 'Accounts and progress are shared with the web version.'}
              </Text>
            </View>
          </Card>

          <Text style={styles.apiNote}>
            {API_SOURCE === 'missing'
              ? 'No backend URL is configured in this build.'
              : `${__DEV__ ? 'Development' : 'Production'} API: ${API_BASE}${IS_DEV_FALLBACK ? ' (Android emulator fallback)' : ''}`}
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 18, gap: 16 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  brandMark: { width: 46, height: 46, borderRadius: 13, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  brandMarkText: { color: '#06111f', fontSize: 14, fontWeight: '900', letterSpacing: -0.5 },
  brandTitle: { color: colors.text, fontSize: 17, fontWeight: '800', letterSpacing: -0.2 },
  brandSub: { color: colors.muted, fontSize: 12 },
  hero: { gap: 5, marginTop: 4 },
  heroTitle: { color: colors.text, fontSize: 30, fontWeight: '800', letterSpacing: -0.7 },
  heroBody: { color: colors.muted, fontSize: 14, lineHeight: 21 },
  tabs: { flexDirection: 'row', backgroundColor: colors.bgSoft, borderRadius: 10, padding: 3, gap: 3 },
  tab: { flex: 1, minHeight: 38, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  tabActive: { backgroundColor: colors.panel3 },
  tabText: { color: colors.muted, fontSize: 13, fontWeight: '700' },
  tabTextActive: { color: colors.text },
  form: { gap: 9, marginTop: 14 },
  label: { color: colors.muted, fontSize: 11, fontWeight: '800', letterSpacing: 0.4, textTransform: 'uppercase', marginTop: 3 },
  input: { minHeight: 47, borderRadius: 10, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.bgSoft, color: colors.text, paddingHorizontal: 12, fontSize: 15 },
  passwordWrap: { position: 'relative' },
  passwordInput: { paddingRight: 66 },
  showBtn: { position: 'absolute', right: 6, top: 0, bottom: 0, justifyContent: 'center', paddingHorizontal: 9 },
  showText: { color: colors.accent, fontSize: 12, fontWeight: '700' },
  legal: { color: colors.muted2, fontSize: 11.5, lineHeight: 17, textAlign: 'center', marginTop: 3 },
  apiNote: { color: colors.muted2, fontSize: 10.5, textAlign: 'center', lineHeight: 15 },
});
