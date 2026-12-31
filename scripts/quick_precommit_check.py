#!/usr/bin/env python3
"""
quick_precommit_check.py

Быстрая (< 0.2с) синтаксическая валидация файлов и переиспользуемый
проверяющий модуль inline <script> для HTML-файлов (DRY):
- .js: node --check
- .py: py_compile
- .json: json.load
- .html: проверка всех inline <script> через node --check (in-memory без временных файлов)
"""

import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def check_html_inline_scripts(
    html_file: str,
    label: str = '',
    require_non_empty: bool = False
) -> int:
    """
    Проверяет все inline <script> теги внутри HTML-файла через `node --check`.
    Возвращает количество проверенных блоков <script>.
    Выбрасывает RuntimeError при ошибке синтаксиса JS.
    """
    display_label = label or html_file
    with open(html_file, encoding='utf-8') as hf:
        html = hf.read()

    if shutil.which('node') is None:
        return 0

    checked = 0
    for m in re.finditer(r'<script(?:\s+([^>]*))?>([\s\S]*?)</script>', html, re.IGNORECASE):
        attrs = m.group(1) or ''
        code = m.group(2)
        if not code.strip():
            continue
        if 'type=' in attrs and not any(t in attrs for t in ('javascript', 'module')):
            continue
        cmd = ['node', '--check']
        if 'module' in attrs:
            cmd = ['node', '--input-type=module', '--check']
        c = subprocess.run(cmd, input=code, text=True, capture_output=True)
        if c.returncode != 0:
            raise RuntimeError(f'JS syntax error in {display_label}:\n{c.stderr}')
        checked += 1

    if require_non_empty and checked == 0:
        raise RuntimeError(f'No inline scripts found in {display_label}')

    return checked


def main() -> int:
    os.chdir(_ROOT)
    res = subprocess.run(
        ['git', 'diff', '--cached', '--name-only', '--diff-filter=ACM'],
        capture_output=True,
        text=True
    )
    if res.returncode != 0:
        return 0

    files = [os.path.normpath(f.strip()) for f in res.stdout.splitlines() if f.strip()]
    has_node = shutil.which('node') is not None
    app_parts_changed = False

    for f in files:
        if not os.path.isfile(f):
            continue
        if f.endswith(('.js', '.mjs')):
            norm_f = f.replace('\\', '/')
            # ES-модули standards/src/app/** и standards/src/data/** проверяются бандлером + biome + tsc
            if norm_f.startswith(('standards/src/app/', 'standards/src/data/')):
                app_parts_changed = True
                continue
            if has_node:
                c = subprocess.run(['node', '--check', f], capture_output=True, text=True)
                if c.returncode != 0:
                    print(f'[HOOK ERROR] Ошибка синтаксиса JS в {f}:\n{c.stderr}')
                    return 1
        elif f.endswith('.py'):
            # Скрипты Antigravity run_workflow используют top-level await в собственном асинхронном рантайме
            if f.endswith('_workflow.py'):
                continue
            c = subprocess.run([sys.executable, '-m', 'py_compile', f], capture_output=True, text=True)
            if c.returncode != 0:
                print(f'[HOOK ERROR] Ошибка синтаксиса Python в {f}:\n{c.stderr}')
                return 1
        elif f.endswith('.json'):
            try:
                with open(f, encoding='utf-8') as jf:
                    json.load(jf)
            except Exception as e:
                print(f'[HOOK ERROR] Ошибка синтаксиса JSON в {f}:\n{e}')
                return 1
        elif f.endswith('.html'):
            try:
                check_html_inline_scripts(f, label=f, require_non_empty=False)
            except Exception as e:
                print(f'[HOOK ERROR] Ошибка в HTML {f}:\n{e}')
                return 1

    if app_parts_changed and has_node:
        npx_bin = shutil.which('npx') or shutil.which('npx.cmd')
        if npx_bin:
            with tempfile.TemporaryDirectory() as tmp_out:
                c_esb = subprocess.run(
                    [
                        npx_bin,
                        'esbuild',
                        'standards/src/app/index.js',
                        '--bundle',
                        '--splitting',
                        '--format=esm',
                        '--target=es2020',
                        f'--outdir={tmp_out}',
                    ],
                    capture_output=True,
                    text=True,
                    encoding='utf-8',
                    errors='replace',
                )
            if c_esb.returncode != 0:
                print(f'[HOOK ERROR] Ошибка сборки ES-модулей (esbuild):\n{c_esb.stderr}')
                return 1
            c_tsc = subprocess.run(
                [npx_bin, 'tsc', '-p', 'jsconfig.json', '--noEmit'],
                capture_output=True,
                text=True,
                encoding='utf-8',
                errors='replace'
            )
            if c_tsc.returncode != 0:
                print(f'[HOOK ERROR] Ошибка проверки типов JS (tsc --checkJs):\n{c_tsc.stdout or c_tsc.stderr}')
                return 1
            c_bio = subprocess.run(
                [
                    npx_bin,
                    'biome',
                    'check',
                    '--error-on-warnings',
                    'standards/src/app',
                    'standards/src/head.js',
                    'standards/src/tail.js',
                ],
                capture_output=True,
                text=True,
                encoding='utf-8',
                errors='replace'
            )
            if c_bio.returncode != 0:
                print(f'[HOOK ERROR] Ошибка линтера/форматтера JS (biome):\n{c_bio.stdout or c_bio.stderr}')
                return 1
            c_bio_ext = subprocess.run(
                [
                    npx_bin,
                    'biome',
                    'lint',
                    '--error-on-warnings',
                    'tests',
                    'scripts/visual_test.js',
                    'scripts/run_all_js_tests.js',
                    'scripts/export_lazy_chunks.mjs',
                ],
                capture_output=True,
                text=True,
                encoding='utf-8',
                errors='replace',
            )
            if c_bio_ext.returncode != 0:
                print(f'[HOOK ERROR] Ошибка линтера тестов/скриптов (biome):\n{c_bio_ext.stdout or c_bio_ext.stderr}')
                return 1
            print('✓ [Pre-Commit] ES-модули (esbuild --splitting + tsc --checkJs + biome) проверены.')

    # Защита педагогики активного микрообучения: при правках стандартов, академии или тестов валидируем конспекты, DOM и карточки
    html_or_notes_changed = any(
        f.endswith(('standards.html', 'academy.html', 'sw.js'))
        or 'standards/src/' in f.replace('\\', '/')
        or 'test_notes_atomicity' in f
        or 'test_srs_zero_jitter_invariants' in f
        for f in files
    )
    cards_or_layout_changed = any(
        f.endswith(('standards.html', 'academy.html', 'cards.json', 'test_helpers.js', 'quick_precommit_check.py'))
        or 'test_cards_' in f
        for f in files
    )
    if html_or_notes_changed and has_node:
        test_path = os.path.join(_ROOT, 'tests', 'test_notes_atomicity.js')
        if os.path.isfile(test_path):
            c = subprocess.run(['node', test_path], capture_output=True, text=True, encoding='utf-8', errors='replace')
            if c.returncode != 0:
                print(f'[HOOK ERROR] Сбой теста атомарности конспектов (Active Microlearning):\n{c.stderr or c.stdout}')
                return 1
            print('✓ [Pre-Commit] Тест атомарности конспектов (Active Microlearning) пройден со 100% успехом.')

        # Защита от белого/пустого экрана: проверка инициализации DOM, вызова render() и целостности ID
        dom_smoke_path = os.path.join(_ROOT, 'tests', 'test_dom_init_smoke.js')
        if os.path.isfile(dom_smoke_path):
            c_dom = subprocess.run(['node', dom_smoke_path], capture_output=True, text=True, encoding='utf-8', errors='replace')
            if c_dom.returncode != 0:
                print(f'[HOOK ERROR] Сбой теста инициализации DOM (Blank Screen Guard):\n{c_dom.stderr or c_dom.stdout}')
                return 1
            print(c_dom.stdout.strip())

        # Архитектурная защита DRY: единый канонический экран решения задач Zen IDE
        dry_test_path = os.path.join(_ROOT, 'tests', 'test_dry_architecture.js')
        if os.path.isfile(dry_test_path):
            c_dry = subprocess.run(['node', dry_test_path], capture_output=True, text=True, encoding='utf-8', errors='replace')
            if c_dry.returncode != 0:
                print(f'[HOOK ERROR] Сбой глобального архитектурного DRY-теста:\n{c_dry.stderr or c_dry.stdout}')
                return 1
            print('✓ [Pre-Commit] Глобальный архитектурный DRY-тест (SSOT) пройден со 100% успехом.')

        # Защита от мерцания, субпиксельного дрожания и скачков кнопок (Zero-Jitter SRS Guard)
        jitter_test_path = os.path.join(_ROOT, 'tests', 'test_srs_zero_jitter_invariants.js')
        if os.path.isfile(jitter_test_path):
            c_jit = subprocess.run(['node', jitter_test_path], capture_output=True, text=True, encoding='utf-8', errors='replace')
            if c_jit.returncode != 0:
                print(f'[HOOK ERROR] Сбой теста Zero-Jitter & Zero-Flicker SRS:\n{c_jit.stderr or c_jit.stdout}')
                return 1
            print('✓ [Pre-Commit] Тест стабильности Zero-Jitter SRS пройден со 100% успехом.')

    if cards_or_layout_changed and has_node:
        # Защита от расхождений в инлайн-коде и регрессий карточек SRS
        cards_test_path = os.path.join(_ROOT, 'tests', 'test_cards_inline_code_consistency.js')
        if os.path.isfile(cards_test_path):
            c_cards = subprocess.run(['node', cards_test_path], capture_output=True, text=True, encoding='utf-8', errors='replace')
            if c_cards.returncode != 0:
                print(f'[HOOK ERROR] Сбой теста консистентности карточек SRS:\n{c_cards.stderr or c_cards.stdout}')
                return 1
            print('✓ [Pre-Commit] Тест консистентности инлайн-кода и карточек SRS пройден со 100% успехом.')

        # Строгий посимвольный аудит и проверка вёрстки текста всех публичных карточек (0 дефектов)
        cards_char_guard_path = os.path.join(_ROOT, 'tests', 'test_cards_char_layout_guard.js')
        if os.path.isfile(cards_char_guard_path):
            c_char = subprocess.run(
                ['node', cards_char_guard_path],
                capture_output=True,
                text=True,
                encoding='utf-8',
                errors='replace'
            )
            if c_char.returncode != 0:
                print(f'[HOOK ERROR] Сбой посимвольной проверки-вёрстки текста карточек:\n{c_char.stderr or c_char.stdout}')
                return 1
            if c_char.stdout.strip():
                print(c_char.stdout.strip())

    perf_or_sync_changed = any(
        f.endswith(('standards.html', 'academy.html', 'sync_service.py', 'sync_merge.py'))
        or 'standards/src/app/' in f.replace('\\', '/')
        or 'test_mobile_perf_guard' in f
        for f in files
    )
    if perf_or_sync_changed:
        if has_node:
            perf_guard_path = os.path.join(_ROOT, 'tests', 'test_mobile_perf_guard.js')
            if os.path.isfile(perf_guard_path):
                c_perf = subprocess.run(
                    ['node', perf_guard_path],
                    capture_output=True,
                    text=True,
                    encoding='utf-8',
                    errors='replace'
                )
                if c_perf.returncode != 0:
                    print(f'[HOOK ERROR] Сбой проверки мобильного отклика и бюджета стейта:\n{c_perf.stderr or c_perf.stdout}')
                    return 1
                print(c_perf.stdout.strip())
        try:
            if _ROOT not in sys.path:
                sys.path.insert(0, _ROOT)
            from backend.app.services.sync_service import sanitize_academy_state

            sample = {
                'xp': 10,
                'readNotes': ['\ufffd\ufffd-004'],
                'cardSrs': {'\ufffd-025:3': {'reps': 2, 'lastReview': '2026-11-27'}},
                'bugReports': [{'text': '\ufffdТест', 'context': '#/path', 'timestamp': '1'}]
            }
            cleaned = sanitize_academy_state(sample)
            cleaned_json = json.dumps(cleaned, ensure_ascii=False)
            if '\ufffd' in cleaned_json or 'К-004' not in cleaned.get('readNotes', []) or 'Ф-025:3' not in cleaned.get('cardSrs', {}):
                print('[HOOK ERROR] Сбой санитизации U+FFFD в backend/app/services/sync_service.py')
                return 1
            print('✓ [Pre-Commit] Серверная санитизация U+FFFD (sync_service.py) проверена.')
        except Exception as e:
            print(f'[HOOK ERROR] Ошибка импорта/проверки sync_service.py:\n{e}')
            return 1

    visual_changed = any(
        f.endswith(('standards.html', 'academy.html', '.css'))
        or 'standards/src/' in f.replace('\\', '/')
        or 'visual_precommit_check' in f
        for f in files
    )
    if visual_changed:
        vis_path = os.path.join(_ROOT, 'scripts', 'visual_precommit_check.py')
        if os.path.isfile(vis_path):
            c_vis = subprocess.run(
                [sys.executable, vis_path],
                capture_output=True,
                text=True,
                encoding='utf-8',
                errors='replace'
            )
            if c_vis.returncode != 0:
                print(f'[HOOK ERROR] Сбой визуального CSS-гейта:\n{c_vis.stderr or c_vis.stdout}')
                return 1
            if c_vis.stdout.strip():
                print(c_vis.stdout.strip())

    loop_changed = any(
        'data/content/notes.json' in f.replace('\\', '/')
        or 'data/content/cards.json' in f.replace('\\', '/')
        or 'data/content/tasks/' in f.replace('\\', '/')
        or 'test_closed_loop_coverage' in f
        or 'quick_precommit_check' in f
        for f in files
    )
    if loop_changed:
        loop_test = os.path.join(_ROOT, 'tests', 'test_closed_loop_coverage.js')
        if os.path.isfile(loop_test):
            c_loop = subprocess.run(
                ['node', loop_test],
                capture_output=True,
                text=True,
                encoding='utf-8',
                errors='replace'
            )
            if c_loop.returncode != 0:
                print(f'[HOOK ERROR] Сбой проверки замкнутости контура и покрытия:\n{c_loop.stderr or c_loop.stdout}')
                return 1
            if c_loop.stdout.strip():
                print(c_loop.stdout.strip())

    unit_tests_changed = app_parts_changed or any(
        'tests/unit/' in f.replace('\\', '/') or f.endswith('quick_precommit_check.py')
        for f in files
    )
    if unit_tests_changed and has_node:
        unit_runner = os.path.join(_ROOT, 'tests', 'unit', 'run_unit_tests.mjs')
        if os.path.isfile(unit_runner):
            c_unit = subprocess.run(
                ['node', unit_runner],
                capture_output=True,
                text=True,
                encoding='utf-8',
                errors='replace',
            )
            if c_unit.returncode != 0:
                print(f'[HOOK ERROR] Сбой unit-тестов:\n{c_unit.stderr or c_unit.stdout}')
                return 1
            print('✓ [Pre-Commit] Unit-тесты (node tests/unit/run_unit_tests.mjs) пройдены.')

    print('✓ [Pre-Commit] Синтаксическая проверка пройдена (JS, Python, JSON, HTML inline в норме).')
    return 0


if __name__ == '__main__':
    sys.exit(main())
