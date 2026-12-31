#!/usr/bin/env python3
"""
install_hooks.py

Установщик легковесных Git-хуков (pre-commit) для защиты проекта
от синтаксических ошибок в JavaScript, Python и JSON.
Ссылается на единый канонический скрипт scripts/quick_precommit_check.py без дублирования его кода (DRY).
"""

import contextlib
import os

_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_HOOKS_DIR = os.path.join(_ROOT, '.git', 'hooks')
_QUICK_CHECK_PATH = os.path.join(_ROOT, 'scripts', 'quick_precommit_check.py')

PRE_COMMIT_SHELL = """#!/bin/sh
# Git pre-commit hook: быстрая проверка синтаксиса (< 0.5с)

REPO_ROOT="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$REPO_ROOT" || exit 1

PYTHON_BIN=""
if command -v python >/dev/null 2>&1; then
  PYTHON_BIN="python"
elif command -v python3 >/dev/null 2>&1; then
  PYTHON_BIN="python3"
elif command -v py >/dev/null 2>&1; then
  PYTHON_BIN="py"
fi

if [ -n "$PYTHON_BIN" ] && [ -f "scripts/quick_precommit_check.py" ]; then
  "$PYTHON_BIN" scripts/quick_precommit_check.py
  exit $?
fi

# Fallback: чистая shell-проверка если Python недоступен в текущей сессии shell
git diff --cached --name-only --diff-filter=ACM -z | while IFS= read -r -d '' f; do
  [ -f "$f" ] || continue
  case "$f" in
    *.js|*.mjs)
      node --check "$f" || { echo "[HOOK ERROR] Ошибка синтаксиса JS в $f"; exit 1; }
      ;;
    *.json)
      node -e "JSON.parse(require('fs').readFileSync(process.argv[1], 'utf8'))" "$f" || { echo "[HOOK ERROR] Ошибка синтаксиса JSON в $f"; exit 1; }
      ;;
  esac
done

echo "✓ [Pre-Commit] Синтаксическая проверка пройдена (fallback mode)."
exit 0
"""

PRE_COMMIT_BAT = """@echo off
rem Git pre-commit hook for Windows cmd
where py >nul 2>&1 && (
  py -3 "%~dp0..\\..\\scripts\\quick_precommit_check.py"
  exit /b %errorlevel%
)
where python >nul 2>&1 && (
  python "%~dp0..\\..\\scripts\\quick_precommit_check.py"
  exit /b %errorlevel%
)
where python3 >nul 2>&1 && (
  python3 "%~dp0..\\..\\scripts\\quick_precommit_check.py"
  exit /b %errorlevel%
)
echo [HOOK ERROR] Python не найден в PATH.
exit /b 1
"""


PRE_PUSH_SHELL = """#!/bin/sh
# Git pre-push hook: контрольная проверка перед отправкой изменений

REPO_ROOT="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$REPO_ROOT" || exit 1

if command -v npm >/dev/null 2>&1; then
  npm run typecheck || exit 1
  npm run lint || exit 1
  npm run test:unit || exit 1
fi

PYTHON_BIN=""
if command -v python >/dev/null 2>&1; then
  PYTHON_BIN="python"
elif command -v python3 >/dev/null 2>&1; then
  PYTHON_BIN="python3"
elif command -v py >/dev/null 2>&1; then
  PYTHON_BIN="py"
fi

if [ -n "$PYTHON_BIN" ]; then
  "$PYTHON_BIN" scripts/visual_precommit_check.py || exit 1
  "$PYTHON_BIN" -m ruff check backend/ scripts/ || exit 1
fi

echo "✓ [Pre-Push] Все быстрые гейты пройдены."
exit 0
"""

PRE_PUSH_BAT = """@echo off
rem Git pre-push hook for Windows cmd
call npm run typecheck || exit /b 1
call npm run lint || exit /b 1
call npm run test:unit || exit /b 1
where py >nul 2>&1 && (
  py -3 "%~dp0..\\..\\scripts\\visual_precommit_check.py" || exit /b 1
  py -3 -m ruff check backend/ scripts/ || exit /b 1
  exit /b 0
)
where python >nul 2>&1 && (
  python "%~dp0..\\..\\scripts\\visual_precommit_check.py" || exit /b 1
  python -m ruff check backend/ scripts/ || exit /b 1
  exit /b 0
)
where python3 >nul 2>&1 && (
  python3 "%~dp0..\\..\\scripts\\visual_precommit_check.py" || exit /b 1
  python3 -m ruff check backend/ scripts/ || exit /b 1
  exit /b 0
)
echo [HOOK ERROR] Python не найден в PATH.
exit /b 1
"""


def install() -> bool:
    if not os.path.isdir(_HOOKS_DIR):
        print(f'Каталог хуков не найден: {_HOOKS_DIR}')
        return False

    if not os.path.isfile(_QUICK_CHECK_PATH):
        raise FileNotFoundError(f'Канонический скрипт проверки не найден: {_QUICK_CHECK_PATH}')

    # 1. Shell pre-commit hook (Git Bash / Linux / macOS)
    hook_path = os.path.join(_HOOKS_DIR, 'pre-commit')
    with open(hook_path, 'w', encoding='utf-8', newline='\n') as f:
        f.write(PRE_COMMIT_SHELL)

    with contextlib.suppress(Exception):
        os.chmod(hook_path, 0o755)

    # 2. Windows batch pre-commit hook (cmd / GUI tools)
    bat_hook_path = os.path.join(_HOOKS_DIR, 'pre-commit.bat')
    with open(bat_hook_path, 'w', encoding='utf-8', newline='\r\n') as f:
        f.write(PRE_COMMIT_BAT)

    # 3. Shell pre-push hook (Git Bash / Linux / macOS)
    push_hook_path = os.path.join(_HOOKS_DIR, 'pre-push')
    with open(push_hook_path, 'w', encoding='utf-8', newline='\n') as f:
        f.write(PRE_PUSH_SHELL)
    with contextlib.suppress(Exception):
        os.chmod(push_hook_path, 0o755)

    # 4. Windows batch pre-push hook (cmd / GUI tools)
    push_bat_path = os.path.join(_HOOKS_DIR, 'pre-push.bat')
    with open(push_bat_path, 'w', encoding='utf-8', newline='\r\n') as f:
        f.write(PRE_PUSH_BAT)

    print(f'✓ Git pre-commit hook успешно установлен в {hook_path}')
    print(f'✓ Git pre-commit.bat успешно установлен в {bat_hook_path}')
    print(f'✓ Git pre-push hook успешно установлен в {push_hook_path}')
    print(f'✓ Git pre-push.bat успешно установлен в {push_bat_path}')
    print(f'✓ Используется единый скрипт проверки: {_QUICK_CHECK_PATH}')
    return True


if __name__ == '__main__':
    install()
