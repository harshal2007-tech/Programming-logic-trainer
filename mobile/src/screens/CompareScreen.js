import React, { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, langMeta } from '../theme';
import { Badge, Button, Card, CodeBlock, Screen, SectionTitle, TopBar } from '../components/ui';

const CONCEPTS = [
  {
    id: 'hello',
    name: 'Hello, world',
    note: 'Every program needs an entry point. Java wraps it in a class; Python runs top-level code directly.',
    java: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, world!");\n    }\n}',
    python: 'print("Hello, world!")',
    c: '#include <stdio.h>\n\nint main(void) {\n    printf("Hello, world!\\n");\n    return 0;\n}',
    cpp: '#include <iostream>\n\nint main() {\n    std::cout << "Hello, world!\\n";\n    return 0;\n}',
  },
  {
    id: 'variables',
    name: 'Variables',
    note: 'Java and C/C++ require an explicit type. Python infers it at runtime.',
    java: 'int age = 16;\ndouble price = 9.5;\nString name = "Ada";\nSystem.out.println(name + " is " + age);',
    python: 'age = 16\nprice = 9.5\nname = "Ada"\nprint(f"{name} is {age}")',
    c: 'int age = 16;\ndouble price = 9.5;\nchar name[] = "Ada";\nprintf("%s is %d\\n", name, age);',
    cpp: 'int age = 16;\ndouble price = 9.5;\nstd::string name = "Ada";\nstd::cout << name << " is " << age << "\\n";',
  },
  {
    id: 'loop',
    name: 'For loop',
    note: 'Python iterates over a range; the other three use the classic init / condition / update loop.',
    java: 'for (int i = 1; i <= 5; i++) {\n    System.out.println(i);\n}',
    python: 'for i in range(1, 6):\n    print(i)',
    c: 'for (int i = 1; i <= 5; i++) {\n    printf("%d\\n", i);\n}',
    cpp: 'for (int i = 1; i <= 5; i++) {\n    std::cout << i << "\\n";\n}',
  },
  {
    id: 'function',
    name: 'Functions',
    note: 'Java methods live inside a class. Python uses def, and C/C++ need a return type.',
    java: 'static int square(int n) {\n    return n * n;\n}\n// call: square(6)',
    python: 'def square(n):\n    return n * n\n\n# call: square(6)',
    c: 'int square(int n) {\n    return n * n;\n}\n/* call: square(6) */',
    cpp: 'int square(int n) {\n    return n * n;\n}\n// call: square(6)',
  },
  {
    id: 'array',
    name: 'Arrays and lists',
    note: 'Java arrays are fixed-length, Python lists grow, C arrays are fixed, and C++ offers std::vector.',
    java: 'int[] scores = {90, 75, 88};\nSystem.out.println(scores.length);',
    python: 'scores = [90, 75, 88]\nprint(len(scores))',
    c: 'int scores[] = {90, 75, 88};\nprintf("%d\\n", (int)(sizeof(scores) / sizeof(scores[0])));',
    cpp: 'std::vector<int> scores{90, 75, 88};\nstd::cout << scores.size() << "\\n";',
  },
  {
    id: 'string',
    name: 'Strings',
    note: 'Java and Python strings are objects with methods; C strings are character arrays ended by a NUL byte.',
    java: 'String word = "Logic";\nSystem.out.println(word.length());\nSystem.out.println(word.toUpperCase());',
    python: 'word = "Logic"\nprint(len(word))\nprint(word.upper())',
    c: '#include <string.h>\nchar word[] = "Logic";\nprintf("%zu\\n", strlen(word));',
    cpp: 'std::string word = "Logic";\nstd::cout << word.size() << "\\n";\nstd::cout << word << "\\n";',
  },
];

const LANGS = ['java', 'python', 'c', 'cpp'];

export default function CompareScreen({ nav }) {
  const [conceptId, setConceptId] = useState(CONCEPTS[0].id);
  const concept = CONCEPTS.find((item) => item.id === conceptId) || CONCEPTS[0];

  return (
    <Screen>
      <TopBar title="One idea, four languages" subtitle="The concepts transfer. Only the syntax changes." onBack={() => nav.pop()} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
        {CONCEPTS.map((item) => (
          <Pressable
            key={item.id}
            onPress={() => setConceptId(item.id)}
            style={[styles.tab, item.id === conceptId && styles.tabActive]}
            accessibilityRole="tab"
            accessibilityState={{ selected: item.id === conceptId }}
          >
            <Text style={[styles.tabText, item.id === conceptId && styles.tabTextActive]}>{item.name}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={{ marginTop: 2 }}>
        <Text style={styles.conceptTitle}>{concept.name}</Text>
        <Text style={styles.conceptNote}>{concept.note}</Text>
      </View>

      <View style={{ gap: 9 }}>
        {LANGS.map((lang) => {
          const meta = langMeta[lang];
          return (
            <Card key={lang}>
              <View style={styles.cardHead}>
                <View style={[styles.mark, { backgroundColor: meta.soft, borderColor: `${meta.color}55` }]}>
                  <Text style={[styles.markText, { color: meta.color }]}>{meta.mark}</Text>
                </View>
                <Text style={styles.langName}>{meta.name}</Text>
                <Badge label="read-only example" color={colors.muted} soft="rgba(148,163,184,.08)" />
              </View>
              <CodeBlock style={{ marginTop: 9 }}>{concept[lang]}</CodeBlock>
              <Button
                label={`Practise ${meta.name} →`}
                variant="ghost"
                small
                style={{ marginTop: 9, alignSelf: 'flex-start' }}
                onPress={() => nav.push('language', { languageId: lang, name: meta.name })}
              />
            </Card>
          );
        })}
      </View>

      <SectionTitle title="Which should I learn first?" sub="There is no single answer — here is a practical guide." />
      <Card>
        <View style={{ gap: 10 }}>
          <Text style={styles.guide}><Text style={styles.guideName}>Python </Text>Fastest feedback and least syntax noise. Best when you want to focus purely on logic.</Text>
          <Text style={styles.guide}><Text style={styles.guideName}>Java </Text>Explicit types and classes teach structure. Common in university courses and enterprise work.</Text>
          <Text style={styles.guide}><Text style={styles.guideName}>C </Text>Shows memory and how computers really work. Smaller language, sharper edges.</Text>
          <Text style={styles.guide}><Text style={styles.guideName}>C++ </Text>Adds objects, templates and the STL on top of C. Powerful, but more to learn at once.</Text>
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  tabs: { gap: 6, paddingVertical: 2 },
  tab: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8, borderWidth: 1, borderColor: colors.border, backgroundColor: 'rgba(148,163,184,.05)' },
  tabActive: { borderColor: 'rgba(96,165,250,.45)', backgroundColor: 'rgba(96,165,250,.12)' },
  tabText: { color: colors.muted, fontSize: 12.5, fontWeight: '700' },
  tabTextActive: { color: '#dbeafe' },
  conceptTitle: { color: colors.text, fontSize: 21, fontWeight: '800', letterSpacing: -0.4 },
  conceptNote: { color: colors.muted, fontSize: 13, lineHeight: 19, marginTop: 3 },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  mark: { width: 30, height: 30, borderRadius: 8, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  markText: { fontSize: 10.5, fontWeight: '900' },
  langName: { color: colors.text, fontSize: 14, fontWeight: '800', flex: 1 },
  guide: { color: colors.muted, fontSize: 12.5, lineHeight: 19 },
  guideName: { color: colors.text, fontWeight: '800' },
});
