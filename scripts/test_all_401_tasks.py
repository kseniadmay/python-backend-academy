#!/usr/bin/env python3
"""
test_all_401_tasks.py

SSOT-валидатор и прогонщик всех практических задач платформы из `data/content/tasks/*.json`
с использованием единого рантайм-прелюда `data/content/chunks/py_runtime.json`.

Режимы:
  python scripts/test_all_401_tasks.py          # схема + уникальность ID + AST всех 1069 задач
  python scripts/test_all_401_tasks.py --run    # дополнительно исполнить solution + tests
"""

from __future__ import annotations

import argparse
import ast
import contextlib
import io
import json
import sys
import types
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
TASKS_DIR = ROOT / "data" / "content" / "tasks"
MANIFEST_PATH = TASKS_DIR / "manifest.json"
PY_RUNTIME_PATH = ROOT / "data" / "content" / "chunks" / "py_runtime.json"

REQUIRED_KEYS = (
    "id",
    "level",
    "tier",
    "topic",
    "title",
    "desc",
    "initialCode",
    "hint",
    "code",
    "solution",
    "tests",
)
NON_EMPTY_KEYS = ("title", "desc", "initialCode", "solution", "tests")


def _can_parse_python(code: str) -> tuple[bool, str]:
    try:
        ast.parse(code)
        return True, ""
    except SyntaxError as exc:
        if "await" in str(exc) or "async" in str(exc):
            indented = "\n".join("    " + line for line in code.splitlines())
            try:
                ast.parse(f"async def __pba_async_check__():\n{indented}\n")
                return True, ""
            except SyntaxError as inner:
                return False, f"SyntaxError: {inner.msg} (line {inner.lineno})"
        return False, f"SyntaxError: {exc.msg} (line {exc.lineno})"


def load_all_tasks() -> list[dict[str, Any]]:
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    tasks: list[dict[str, Any]] = []
    for chunk in manifest.get("chunks", []):
        chunk_path = TASKS_DIR / chunk["file"]
        if not chunk_path.is_file():
            raise FileNotFoundError(f"Отсутствует чанк задач: {chunk_path}")
        chunk_tasks = json.loads(chunk_path.read_text(encoding="utf-8"))
        if not isinstance(chunk_tasks, list):
            raise ValueError(f"Некорректный формат чанка {chunk_path}: ожидался list")
        expected_count = chunk.get("count")
        if expected_count is not None and len(chunk_tasks) != expected_count:
            raise ValueError(
                f"Рассинхрон count в {chunk['file']}: manifest={expected_count}, fact={len(chunk_tasks)}"
            )
        tasks.extend(chunk_tasks)
    expected_total = manifest.get("totalTasks")
    if expected_total is not None and len(tasks) != expected_total:
        raise ValueError(f"Рассинхрон totalTasks: manifest={expected_total}, fact={len(tasks)}")
    return tasks


def validate_tasks_schema_and_ast(tasks: list[dict[str, Any]]) -> list[str]:
    errors: list[str] = []
    seen_ids: set[Any] = set()
    for task in tasks:
        tid = task.get("id")
        if tid in seen_ids:
            errors.append(f"Task #{tid}: дубликат id")
        seen_ids.add(tid)

        missing = [k for k in REQUIRED_KEYS if k not in task]
        if missing:
            errors.append(f"Task #{tid}: отсутствуют ключи {missing}")
            continue

        errors.extend(f"Task #{tid}: пустое поле {k}" for k in NON_EMPTY_KEYS if not str(task.get(k) or "").strip())

        for code_key in ("solution", "tests"):
            ok, msg = _can_parse_python(str(task[code_key]))
            if not ok:
                errors.append(f"Task #{tid} [{code_key}]: {msg}")
    return errors


def run_tasks_with_prelude(tasks: list[dict[str, Any]], prelude: str) -> tuple[int, list[str]]:
    passed = 0
    failures: list[str] = []
    for task in tasks:
        tid = task.get("id")
        mod = types.ModuleType("__main__")
        prev_main = sys.modules.get("__main__")
        sys.modules["__main__"] = mod
        ns = mod.__dict__
        try:
            with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
                exec(prelude, ns)  # noqa: S102
                exec(str(task["solution"]), ns)  # noqa: S102
                exec(str(task["tests"]), ns)  # noqa: S102
            passed += 1
        except Exception as exc:
            failures.append(f"Task #{tid} ({task.get('topic', '')}): {type(exc).__name__}: {exc}")
        finally:
            if prev_main is not None:
                sys.modules["__main__"] = prev_main
    return passed, failures


def main() -> int:
    parser = argparse.ArgumentParser(description="SSOT-валидатор задач из data/content/tasks/*.json")
    parser.add_argument("--run", action="store_true", help="Исполнить solution + tests с BRYTHON_PRELUDE")
    parser.add_argument("--limit", type=int, default=0, help="Ограничить число задач при --run")
    args = parser.parse_args()

    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")

    py_runtime = json.loads(PY_RUNTIME_PATH.read_text(encoding="utf-8"))
    prelude = py_runtime.get("BRYTHON_PRELUDE", "")
    if not prelude:
        print("FAIL: BRYTHON_PRELUDE отсутствует в data/content/chunks/py_runtime.json", file=sys.stderr)
        return 1

    tasks = load_all_tasks()
    schema_errors = validate_tasks_schema_and_ast(tasks)
    if schema_errors:
        print(f"FAIL: ошибок схемы/AST: {len(schema_errors)}", file=sys.stderr)
        for err in schema_errors[:20]:
            print(f"  - {err}", file=sys.stderr)
        return 1

    print(f"✓ Схема, уникальность ID и AST проверены: {len(tasks)} задач (SSOT data/content/tasks/*.json)")

    if args.run:
        target = tasks[: args.limit] if args.limit > 0 else tasks
        passed, failures = run_tasks_with_prelude(target, prelude)
        print(f"Выполнение с BRYTHON_PRELUDE: {passed}/{len(target)} PASS, {len(failures)} FAIL")
        if failures:
            for item in failures[:15]:
                print(f"  - {item}", file=sys.stderr)
            return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
