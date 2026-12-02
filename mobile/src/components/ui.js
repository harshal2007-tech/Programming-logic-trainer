import React from 'react';
import {
  ActivityIndicator, Platform, Pressable, SafeAreaView, ScrollView, StatusBar as RNStatusBar,
  StyleSheet, Text, TextInput, View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { colors } from '../theme';

export function Screen({ children, scroll = true, style, contentContainerStyle, refreshControl }) {
  return (
    <SafeAreaView style={[styles.safe, Platform.OS === 'android' && { paddingTop: RNStatusBar.currentHeight || 0 }]}>
      <StatusBar style="light" backgroundColor={colors.bg} />
      {scroll ? (
        <ScrollView
          style={[styles.scroll, style]}
          contentContainerStyle={[styles.content, contentContainerStyle]}
          keyboardShouldPersistTaps="handled"
          refreshControl={refreshControl}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.scroll, style]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

export function TopBar({ title, subtitle, onBack, right, backLabel = 'Back' }) {
  return (
    <View style={styles.topbar}>
      <View style={styles.topbarRow}>
        {onBack ? (
          <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel={backLabel} hitSlop={10} style={styles.backBtn}>
            <Text style={styles.backIcon}>←</Text>
          </Pressable>
        ) : null}
        <View style={styles.topbarTitleWrap}>
          <Text style={styles.topbarTitle} numberOfLines={2}>{title}</Text>
          {subtitle ? <Text style={styles.topbarSub} numberOfLines={2}>{subtitle}</Text> : null}
        </View>
        {right ? <View style={styles.topbarRight}>{right}</View> : null}
      </View>
    </View>
  );
}

export function Card({ children, style, padded = true }) {
  return <View style={[styles.card, padded && styles.cardPadded, style]}>{children}</View>;
}

export function Button({ label, onPress, variant = 'primary', disabled = false, loading = false, small = false, style }) {
  const isDisabled = disabled || loading;
  const palette = {
    primary: { bg: colors.accent, border: colors.accent, text: '#06111f' },
    ghost: { bg: 'transparent', border: colors.border, text: colors.text },
    danger: { bg: 'rgba(248, 113, 113, .12)', border: 'rgba(248, 113, 113, .35)', text: '#fca5a5' },
    success: { bg: colors.green, border: colors.green, text: '#052e22' },
  }[variant] || {};
  return (
    <Pressable
      onPress={isDisabled ? undefined : onPress}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.button,
        small && styles.buttonSmall,
        { backgroundColor: palette.bg, borderColor: palette.border },
        pressed && !isDisabled && styles.buttonPressed,
        isDisabled && styles.buttonDisabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={variant === 'primary' || variant === 'success' ? '#06111f' : colors.accent} />
      ) : (
        <Text style={[styles.buttonText, small && styles.buttonTextSmall, { color: palette.text }]}>{label}</Text>
      )}
    </Pressable>
  );
}

export function Badge({ label, color = colors.accent, soft, style }) {
  return (
    <View style={[styles.badge, { backgroundColor: soft || `${color}22`, borderColor: `${color}55` }, style]}>
      <Text style={[styles.badgeText, { color }]} numberOfLines={1}>{label}</Text>
    </View>
  );
}

export function Field({ label, value, onChangeText, placeholder, secureTextEntry, multiline, keyboardType, autoCapitalize = 'none', autoComplete, style, editable = true, inputStyle }) {
  return (
    <View style={[styles.field, style]}>
      {label ? <Text style={styles.fieldLabel}>{label}</Text> : null}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted2}
        secureTextEntry={secureTextEntry}
        multiline={multiline}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        autoComplete={autoComplete}
        editable={editable}
        style={[styles.input, multiline && styles.inputMultiline, !editable && styles.inputDisabled, inputStyle]}
      />
    </View>
  );
}

export function ErrorNotice({ message, onRetry }) {
  if (!message) return null;
  return (
    <View style={styles.errorBox}>
      <Text style={styles.errorTitle}>Something went wrong</Text>
      <Text style={styles.errorText}>{message}</Text>
      {onRetry ? <Button label="Try again" onPress={onRetry} variant="ghost" small style={{ marginTop: 10, alignSelf: 'flex-start' }} /> : null}
    </View>
  );
}

export function LoadingView({ label = 'Loading…' }) {
  return (
    <View style={styles.loading}>
      <ActivityIndicator size="large" color={colors.accent} />
      <Text style={styles.loadingText}>{label}</Text>
    </View>
  );
}

export function EmptyState({ title, body, actionLabel, onAction }) {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyTitle}>{title}</Text>
      {body ? <Text style={styles.emptyBody}>{body}</Text> : null}
      {actionLabel && onAction ? <Button label={actionLabel} onPress={onAction} small style={{ marginTop: 12 }} /> : null}
    </View>
  );
}

export function StatCard({ value, label, color = colors.text }) {
  return (
    <View style={styles.statCard}>
      <Text style={[styles.statValue, { color }]} numberOfLines={1}>{value}</Text>
      <Text style={styles.statLabel} numberOfLines={1}>{label}</Text>
    </View>
  );
}

export function ProgressBar({ value, color = colors.accent, style }) {
  const width = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <View style={[styles.progressTrack, style]}>
      <View style={[styles.progressFill, { width: `${width}%`, backgroundColor: color }]} />
    </View>
  );
}

export function SectionTitle({ title, sub, right }) {
  return (
    <View style={styles.sectionTitle}>
      <View style={{ flex: 1 }}>
        <Text style={styles.sectionTitleText}>{title}</Text>
        {sub ? <Text style={styles.sectionSub}>{sub}</Text> : null}
      </View>
      {right}
    </View>
  );
}

export function Row({ children, style }) {
  return <View style={[styles.row, style]}>{children}</View>;
}

export function Muted({ children, style }) {
  return <Text style={[styles.muted, style]}>{children}</Text>;
}

export function CodeBlock({ children, style }) {
  return (
    <View style={[styles.codeBlock, style]}>
      <Text style={styles.codeText}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: { flex: 1 },
  content: { padding: 16, paddingBottom: 48, gap: 14 },
  topbar: { marginBottom: 4 },
  topbarRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  backBtn: { width: 36, height: 36, borderRadius: 10, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.panel },
  backIcon: { color: colors.text, fontSize: 18, lineHeight: 20 },
  topbarTitleWrap: { flex: 1, minWidth: 0 },
  topbarTitle: { color: colors.text, fontSize: 24, fontWeight: '800', letterSpacing: -0.4 },
  topbarSub: { color: colors.muted, fontSize: 13, marginTop: 2, lineHeight: 18 },
  topbarRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  card: { backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.border, borderRadius: 14 },
  cardPadded: { padding: 14 },
  button: { minHeight: 46, paddingHorizontal: 16, borderRadius: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center', flexDirection: 'row' },
  buttonSmall: { minHeight: 36, paddingHorizontal: 12, borderRadius: 8 },
  buttonPressed: { opacity: 0.82, transform: [{ scale: 0.99 }] },
  buttonDisabled: { opacity: 0.45 },
  buttonText: { fontSize: 15, fontWeight: '700' },
  buttonTextSmall: { fontSize: 13 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, borderWidth: 1 },
  badgeText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.1 },
  field: { gap: 6 },
  fieldLabel: { color: colors.muted, fontSize: 12, fontWeight: '700', letterSpacing: 0.2, textTransform: 'uppercase' },
  input: { minHeight: 46, borderRadius: 10, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.bgSoft, color: colors.text, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15 },
  inputMultiline: { minHeight: 96, textAlignVertical: 'top' },
  inputDisabled: { opacity: 0.6 },
  errorBox: { borderWidth: 1, borderColor: 'rgba(248, 113, 113, .35)', backgroundColor: 'rgba(248, 113, 113, .08)', borderRadius: 11, padding: 12 },
  errorTitle: { color: '#fca5a5', fontSize: 13, fontWeight: '800' },
  errorText: { color: '#fecaca', fontSize: 13, lineHeight: 19, marginTop: 3 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 12 },
  loadingText: { color: colors.muted, fontSize: 14 },
  empty: { borderWidth: 1, borderStyle: 'dashed', borderColor: colors.border, borderRadius: 12, padding: 18, alignItems: 'center' },
  emptyTitle: { color: colors.text, fontSize: 15, fontWeight: '700', textAlign: 'center' },
  emptyBody: { color: colors.muted, fontSize: 13, lineHeight: 19, textAlign: 'center', marginTop: 4 },
  statCard: { flex: 1, minWidth: 0, backgroundColor: colors.bgSoft, borderWidth: 1, borderColor: colors.borderSoft, borderRadius: 10, padding: 11 },
  statValue: { fontSize: 20, fontWeight: '800', letterSpacing: -0.4 },
  statLabel: { color: colors.muted, fontSize: 11, marginTop: 1 },
  progressTrack: { height: 6, borderRadius: 999, backgroundColor: 'rgba(148, 163, 184, .14)', overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 999 },
  sectionTitle: { flexDirection: 'row', alignItems: 'flex-end', gap: 10, marginTop: 4 },
  sectionTitleText: { color: colors.text, fontSize: 18, fontWeight: '800', letterSpacing: -0.2 },
  sectionSub: { color: colors.muted, fontSize: 12.5, marginTop: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  muted: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  codeBlock: { backgroundColor: '#08101d', borderWidth: 1, borderColor: colors.borderSoft, borderRadius: 9, padding: 11 },
  codeText: { color: '#c7d5e8', fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace', fontSize: 12.5, lineHeight: 19 },
});
