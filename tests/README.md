# Автотесты и верификация Python Backend Academy

В каталоге находятся автотесты SPA, проверки педагогических и визуальных инвариантов, E2E-прогоны и модульные тесты ядра (`tests/unit/`). Бэкенд-тесты FastAPI живут отдельно в [`../backend/tests/`](../backend/tests/).

## Состав сьюта

| Файл / Каталог | Описание |
|---|---|
| [`test_helpers.js`](test_helpers.js) | Общий DRY-контекст тестов: загрузка бандлов SPA, проверка `Invariant 0`, парсинг треков. |
| [`unit/`](unit/) | Модульные тесты ES-модулей (`run_unit_tests.mjs`, `html.test.mjs`, `note_srs.test.mjs`, `srs.test.mjs`, `state_merge.test.mjs`, `state_sanitize.test.mjs`, `track_loader.test.mjs`). |
| [`test_dry_architecture.js`](test_dry_architecture.js) | Проверка DRY-инвариантов архитектуры и SSOT. |
| [`test_descriptor_suite.js`](test_descriptor_suite.js) | Проверка архитектурных инвариантов и контрактов платформы. |
| [`test_dom_init_smoke.js`](test_dom_init_smoke.js) | Smoke-инициализация DOM и маршрутов SPA. |
| [`test_mobile_perf_guard.js`](test_mobile_perf_guard.js) | Страж мобильного отклика (INP Guard), in-place патчей, бюджета стейта (`< 250 КБ`) и UTF-8. |
| [`test_cards_char_layout_guard.js`](test_cards_char_layout_guard.js) | Контроль вёрстки и форматирования карточек SRS. |
| [`test_cards_inline_code_consistency.js`](test_cards_inline_code_consistency.js) | Согласованность inline-кода в карточках SRS. |
| [`test_cards_trainer_regression.js`](test_cards_trainer_regression.js) | Регрессионный тест тренажёра карточек SRS. |
| [`test_closed_loop_coverage.js`](test_closed_loop_coverage.js) | Контроль замкнутого контура обучения. |
| [`test_notes_atomicity.js`](test_notes_atomicity.js) | Проверка атомарности микро-шагов конспектов. |
| [`test_notes_paragraph_focus.js`](test_notes_paragraph_focus.js) | Проверка фокусировки абзацев в конспектах. |
| [`test_srs_zero_jitter_invariants.js`](test_srs_zero_jitter_invariants.js) | Проверка инвариантов Zero-Jitter в SRS и анимациях. |
| [`test_e2e_click_walkthrough.js`](test_e2e_click_walkthrough.js) | Сквозной E2E-обход (Desktop + Mobile) через Headless Chrome (`--full` для всех уроков). |
| [`test_a11y_and_cwv.js`](test_a11y_and_cwv.js) | Проверка доступности (a11y) и Core Web Vitals (`CLS`, `LCP`). |
| [`fixtures/`](fixtures/) | Фикстуры профилей пользователя и DDL-схема тестовой БД. |

## Запуск

```bash
# Модульные тесты фронта
npm run test:unit

# Проверки бэкенда
python -m pytest backend/tests -q

# Стражи и сквозной прогон
node tests/test_mobile_perf_guard.js
node tests/test_cards_char_layout_guard.js
python verify_all.py --quick

# Доступность / CWV и E2E (Headless Chrome)
npm run test:a11y
node tests/test_e2e_click_walkthrough.js
```
