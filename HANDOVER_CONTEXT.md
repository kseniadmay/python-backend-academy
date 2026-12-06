# Handover Context — Python Backend Academy

**Дата:** 07.12.2026 | **Ветка:** `main` | **SW:** `academy-pwa-v234`  
**Канон (Single Source of Truth, принцип DRY (Don't Repeat Yourself)):** [`PROJECT_CONTEXT.md`](PROJECT_CONTEXT.md), [`DESIGN.md`](DESIGN.md), [`AGENTS.md`](AGENTS.md).

---

## 1. Итоги последних сессий

1. **Техсобес (`TECH_INTERVIEW_STAGES`, 6 этапов / 40 тем, `c5e4aa0`, `ba7e14f`):**
   - Внедрён композиционный рендеринг `resolveTechTheorySteps` (`{ ref: 'К-...', steps, stripJvs }` + авторские шаги с кодом и консолью `# >>>`) и двусторонняя синхронизация `syncNoteIds` (`Техсобес → Академия`: зачёт `К-*`, `+15 XP` один раз, `skipNotesReview: true`; `Академия → Техсобес`: тихий бейдж без автопокраски бусины).
   - Обновлены все 40 конспектов в публичном слое (`standards/standards.html` / `academy.html`) и в приватном `data/private/personal_profile.json` (100 уникальных `К-*`, 0 утечек компании).

2. **HR-скрининг (`HR_NOTES`, 5 этапов / 11 тем):**
   - `renderHrNotesTabHTML` переведён на пошаговый Book Mode через `resolveTechTheorySteps`, инкрементальную догрузку `[data-hr-note-chunk-more]` (Zero-Lag Mobile), сохранение позиции `state.hrNoteChunkPos` и порядок этапов (`getHrNotesOrderedList`).
   - Выделена общая DRY-функция `syncInterviewNoteIdsToAcademy` и добавлена `propagateHrNoteReadToAcademy` (`+15 XP` один раз, `syncedFrom: 'hr_screening', skipNotesReview: true`) + тихий бейдж `✓ База пройдена на Пути · адаптировано под скрининг`.
   - `applyPrivateProfile` бережно наследует `syncNoteIds`, `steps` и расширенные `noteIds` этапов.
   - Расширены `hr-note-1..hr-note-9` и добавлены `hr-note-10` (HTTP/REST/CORS, Этап 4) и `hr-note-11` (Docker/Redis/.env/CI/CD/pytest/Git, Этап 5) в обоих слоях: медиана слов выросла с 225 до 945–983, привязано 44 уникальных `К-*`, закрыты 84 карточки, 6 задач и 22 вопроса, 0 строк кода > 46 символов, 0 упоминаний компании в публичном слое.
   - `academy.html` побайтово синхронизирован со `standards/standards.html`, `sw.js` обновлён до `academy-pwa-v234`.

---

## 2. Актуальные файлы и ограничения

- `standards/standards.html` и `academy.html` — движок Book Mode и синхронизации + 40 тем техсобеса и 11 конспектов HR.
- `sw.js` — `CACHE_NAME = 'academy-pwa-v234'`.
- `data/private/personal_profile.json` *(в `.gitignore`, обновлён локально — требуется ручной перенос на сервер)*.
- Предпочтения: единый формат `steps` с `К-*`, запрет названий компаний в отслеживаемых файлах и коммитах, HTML-стенд перед визуальными правками, мораторий на автотесты во время дизайн-полировки, согласие перед коммитом.

---

## 3. Следующие шаги

1. Перенести обновлённый `data/private/personal_profile.json` на удалённый сервер и визуально проверить обновлённые конспекты HR и техсобеса в браузере/PWA.
2. *(При необходимости)* Приведение остальных экранов (`#/`, Змейка `#/path`, внутренние экраны `#/mock`, `#/map`) к канону «Кристалл» и финальный прогон `python verify_all.py` по команде пользователя.
