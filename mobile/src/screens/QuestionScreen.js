import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert, BackHandler, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet,
  Text, TextInput, View,
} from 'react-native';
import { api } from '../api';
import { colors, langMeta, levelLabel, statusOf } from '../theme';
import {
  Badge, Button, Card, CodeBlock, EmptyState, ErrorNotice, LoadingView, Muted, Row, Screen,
  SectionTitle, TopBar,
} from '../components/ui';

function starterFor(language, path) {
  const name = String(path).split('/').pop() || 'file';
  if (language === 'java') {
    const cls = name.replace(/\.java$/i, '');
    return `public class ${cls} {\n    // Add fields and methods for ${cls} here.\n}\n`;
  }
  if (language === 'python') return `# ${name}\n\n`;
  if (language === 'c') return `#include <stdio.h>\n\n/* ${name}: add helper functions here. */\n`;
  return `#include <iostream>\n\n// ${name}: add helper functions here.\n`;
}

function adaptJavaPublicType(code, path) {
  const base = String(path).split('/').pop().replace(/\.java$/i, '');
  const match = String(code).match(/public\s+(?:final\s+|abstract\s+|sealed\s+|non-sealed\s+)?(?:class|interface|enum|record)\s+([A-Za-z_$][\w$]*)/);
  if (!match || !base) return code;
  return code.replace(
    new RegExp(`(public\\s+(?:final\\s+|abstract\\s+|sealed\\s+|non-sealed\\s+)?(?:class|interface|enum|record)\\s+)${match[1]}\\b`),
    `$1${base}`,
  );
}

function countLines(text) {
  return String(text || '').split('\n').length;
}

export default function QuestionScreen({ nav, questionId }) {
  const [question, setQuestion] = useState(null);
  const [workspace, setWorkspace] = useState(null);
  const [files, setFiles] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [dirty, setDirty] = useState({});
  const [stdin, setStdin] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState(0);
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [hintsShown, setHintsShown] = useState(0);
  const [fileDialog, setFileDialog] = useState({ visible: false, mode: 'create', value: '', error: '', busy: false, fileId: null });

  const activeFile = useMemo(() => files.find((file) => file.id === activeId) || files[0] || null, [files, activeId]);
  const entryFile = useMemo(
    () => files.find((file) => file.id === workspace?.entryFileId) || files[0] || null,
    [files, workspace],
  );
  const dirtyCount = files.filter((file) => dirty[file.id]).length;
  const meta = langMeta[workspace?.languageId] || { name: 'Code', mark: '?', color: colors.accent };

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [q, wsPayload] = await Promise.all([
        api(`/questions/${encodeURIComponent(questionId)}`),
        api(`/workspaces/question/${encodeURIComponent(questionId)}`),
      ]);
      const ws = wsPayload.workspace;
      setQuestion(q);
      setWorkspace(ws);
      setFiles((ws.files || []).map((file) => ({ ...file })));
      setActiveId(ws.entryFileId || ws.files?.[0]?.id || null);
      setDirty({});
      setResult(null);
      setHintsShown(0);
      setStdin('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [questionId]);

  useEffect(() => { load(); }, [load]);

  const updateCode = useCallback((text) => {
    if (!activeFile) return;
    setFiles((current) => current.map((file) => (file.id === activeFile.id ? { ...file, content: text } : file)));
    setDirty((current) => ({ ...current, [activeFile.id]: true }));
  }, [activeFile]);

  const saveAll = useCallback(async () => {
    if (!workspace) return;
    const pending = files.filter((file) => dirty[file.id]);
    if (!pending.length) return;
    setSaving(true);
    setSaveError('');
    try {
      for (const file of pending) {
        await api(`/workspaces/${workspace.id}/files/${file.id}`, {
          method: 'PUT',
          body: { content: file.content },
        });
      }
      setDirty((current) => {
        const next = { ...current };
        pending.forEach((file) => { delete next[file.id]; });
        return next;
      });
      setSavedAt(Date.now());
    } catch (err) {
      setSaveError(err.message);
      throw err;
    } finally {
      setSaving(false);
    }
  }, [workspace, files, dirty]);

  const handleBack = useCallback(() => {
    if (!dirtyCount) { nav.pop(); return; }
    Alert.alert(
      'Discard unsaved changes?',
      `${dirtyCount} file${dirtyCount === 1 ? ' has' : 's have'} unsaved edits. Save before leaving to keep your work.`,
      [
        { text: 'Keep editing', style: 'cancel' },
        { text: 'Discard', style: 'destructive', onPress: () => nav.pop() },
      ],
    );
  }, [dirtyCount, nav]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      handleBack();
      return true;
    });
    return () => subscription.remove();
  }, [handleBack]);

  async function runCode() {
    if (!workspace || !entryFile) return;
    setRunning(true);
    setResult(null);
    try {
      await saveAll();
      const response = await api(`/workspaces/${workspace.id}/execute`, {
        method: 'POST',
        body: { fileId: entryFile.id, input: stdin },
        timeoutMs: 45000,
      });
      setResult({ kind: 'run', data: response });
    } catch (err) {
      setResult({ kind: 'error', data: { message: err.message } });
    } finally {
      setRunning(false);
    }
  }

  async function submitCode() {
    if (!workspace || !entryFile) return;
    setSubmitting(true);
    setResult(null);
    try {
      await saveAll();
      const response = await api(`/workspaces/${workspace.id}/submit`, {
        method: 'POST',
        body: { fileId: entryFile.id },
        timeoutMs: 90000,
      });
      setResult({ kind: 'submit', data: response });
    } catch (err) {
      setResult({ kind: 'error', data: { message: err.message } });
    } finally {
      setSubmitting(false);
    }
  }

  function openCreateDialog() {
    setFileDialog({ visible: true, mode: 'create', value: '', error: '', busy: false, fileId: null });
  }

  function openFileDialog(file) {
    setFileDialog({ visible: true, mode: 'rename', value: file.path, error: '', busy: false, fileId: file.id });
  }

  async function submitFileDialog() {
    const value = fileDialog.value.trim();
    if (!value) {
      setFileDialog((current) => ({ ...current, error: 'Enter a file name.' }));
      return;
    }
    setFileDialog((current) => ({ ...current, busy: true, error: '' }));
    try {
      if (fileDialog.mode === 'create') {
        const response = await api(`/workspaces/${workspace.id}/files`, {
          method: 'POST',
          body: { path: value, content: starterFor(workspace.languageId, value) },
        });
        setWorkspace(response.workspace);
        setFiles((response.workspace.files || []).map((file) => ({ ...file })));
        setActiveId(response.file.id);
      } else {
        const file = files.find((item) => item.id === fileDialog.fileId);
        if (!file) throw new Error('That file no longer exists.');
        const content = workspace.languageId === 'java' ? adaptJavaPublicType(file.content, value) : file.content;
        const response = await api(`/workspaces/${workspace.id}/files/${file.id}`, {
          method: 'PUT',
          body: { path: value, content },
        });
        setWorkspace(response.workspace);
        setFiles((response.workspace.files || []).map((item) => ({ ...item })));
        setDirty((current) => {
          const next = { ...current };
          delete next[file.id];
          return next;
        });
      }
      setFileDialog({ visible: false, mode: 'create', value: '', error: '', busy: false, fileId: null });
    } catch (err) {
      setFileDialog((current) => ({ ...current, busy: false, error: err.message }));
    }
  }

  async function deleteActiveFile() {
    const file = files.find((item) => item.id === fileDialog.fileId);
    if (!file) return;
    Alert.alert('Delete file?', `${file.path} will be permanently removed from this project.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const response = await api(`/workspaces/${workspace.id}/files/${file.id}`, { method: 'DELETE' });
            const nextWorkspace = response.workspace;
            setWorkspace(nextWorkspace);
            setFiles((nextWorkspace.files || []).map((item) => ({ ...item })));
            setActiveId(nextWorkspace.entryFileId || nextWorkspace.files?.[0]?.id || null);
            setDirty((current) => {
              const next = { ...current };
              delete next[file.id];
              return next;
            });
            setFileDialog({ visible: false, mode: 'create', value: '', error: '', busy: false, fileId: null });
          } catch (err) {
            setFileDialog((current) => ({ ...current, error: err.message }));
          }
        },
      },
    ]);
  }

  async function makeEntry(file) {
    try {
      const response = await api(`/workspaces/${workspace.id}/entry`, {
        method: 'POST',
        body: { fileId: file.id },
      });
      setWorkspace(response.workspace);
      setFileDialog((current) => ({ ...current, visible: false }));
      Alert.alert('Entry file updated', `${file.path} will run when you press Run or Submit.`);
    } catch (err) {
      setFileDialog((current) => ({ ...current, error: err.message }));
    }
  }

  if (loading) return <Screen scroll={false}><LoadingView label="Opening your workspace…" /></Screen>;
  if (!question || !workspace) {
    return (
      <Screen>
        <TopBar title="Exercise" onBack={() => nav.pop()} />
        <ErrorNotice message={error || 'This exercise could not be opened.'} onRetry={load} />
      </Screen>
    );
  }

  const lineCount = countLines(activeFile?.content || '');
  const codeHeight = Math.min(430, Math.max(230, lineCount * 20 + 24));
  const hints = question.hints || [];
  const tests = question.publicTests || [];
  const examples = question.examples || [];
  const requirements = question.requirements || [];

  return (
    <Screen>
      <TopBar
        title={question.title}
        subtitle={`${question.topicName || 'Exercise'} · ${levelLabel(question.level)} · ${meta.name}`}
        onBack={handleBack}
        right={<Badge label={meta.name} color={meta.color} />}
      />

      <Card>
        <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <Row style={{ flexWrap: 'wrap' }}>
            <Badge label={levelLabel(question.level)} color={colors.accent} />
            <Badge label={String(question.type || 'coding').replaceAll('_', ' ')} color={colors.muted} soft="rgba(148,163,184,.08)" />
            {question.verified ? <Badge label="✓ verified" color={colors.green} /> : null}
          </Row>
          {question.progress?.status ? <Badge label={statusOf(question.progress.status).label} color={statusOf(question.progress.status).color} /> : null}
        </Row>
        <Text style={styles.statement}>{question.statement}</Text>
        {question.objective ? <Text style={styles.objective}>{question.objective}</Text> : null}
        {question.inputFormat ? (
          <View style={styles.specRow}><Text style={styles.specLabel}>Input</Text><Text style={styles.specValue}>{question.inputFormat}</Text></View>
        ) : null}
        {question.outputFormat ? (
          <View style={styles.specRow}><Text style={styles.specLabel}>Output</Text><Text style={styles.specValue}>{question.outputFormat}</Text></View>
        ) : null}
        {question.constraints ? (
          <View style={styles.specRow}><Text style={styles.specLabel}>Constraints</Text><Text style={styles.specValue}>{question.constraints}</Text></View>
        ) : null}
        {requirements.length ? (
          <View style={styles.requirements}>
            <Text style={styles.specLabel}>This answer must</Text>
            {requirements.map((item) => <Text key={item} style={styles.requirement}>• {item}</Text>)}
          </View>
        ) : null}
      </Card>

      {examples.length ? (
        <Card>
          <Text style={styles.cardTitle}>Examples</Text>
          {examples.map((example, index) => (
            <View key={`${index}-${example.input}`} style={styles.example}>
              <Text style={styles.exampleHead}>Example {index + 1}</Text>
              <Text style={styles.ioLabel}>Input</Text>
              <CodeBlock>{example.input || '(no input)'}</CodeBlock>
              <Text style={styles.ioLabel}>Output</Text>
              <CodeBlock>{example.output}</CodeBlock>
              {example.explanation ? <Text style={styles.exampleNote}>{example.explanation}</Text> : null}
            </View>
          ))}
        </Card>
      ) : null}

      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>Code editor</Text>
            <Text style={styles.editorSub}>
              {activeFile?.path || 'No file'} · {dirtyCount ? `${dirtyCount} unsaved` : savedAt ? 'All changes saved' : 'Saved workspace'}
            </Text>
          </View>
          <Row>
            <Button label="Save" variant="ghost" small onPress={() => saveAll().catch(() => {})} loading={saving} disabled={!dirtyCount} />
            <Button label="+ File" variant="ghost" small onPress={openCreateDialog} />
          </Row>
        </Row>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs} style={{ marginTop: 10 }}>
          {files.map((file) => {
            const isEntry = file.id === entryFile?.id;
            return (
              <Pressable
                key={file.id}
                onPress={() => setActiveId(file.id)}
                onLongPress={() => openFileDialog(file)}
                style={[styles.tab, file.id === activeFile?.id && styles.tabActive]}
                accessibilityRole="button"
                accessibilityLabel={`Open ${file.path}${isEntry ? ', entry file' : ''}`}
              >
                <Text style={[styles.tabText, file.id === activeFile?.id && styles.tabTextActive]} numberOfLines={1}>{file.path}</Text>
                {isEntry ? <Text style={styles.tabEntry}>RUN</Text> : null}
                {dirty[file.id] ? <View style={styles.dirtyDot} /> : null}
              </Pressable>
            );
          })}
        </ScrollView>
        <Text style={styles.tabHint}>Long-press a tab to rename, delete or set it as the entry file.</Text>

        <View style={styles.editorFrame}>
          <View style={styles.gutter}>
            <Text style={styles.gutterText}>
              {Array.from({ length: lineCount }, (_, index) => String(index + 1)).join('\n')}
            </Text>
          </View>
          <ScrollView style={{ maxHeight: codeHeight }} nestedScrollEnabled keyboardShouldPersistTaps="handled">
            <TextInput
              value={activeFile?.content || ''}
              onChangeText={updateCode}
              multiline
              scrollEnabled={false}
              autoCapitalize="none"
              autoCorrect={false}
              spellCheck={false}
              autoComplete="off"
              importantForAutofill="no"
              placeholder="Write your solution here…"
              placeholderTextColor={colors.muted2}
              style={[styles.codeInput, { minHeight: codeHeight - 2 }]}
              accessibilityLabel={`Code editor for ${activeFile?.path || 'file'}`}
            />
          </ScrollView>
        </View>
        <Text style={styles.entryNote}>
          Run and Submit compile every file in this project and use <Text style={styles.mono}>{entryFile?.path}</Text> as the entry point.
        </Text>
        {saveError ? <Text style={styles.saveError}>Save failed: {saveError}</Text> : null}
      </Card>

      <Card>
        <Text style={styles.cardTitle}>Standard input</Text>
        <Muted style={{ marginTop: 2 }}>Type the input your program should read. Each value goes on its own line unless the question says otherwise.</Muted>
        <TextInput
          value={stdin}
          onChangeText={setStdin}
          multiline
          placeholder="e.g. 7 5"
          placeholderTextColor={colors.muted2}
          autoCapitalize="none"
          autoCorrect={false}
          style={styles.stdin}
        />
        {tests.length ? (
          <Button
            label="Use sample input"
            variant="ghost"
            small
            style={{ marginTop: 8, alignSelf: 'flex-start' }}
            onPress={() => setStdin(tests[0].input || '')}
          />
        ) : null}
        <Row style={{ marginTop: 10 }}>
          <Button label={running ? 'Running…' : '▶ Run'} onPress={runCode} loading={running} disabled={submitting} style={{ flex: 1 }} />
          <Button label={submitting ? 'Grading…' : 'Submit ✓'} onPress={submitCode} loading={submitting} disabled={running} variant="success" style={{ flex: 1 }} />
        </Row>
        <Text style={styles.rateNote}>Execution runs on the server. Repeated runs are rate-limited per account.</Text>
      </Card>

      {result ? <ResultPanel result={result} meta={meta} /> : null}

      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <Text style={styles.cardTitle}>Progressive hints</Text>
          <Text style={styles.hintCount}>{hintsShown}/{hints.length}</Text>
        </Row>
        {hints.length ? (
          <>
            {hints.slice(0, hintsShown).map((hint) => (
              <View key={hint.level} style={styles.hintBox}>
                <Text style={styles.hintLevel}>Hint {hint.level}</Text>
                <Text style={styles.hintText}>{hint.text}</Text>
              </View>
            ))}
            {hintsShown < hints.length ? (
              <Button
                label={hintsShown === 0 ? 'Reveal first hint' : 'Reveal next hint'}
                variant="ghost"
                small
                style={{ marginTop: 10, alignSelf: 'flex-start' }}
                onPress={() => setHintsShown((value) => Math.min(hints.length, value + 1))}
              />
            ) : <Muted style={{ marginTop: 8 }}>All hints are visible. Try explaining each step in your own words before submitting.</Muted>}
          </>
        ) : <Muted style={{ marginTop: 4 }}>No hints for this exercise.</Muted>}
      </Card>

      <Modal visible={fileDialog.visible} transparent animationType="fade" onRequestClose={() => setFileDialog((current) => ({ ...current, visible: false }))}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{fileDialog.mode === 'create' ? 'New file' : 'File options'}</Text>
            <Text style={styles.modalSub}>
              {fileDialog.mode === 'create'
                ? `Use the ${meta.name} extension the compiler expects. Java file names must match their public class.`
                : 'Rename the file, change the entry point, or delete it.'}
            </Text>
            <TextInput
              value={fileDialog.value}
              onChangeText={(value) => setFileDialog((current) => ({ ...current, value, error: '' }))}
              placeholder={workspace.languageId === 'java' ? 'Helper.java' : workspace.languageId === 'python' ? 'helper.py' : workspace.languageId === 'c' ? 'helper.c' : 'helper.cpp'}
              placeholderTextColor={colors.muted2}
              autoCapitalize="none"
              autoCorrect={false}
              style={styles.modalInput}
            />
            {fileDialog.error ? <Text style={styles.modalError}>{fileDialog.error}</Text> : null}
            {fileDialog.mode === 'rename' ? (
              <View style={{ gap: 7, marginTop: 12 }}>
                {files.find((file) => file.id === fileDialog.fileId)?.id !== entryFile?.id ? (
                  <Button label="Set as entry file" variant="ghost" small onPress={() => makeEntry(files.find((file) => file.id === fileDialog.fileId))} />
                ) : <Badge label="This is the entry file" color={colors.green} />}
                <Button label="Delete file" variant="danger" small onPress={deleteActiveFile} />
              </View>
            ) : null}
            <Row style={{ marginTop: 14 }}>
              <Button label="Cancel" variant="ghost" onPress={() => setFileDialog((current) => ({ ...current, visible: false }))} style={{ flex: 1 }} />
              <Button label={fileDialog.mode === 'create' ? 'Create file' : 'Save name'} onPress={submitFileDialog} loading={fileDialog.busy} style={{ flex: 1 }} />
            </Row>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </Screen>
  );
}

function ResultPanel({ result, meta }) {
  if (result.kind === 'error') {
    return <ErrorNotice message={result.data.message} />;
  }
  const data = result.data;
  const status = statusOf(data.status);
  const isSubmit = result.kind === 'submit';
  const diagnostics = Array.isArray(data.diagnostics) ? data.diagnostics : [];
  const cases = Array.isArray(data.cases) ? data.cases : [];
  const requirementErrors = Array.isArray(data.requirementErrors) ? data.requirementErrors : [];
  const passed = isSubmit ? data.passed : null;
  const total = isSubmit ? data.total : null;

  return (
    <Card style={isSubmit ? styles.resultSubmit : undefined}>
      <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <Row>
          <View style={[styles.resultIcon, { backgroundColor: `${status.color}22` }]}>
            <Text style={{ color: status.color, fontWeight: '900' }}>{status.icon}</Text>
          </View>
          <View>
            <Text style={[styles.resultTitle, { color: status.color }]}>{isSubmit ? status.label : `Run ${status.label.toLowerCase()}`}</Text>
            <Text style={styles.resultSub}>
              {isSubmit ? `${passed}/${total} tests passed` : `${data.entryPath || 'entry'} · ${Math.round((data.durationMs || 0))} ms`}
              {data.executionMode === 'remote' ? ' · remote C/C++ fallback' : ''}
            </Text>
          </View>
        </Row>
        {isSubmit ? <Badge label={data.status === 'accepted' ? 'PASS' : 'NOT YET'} color={status.color} /> : null}
      </Row>

      {diagnostics.length ? (
        <View style={{ marginTop: 10, gap: 6 }}>
          <Text style={styles.ioLabel}>Diagnostics</Text>
          {diagnostics.slice(0, 6).map((item, index) => (
            <View key={`${item.line}-${index}`} style={styles.diag}>
              <Text style={styles.diagLoc}>{item.file ? `${item.file}:` : ''}{item.line || 1}:{item.column || 1}</Text>
              <Text style={styles.diagText}>{item.message}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {requirementErrors.length ? (
        <View style={{ marginTop: 10 }}>
          <Text style={styles.ioLabel}>Requirement check</Text>
          {requirementErrors.map((item) => <Text key={item} style={styles.requirementError}>• {item}</Text>)}
        </View>
      ) : null}

      {data.stdout ? (
        <View style={{ marginTop: 10 }}>
          <Text style={styles.ioLabel}>stdout</Text>
          <CodeBlock>{data.stdout}</CodeBlock>
        </View>
      ) : null}
      {data.stderr ? (
        <View style={{ marginTop: 10 }}>
          <Text style={styles.ioLabel}>stderr</Text>
          <CodeBlock style={styles.stderr}>{data.stderr}</CodeBlock>
        </View>
      ) : null}

      {cases.length ? (
        <View style={{ marginTop: 10, gap: 7 }}>
          <Text style={styles.ioLabel}>Test cases</Text>
          {cases.map((item, index) => (
            <View key={index} style={[styles.caseRow, { borderLeftColor: item.pass ? colors.green : colors.red }]}>
              <Text style={[styles.caseMark, { color: item.pass ? colors.green : colors.red }]}>{item.pass ? '✓' : '✗'}</Text>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.caseTitle}>Test {index + 1}{item.hidden ? ' · hidden' : ''} · {statusOf(item.status).label}</Text>
                {item.hidden ? <Text style={styles.caseSub}>Input and expected output are hidden until you pass.</Text> : (
                  <>
                    <Text style={styles.caseSub}>Input: {item.input || '(empty)'}</Text>
                    <Text style={styles.caseSub}>Expected: {item.expected}</Text>
                    <Text style={styles.caseSub}>Actual: {item.actual || '(no output)'}</Text>
                  </>
                )}
              </View>
            </View>
          ))}
        </View>
      ) : null}

      {isSubmit && data.status !== 'accepted' ? (
        <View style={styles.mistakeBox}>
          <Text style={styles.mistakeTitle}>Mistake Detective</Text>
          <Text style={styles.mistakeText}>{mistakeAdvice(data)}</Text>
        </View>
      ) : null}
      {isSubmit && data.status === 'accepted' ? (
        <View style={styles.successBox}>
          <Text style={styles.successTitle}>Accepted</Text>
          <Text style={styles.successText}>Your program passed every public and hidden test. Progress has been saved to your account.</Text>
        </View>
      ) : null}
    </Card>
  );
}

function mistakeAdvice(data) {
  if (data.status === 'compile_error') {
    const first = data.diagnostics?.[0];
    return first
      ? `The compiler stopped at line ${first.line || 1}${first.column ? `, column ${first.column}` : ''}: ${first.message} Fix that line first, then run again.`
      : 'The code did not compile. Read the first diagnostic from the top — later errors are often caused by the first one.';
  }
  if (data.status === 'runtime_error') {
    return 'The program compiled but crashed while running. Check array indexes, division by zero, null/None values and input parsing.';
  }
  if (data.status === 'time_limit_exceeded') {
    return 'The program ran too long. Look for a loop whose condition never becomes false, or an algorithm that repeats far too much work.';
  }
  if (data.status === 'wrong_answer') {
    const firstFail = (data.cases || []).find((item) => !item.pass);
    if (firstFail && !firstFail.hidden) {
      return `The output did not match. Expected "${firstFail.expected}" but the program printed "${firstFail.actual || '(nothing)'}". Check the exact wording, spacing and line breaks.`;
    }
    return 'At least one hidden test failed. Your code may work for the sample but not for edge cases such as zero, one item, negative numbers or repeated values.';
  }
  return 'Compare your output with the expected output line by line, then re-read the question requirements.';
}

const styles = StyleSheet.create({
  statement: { color: colors.text, fontSize: 14.5, lineHeight: 22, marginTop: 11 },
  objective: { color: colors.muted, fontSize: 13, lineHeight: 20, marginTop: 8 },
  specRow: { marginTop: 9 },
  specLabel: { color: colors.muted2, fontSize: 10.5, fontWeight: '800', letterSpacing: 0.5, textTransform: 'uppercase' },
  specValue: { color: '#d5e1f0', fontSize: 13, lineHeight: 19, marginTop: 2 },
  requirements: { marginTop: 11, paddingTop: 9, borderTopWidth: 1, borderTopColor: colors.borderSoft },
  requirement: { color: '#c7d5e8', fontSize: 12.5, lineHeight: 19, marginTop: 3 },
  cardTitle: { color: colors.text, fontSize: 16, fontWeight: '800', letterSpacing: -0.2 },
  editorSub: { color: colors.muted, fontSize: 11.5, marginTop: 2 },
  tabs: { gap: 6, paddingRight: 6 },
  tab: { flexDirection: 'row', alignItems: 'center', gap: 5, maxWidth: 210, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.bgSoft, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 7 },
  tabActive: { borderColor: 'rgba(96,165,250,.5)', backgroundColor: 'rgba(96,165,250,.12)' },
  tabText: { color: colors.muted, fontSize: 12, fontWeight: '600', maxWidth: 150 },
  tabTextActive: { color: colors.text },
  tabEntry: { color: colors.green, fontSize: 8, fontWeight: '900', letterSpacing: 0.5 },
  dirtyDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.amber },
  tabHint: { color: colors.muted2, fontSize: 10.5, marginTop: 6 },
  editorFrame: { flexDirection: 'row', borderWidth: 1, borderColor: colors.border, borderRadius: 9, backgroundColor: '#08101d', overflow: 'hidden', marginTop: 10 },
  gutter: { width: 38, backgroundColor: '#0a1424', borderRightWidth: 1, borderRightColor: colors.borderSoft, paddingTop: 10, paddingBottom: 10 },
  gutterText: { color: '#4b6180', fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace', fontSize: 11, lineHeight: 20, textAlign: 'right', paddingRight: 7, includeFontPadding: false },
  codeInput: { color: '#dbe7f5', fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace', fontSize: 13, lineHeight: 20, padding: 10, textAlignVertical: 'top', includeFontPadding: false },
  entryNote: { color: colors.muted2, fontSize: 10.5, lineHeight: 15, marginTop: 7 },
  mono: { color: colors.muted, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
  saveError: { color: '#fca5a5', fontSize: 12, marginTop: 7 },
  stdin: { minHeight: 70, maxHeight: 160, borderRadius: 9, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.bgSoft, color: colors.text, padding: 10, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace', fontSize: 13, textAlignVertical: 'top', marginTop: 8 },
  rateNote: { color: colors.muted2, fontSize: 10.5, textAlign: 'center', marginTop: 8 },
  example: { marginTop: 10, gap: 4 },
  exampleHead: { color: colors.text, fontSize: 12.5, fontWeight: '800' },
  ioLabel: { color: colors.muted2, fontSize: 10.5, fontWeight: '800', letterSpacing: 0.5, textTransform: 'uppercase', marginTop: 4 },
  exampleNote: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 3 },
  hintCount: { color: colors.muted2, fontSize: 11 },
  hintBox: { marginTop: 9, borderWidth: 1, borderColor: 'rgba(96,165,250,.18)', backgroundColor: 'rgba(96,165,250,.05)', borderRadius: 9, padding: 10 },
  hintLevel: { color: colors.accent, fontSize: 10.5, fontWeight: '800', letterSpacing: 0.4, textTransform: 'uppercase' },
  hintText: { color: '#c7d5e8', fontSize: 13, lineHeight: 19, marginTop: 3 },
  resultSubmit: { borderColor: 'rgba(96,165,250,.25)' },
  resultIcon: { width: 34, height: 34, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  resultTitle: { fontSize: 16, fontWeight: '800' },
  resultSub: { color: colors.muted, fontSize: 11.5, marginTop: 1 },
  diag: { flexDirection: 'row', gap: 7, backgroundColor: 'rgba(251,191,36,.06)', borderWidth: 1, borderColor: 'rgba(251,191,36,.2)', borderRadius: 7, padding: 8 },
  diagLoc: { color: colors.amber, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace', fontSize: 10.5, minWidth: 54 },
  diagText: { color: '#fde68a', fontSize: 11.5, lineHeight: 16, flex: 1 },
  stderr: { borderColor: 'rgba(248,113,113,.25)' },
  requirementError: { color: '#fca5a5', fontSize: 12.5, lineHeight: 18, marginTop: 3 },
  caseRow: { flexDirection: 'row', gap: 8, borderWidth: 1, borderColor: colors.borderSoft, borderLeftWidth: 3, borderRadius: 7, padding: 8 },
  caseMark: { fontSize: 13, fontWeight: '900', marginTop: 1 },
  caseTitle: { color: colors.text, fontSize: 11.5, fontWeight: '700' },
  caseSub: { color: colors.muted, fontSize: 10.5, lineHeight: 15, marginTop: 1 },
  mistakeBox: { marginTop: 11, borderWidth: 1, borderColor: 'rgba(251,191,36,.25)', backgroundColor: 'rgba(251,191,36,.06)', borderRadius: 9, padding: 11 },
  mistakeTitle: { color: colors.amber, fontSize: 12, fontWeight: '800' },
  mistakeText: { color: '#fde68a', fontSize: 12, lineHeight: 18, marginTop: 3 },
  successBox: { marginTop: 11, borderWidth: 1, borderColor: 'rgba(52,211,153,.28)', backgroundColor: 'rgba(52,211,153,.07)', borderRadius: 9, padding: 11 },
  successTitle: { color: colors.green, fontSize: 12, fontWeight: '800' },
  successText: { color: '#a7f3d0', fontSize: 12, lineHeight: 18, marginTop: 3 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,.72)', justifyContent: 'center', padding: 20 },
  modalCard: { backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 16 },
  modalTitle: { color: colors.text, fontSize: 19, fontWeight: '800', letterSpacing: -0.3 },
  modalSub: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 3 },
  modalInput: { marginTop: 12, minHeight: 45, borderRadius: 9, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.bgSoft, color: colors.text, paddingHorizontal: 11, fontSize: 14, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
  modalError: { color: '#fca5a5', fontSize: 12, lineHeight: 17, marginTop: 7 },
});
