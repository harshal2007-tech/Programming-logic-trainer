import com.sun.source.tree.*;
import com.sun.source.util.JavacTask;
import com.sun.source.util.SourcePositions;
import com.sun.source.util.TreePath;
import com.sun.source.util.TreePathScanner;
import com.sun.source.util.Trees;

import javax.lang.model.element.Element;
import javax.lang.model.element.TypeElement;
import javax.lang.model.type.ArrayType;
import javax.lang.model.type.DeclaredType;
import javax.lang.model.type.TypeMirror;
import javax.tools.DiagnosticCollector;
import javax.tools.JavaCompiler;
import javax.tools.JavaFileObject;
import javax.tools.SimpleJavaFileObject;
import javax.tools.StandardJavaFileManager;
import javax.tools.ToolProvider;
import java.io.IOException;
import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/**
 * JDK-backed Java completion and go-to-definition helper.
 *
 * Completion uses the real javac parser/attribution: a placeholder identifier is
 * inserted after the receiver dot, javac analyzes the file, the type of the
 * receiver expression is read from javac's semantic model, and the members of
 * that type are listed with java.lang.reflect. There is no hardcoded list of
 * Scanner/System/String methods in this program.
 *
 * Protocol: args are <complete|definition> <line 1-based> <column 1-based>, the
 * source is read from stdin, and one JSON object is written to stdout.
 */
public final class CompletionMain {
    private static String code;
    private static String parseCode;
    private static int cursorOffset;
    private static long dotOffset = -1;
    private static CompilationUnitTree unit;
    private static SourcePositions positions;
    private static Trees trees;

    public static void main(String[] args) {
        try {
            String mode = args.length > 0 ? args[0] : "complete";
            int line = args.length > 1 ? Integer.parseInt(args[1]) : 1;
            int column = args.length > 2 ? Integer.parseInt(args[2]) : 1;
            code = new String(System.in.readAllBytes(), StandardCharsets.UTF_8);
            cursorOffset = offsetOf(code, line, column);
            parseCode = code;

            if ("complete".equals(mode)) {
                preparePlaceholder();
            }

            JavaCompiler compiler = ToolProvider.getSystemJavaCompiler();
            if (compiler == null) {
                printError("No system Java compiler. A JDK (not just a JRE) is required.");
                return;
            }
            DiagnosticCollector<JavaFileObject> diagnostics = new DiagnosticCollector<>();
            JavaFileObject source = new SimpleJavaFileObject(URI.create("string:///Main.java"), JavaFileObject.Kind.SOURCE) {
                @Override
                public CharSequence getCharContent(boolean ignoreEncodingErrors) {
                    return parseCode;
                }
            };
            JavacTask task = (JavacTask) compiler.getTask(
                null, null, diagnostics, List.of("-proc:none", "-XDshould-stop.at=FLOW"), null, List.of(source));
            Iterable<? extends CompilationUnitTree> parsed = task.parse();
            java.util.Iterator<? extends CompilationUnitTree> it = parsed.iterator();
            if (!it.hasNext()) {
                printError("The Java parser produced no compilation unit.");
                return;
            }
            unit = it.next();
            trees = Trees.instance(task);
            try {
                task.analyze();
            } catch (Throwable ignored) {
                // Incomplete code is expected while the learner is typing. The
                // partial semantic model is still useful, so continue.
            }
            positions = trees.getSourcePositions();

            if ("definition".equals(mode)) {
                definition();
            } else {
                complete();
            }
        } catch (Throwable err) {
            printError(err.getClass().getSimpleName() + ": " + String.valueOf(err.getMessage()));
        }
    }

    private static int offsetOf(String text, int line, int column) {
        int currentLine = 1;
        int i = 0;
        while (i < text.length() && currentLine < line) {
            if (text.charAt(i) == '\n') currentLine++;
            i++;
        }
        int target = Math.max(0, column - 1);
        int lineEnd = text.indexOf('\n', i);
        if (lineEnd < 0) lineEnd = text.length();
        return Math.min(lineEnd, i + target);
    }

    private static boolean identPart(char c) {
        return Character.isLetterOrDigit(c) || c == '_' || c == '$';
    }

    private static void preparePlaceholder() {
        int prefixStart = cursorOffset;
        while (prefixStart > 0 && identPart(code.charAt(prefixStart - 1))) prefixStart--;
        int dot = prefixStart - 1;
        while (dot >= 0 && Character.isWhitespace(code.charAt(dot))) dot--;
        if (dot >= 0 && code.charAt(dot) == '.') {
            dotOffset = dot;
            // Replace the partially typed member with a valid placeholder
            // statement. Without the semicolon javac would discard the whole
            // expression while recovering from the syntax error, and the
            // receiver would have no semantic type.
            parseCode = code.substring(0, prefixStart) + "__plt__();" + code.substring(cursorOffset);
        }
    }

    private static void complete() {
        LinkedHashMap<String, Map<String, Object>> items = new LinkedHashMap<>();
        if (dotOffset >= 0) {
            receiverMembers(items);
        } else {
            fileSymbols(items);
        }
        printItems(items.values());
    }

    private static void receiverMembers(Map<String, Map<String, Object>> items) {
        final ExpressionTree[] receiver = new ExpressionTree[1];
        final TypeMirror[] receiverType = new TypeMirror[1];
        final String[] receiverName = new String[1];
        new TreePathScanner<Void, Void>() {
            @Override
            public Void visitMemberSelect(MemberSelectTree node, Void unused) {
                ExpressionTree expression = node.getExpression();
                long end = positions.getEndPosition(unit, expression);
                if (end == dotOffset) {
                    receiver[0] = expression;
                    if (expression instanceof IdentifierTree) {
                        receiverName[0] = ((IdentifierTree) expression).getName().toString();
                    }
                    try {
                        receiverType[0] = trees.getTypeMirror(new TreePath(getCurrentPath(), expression));
                    } catch (Throwable ignored) {
                        // fall through to name resolution
                    }
                }
                return super.visitMemberSelect(node, unused);
            }
        }.scan(unit, null);

        String typeName = null;
        if (receiverType[0] != null) {
            typeName = typeName(receiverType[0]);
        }
        if ((typeName == null || "<error>".equals(typeName) || "error".equals(typeName))
                && receiverName[0] != null) {
            typeName = resolveClassName(receiverName[0]);
        }
        if (typeName == null) {
            return;
        }

        if ("int".equals(typeName) || "long".equals(typeName) || "double".equals(typeName)
                || "float".equals(typeName) || "boolean".equals(typeName) || "char".equals(typeName)
                || "byte".equals(typeName) || "short".equals(typeName) || "void".equals(typeName)) {
            return;
        }

        if (typeName.endsWith("[]")) {
            addItem(items, "length", "Field", "int", "length", false);
            return;
        }

        Class<?> clazz = loadClass(typeName);
        if (clazz == null) {
            // A learner-defined class: list its methods/fields from the AST so
            // completion still works before the file is compilable.
            userTypeMembers(items, typeName.substring(typeName.lastIndexOf('.') + 1));
            return;
        }

        for (Method method : clazz.getMethods()) {
            if (method.getDeclaringClass() == Object.class || method.isSynthetic() || method.isBridge()) continue;
            if (!Modifier.isPublic(method.getModifiers())) continue;
            String name = method.getName();
            Class<?>[] params = method.getParameterTypes();
            StringBuilder insert = new StringBuilder(name).append('(');
            for (int i = 0; i < params.length; i++) {
                if (i > 0) insert.append(", ");
                insert.append("${").append(i + 1).append(':').append(simpleType(params[i])).append('}');
            }
            insert.append(')');
            String detail = simpleType(method.getReturnType()) + " " + name + "(" +
                joinTypes(params) + ")";
            addItem(items, name, "Method", detail,
                params.length == 0 ? name + "()" : insert.toString(), true);
        }
        for (Field field : clazz.getFields()) {
            if (field.isSynthetic()) continue;
            if (!Modifier.isPublic(field.getModifiers())) continue;
            addItem(items, field.getName(), "Field", simpleType(field.getType()),
                field.getName(), false);
        }
    }

    private static void userTypeMembers(Map<String, Map<String, Object>> items, String className) {
        new TreePathScanner<Void, Void>() {
            @Override
            public Void visitClass(ClassTree node, Void unused) {
                if (!node.getSimpleName().contentEquals(className)) return super.visitClass(node, unused);
                for (Tree member : node.getMembers()) {
                    if (member instanceof MethodTree) {
                        MethodTree method = (MethodTree) member;
                        String name = method.getName().toString();
                        int count = method.getParameters().size();
                        StringBuilder insert = new StringBuilder(name).append('(');
                        for (int i = 0; i < count; i++) {
                            if (i > 0) insert.append(", ");
                            insert.append("${").append(i + 1).append(':')
                                .append(method.getParameters().get(i).getType()).append('}');
                        }
                        insert.append(')');
                        addItem(items, name, "Method", method.getReturnType() + " " + name,
                            count == 0 ? name + "()" : insert.toString(), true);
                    } else if (member instanceof VariableTree) {
                        VariableTree variable = (VariableTree) member;
                        addItem(items, variable.getName().toString(), "Field",
                            String.valueOf(variable.getType()), variable.getName().toString(), false);
                    }
                }
                return super.visitClass(node, unused);
            }
        }.scan(unit, null);
    }

    private static void fileSymbols(Map<String, Map<String, Object>> items) {
        new TreePathScanner<Void, Void>() {
            @Override
            public Void visitVariable(VariableTree node, Void unused) {
                addItem(items, node.getName().toString(), "Variable",
                    String.valueOf(node.getType()), node.getName().toString(), false);
                return super.visitVariable(node, unused);
            }

            @Override
            public Void visitMethod(MethodTree node, Void unused) {
                addItem(items, node.getName().toString(), "Method",
                    String.valueOf(node.getReturnType()), node.getName().toString() + "()", false);
                return super.visitMethod(node, unused);
            }

            @Override
            public Void visitClass(ClassTree node, Void unused) {
                addItem(items, node.getSimpleName().toString(), "Class",
                    "class", node.getSimpleName().toString(), false);
                return super.visitClass(node, unused);
            }
        }.scan(unit, null);
        for (String imported : importedSimpleNames()) {
            addItem(items, imported, "Class", "imported type", imported, false);
        }
        for (String common : List.of("String", "System", "Math", "Integer", "Double", "Boolean",
                "Character", "Long", "Object", "Exception", "RuntimeException")) {
            addItem(items, common, "Class", "java.lang", common, false);
        }
    }

    private static void definition() {
        String word = wordAt(code, cursorOffset);
        if (word == null) {
            System.out.println("{\"ok\":true,\"found\":false,\"engine\":\"javac\"}");
            return;
        }
        final int[] bestStart = new int[] { -1 };
        final String[] bestKind = new String[1];
        new TreePathScanner<Void, Void>() {
            private void consider(Tree node, String name, String kind) {
                if (!word.equals(name)) return;
                long start = positions.getStartPosition(unit, node);
                if (start < 0 || start > cursorOffset) return;
                if (start > bestStart[0]) {
                    bestStart[0] = (int) start;
                    bestKind[0] = kind;
                }
            }

            @Override
            public Void visitVariable(VariableTree node, Void unused) {
                consider(node, node.getName().toString(), "variable");
                return super.visitVariable(node, unused);
            }

            @Override
            public Void visitMethod(MethodTree node, Void unused) {
                consider(node, node.getName().toString(), "method");
                return super.visitMethod(node, unused);
            }

            @Override
            public Void visitClass(ClassTree node, Void unused) {
                consider(node, node.getSimpleName().toString(), "class");
                return super.visitClass(node, unused);
            }
        }.scan(unit, null);

        if (bestStart[0] >= 0) {
            int line = lineOf(code, bestStart[0]);
            int column = bestStart[0] - lineStart(code, bestStart[0]) + 1;
            System.out.println("{\"ok\":true,\"found\":true,\"engine\":\"javac\",\"line\":" + line +
                ",\"column\":" + column + ",\"name\":" + quote(word) + ",\"kind\":" +
                quote(bestKind[0]) + ",\"external\":false}");
            return;
        }

        String external = resolveExternalType(word);
        if (external != null) {
            System.out.println("{\"ok\":true,\"found\":true,\"engine\":\"javac\",\"line\":null,\"column\":null," +
                "\"name\":" + quote(word) + ",\"kind\":\"external\",\"container\":" + quote(external) +
                ",\"external\":true}");
            return;
        }
        System.out.println("{\"ok\":true,\"found\":false,\"engine\":\"javac\",\"name\":" + quote(word) + "}");
    }

    private static String wordAt(String text, int offset) {
        int start = Math.min(offset, text.length());
        int end = start;
        while (start > 0 && identPart(text.charAt(start - 1))) start--;
        while (end < text.length() && identPart(text.charAt(end))) end++;
        if (start == end) return null;
        return text.substring(start, end);
    }

    private static int lineOf(String text, int offset) {
        int line = 1;
        for (int i = 0; i < offset && i < text.length(); i++) {
            if (text.charAt(i) == '\n') line++;
        }
        return line;
    }

    private static int lineStart(String text, int offset) {
        int i = Math.min(offset, text.length());
        while (i > 0 && text.charAt(i - 1) != '\n') i--;
        return i;
    }

    private static String typeName(TypeMirror type) {
        if (type == null) return null;
        switch (type.getKind()) {
            case ARRAY:
                return typeName(((ArrayType) type).getComponentType()) + "[]";
            case DECLARED:
                Element element = ((DeclaredType) type).asElement();
                if (element instanceof TypeElement) {
                    return ((TypeElement) element).getQualifiedName().toString();
                }
                return type.toString();
            default:
                return type.toString();
        }
    }

    private static String resolveClassName(String simpleName) {
        if (simpleName == null || simpleName.isEmpty()) return null;
        Map<String, String> imports = imports();
        if (imports.containsKey(simpleName)) return imports.get(simpleName);
        if (Character.isUpperCase(simpleName.charAt(0))) {
            for (String wildcard : wildcardImports()) {
                String candidate = wildcard + "." + simpleName;
                if (loadClass(candidate) != null) return candidate;
            }
            String lang = "java.lang." + simpleName;
            if (loadClass(lang) != null) return lang;
            return simpleName;
        }
        return null;
    }

    private static String resolveExternalType(String simpleName) {
        String resolved = resolveClassName(simpleName);
        if (resolved == null || resolved.indexOf('.') < 0) return null;
        return resolved;
    }

    private static Map<String, String> imports() {
        Map<String, String> map = new LinkedHashMap<>();
        for (ImportTree imp : unit.getImports()) {
            if (imp.isStatic()) continue;
            String name = imp.getQualifiedIdentifier().toString();
            if (name.endsWith(".*")) continue;
            int dot = name.lastIndexOf('.');
            if (dot > 0) map.put(name.substring(dot + 1), name);
        }
        return map;
    }

    private static List<String> wildcardImports() {
        List<String> list = new ArrayList<>();
        for (ImportTree imp : unit.getImports()) {
            if (imp.isStatic()) continue;
            String name = imp.getQualifiedIdentifier().toString();
            if (name.endsWith(".*")) list.add(name.substring(0, name.length() - 2));
        }
        return list;
    }

    private static Set<String> importedSimpleNames() {
        return new LinkedHashSet<>(imports().keySet());
    }

    private static Class<?> loadClass(String name) {
        if (name == null || name.isEmpty()) return null;
        String candidate = name;
        for (int attempt = 0; attempt < 4; attempt++) {
            try {
                return Class.forName(candidate, false, CompletionMain.class.getClassLoader());
            } catch (Throwable ignored) {
                int dot = candidate.lastIndexOf('.');
                if (dot < 0) return null;
                candidate = candidate.substring(0, dot) + "$" + candidate.substring(dot + 1);
            }
        }
        return null;
    }

    private static String simpleType(Class<?> type) {
        if (type.isArray()) return simpleType(type.getComponentType()) + "[]";
        return type.getSimpleName();
    }

    private static String joinTypes(Class<?>[] types) {
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < types.length; i++) {
            if (i > 0) out.append(", ");
            out.append(simpleType(types[i]));
        }
        return out.toString();
    }

    private static void addItem(Map<String, Map<String, Object>> items, String label, String kind,
                                String detail, String insertText, boolean snippet) {
        String key = label + "\u0000" + detail;
        if (items.containsKey(key)) return;
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("label", label);
        item.put("kind", kind);
        item.put("detail", detail);
        item.put("insertText", insertText);
        item.put("snippet", snippet);
        items.put(key, item);
    }

    private static void printItems(java.util.Collection<Map<String, Object>> items) {
        List<Map<String, Object>> sorted = new ArrayList<>(items);
        sorted.sort(Comparator.comparing(a -> String.valueOf(a.get("label"))));
        if (sorted.size() > 300) sorted = sorted.subList(0, 300);
        StringBuilder out = new StringBuilder("{\"ok\":true,\"engine\":\"javac\",\"items\":[");
        for (int i = 0; i < sorted.size(); i++) {
            if (i > 0) out.append(',');
            Map<String, Object> item = sorted.get(i);
            out.append('{')
                .append("\"label\":").append(quote(String.valueOf(item.get("label")))).append(',')
                .append("\"kind\":").append(quote(String.valueOf(item.get("kind")))).append(',')
                .append("\"detail\":").append(quote(String.valueOf(item.get("detail")))).append(',')
                .append("\"insertText\":").append(quote(String.valueOf(item.get("insertText")))).append(',')
                .append("\"snippet\":").append(Boolean.TRUE.equals(item.get("snippet")))
                .append('}');
        }
        out.append("]}");
        System.out.println(out);
    }

    private static void printError(String message) {
        System.out.println("{\"ok\":false,\"engine\":\"javac\",\"error\":" + quote(message) + "}");
    }

    private static String quote(String value) {
        if (value == null) return "null";
        StringBuilder out = new StringBuilder("\"");
        for (int i = 0; i < value.length(); i++) {
            char c = value.charAt(i);
            switch (c) {
                case '"': out.append("\\\""); break;
                case '\\': out.append("\\\\"); break;
                case '\n': out.append("\\n"); break;
                case '\r': out.append("\\r"); break;
                case '\t': out.append("\\t"); break;
                default:
                    if (c < 0x20) out.append(String.format(Locale.ROOT, "\\u%04x", (int) c));
                    else out.append(c);
            }
        }
        return out.append('"').toString();
    }
}
