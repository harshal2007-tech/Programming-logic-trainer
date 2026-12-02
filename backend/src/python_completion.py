#!/usr/bin/env python3
"""Jedi-backed Python completion and go-to-definition helper.

The Node backend sends one JSON request on stdin and reads one JSON response on
stdout. Jedi performs real static analysis of the learner's source; this helper
does not contain a hardcoded list of completions.

Protocol:
  {"mode": "complete"|"definition", "code": "...", "line": 1, "column": 1}
Jedi uses a 1-based line and a 0-based column, so the helper converts the
Monaco column exactly once here.
"""
import json
import sys


def main() -> None:
    raw = sys.stdin.buffer.read().decode("utf-8", "replace")
    request = json.loads(raw or "{}")
    mode = request.get("mode", "complete")
    code = str(request.get("code", ""))
    line = max(1, int(request.get("line", 1)))
    column = max(1, int(request.get("column", 1)))
    jedi_column = column - 1

    import jedi

    script = jedi.Script(code=code)

    if mode == "definition":
        definitions = script.goto(line, jedi_column, follow_imports=False)
        if not definitions:
            definitions = script.infer(line, jedi_column)
        items = []
        for definition in definitions[:10]:
            module_path = getattr(definition, "module_path", None)
            items.append(
                {
                    "name": definition.name,
                    "type": definition.type,
                    "line": definition.line,
                    "column": (definition.column or 0) + 1,
                    "modulePath": str(module_path) if module_path else None,
                    "description": definition.description,
                    "docstring": (definition.docstring(raw=True) or "")[:500],
                }
            )
        print(
            json.dumps(
                {
                    "ok": True,
                    "engine": f"jedi {jedi.__version__}",
                    "found": bool(items),
                    "items": items,
                },
                ensure_ascii=False,
            )
        )
        return

    completions = script.complete(line, jedi_column)
    items = []
    seen = set()
    for completion in completions:
        name = completion.name
        if not name:
            continue
        # Dunder members are real but overwhelm a beginner's completion list.
        if name.startswith("__") and name.endswith("__"):
            continue
        key = (name, completion.type, completion.description)
        if key in seen:
            continue
        seen.add(key)
        try:
            docstring = (completion.docstring(raw=True) or "")[:500]
        except Exception:
            docstring = ""
        items.append(
            {
                "label": name,
                "kind": completion.type,
                "detail": completion.description,
                "documentation": docstring,
                "insertText": name,
                "replaceLength": int(completion.get_completion_prefix_length() or 0),
                "snippet": False,
            }
        )
        if len(items) >= 300:
            break
    print(
        json.dumps(
            {
                "ok": True,
                "engine": f"jedi {jedi.__version__}",
                "items": items,
            },
            ensure_ascii=False,
        )
    )


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:  # report the real failure; never invent completions
        print(
            json.dumps(
                {
                    "ok": False,
                    "engine": "jedi",
                    "error": f"{type(exc).__name__}: {exc}",
                },
                ensure_ascii=False,
            )
        )
        sys.exit(1)
