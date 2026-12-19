# Handover Context – Python Backend Academy

**Дата:** 18.12.2026 | **Ветка:** `main` | **Коммит:** `a0f78f6` | SHA-256: `3e4a132539`
**Принцип:** **DRY (Don't Repeat Yourself)** – все регламенты архитектуры, дизайна и контента зафиксированы в [`PROJECT_CONTEXT.md`](PROJECT_CONTEXT.md), [`DESIGN.md`](DESIGN.md) и [`AGENTS.md`](AGENTS.md) без дублирования здесь.

---

## Текущее состояние

1. **Замкнутый контур прямых шпаргалок (`noteId + noteStepIndex`) закрыт по всем 4 эшелонам:**
   - Добавлен постоянный аудитор [`scripts/audit_cheatsheets.py`](scripts/audit_cheatsheets.py).
   - **Карточки SRS (6 276 шт., 6 527 публичных):** `0 OOB`, `0` API-сдвигов `noteStepIndex`, `0 Split`, `0 GAP` во всех 4 эшелонах (`97.5%` точных совпадений).
   - **Задачи Zen IDE (1 069 шт., 1 069/1 069 объяснений, 149 `noteRefs`):** `0 OOB`, `0` сбитых шагов, `0` прикладных `LINK_GAP`, `0` прикладных `LOCAL_GAP`, `0 NEVER_TAUGHT` (`100%` решаемы без гуглинга, `82.6%` прямо в целевом конспекте).
   - Синхронно обновлены `data/content/notes.json`, `data/content/cards.json`, `data/content/tasks/*.json`, `data/content/tasks/tasks_bundle.js`, `knowledge_base/**/📚 Конспекты/К-*.md`, `standards/standards.html` и `academy.html`.
   - Актуализированы пороги в `tests/test_notes_paragraph_focus.js` под 6 276 карточек и 5 998 `rescueTerm`.

2. **Верификация:**
   - `scripts/audit_cheatsheets.py`, `scripts/audit_tasks_vs_notes.py`, `scripts/audit_content_acceptance.py --tier all` (0 Red Flags).
   - `tests/test_notes_atomicity.js`, `tests/test_notes_paragraph_focus.js`, `tests/test_cards_char_layout_guard.js`, `tests/test_cards_inline_code_consistency.js`, `tests/test_mobile_perf_guard.js`, `tests/test_dry_architecture.js` – 100% PASSED.

<!-- batches-1-34-final-a0f78f6 -->
## Финальный статус Batches 1–34 (2026-12-18, `a0f78f6`)

- **Прод (`origin main` и `zetalink`, `academy.service active`)**: коммит `a0f78f6`, SHA-256 (`standards/standards.html == academy.html`): `3e4a132539`.
- **Задачи (`data/content/`)**: `7` модулей, `404` задачи в сборке (`1 069` практических задач суммарно, `1 069/1 069` объяснений, `149` `noteRefs` по всем 7 чанкам – было `51`, `+98` в Batch 31).
- **Конспекты**: `246` конспектов, `1 239` шагов, `6 028` чанков (в среднем `4.87`/шаг, `0` пустых, `0` хвостовых комментариев, `0` необработанных тонких шагов).
- **Карточки**: `295` колод, `6 276` карточек (`6 527` публичных, `13 556` полей, `1 492 290` символов, `0` дефектов):
  - `48` `comparison_tradeoff` (`8 → 48`, Batch 29);
  - `115` уточнённых слабых `q` (`answer_leak=25, yes_no=52, vague=38`, Batch 30);
  - `31` модернизированная карточка (`sqlalchemy=3, typing=8, docker_compose=20`, Batch 33; Pydantic v2, `lifespan`, `asyncio`, `datetime` чистые);
  - `35` разведённых кросс-колодных дублей `q` (`0` дублей внутри и между колодами, `0` удалено, Batch 34);
  - `+40` карточек продакшен-отладки и инцидентов (`6 236 → 6 276`, Batch 32);
  - `1 071` усиленная лаконичная карточка (`0` `< 35` plain chars, Batches 26–28).
- **Обязательные правила для контрибьюторов**:
  - `scripts/sync_content.py --all-tasks` отключён после выделения `standards/src/` – пересборка задач выполняется через `python scripts/build.py`.
  - Новые карточки обязаны использовать `"noteId"` + `"noteStepIndex"` (запрещён `"noteRef"`).
  - `tests/test_cards_char_layout_guard.js` выводит 1-based индексы (`#22` = JSON `[21]`), отклоняет `¹`, кириллические единицы (`МиБ`), `)` сразу после `</code>` внутри скобок и вопросы SRS без `?` на конце.
