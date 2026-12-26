# Скрипты конвейера Python Backend Academy

Каталог содержит сборщик SPA, экспортёры чанков, валидаторы контента, прекоммит-стражи и утилиты эксплуатации.

## 1. Сборка и синхронизация

| Скрипт | Назначение |
|---|---|
| [`build.py`](build.py) | Главный пайплайн сборки (`python scripts/build.py [--dev \| --standalone]`). |
| [`assemble_standards.py`](assemble_standards.py) | Сборка `standards/standards.html` из `standards/src/` (esbuild ESM + code splitting), обновление `sw.js`. |
| [`export_lazy_chunks.mjs`](export_lazy_chunks.mjs) | Экспорт треков и JSON-чанков в `data/content/tracks/` и `data/content/chunks/`. |
| [`export_canonical_content.py`](export_canonical_content.py) | Экспорт канонического контента в структурированные файлы `data/content/`. |
| [`sync_etalons.py`](sync_etalons.py) | Побайтовая синхронизация `standards/standards.html` и `academy.html`. |
| [`sync_content.py`](sync_content.py) | Точечная синхронизация отдельных материалов. |
| [`install_hooks.py`](install_hooks.py) | Установка локальных Git pre-commit хуков. |

## 2. Валидаторы, аудиты и тесты

| Скрипт | Назначение |
|---|---|
| [`quick_precommit_check.py`](quick_precommit_check.py) | Быстрый pre-commit страж изменённых файлов. |
| [`visual_precommit_check.py`](visual_precommit_check.py) | Архитектурные и визуальные ratchet-пороги (DAG, CSS-токены, размеры файлов и функций). |
| [`audit_content_acceptance.py`](audit_content_acceptance.py) | Приёмочный аудит замкнутого контура обучения (`--tier all --strict`). |
| [`quality_gate.py`](quality_gate.py) / [`quality_gate_workflow.py`](quality_gate_workflow.py) | Автопрогон качества контента и задач. |
| [`verify_academy.py`](verify_academy.py) | Валидатор целостности SPA. |
| [`verify_platinum.py`](verify_platinum.py) | Проверка инвариантов базы знаний. |
| [`verify_didactic_invariants.py`](verify_didactic_invariants.py) | Проверка дидактических инвариантов. |
| [`verify_prohibited_terms.py`](verify_prohibited_terms.py) | Контроль запрещённой терминологии. |
| [`test_all_401_tasks.py`](test_all_401_tasks.py) | Прогон Python-тестов задач Zen IDE. |
| [`run_all_js_tests.js`](run_all_js_tests.js) | Пакетный запуск JS-тестов. |
| [`visual_test.js`](visual_test.js) | Визуальное сравнение скриншотов с эталонами `visual_baselines/`. |
| [`take_quantized_screenshots.js`](take_quantized_screenshots.js) | Снятие скриншотов через Headless Chrome CDP. |

## 3. Эксплуатация

| Скрипт | Назначение |
|---|---|
| [`backup_sqlite.py`](backup_sqlite.py) | Атомарный hot-backup SQLite через `sqlite3.backup()` с ротацией старых копий (`--keep 14`). |
