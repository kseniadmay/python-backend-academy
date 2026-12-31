# Единый аудит и реестр точек роста Python Backend Academy

> [!IMPORTANT]
> **Назначение документа:** полный сквозной инженерный аудит репозитория **Python Backend Academy** (состояние на 28.12.2026). В этом файле собраны все подтверждённые дефекты, уязвимости, гонки асинхронности, слепые зоны автостражей, нарушения DRY, проблемы производительности, доступности (a11y), CSS-токенов, типизации и инфраструктуры – до состояния «ноль точек роста». Боевой код в рамках самого аудита не менялся.

**Единые каноны проекта:** [`../DESIGN.md`](../DESIGN.md) | [`../PROJECT_CONTEXT.md`](../PROJECT_CONTEXT.md) | [`README.md`](README.md)

**Граница неприкосновенности (`DESIGN.md § 5`):** при выполнении любых пунктов из этого реестра запрещено менять геометрию, свечение, концентрические волны и каскадный шаг `0.16s` ожерелья бусин (`.dot-jewel`, `.bead-active-leading`, `.dot-jewel.milestone`, `.dock-quantum-bead`, `.pulse-dot`, `.activity-dot`, `.nav-sub-breath-dot`) без прямого согласия пользователя.

---

## 1. Паспорт аудита и количественная телеметрия

### 1.1. Охват проверки

Проверены все подсистемы репозитория без пропусков:
- **Фронтенд JS/TS:** `117` файлов в `standards/src/app/` (`44 156` строк, включая `types.d.ts`), `18` файлов в `standards/src/data/`, плюс `standards/src/template.html`, `standards/src/head.js`, `standards/src/tail.js`, `index.html`, `manifest.json`, `sw.js`.
- **Дизайн-система CSS:** `10` слоёв `standards/src/styles/00_base_and_tokens.css .. 09_phase_c_components.css` (`45 456` строк, `~1.32 МБ`).
- **Бэкенд и инфраструктура:** `41` Python-файл в `backend/` (`4 579` строк), `backend/app/templates/login.html`, `backend/alembic/`, `backend/requirements*.txt`, `Dockerfile`, `docker-compose.yml`, `docker-compose.vps.yml`, `deploy/*`, `.env.example`, `.github/workflows/ci.yml`, `pyproject.toml`.
- **Сборка, стражи и тесты:** `34` файла в `scripts/`, `verify_all.py`, `package.json`, `jsconfig.json`, `biome.json`, `22` JS/MJS-файла в `tests/` (`6 448` строк) и `backend/tests/`.

### 1.2. Текущие зелёные гейты (baseline на 28.12.2026)

| Контур | Команда | Факт |
|---|---|---|
| TypeScript (мягкий режим) | `npm run typecheck` | `0` ошибок (`strict: false`, `noImplicitAny: false`) |
| Biome lint (только `app/`) | `npm run lint` | `0` ошибок / `0` предупреждений (117 файлов) |
| JS unit-тесты | `npm run test:unit` | `28/28 PASS` |
| Python lint (`backend/` + `scripts/`) | `python -m ruff check backend/ scripts/` | `0` ошибок (но `S` отключён на `scripts/*`) |
| Python types (`backend/app/`) | `python -m mypy backend/app/` | `0` ошибок (32 файла, без `--strict`) |
| Backend pytest | `python -m pytest backend/tests -q` | `35/35 PASS` |
| Визуальный/DRY/CSS/JS страж | `python scripts/visual_precommit_check.py` | `PASS` (часть правил с завышенными потолками) |
| Архитектура DRY | `node tests/test_dry_architecture.js` | `7/7 PASS` (`academy.html == standards.html`) |
| Мобильный отклик и бюджет стейта | `node tests/test_mobile_perf_guard.js` | `PASS` |
| Строгий Дескриптор | `node tests/test_descriptor_suite.js` | `18/18 PASS` |
| Контентный аудит | `python scripts/audit_content_acceptance.py --tier all --strict` | `0` Red Flags, покрытие `99.8%` |
| Быстрый конвейер | `python verify_all.py --quick` | `PASS` (этап `3/3` пропущен) |

### 1.3. Скрытый долг (Baseline vs Target Elite)

| Метрика | Текущий факт | Лимит текущего стража | Цель (Elite) |
|---|---:|---:|---:|
| `tsc` при `--noImplicitAny --strictFunctionTypes --strictBindCallApply --noUnusedLocals --noUnusedParameters` | **`2 183`** (`TS7006`: 1 568, `TS7053`: 256, `TS7005`: 142, `TS7034`: 69, `TS2339`: 68, `TS6133`: 32) | не проверяется | **`0`** |
| `mypy --strict backend/app/` | **`4`** (`sync_merge.py`: 486, 499, 501, 607) | не проверяется | **`0`** |
| `ruff` расширенный (`ASYNC,PERF,RUF,PT,C4,PIE,RET,SIM,B`) | **`1 752`** (`RUF001–003` кириллица: 1 635, кодовых: **`117`**) | не проверяется | **`0`** кодовых |
| Неиспользуемые экспорты JS (`standards/src/app/`) | **`117 / 1 029`** | не проверяется | **`0`** |
| Глобалы `window` в `public_bridge.js` | **`77`** (`72` `Object.assign` + `5` `defineProperties`) | `win=5/15` (слепое пятно) | **`<= 15`** (или namespace) |
| Вызовы `renderTrustedHtml()` в `views/router.js` | **`11`** | `11` | **`0–2`** |
| Вызовы `trusted*Html()` вне `core/html.js` | **`48`** | `trusted_html<=4` (не видит алиасы) | минимум (только санитизированный контент) |
| Динамические `style="${...}"` в JS | **`13`** | `25` | **`0`** (только CSS-переменные) |
| Статические `style="..."` в `template.html` | **`14`** (включая `z-index:95`) | не проверяется | **`0`** |
| `!important` в JS (`style.setProperty`) | **`8`** | не проверяется | **`0`** |
| `head.js`: `var` / пустые `catch` | **`5` / `1`** | не проверяется | **`0` / `0`** |
| `tail.js`: `var` / пустые `catch` / сырые `rgba()` | **`55` / `3` / `26`** | не проверяется | **`0` / `0` / `0`** |
| CSS `!important` (факт / строк) | **`14`** (в `12` строках, все в `prefers-reduced-motion`) | `17` | **`0`** |
| CSS непарный `[data-theme="light"]` | **`1`** (`00_base_and_tokens.css:1091`) | `1` | **`0`** |
| CSS непарный `:not([data-theme="dark"])` | **`92`** | `111` | **`0`** |
| CSS ненулевой `backdrop-filter` | **`205`** (`30` с `blur >= 20px`) | `222` | только целевые панели |
| CSS `scale(...)` | **`147`** | `162` | `0` на мелких точках `< 24px` |
| CSS механические классы (`.s-*`, `.u-plat-*`) | **`564`** (по общему шаблону; `485+` в `09` и `00`) | не проверяется | **`0`** |
| CSS потенциально мёртвые классы | **`285 / 2 463`** | не проверяется | **`0`** |
| Паритет ключей `AcademyState` (79 полей) | `in_js_only`: **`23`**, `missing_in_both`: **`17`** | нет golden-теста | **`100%`** совпадение |
| `scripts/` без ссылок из конвейера | **`22 / 34`** | не проверяется | архив `scripts/legacy/` |
| Запас бюджета `startupGzipBytes` (`app.bundle.js` + 8 чанков) | `194 470` / `204 800` Б (**~5%**) | `<= 200 КБ` | запас `>= 15%` |

---

## 2. Критичные дефекты рантайма, данных и офлайна (Приоритет P0)

Каждая находка ниже ломает реальный пользовательский сценарий, целостность данных или доступность.

### P0-01. Сломанный офлайн-старт PWA после обновления Service Worker
- **Локация:** [`../scripts/assemble_standards.py`](../scripts/assemble_standards.py) (`268–299`), [`../sw.js`](../sw.js) (`10–13`, `25–33`, `60–76`), [`../data/content/tracks/manifest.json`](../data/content/tracks/manifest.json) (`25–35`).
- **Суть и сценарий отказа:** `_sync_service_worker()` отбрасывает `js_chunk_files` (`_ = js_chunk_files`) и кладёт в `ASSETS_TO_CACHE` только `manifest.json` и `app.bundle.js` (`148 955` Б). При этом `appBundle.startupFiles` требует ещё `8` статических ESM-импортов (`chunk-chunk-*.js`, суммарно `607 385` Б / `194 470` Б gzip). После `activate` старый кэш удаляется; при холодном офлайн-открытии `app.bundle.js` падает на статическом `import` (белый экран). Дополнительно `app.bundle.js` кэшируется без `?v=<sha256>`.
- **Исправление:** передавать в `_sync_service_worker()` именно `startupFiles` из манифеста, прописывать все `8` `chunk-chunk-*.js` внутри `@TRACKS_ASSETS_START..END`, а ленивыми оставлять только `chunk-lazy_*.js`. Расхождение с [`../PROJECT_CONTEXT.md`](../PROJECT_CONTEXT.md) (`284`) устранить.
- **Тест / страж:** проверка в `scripts/build.py` и `visual_precommit_check.py`: каждый файл из `manifest.appBundle.startupFiles` обязан присутствовать в `ASSETS_TO_CACHE` файла `sw.js` и существовать на диске.

### P0-02. Неверное поле `ns.due` вместо `ns.dueDate` в `getSkillFreshnessStatus`
- **Локация:** [`../standards/src/app/domain/tracks_echelon_meta.js`](../standards/src/app/domain/tracks_echelon_meta.js) (`308–310`).
- **Суть и сценарий отказа:** в `state.noteSrs[kid]` дата повторения хранится в `dueDate`, поля `due` не существует. Условие `(!ns.due || String(ns.due) > today)` всегда истинно (`!undefined === true`), поэтому любой просроченный или проваленный конспект (`errorTriggered: true`, `dueDate <= today`) считается свежим (`theoryScore = 100%`).
- **Исправление:** читать `const due = ns.dueDate || ns.due;` и проверять `ns && !ns.errorTriggered && (!due || String(due) > today)`.
- **Тест:** unit-тест в `tests/unit/` на навык с `{ dueDate: '2020-01-01', errorTriggered: true }` – ожидание `theoryScore === 0`.

### P0-03. Несуществующее поле `totalStudiedNotesCount` в `getThermodynamicCooldownData`
- **Локация:** [`../standards/src/app/domain/srs_thermo.js`](../standards/src/app/domain/srs_thermo.js) (`532`).
- **Суть и сценарий отказа:** `getNoteSpacedRepetitionStats()` возвращает `totalRead`, а не `totalStudiedNotesCount`. Выражение всегда сводится к `notesDue`. При `100` прочитанных конспектах и `1` просроченном (при `0` карточек) прогрев горна обрушивается до `0%` вместо `99%`.
- **Исправление:** заменить на `Math.max(Number(noteSrsStats.totalRead) || 0, notesDue)`.
- **Тест:** unit-тест `{ totalRead: 10, dueCount: 1 }` без карточек должен давать `pct === 90`.

### P0-04. Сброс неверного свойства `reviewedDueMap` вместо `reviewedDueIndices`
- **Локация:** [`../standards/src/app/domain/srs.js`](../standards/src/app/domain/srs.js) (`102`).
- **Суть и сценарий отказа:** в `resetSrsQueueKeepHistory()` чистится несуществующий `cardsHubState.reviewedDueMap = {}`, тогда как всё приложение использует `cardsHubState.reviewedDueIndices`. После сброса очереди старые индексы остаются отмеченными как пройденные.
- **Исправление:** заменить на `cardsHubState.reviewedDueIndices = {};` и дополнительно сбросить `sprintStep = 0`, `sprintStartPos = 0`, `completed = false`.
- **Тест:** unit-тест проверки очистки `reviewedDueIndices` после `resetSrsQueueKeepHistory({ silent: true, skipRender: true })`.

### P0-05. Конспекты из `getNoteSrsInfo` навсегда выпадают из SRS после `SRS_QUEUE_RESET_EPOCH_TS`
- **Локация:** [`../standards/src/app/domain/note_srs.js`](../standards/src/app/domain/note_srs.js) (`50–66`), [`../standards/src/app/domain/srs_filters.js`](../standards/src/app/domain/srs_filters.js) (`192–196`).
- **Суть и сценарий отказа:** лениво создаваемая запись для `readNotes` не получает `reviewedAt` и `lastSignalAt`. В `isNoteAllowedInSrsQueue()` время `_noteTs` равно `0`, что меньше `resetAt` (`1796922700000`). Такие конспекты молча исчезают из `#/notes-review`, `getNoteSpacedRepetitionStats` и `notesDoneToday`.
- **Исправление:** проставлять `reviewedAt: nowTs, lastSignalAt: nowTs` при создании записи; вынести мутацию стейта из геттера `getNoteSrsInfo()` в явную миграцию/регистрацию, чтобы геттер не сохранял `localStorage` во время рендера.
- **Тест:** unit-тест для `kId` из `readNotes` без `state.noteSrs[kId]` – после инициализации `isNoteAllowedInSrsQueue(kId) === true`.

### P0-06. В режиме `thin` `sanitizeTechInterviewState` затирает фильтры до гидрации чанка
- **Локация:** [`../standards/src/app/domain/tech_interview_srs.js`](../standards/src/app/domain/tech_interview_srs.js) (`221–231`, `307–339`), [`../standards/src/data/chunks_bridge.js`](../standards/src/data/chunks_bridge.js) (`19`).
- **Суть и сценарий отказа:** до ленивой загрузки чанка `tech_interview` массив `TECH_INTERVIEW_STAGES` пуст. `initTechInterviewState()` / `saveTechInterviewState()` валидируют `selectedStageId`, `tasksFilter`, `noteStageId`, `lessonStageId` по пустому списку и сбрасывают сохранённый выбор пользователя на `'all'` / `'project_defense'`.
- **Исправление:** валидировать stage ID только при `isLazyChunkHydrated('tech_interview')`; до гидрации сохранять непустую валидную строку без изменений.
- **Тест:** unit-тест `sanitizeTechInterviewState()` при пустом `TECH_INTERVIEW_STAGES`.

### P0-07. Мгновенное убийство таймеров Live-Coding и Pitch/STAR на `#/mock/hr` и `#/mock/tech`
- **Локация:** [`../standards/src/app/views/router.js`](../standards/src/app/views/router.js) (`466–484`, `492–495`), [`../standards/src/app/views/cards_hub_modes.js`](../standards/src/app/views/cards_hub_modes.js) (`418`, `455`), [`../standards/src/app/ui/navigation.js`](../standards/src/app/ui/navigation.js) (`371–372`).
- **Суть и сценарий отказа:** `isMockRoute` покрывает только `'/mock'`, `'/mock?...'` и `'/interview-sim'`, но не `'/mock/hr'` и `'/mock/tech'`. `isTechIntRoute` также не включает `'/mock/tech'`. Нажатие «Старт» запускает `setInterval` и вызывает `requestRender()`, после чего `render()` тут же вызывает `clearInterval()` и сбрасывает `running`/`pitchRunning` в `false`.
- **Исправление:** ввести единый предикат `isMockRoutePath(route)` (`route === '/mock' || route.startsWith('/mock/') || route.startsWith('/mock?') || route === '/interview-sim'`) и применить его в `isMockRoute`, `isInteractiveRoute` и `isTechIntRoute`.
- **Тест:** E2E/unit-тест запуска таймера питча на `#/mock/hr` и таймера задачи на `#/mock/tech`.

### P0-08. Невозможно раскрыть полный конспект и вкладки ссылок в модалке Zen IDE
- **Локация:** [`../standards/src/app/ui/zen_ide_modals.js`](../standards/src/app/ui/zen_ide_modals.js) (`200`, `236–238`, `293–300`, `316`, `412`), [`../standards/src/styles/00_base_and_tokens.css`](../standards/src/styles/00_base_and_tokens.css) (`5065`).
- **Суть и сценарий отказа:** `[data-ti-cheat-view="full"]` и `.ide-note-ref-panel` рендерятся с классом `.u-hidden` (`display: none`). Обработчик клика выставляет `el.style.display = ''`, что возвращает управление классу `.u-hidden` – блок остаётся невидимым (пустая модалка).
- **Исправление:** заменить `style.display = '' / 'none'` на `classList.toggle('u-hidden', ...)` во всех трёх обработчиках.
- **Тест:** E2E-тест `openIdeNoteModal` с `steps.length > 1` и `noteRefs.length > 0`.

### P0-09. Глобальный перехват клавиши `Enter` уводит с любого экрана на Hero-действие
- **Локация:** [`../standards/src/app/events/keyboard_and_input.js`](../standards/src/app/events/keyboard_and_input.js) (`538–549`), [`../standards/src/app/events/keyboard_shortcuts.js`](../standards/src/app/events/keyboard_shortcuts.js) (`212–264`, `329–341`).
- **Суть и сценарий отказа:** второй независимый `keydown`-слушатель на `document` не проверяет `e.defaultPrevented`, модификаторы (`ctrl`/`meta`/`alt`/`shift`), фокус на `button`/`a`/`summary` и не видит большую часть модалок (`#settings-modal`, `#mobile-drawer-modal`, `#ti-cheat-backdrop`, `#silkSheet.open`, `#echelon-triumph-modal-backdrop`, `#bug-report-modal`, `#handover-modal`). Нажатие `Enter` выкидывает пользователя с карточек или настроек на Hero-маршрут.
- **Исправление:** проверять модификаторы и `defaultPrevented`, пропускать фокус внутри интерактивных элементов и диалогов, завести единый хелпер `hasOpenModal()`.
- **Тест:** клавиатурный тест `Enter` на `#/cards`, при открытом `#settings-modal` и при фокусе на `<summary>`/`<button>`.

### P0-10. Тихая перезапись контраста янтаря (`--amber`) и 4-кратное дублирование `:root` токенов
- **Локация:** [`../standards/src/styles/00_base_and_tokens.css`](../standards/src/styles/00_base_and_tokens.css) (`3–59`, `1091–1216`).
- **Суть и сценарий отказа:** повторный блок `:root, :root[data-theme="light"]` (`1091–1136`) перетирает канонический янтарь светлой темы из `DESIGN.md § 2.2` (`--amber: #9a580e` → `#b56c18`, `--clay-deep: #7a430a` → `#8a4316`), ухудшая контраст ниже WCAG AA. Следующие блоки `1138–1216` – 3-я и 4-я копии тёмных токенов без `--locked`, `--danger`, `--focus`.
- **Исправление:** удалить дубли `1091–1216` целиком, оставив единственный источник истины в `3–59`. Это же обнуляет единственный непарный селектор `[data-theme="light"]` (`1/1 → 0/0`).

### P0-11. Сброс `outline: none` на `:focus-visible` в плитках матрицы и других контролах
- **Локация:** [`../standards/src/styles/08_syllabus_optical_and_noterefs.css`](../standards/src/styles/08_syllabus_optical_and_noterefs.css) (`2805–2846`, строки `2811`, `2822`, `2833`, `2844`), а также 24 дополнительных `outline: none` по слоям `00–08` (`00:182, 187, 2557, 4790`, `01:69, 789, 903`, `02:2968`, `03:695`, `04:851, 860, 1012`, `05:61, 3100`, `06:330, 893, 1122`, `07:5046`, `08:837, 846, 2088, 2103, 3705, 6262`).
- **Суть и сценарий отказа:** клавиатурный фокус пропадает в режиме High Contrast / Forced Colors; дополнительно конфликтуют `00:117` (`var(--focus)`) и `00:1220` (`var(--emerald)`).
- **Исправление:** убрать `outline: none` с `:focus-visible`, унифицировать кольцо фокуса на `outline: 2px solid var(--focus); outline-offset: 2px;`.

---

## 3. Безопасность, производительность, консистентность БД и воркеры (Приоритет P1)

### 3.1. Бэкенд, БД и защита от DoS

| ID | Локация | Суть и сценарий отказа | Исправление и тест |
|---|---|---|---|
| **P1-01** | [`../backend/requirements.txt`](../backend/requirements.txt) (`1–8`), [`../backend/app/core/config.py`](../backend/app/core/config.py) (`15–17`, `56–59`) | Заявлена поддержка `postgresql+asyncpg://`, но драйвер `asyncpg` отсутствует в зависимостях (`ModuleNotFoundError` при старте). | Добавить `asyncpg` (или отдельный extra с проверкой в `validate_production_config`) + smoke-тест создания движка Postgres. |
| **P1-02** | [`../backend/app/repositories/sync_repo.py`](../backend/app/repositories/sync_repo.py) (`13–42`), [`../backend/app/services/sync_service.py`](../backend/app/services/sync_service.py) (`107–198`, `226–267`) | В `get_state()` нет `with_for_update()`. На PostgreSQL (`READ COMMITTED`) два первых `POST /api/v1/sync` дают `IntegrityError` на `id=1`, параллельные обновления дают *lost update*, `restore_revision()` перетирает параллельный push. | Для Postgres: `INSERT ... ON CONFLICT (id) DO NOTHING` + `SELECT ... FOR UPDATE` (либо оптимистичная колонка `version`). Тест: 16 конкурентных пушей + `restore_revision`. |
| **P1-03** | [`../backend/app/db/session.py`](../backend/app/db/session.py) (`85–91`), [`../backend/app/api/deps.py`](../backend/app/api/deps.py) (`16–28`) | Опция `sqlite_read_only` нигде не передаётся – каждый `GET /api/v1/sync`, `GET /api/v1/feedback`, `GET /api/v1/sync/revisions` берёт эксклюзивный write-лок `BEGIN IMMEDIATE` в SQLite. | Добавить `get_read_session` с `execution_options={'sqlite_read_only': True}` для `GET`-ручек. Тест: чтение не блокируется при открытой write-транзакции WAL. |
| **P1-04** | [`../backend/app/services/sync_merge.py`](../backend/app/services/sync_merge.py) (`30–37`, `63–73`, `344`, `486`) | Рекурсивный `_sanitize_non_finite_json` и `repr(item)` без лимита глубины: JSON размером `~2 КБ` с вложенностью `1000+` вызывает `RecursionError` (HTTP 500 DoS). | Переписать итеративно со стеком, ограничить глубину (`MAX_JSON_DEPTH = 16`, иначе `422`). Тест на вложенность `1500`. |
| **P1-05** | [`../backend/app/schemas/progress.py`](../backend/app/schemas/progress.py) (`6–17`), [`../backend/app/services/sync_merge.py`](../backend/app/services/sync_merge.py) (`63–73`, `130–148`, `489–607`) | В 2 МБ payload проходят `300 000+` элементов списков или `200 000` ключей в `cardSrs`/`ideDrafts` – пиковая нагрузка CPU/RAM и раздувание `sync_revisions` (`50 × 2 МБ`). | Ограничить число ключей, длину списков, число `bugReports` (`<= 50`) и длину строк в `ideDrafts`; отклонять аномалии `422`. |
| **P1-06** | [`../backend/app/core/security.py`](../backend/app/core/security.py) (`118–126`), [`../docker-compose.yml`](../docker-compose.yml) (`29`) | `anyio.to_thread.run_sync(verify_password_hash, ...)` делит общий пул (40 потоков). При `scrypt(n=16384, r=8, p=1)` (`~16 МБ` RAM) 35–40 параллельных логинов вызывают OOM-убийство контейнера (`mem_limit: 512m`). | Передать выделенный `anyio.CapacityLimiter(2)` (или `3–4`). Нагрузочный тест на 20 параллельных логинов. |
| **P1-07** | [`../backend/app/core/security.py`](../backend/app/core/security.py) (`89–101`) | `hmac.compare_digest(supplied.strip(), settings.SYNC_TOKEN)` работает с `str`: не-ASCII заголовок (`Authorization: Bearer привет`) вызывает `TypeError` (HTTP 500). | Сравнивать `hashlib.sha256(val.encode('utf-8')).digest()`. Тест: не-ASCII `Bearer` возвращает `401`. |
| **P1-08** | [`../backend/app/core/middleware.py`](../backend/app/core/middleware.py) (`92–101`), [`../backend/run.py`](../backend/run.py) (`12–13`) | `_get_client_ip` берёт крайний **левый** IP из `X-Forwarded-For`, а `uvicorn` запускается с `forwarded_allow_ips='*'`. Спуфинг заголовка полностью обходит rate limit. | Настроить `TRUSTED_PROXY_IPS` + `TRUSTED_PROXY_HOPS` и читать IP **справа**, валидируя через `ipaddress.ip_address`. Тест с цепочкой `1.1.1.1, 203.0.113.5`. |
| **P1-09** | [`../backend/app/api/v1/feedback.py`](../backend/app/api/v1/feedback.py) (`16–24`), [`../backend/app/api/legacy_compat.py`](../backend/app/api/legacy_compat.py) (`36–41`), [`../backend/app/core/middleware.py`](../backend/app/core/middleware.py) (`76–81`) | `GET /api/v1/feedback` и `GET /api/bug-report` защищены `require_write_auth` вместо `require_admin`: любой клиент с `SYNC_TOKEN` читает до 500 чужих репортов с `userAgent` и `meta`. | Перевести `GET` feedback на `Depends(require_admin)`, для `SYNC_TOKEN` разрешить только `POST`. Тест: `GET` с `SYNC_TOKEN` → `401`. |
| **P1-10** | [`../deploy/docker-entrypoint.sh`](../deploy/docker-entrypoint.sh) (`4–8`), [`../backend/app/main.py`](../backend/app/main.py) (`40–41`) | Двойной запуск миграций Alembic (`entrypoint` + `lifespan`). При `UVICORN_WORKERS > 1` воркеры гоняются за DDL/`SQLITE_BUSY`. | Добавить флаг `RUN_MIGRATIONS_ON_STARTUP` (`false` в Docker/Compose, где миграцию выполняет entrypoint). |
| **P1-11** | [`../.github/workflows/ci.yml`](../.github/workflows/ci.yml) (`31`, `34`, `39`, `121–128`, `164–258`), [`../Dockerfile`](../Dockerfile) (`1`, `3`, `18`, `50–51`) | Незафиксированные Actions (`@v4`/`@v5`) и базовые образы (`python:3.12-slim`); SSH-деплой при пустом `SERVER_KNOWN_HOSTS` падает в `StrictHostKeyChecking=no`; `fresh_clone` копирует SQLite **до** остановки контейнера; rollback не восстанавливает бэкап БД и не тегирует `:previous`; inline `python -c` в `HEALTHCHECK` и CI-бэкапе (`${RUN_ID}` подставляется в код). | Зафиксировать SHA/digests; сделать `SERVER_KNOWN_HOSTS` fail-closed; останавливать контейнер до копирования `data/db`, тегировать `:previous`, восстанавливать бэкап при откате миграции, удалять пары `-wal`/`-shm`; вынести CLI в `backend/app/cli/healthcheck.py` и `backup_sqlite.py`. |

### 3.2. Клиентское ядро, безопасность, PWA и рантайм Python

| ID | Локация | Суть и сценарий отказа | Исправление и тест |
|---|---|---|---|
| **P1-12** | [`../standards/src/template.html`](../standards/src/template.html) (`39–41`), [`../standards/src/app/core/py_runtime.js`](../standards/src/app/core/py_runtime.js) (`27`, `34`), [`../standards/src/app/core/py_worker.js`](../standards/src/app/core/py_worker.js) (`18`, `79–80`) | Внешние CDN-скрипты Brython (`~4.5 МБ` с `defer` даже на `#/` и `#/cards`) и Pyodide грузятся без SRI (`integrity` + `crossorigin="anonymous"`). Компрометация CDN даёт полный доступ к `localStorage` и токену синка. | Добавить SRI + `crossorigin`, либо self-host + ленивая загрузка строго на маршрутах исполнения Python. |
| **P1-13** | [`../standards/src/app/core/py_worker.js`](../standards/src/app/core/py_worker.js) (`10–60`, `70–137`), [`../standards/src/app/core/py_runtime.js`](../standards/src/app/core/py_runtime.js) (`454–485`) | На **каждый** запуск задачи создаётся новый `Blob` Worker, с нуля тянущий и парсящий `brython.min.js` + `brython_stdlib.js`, затем уничтожаемый через `terminate()`. Watchdog `2000 мс` тикает до загрузки Worker (ложные таймауты на мобильных); fallback на main-thread проверяет время только **после** выполнения (зависание вкладки). | Пул из 1 тёплого переиспользуемого Worker (`terminate()` только при таймауте/фатальной ошибке), раздельные таймауты загрузки (`15 с`) и исполнения (`2 с`), self-host/кэш Brython для офлайна. |
| **P1-14** | [`../standards/src/app/index.js`](../standards/src/app/index.js) (`43–50`), [`../standards/src/app/core/store.js`](../standards/src/app/core/store.js) (`6`, `182–297`), [`../standards/src/app/core/time_and_streak.js`](../standards/src/app/core/time_and_streak.js) (`101–138`) | `bumpStreak()` и `hydrateCardsHubStateFromStore()` выполняются **до** `hydrateAndMergeAllProgressSources()` и `restoreFromIndexedDBIfNeeded()`. При повреждённом основном ключе стрик сбрасывается на `1` без списания `streakFreezes`; `practiceHubState` и `mockInterviewState` не перечитываются после гидратации. | Запускать `hydrateAndMergeAllProgressSources()` синхронно до `cardsHubState`/`bumpStreak()`/`render()`; пересинхронизировать view-сторы после IDB/sync merge. |
| **P1-15** | [`../standards/src/app/core/audio.js`](../standards/src/app/core/audio.js) (`349–384`) | По достижении `0` Pomodoro начисляет `+25 XP`, но не сбрасывает `secondsLeft` в `modeMin * 60` – повторный клик через 1 с даёт бесконечный фарм `+25 XP`. Тик `secondsLeft--` дрейфует в фоновых вкладках. | Сбрасывать `secondsLeft` при завершении, хранить абсолютную метку `endAt = Date.now() + secondsLeft * 1000`. |
| **P1-16** | [`../standards/src/app/core/state_sanitize.js`](../standards/src/app/core/state_sanitize.js) (`295–319`), [`../standards/src/app/core/state_merge.js`](../standards/src/app/core/state_merge.js) (`126–135`) | `mergeProgressStates()` вызывает `ensureExtendedState()` до проверки `epochA > epochB`, а внутри идёт запись в `localStorage['practice-ide-status']` – отброшенный старый удалённый стейт отравляет решённые задачи. | Вынести запись `practice-ide-status` из `ensureExtendedState` в явный шаг после разрешения `resetEpoch`/`restoreEpoch`. |
| **P1-17** | [`../standards/src/app/core/persistence.js`](../standards/src/app/core/persistence.js) (`246–282`, `373–420`, `538–564`, `647–663`) | (а) `restoreFromIndexedDBIfNeeded()` при `snapEpoch > localEpoch` мержит `ideStatus`/`ideDrafts`/`techInterviewState` со старыми локальными вместо замены; (б) межвкладочный `storage`-listener сравнивает уже обновлённый `localStorage` сам с собой (`emitApplyProgressSyncUiUpdate()` не вызывается); (в) `_performSaveStateNow` игнорирует `resetEpoch`/`updatedAt`, `evictOlderIdeDrafts` удаляет наименьшие числовые ID вместо самых старых, `localSaveIdeDraft` при повторной квоте стирает все остальные черновики. | Передавать `{}` / `{ replace: true }` при `replaceAll`; сравнивать с `_ideSolvedCache.out`; учитывать `resetEpoch`/`updatedAt` при записи; хранить метки времени черновиков для честного LRU. |
| **P1-18** | [`../standards/src/app/core/theme.js`](../standards/src/app/core/theme.js) (`133–183`) | При `QuotaExceededError` на `academy_state_pre_reset_backup` сброс пропускает удаление ключей, но всё равно обнуляет и перезаписывает `state` без резервной копии. | Прерывать сброс с предупреждением при сбое записи бэкапа; очищать все кэши `runtimeCache` и view-сторы. |
| **P1-19** | [`../standards/src/app/core/audio.js`](../standards/src/app/core/audio.js) (`327–335`) | `playSound()` молча игнорирует `'click'`, `'complete'`, `'error'`, `'fanfare'`, вызываемые по всему приложению. | Добавить недостающие ветки (`playFinaleFanfare`, `playTriumph`, `playTick`/`playNav`, отдельный мягкий тон ошибки). |
| **P1-20** | [`../sw.js`](../sw.js) (`17`, `29`, `31`, `118–139`) | В SWR `cache.put().then(() => networkResponse)` при `QuotaExceededError` падает в `.catch(() => {})`, и онлайн-ответ превращается в `503 Offline`. Немедленный `skipWaiting()` + удаление старых кэшей ломает ленивые `chunk-*.js` в открытых вкладках. | Писать в кэш через `event.waitUntil(...catch)`, всегда возвращать `networkResponse`; в `activate` сохранять предыдущее поколение хэшированных чанков или предлагать мягкий баннер обновления. |
| **P1-21** | [`../standards/src/app/domain/tracks.js`](../standards/src/app/domain/tracks.js) (`671`), [`../standards/src/app/domain/srs_filters.js`](../standards/src/app/domain/srs_filters.js) (`119–128`), [`../standards/src/app/domain/note_resolvers.js`](../standards/src/app/domain/note_resolvers.js) (`124–130`) | Засеянные/забустенные записи `cardSrs` без реального ответа (`lastReview: null, reps: 0`) считаются пройденными в `isDeckCompleted()` и авто-синхронизации `reviewedDecks`. | Проверять `cardRatings[ck] > 0 \|\| lastReview !== null \|\| reps > 0 \|\| lastGrade > 0`; убрать фейковый `lastGrade: 1` в `boostNoteCardsIntoSrsQueue`. |
| **P1-22** | [`../standards/src/app/domain/srs_thermo.js`](../standards/src/app/domain/srs_thermo.js) (`185–205`, `489–542`) | (а) В `computeRemNoteIntervals` ветки `reps === 0` и `reps === 1` идентичны: карточка после `Easy` (`7 дн.`) при следующем `Good` падает на `3 дн.`. (б) `getThermodynamicCooldownData` не использует `hasDeckCardAt`, игнорирует `resetAt`, `isDeckAllowedInSrsQueue` и `lastReview === today`. | Считать `reps === 1` от `curI` и `ease`; переиспользовать `hasDeckCardAt`, `resetAt` и `isDeckAllowedInSrsQueue` + включить `resetAt` в `memoKey`. |
| **P1-23** | [`../standards/src/app/domain/practical_srs.js`](../standards/src/app/domain/practical_srs.js) (`155`, `183`, `187`, `298–299`), [`../standards/src/app/domain/srs.js`](../standards/src/app/domain/srs.js) (`90`) | (а) `resetSrsQueueKeepHistory` навсегда отключает `syncSolvedTasksToSrs` даже для впервые решённых после сброса задач. (б) В `computeNextTaskSrsMetrics` `ease` игнорируется в ветках `good`/`easy` (всегда `2.5`/`3.5`), а `isSameDay` fallback подставляет `2.5` вместо `prev.ease`. | Писать в `taskSrs` в момент решения задачи; считать `good`/`easy` через `baseEase` и сохранять `prev.ease` в `isSameDay`. |
| **P1-24** | [`../standards/src/app/domain/track_loader.js`](../standards/src/app/domain/track_loader.js) (`176–196`, `261–269`, `483–498`), [`../standards/src/app/domain/auth_profile.js`](../standards/src/app/domain/auth_profile.js) (`207–217`) | (а) `_inFlightTrackLoads`/`_inFlightChunkLoads` чистятся только в `.catch()`, при `200 OK` с невалидным телом `false` застревает навсегда. (б) `invalidateCachesAfterTrackLoad()` не сбрасывает `noteTierCache`, `deckTierCache`, `heroDataMemo`, `khanMasteryMemo` и `_interviewSyncIndex`. (в) `isTrackLoaded()` не проверяет `_stub` в `decks` и наличие `unitTests`. (г) `appliedPrivateProfileSig` пишется до завершения `ensureChunksLoaded`. | Чистить in-flight кэш в `.finally()`; сбрасывать все перечисленные кэши (в т.ч. через `app_bus`); проверять `decks` и `unitTests` в `isTrackLoaded`; сохранять `appliedPrivateProfileSig` только после успеха. |
| **P1-25** | [`../standards/src/app/domain/diagnostic.js`](../standards/src/app/domain/diagnostic.js) (`216–240`), [`../standards/src/app/domain/lesson_engine.js`](../standards/src/app/domain/lesson_engine.js) (`31–48`, `83`, `340`, `389–441`) | (а) Пустые `CORE_QUESTIONS`/`ADVANCED_QUESTIONS` до загрузки чанка `curriculum` мгновенно завершают диагностику и отмечают `'diag'` освоенным. (б) `lesson_engine` обращается к `LESSONS[id]` без null-guards, не проверяет `lessonState.lessonId` после `await` и начисляет XP на каждый повтор. | Добавить guards на длину массивов и существование `LESSONS[id]`, проверять `targetLessonId` после `await`, трекать выданный XP флагом `xpAwarded`. |
| **P1-26** | [`../standards/src/app/domain/tech_interview_srs.js`](../standards/src/app/domain/tech_interview_srs.js) (`556–596`), [`../standards/src/app/domain/tech_interview_sync.js`](../standards/src/app/domain/tech_interview_sync.js) (`214–298`) | Две разошедшиеся реализации слияния `techInterviewState`: `srs` и `cardRatings` сливаются `Object.assign` без `bNewer`/`updatedAt`, а старый `knownCards[k] = false` затирает свежий `true`. | Объединить в одну каноническую функцию `mergeTechInterviewStates` с проверкой `entry.updatedAt` и `bNewer`. |
| **P1-27** | [`../standards/src/app/events/click_chunks.js`](../standards/src/app/events/click_chunks.js) (`526`), [`../standards/src/app/views/router.js`](../standards/src/app/views/router.js) (`179–228`, `322`, `498–505`), [`../standards/src/app/ui/navigation_chrome.js`](../standards/src/app/ui/navigation_chrome.js) (`18`, `138`, `151–160`) | (а) `handlePySkillChunkPrev()` ищет мёртвый `.interactive-step-card` вместо `.srs-note-card-clean`. (б) `bindPathScrollControls()` навешивает глобальный `scroll`-слушатель с detached DOM и оставляет `path-scrolled` на всех маршрутах кроме `/map`. (в) `closeMobileDrawer(true)` на любой `hashchange` сбрасывает `scrollY` на сохранённое значение даже когда дровер закрыт. | Использовать единый селектор контейнера; проверять `currentRoute() === '/path'` и искать DOM-элементы динамически; выходить из `closeMobileDrawer()` если дровер не открыт. |
| **P1-28** | [`../standards/src/app/events/click_tech_interview.js`](../standards/src/app/events/click_tech_interview.js) (`412–457`), `click_hr_interview.js` (`167–192`), `click_skill_ide.js` (`117–163`, `364–403`), `click_mock_and_ut.js` (`152–190`), `click_path_and_audio.js` (`491–527`), `click_srs_and_misc.js` (`62–107`) | Ни один из 7 обработчиков запуска тестов IDE не защищён от двойного клика, не сбрасывает `'running'` в `.catch()` и не проверяет актуальность `taskId` после `await`. `click_mock_and_ut.js` фармит `mockCompletedCount` и `+40 XP` на каждый повтор, `click_tech_interview.js:440` хардкодит `usedHelp: false`. | Вынести единый раннер `executeIdeTaskRun()` с guard'ом `'running'`, `runSeq` и обработкой ошибок в `.catch()`. |
| **P1-29** | [`../standards/src/app/events/keyboard_and_input.js`](../standards/src/app/events/keyboard_and_input.js) (`348–402`), [`../standards/src/app/views/hr_interview_view.js`](../standards/src/app/views/hr_interview_view.js) (`615`), [`../standards/src/app/events/click_srs_notes.js`](../standards/src/app/events/click_srs_notes.js) (`171`, `254`, `340`) | (а) `#hr-task-editor` отсутствует в `handleEditorDraftInput()` – любой ререндер теряет набранный код студента. (б) В `#/notes-review` обработчики чанков/завершения начисляют `+10/+15 XP` на каждый повторный клик. | Добавить ветку `hr-task-editor` в `handleEditorDraftInput()`; охранять XP флагом в `state.unlockedChunks` / `reviewedNoteSteps`. |
| **P1-30** | [`../standards/src/app/views/dashboard.js`](../standards/src/app/views/dashboard.js) (`293`, `343–366`), [`../standards/src/app/events/click_modals.js`](../standards/src/app/events/click_modals.js) (`8`, `105–118`) | `toggleDashAccordion` и клик-хендлеры ищут старые классы `.dash-accordion` / `.dash-accordion-summary` / `[data-collapse-dash-accordion]`, тогда как `viewDashboard()` рендерит `.dash-spoiler[data-dash-accordion="1"]`. | Удалить мёртвую функцию `toggleDashAccordion` и хендлеры (плюс ~30 мёртвых CSS-правил `.dash-accordion*`), оставив нативный `toggle`-слушатель. |

---

## 4. Завершение XSS-by-default (`core/html.js`) и устранение дефектов UI/Views/Events (Приоритет P1–P2)

### 4.1. Усиление ядра `core/html.js` и закрытие всех XSS-поверхностей

- **`standards/src/app/core/html.js` (`90–152`, `214–216`) [P1]:** `safeAttr()` пропускает `onclick`, `onerror`, `srcdoc`, `style` и `javascript:` в URL-атрибутах; `safeAttrList()` пропускает `javascript:`, `xlink:href`, `formaction`, `srcdoc`, `style`; `renderTrustedHtml()` безусловно доверяет любой строке. **Фикс:** единый allowlist атрибутов и валидация схем URL (`https?:|mailto:|tel:|#|/`), отказ от `on*`/`srcdoc`/`style`.
- **`standards/src/app/ui/code_format.js` (`92–103`) [P1]:** `safeTagVault` в `formatRichInlineText()` разрешает произвольный `style="..."` и прочие атрибуты. **Фикс:** белый список (`class`, `title`, `colspan`, `rowspan`, `dir`, `translate`).
- **Неэкранированные интерполяции в сырых строках [P1]:**
  - `views/tech_interview_tasks_view.js:311` (`${c.label}` в `evalBlock`);
  - `views/cards_hub_modes.js:142, 178, 196, 200` (заголовки колод внутри `<option>`);
  - `views/cards_hub.js:361, 371` (`ech.shortTitle`, `cleanUnitTitle` внутри `<option>`);
  - `views/boss_and_mock.js:189` (`eMeta.shortLabel`, `t.title`, `t.topic` внутри `<option>`);
  - `ui/zen_ide_modals.js:385` (`data-boost-task-id="${taskId || ''}"`);
  - `views/hr_interview_view.js:207, 224, 260, 271, 288, 476, 502, 510, 576, 618, 621, 623`;
  - `ui/navigation_rail.js:105, 124, 132, 136, 140, 145, 166, 182, 206, 210, 249, 393`;
  - `views/tech_interview_lesson_view.js:325, 327, 500, 555, 651, 652`;
  - `views/hr_interview_tabs.js:76, 259, 369, 402, 403`.
- **Прямые обходы DOM-границы [P1]:** `events/click_tech_interview.js:341` (`ctaBtn.outerHTML = ...`), `events/in_place_patches.js:388` (`insertAdjacentHTML`). Заменить на `renderHtml` и теговый шаблон `` html`...` ``.
- **Полный реестр оставшихся `11` вызовов `renderTrustedHtml` в `views/router.js`:**
  - `router.js:265` – `viewDashboard()` (уже возвращает `TrustedHtml`, перевести на `renderHtml` сразу);
  - `router.js:97, 255, 354` – `viewPythonSkill`;
  - `router.js:121, 127` – `viewCardsHub` (+ `cards_hub_modes.js`);
  - `router.js:154` – `viewMockInterview` (`hr_interview_*`, `tech_interview_*`, `boss_and_mock.js`);
  - `router.js:275` – `viewSrsToday`;
  - `router.js:310` – `viewPathSerpentine` / `viewProPath`;
  - `router.js:348, 358` – `viewLesson`.
  После перевода этих экранов на `` html`...` `` число `renderTrustedHtml` сводится к **`0`**.

### 4.2. Краши при рендере, рассинхрон in-place патчей, сеть, мобильный UX и A11y

- **Сайд-эффекты и краши в рендере [P1]:**
  - `views/unit_test.js:103` – тихая подмена отсутствующего теста на `PY_MASTERY.unitTests['1.1']`;
  - `views/cards_hub_modes.js:265–266` и `views/boss_and_mock.js:156–158` – падение при пустом `IDE_TASKS`;
  - `views/cards_hub_modes.js:109–111` – потенциально бесконечная рекурсия `return viewCardsHub()` на `[null]` в `dueQueue`;
  - `views/router.js:417–438` – нет скелетона загрузки и fallback при отказе `ensureViewBundlesLoaded`;
  - `views/pro_path.js:314–324` – неотменяемый `setTimeout` помечает эшелон `celebratedEchelons` даже после ухода со страницы;
  - `events/click_chunks.js:151–227` – `handleBugReportSaveClick()` без защиты от двойного сабмита и без `encodeURIComponent(gistId)`.
- **Рассинхрон `in_place_patches.js` и полных шаблонов [P2]:**
  - `in_place_patches.js:204` (`u-card-prompt-top`) vs `views/cards_hub.js:332` (`u-card-prompt`);
  - `in_place_patches.js:38–64` выставляет `style.display = ... !important`, но не синхронизирует `.srs-hidden`;
  - `in_place_patches.js:363` vs `click_chunks.js:404` – пропущен класс `lesson-theory` на `.feed-chunk`;
  - `in_place_patches.js:428–431` – мёртвый `.echelon-clean-meta .sr-only`;
  - `click_srs_notes.js:184` vs `views/notes_srs_hub.js:380, 397` – `id="srs-note-text"` на внешнем контейнере мимо `.scroll-feed`.
- **Логические огрехи маршрутов и кликов [P2]:**
  - `views/router.js:487–491` – `isSprintFocus` не включает `/<track>/unit/...`;
  - `views/tech_interview_view.js:295, 309, 345` – отсутствует `data-ti-task-id` на кнопках задач в Турбо SRS;
  - `views/tech_interview_lesson_view.js:159–166` – нижние бусины не учитывают `ti.readTheorySections`;
  - `events/click_skill_ide.js:328–334` – `drawerTab = 'cheatsheet'` не поддерживается `buildZenTerminalDrawerHTML` (`'stdout' | 'tests'`);
  - `events/click_skill_ide.js:166–180` – `data-zen-toggle-acc` пишет в `practiceHubState` даже на `#/practice-review`;
  - `views/tech_interview_lesson_view.js:238` – зелёный бейдж `.c-card-badge--ok` ставится для `'Новая'` и `'Повторить'`;
  - `events/click_hr_interview.js:238, 323, 340` – нет null-check на `ev`, нет верхней границы `data-hr-next`, принудительный shuffle на `data-hr-restart-cards`;
  - `ui/silk_sheet.js:460–468` – клик по главе уводит по `href` активного урока вместо прокрутки к выбранной главе;
  - `views/lazy_views.js:132–157` – `requestRender()` вызывается после загрузки чанка без проверки смены маршрута.
- **Клавиатура, модалки и A11y [P2]:**
  - `events/keyboard_and_input.js:55–189` – шорткаты Tech/HR-карточек работают поверх открытых модалок;
  - `events/keyboard_shortcuts.js:39, 307` – мёртвый `#ide-note-modal` вместо `#ti-cheat-backdrop`, `Escape` блокируется на `input`/`textarea`;
  - 10 модалок без `Escape`-хендлера (`#mobile-drawer-modal`, `#path-echelon-modal`, `#streak-modal`, `#handover-modal`, `#bug-report-modal`, `#echelon-triumph-modal-backdrop`, `#zen-problem-sheet`, `.ut-start-backdrop`, `#path-finale-modal-overlay`, `.celebration-modal-overlay`); `boot.js:145` не закрывает `#settings-modal` на `hashchange`;
  - отсутствие focus trap и возврата фокуса во всех модалках (`navigation_chrome.js`, `settings_and_search.js`, `quick_search_and_handover.js`, `zen_ide_modals.js`, `zen_ide_shell.js`, `unit_test.js`, `pro_path.js`, `path_serpentine.js`, `primitives.js`, `tech_interview_tasks_view.js`, `effects.js`, `zen_ide.js`);
  - битый `aria-labelledby` (`hr_interview_view.js:52, 139` → пустой `renderScreeningModeSwitcherHTML()`), `role="tablist"` без `role="tab"`/`aria-selected`, кликабельные `<div>`/`<span>` без `role="button"`/`tabindex="0"`, `<label>` без `for`/`id`, редакторы без `aria-label`, тосты без `aria-live="polite"`, `aria-checked="true"` хардкодом на `navigation.js:481`, прогресс-бары без `role="progressbar"`, кнопки без `type="button"`, вводящая в заблуждение кнопка диплома PDF (`effects.js:349–351`).
- **Сеть, синхронизация и браузерные API [P2]:**
  - `core/constants.js:159–162` и `core/sync.js:266–449`: невалидируемый `window.ACADEMY_SYNC_ENDPOINT` (риск утечки Bearer-токена), блокирующий `window.prompt()` на `401`, нет `AbortController` таймаута и проверки `content-type` на `response.json()`, `sync409Count` замирает после 3-й попытки, `pagehide` шлёт `keepalive`-тело > 64 КБ и трижды вызывает `flushSaveState(true)`, нет `syncToIndexedDBAsync` после merge, дублируются подписки `visibilitychange`;
  - `core/state_merge.js` / `core/state_sanitize.js` / `core/py_runtime.js`: защита от prototype pollution (`__proto__`, `constructor`, `prototype`) через `Object.create(null)`/`isSafeKey()`;
  - `core/py_runtime.js:22–45, 256–306, 393–432, 548–552`: `pyodidePromise` кэширует rejected промис, общие `window.pba_*` не чистятся в `finally`, `copySnippetCode` залипает на `'✓ Скопировано'` при двойном клике, `preloadIdeTasksIfSupported()` тянет все чанки задач прямо на `#/`;
  - `core/persistence.js:110–133, 489–531, 622–681`: нет `onerror`/`onblocked`/`onversionchange` в IndexedDB, `getIdeDraft` вырезает `# TODO` внутри строк и целую строку из-за `\uFFFD`, `storage`-слушатель запускает тяжёлый merge 4 раза подряд;
  - `core/audio.js:91, 450–549`: необработанный промис `AudioContext.resume()`, гонка `utt.onerror('interrupted')` в Chrome, `normalizePythonTerms` съедает `a < b and c > d`;
  - `core/theme.js:102, 215–227`: необработанный `AbortError` от `startViewTransition`, inline-стили в `setTheme()`, top-level `document.getElementById`;
  - `core/safe_runtime.js:128–183`: красный баннер ошибок срабатывает на безвредные `ResizeObserver loop`, `AbortError`, `'Script error.'`, офлайн `Failed to fetch`;
  - `events/touch_gestures.js:58–92, 101, 182`, `events/keyboard_and_input.js:195–232, 332–343`, `views/settings_and_search.js:397–462`, `ui/effects.js:293–321`, `views/cards_hub_modes.js:386, 442`, `views/quick_search_and_handover.js:357`, `events/click_practice.js:75, 144`: debounce поиска (`150 мс`), `rafId` для конфетти, `onerror` на `FileReader`, `try/catch` вокруг `localStorage.setItem`, `.catch()` на `clipboard.writeText`.
- **Чистота домена, дат и производительности очередей [P2]:**
  - `core/time_and_streak.js:41, 51–70, 104–138` и `core/date_utils.js:6–11, 41–64, 79`: `dateIsoKey(d)` vs `dateIsoKey()`, DST-чувствительный `diffDays`, сгорание заморозок при нехватке, `dateIsoKeyFromDate(0)`, `addDaysToDateKeyPure('bad', 1)` → `'NaN-NaN-NaN'`, `formatDurationHuman(0)` → `'1 мин'`;
  - `domain/note_matching.js:134, 137–154, 238`, `domain/note_resolvers.js:45`, `domain/note_srs_sync.js:99–128, 283–330`, `domain/note_srs.js:23, 219–227`, `domain/tech_interview_srs.js:349–356`, `domain/tech_interview_sync.js:208, 413, 427`, `domain/srs_filters.js:110–171`, `domain/auth_profile.js:28–43, 129–137, 187–194`, `domain/lesson_engine.js:345–453` (4-кратная регистрация `beforeSaveHooks` и рекурсивный `saveState`), `data/chunks_bridge.js:55–63, 111–118` (`splice(...nextItems)` без `try/catch` на хуках);
  - **8 узких мест O(N×M) в очередях SRS:** `srs.js:195–201, 419–425`, `srs_filters.js:46–50`, `tracks_echelon_meta.js:286–302`, `note_srs.js:352–362`, `note_matching.js:87–112`, `note_resolvers.js:98–115`, `practical_srs.js:398–435`, `tech_interview_lessons.js:303` – вынести однопроходные `Set`/`Map`-индексы на ревизию.

### 4.3. Clean Human UI, запрещённая лексика и DRY (Приоритет P3–P4)

- **Нарушения запретов `AGENTS.md § 3–4` (синхронное переименование в JS и CSS):**
  - устаревший префикс названия сторонней платформы: `standards/src/app/ui/navigation_rail.js:98–259` (~35 упоминаний) и **162 строки** в CSS (`01:3073–4145`, `02:1, 1138, 1156, 1208, 2760`, `03:1880`, `07:2562–2706, 4463, 4505`);
  - запрещённый двухсимвольный суффикс объёмности (цифра `3` + латинская буква) в именах классов: `router.js:203`, `path_serpentine.js:407`, `lesson_view.js:384`, `cards_hub.js:328`, `hr_interview_tabs.js:359`, `python_skill.js:392`, `tech_interview_lesson_view.js:628`, `click_path_and_audio.js`, `click_rail_and_path.js`, `click_srs_and_misc.js`, `keyboard_shortcuts.js`, плюс **70 строк** в CSS (`00:11`, `01:32`, `02:2`, `03:2`, `04:11`, `05:1`, `07:11`).
- **Утечки технических кодов, фейковых нулей и маркеров времени:** `ui/zen_ide_modals.js:402` (код `К-001` в табе), `views/quick_search_and_handover.js:86, 108, 126` (`1.1`, `1.1.1`), `views/diagnostic_view.js:167`, `views/python_mastery.js:160`, `ui/navigation_rail.js:119` (`(1 МИН)`/`(2 МИН)`), `ui/navigation_rail.js:216–217`, `views/cards_hub.js:64, 310, 453–454`, `views/notes_srs_hub.js:34`, `views/python_skill.js:554` (фейковые `|| 1` и `: 35`), `domain/tech_interview_lessons.js:221`.
- **Крупные дубли DRY (вынести в общие хелперы):** 5 копий подгрузки чанка теории (`appendNextTheoryChunk`), 7 копий запуска задачи IDE (`executeIdeTaskRun`), 4 копии `#path-echelon-modal`, дубли оболочек карточек/конспектов между `hr_interview_*`, `tech_interview_*`, `cards_hub*`, десятки копий regex очистки заголовков (`cleanNoteTitle`, `cleanDeckTitle`, `cleanStepTitle`), 3 копии `syncEditorGutter`, единый резолвер `getAllowedEchelonsForKind` (`srs_filters.js`/`practical_srs.js`/`srs_thermo.js`), дубли `pressure`/`penaltyLevel` (`note_srs_sync.js`/`tech_interview_*`).
- **Расхождения с `PROJECT_CONTEXT.md` и устаревшие строки:** в `domain/note_srs.js` реализованы 3 кнопки (`Сложно` · `Нормально` · `Легко`), что **соответствует канону `DESIGN.md § 6.3–6.4`** (обновить нужно только устаревшее текстовое упоминание 2 кнопок в `PROJECT_CONTEXT.md § 1.16.2` и `AGENTS.md § 8`); также проверить `domain/tracks.js:32..164` (сумма `312` колод в `badge` vs `295`), `views/settings_and_search.js:187, 211`, `views/pro_path.js:139, 468`, `views/quick_search_and_handover.js:224–331`, `core/constants.js:134–137` (`ICONS.crown` рисует чемоданчик), длинные тире (`em-dash`) в UI-строках (`unit_test.js`, `diagnostic_view.js`, `settings_and_search.js`, `pro_path.js`, `hr_interview_tabs.js`, `tech_interview_view.js`, `python_skill.js`, `sandbox.js`, `dashboard.js`, `skill_matrix.js`, `lesson_view.js`, `template.html:15`, `index.html:9`).
- **Мёртвые экспорты (`117 / 1 029` в `standards/src/app/`):** удалить или перевести во внутренние, включая подтверждённые нулевые вызовы `getNoteSrsBadgeHTML`, `registerExtraLessonsData`, `buildFcStoriesBarHTML`, `buildCPythonMemoryDiagramHTML`, `isCardRescuePrimed`, `resetCardsHubDeckRescueState`, `click_chunks.js:49–65`, `bindLanguageToggleClicks` (`.ru-en-btn`), `navigation_chrome.js:29–34`, `zen_ide_modals.js:436`, и 11 избыточных проверок статически импортированных функций в `domain/`. Полный список из 117 экспортов доступен через повторный AST-аудит (включая `safe_runtime.js`, `store.js`, `matrix_helpers.js`, `path_serpentine.js`, `lesson_view.js`, `diagnostic_view.js`).

---

## 5. Строгая типизация, архитектура `store.js`, `public_bridge.js` и паритет слияния JS ↔ Python (Приоритет P2)

### 5.1. Поэтапное включение `tsc --strict` и полного `biome.json`

В `jsconfig.json` сейчас выключены `strict: false` и `noImplicitAny: false`, а интерфейсы в `standards/src/app/types.d.ts` размыты индексной сигнатурой `[key: string]: unknown`. При включении `--noImplicitAny --strictFunctionTypes --strictBindCallApply --noUnusedLocals --noUnusedParameters` обнаружено **`2 183` ошибки**:

| Слой | Ошибок | Крупнейшие файлы |
|---|---:|---|
| `views/` | `663` | `path_serpentine.js` (78), `tech_interview_lesson_view.js` (61), `python_skill.js` (59), `matrix_helpers.js` (54), `cards_hub.js` (39) |
| `domain/` | `619` | `echelons.js` (63), `tech_interview_helpers.js` (54), `tech_interview_sync.js` (52), `tech_interview_srs.js` (49), `tracks.js` (49), `track_loader.js` (44), `tracks_echelon_meta.js` (43), `note_matching.js` (40), `note_resolvers.js` (40) |
| `ui/` | `475` | `chunking.js` (68), `beads_and_srs_ui.js` (44), `chunking_code_blocks.js` (38), `srs_header_ui.js` (36) |
| `events/` | `214` | обработчики кликов и клавиатуры |
| `core/` | `186` | `persistence.js` (39), `state_sanitize.js` (35), `app_bus.js` (26) |
| `data/` + root | `26` | `tracks_bridge.js`, `chunks_bridge.js` |

**Распределение по кодам:** `TS7006` (1 568), `TS7053` (256), `TS7005` (142), `TS7034` (69), `TS2339` (68, в т.ч. динамическая мутация литерала `ICONS` в `constants.js`), `TS6133` (32), `TS7019` (14), `TS7017` (11), `TS2538` (10), `TS7023` (7).

**План доведения до `0`:**
1. Включить `noUnusedLocals`/`noUnusedParameters`/`strictBindCallApply` и закрыть `TS6133`/`TS2339` (описать полный тип `ICONS` в `constants.js` и все поля `runtimeCache` в `types.d.ts`).
2. Разметить JSDoc по слоям снизу вверх (`core/` → `domain/` → `ui/` → `events/` → `views/`), убирая `[key: string]: unknown` из ключевых интерфейсов `AcademyState`, `CardSrsEntry`, `NoteSrsEntry`, `TaskSrsEntry`.
3. В [`../biome.json`](../biome.json) расширить `includes` на `head.js`, `tail.js`, `tests/` и `scripts/*.{js,mjs}` (через `overrides`), поэтапно вернуть `useOptionalChain`, `noAssignInExpressions`, `noGlobalIsNan`, `noPrototypeBuiltins`, `noParameterAssign`, `noDelete`.

### 5.2. `mypy --strict` и расширение `ruff` в `pyproject.toml`

- **`mypy --strict backend/app/`** даёт всего **`4` ошибки** (`no-any-return` в `backend/app/services/sync_merge.py:486, 499, 501, 607`). Включить `strict = true`, типизировать `sync_merge.py` через `TypedDict` и добавить в прогон `backend/run.py` и `backend/tests/`.
- **`ruff`:** в [`../pyproject.toml`](../pyproject.toml) (`5–14`) убрать глобальный `"scripts/*" = ["S"]` (заменить точечными исключениями с комментарием причины), включить `ASYNC`, `DTZ`, `C4`, `PERF`, `PIE`, `RET`, `RUF`, `PT`, перевести `Depends(...)` на `Annotated[..., Depends(...)]` и включить `B008`. Из `1 752` текущих срабатываний `1 635` – это ложные `RUF001–003` на кириллицу (исключить только их), а **`117` реальных кодовых замечаний** (`PERF401`: 34, `B008`: 16, `PIE810`: 16, `RUF100` лишние `# noqa`: 12, `PT009`: 10, `PT018`: 8, `RET504`: 6, `PERF102`: 4, `RET507`: 3, `PERF403`: 2, `PT001`: 2, `RUF005`/`PT017`/`C414`/`RET505`: по 1) вычистить полностью.

### 5.3. Рефакторинг `store.js` и `public_bridge.js`

- **`standards/src/app/core/store.js`:** `23` мутабельных `export let` с C-подобными сеттерами `set_*` (включая `set__drawerSavedScrollY`), смешением `camelCase`/`snake_case` и синхронным вызовом `loadState()` на уровне импорта модуля. **Цель:** единая фабрика `createAppStore()`, инкремент `stateRevision` и сброс мемо внутри `setState()`, отсутствие DOM/storage side-effects при импорте.
- **`standards/src/app/public_bridge.js`:** при комментарии `<= 15 window.*` экспортирует **`77` глобальных свойств**, включая приватное `_resolveCardObjectByKey`, мутабельные сторы и `ALL_*_COMBINED`. **Цель:** перенести внутренние и тестовые хуки в единый namespace `window.__ACADEMY_API__` (либо оставить на `window` только реально нужные публичные ключи).

### 5.4. Рассинхрон и отсутствие контракта `merge` / `sanitize` (JS ↔ Python)

Сравнение `79` полей `AcademyState` из `types.d.ts` показало:
- **Обрабатываются только в JS (`23` поля, в `sync_merge.py` отсутствуют):** `schemaVersion`, `lastVisit`, `lastActiveDate`, `theme`, `dashAccordionOpen`, `showHotkeyHints`, `dayCutoffHour`, `dailyGoal`, `zenRailCollapsed`, `srsIntensiveMode`, `completedLessonSteps`, `sandboxDraft`, `lastRoute`, `soundEnabled`, `utShowExplanations`, `utSkipStartModal`, `unitSortMode`, `pathViewMode`, `selectedEchelon`, `pathNodeStyle`, `activityLog`, `funnelPreset`, `stackBranch`.
- **Не обрабатываются явно ни в JS, ни в Python (`17` полей):** `hrKnownTerms`, `hrNoteChunkPos`, `hrNoteSectionPos`, `hrPitchDraft`, `hrPitchGender`, `hrPitchText`, `hrQDrafts`, `hrReadNoteSections`, `hrReadNotes`, `hrScheduledEvents`, `hrSolvedTasks`, `hrTermRatings`, `hrXpAwardedNotes`, `scheduledEvents`, `srsSolvedResetAt`, `stage1Unit11CardsSeeded`, `stage1Unit11TasksSeeded`.
- **Дополнительные расхождения в `sync_merge.py` и `sync_service.py`:**
  - `baseUpdatedAt` и `resetEpoch` не ограничены сверху (`+skew`), `is_duplicate_payload == True` всё равно перезаписывает `updated_at_ms`/`device`/`client_id`, `device`/`client_id`/`ideStatus`/`ideDrafts` не чистятся от `\x00` и `NaN`, `_sanitize_academy_key`/`_sanitize_card_key` используют `.search()` вместо якорей (коллизия ключей вроде `'note 12:34 test'`), `_merge_note_srs` подмешивает устаревшие поля из `ea` при `pick_b`, `cardRatings` перезаписывается `int(lg)`, хардкод `1796922700000`, `SyncPushResponse` при `200` не возвращает `device`.
- **Дополнительные расхождения в `state_merge.js` и `state_sanitize.js`:** `streakFreezes` через `Math.max` восстанавливает потраченные заморозки, `cardRatings` не даёт понизить оценку без записи в `cardSrs`, `lastRoute`/`theme`/`lessonDrafts` не допускают сброс/очистку, `canonicalProgressSignature` возвращает `''` при ошибке, `sanitizeAcademyState` всегда перезаписывает `updatedAt = Date.now()`, жёсткий cap `interval <= 365` → `104`, сырой `JSON.parse` в `loadState()`.
- **Решение:** зафиксировать единый специфицированный JSON-набор golden-фикстур `tests/fixtures/sync_golden_cases.json` и прогонять его одновременно через Node (`tests/unit/state_merge.test.mjs` + `state_sanitize.test.mjs`) и pytest (`backend/tests/test_sync_golden.py`).

### 5.5. Остальные улучшения бэкенда (Приоритет P2–P4)

- **Feedback API (`backend/app/schemas/feedback.py`, `feedback_service.py`, `feedback_repo.py`) [P2]:** запретить пустые/пробельные/контрольные отчёты (`422`), очищать `\x00`/`\ufffd` во всех строках (краш на Postgres), ограничить глубину/ключи `meta` и поставить `allow_nan=False`, добавить авто-ротацию `FEEDBACK_MAX_REPORTS`, не доверять клиентским `timestamp`/`createdAt`, убрать лишний `SELECT COUNT(*)` на каждой вставке.
- **CSRF (`backend/app/core/security.py:200–238`, `config.py:136–145`) [P2]:** не доверять `X-Forwarded-Host` без отдельного флага, не добавлять `localhost` в `allowed_origins_list` при `APP_ENV=production`, требовать `Origin` или `Sec-Fetch-Site: same-origin` при запросе с `pba_session` cookie без `Bearer`, нормализовать порты `:80`/`:443` и отклонять userinfo `@`.
- **Rate Limiter (`backend/app/core/rate_limit.py:10–33, 48–64`) [P2]:** раздельные `OrderedDict` (LRU, `O(1)`) по `scope` (флуд на `sync` не вытесняет бакет `auth`), отдельный бакет для `POST /api/v1/auth/login` (не общий с `GET /login` и `GET /api/v1/auth/me`), лимит на `/api/v1/private/`, предупреждение/внешний стор при `UVICORN_WORKERS > 1`.
- **Auth & Sessions (`security.py:16, 150–188, 240–260, 315–324`, `auth.py:37–52`) [P2]:** серверный отзыв `jti` при logout, лимит длины токена (`<= 1024`), обязательный `'v'` и `isinstance(exp, int)`, строгий префикс `Bearer `, префикс cookie `__Host-pba_session` под HTTPS, убрать пароль из `argv[2]` CLI, не отдавать `has_private_profile` анонимным клиентам.
- **CSP и `/login` (`middleware.py:27–40`, `templates/login.html`) [P2]:** строгий CSP без `unsafe-inline`/`unsafe-eval` на `/login` (nonce/hash) и `default-src 'none'` на JSON API; убрать Google Fonts с `/login`, добавить `maxlength` и различие статусов `401`/`403`/`422`/`429`/`5xx`, редиректить с `/login` на `/` при `not SITE_LOCK_ENABLED`.
- **Статика (`static_serving.py:53, 121–145, 193–201`) [P2–P4]:** `ETag` на `st_mtime_ns`, заголовок `Vary: Accept-Encoding` на `304`, возврат `404`/`503` вместо `FileResponse` при ошибке `stat()`, расширить `_HASHED_CHUNK_RE` до `[A-Za-z0-9]{6,16}`, логировать отсутствие маркеров `orbs`/`snow`, опционально сузить SPA fallback для неизвестных путей без расширения.
- **Alembic & `legacy_import.py` (`alembic/env.py`, `models.py`, `0001_initial_schema.py`, `legacy_import.py`) [P2]:** применить SQLite PRAGMA (`WAL`, `busy_timeout`) в `alembic/env.py`, добавить `CheckConstraint('id = 1')` и `server_default=func.now()`, переписать `prune_revisions` без `NOT IN (SELECT ... LIMIT N)`, сузить `except` в `check_health`, убрать неиспользуемый индекс `ix_sync_revisions_created_at_ms`; в `legacy_import.py` защититься от гонки нескольких воркеров, битого `updatedAt`, `NaN`/`\x00` в `meta` и архивирования файла при `count == 0`.
- **Fail-fast конфиг, shutdown и observability (`config.py`, `main.py`, `run.py`, `health.py`, `middleware.py`, `logging_config.py`, `network.py`) [P2–P3]:** отклонять плейсхолдеры `.env.example` (`change-me-to-long-random-secret-at-least-32-chars` – 48 символов!), проверять валидность `ADMIN_PASSWORD_HASH` и длину `SYNC_TOKEN >= 32`, типизировать `LOG_LEVEL` как `Literal[...]`, привязать `env_file` к `_DEFAULT_ROOT_DIR / '.env'`; обернуть весь `lifespan` в `try/finally: await db_manager.dispose()`; задать `timeout_graceful_shutdown=20` и `stop_grace_period: 30s`; добавить защищённый `/metrics`; проверять `os.access(..., os.W_OK)` для SQLite и кэшировать `_check_manifest` в `/readyz`; возвращать `400` на невалидный/отрицательный `Content-Length`, логировать `http.disconnect` как `499`, приглушить `/readyz` `200` до DEBUG; вызывать `configure_logging()` в `run.py`/`lifespan`, добавить `extra_fields` в 500-логи, пропускать UDP-коннект `get_local_ip()` в `production`; использовать `PRAGMA wal_checkpoint(PASSIVE)` при multi-worker.

---

## 6. Дизайн-система CSS, `template.html` / `head.js` / `tail.js` и слепые зоны стражей (Приоритет P3)

### 6.1. Очистка CSS-слоёв `standards/src/styles/` (с соблюдением `DESIGN.md § 5`)

1. **Убрать все `14` `!important` (в `12` строках, до `0`) [P1]:** все они живут в разрозненных блоках `@media (prefers-reduced-motion: reduce)` (`00:1086, 1342`, `01:692, 1092`, `02:1257, 3240–3246`, `05:3110`, `08:989, 2849`). Обернуть штатные анимации в `@media (prefers-reduced-motion: no-preference)` (или `@layer tokens, base, components, motion;`) и оставить один канонический блок `0.01ms` + `scroll-behavior: auto` в конце каскада.
2. **Обнулить непарные селекторы тем [P1]:** единственный `[data-theme="light"]` (`00:1091–1092`) уходит с дублем `:root` (P0-10). Оставшиеся `92` непарных `:not([data-theme="dark"])` (`01`: 32, `02`: 18, `05`: 16, `00`: 10, `07`: 7 [2 точных дубля `1364, 1372`], `04`: 6, `08`: 2, `03`: 1) сделать парными с `html[data-theme="light"]` либо перевести на семантические токены.
3. **Починить токены и мёртвый shimmer [P1]:**
   - `var(--font-mono)` → `var(--font-m)` (7 мест: `00:3948, 4017, 4035, 4041, 4051, 4077`, `01:3983`);
   - свести `--orb-*`, `--velvet-*`, `--st-*`, `--sem-*` из `08:2325–2385` и `00:5327, 5684–5724` в `00_base_and_tokens.css` (приведя `--orb-*` к `0.055`/`0.08` из `DESIGN.md § 2.1`);
   - удалить мёртвый `.btn-dominant-cta::after` (`06:4061–4083`) и 3 `@keyframes` shimmer (`00:2208`, `02:2154, 3200`, `05:3073`).
4. **Производительность рендеринга [P2]:**
   - снизить тяжёлые `backdrop-filter: blur(20–36px)` (`30` шт., пик `blur(36px)` в `01:3327`, `04:3008`) до `blur(14–18px)` (оставив `24px` только десктопному сайдбару); удалить конфликтующие пары `blur(...) → none`;
   - убрать `filter` из активных `@keyframes cardFlipSpring` (`00:4671`), `zenChunkReveal` (`06:1502`), `gateTargetAwaken` (`02:1240`), `finaleFloatT` (`05:2538`); перевести `hexChallengePulse` (`01:1055`) с `r`/`stroke-width` на `transform: scale()` + `opacity`;
   - раскрыть `93` вхождения `transition: all` в явный список композитных свойств;
   - расширить `touch-action: manipulation` на `input`, `select`, `.hex-challenge-node`, `.mx-heat-tile`, `.pro-lesson-row`, `.dash-spoiler__row`, `.card-laser`; проверить `touch-action: none` (`03:196, 213`, `08:1686`).
5. **Эргономика и типографика [P3]:** увеличить тач-таргеты `.u-plat-01` (`28×28`), `.u-plat-02` (`26px`), `.u-plat-13` (`28×28`), `.s-psk-20` (`30×30`) до `>= 44×44px` на мобильных (или псевдоэлементом `::before`); поднять `36` объявлений `font-size < 11px` до `>= 11px` (бейджи/`<kbd>`) и `>= 12px` (мета).
6. **Гигиена и мёртвый CSS [P4]:**
   - вычистить `285` потенциально мёртвых классов (после ручной сверки динамических префиксов), включая `~130` строк удалённой кнопки баг-репорта (`00:1626–1745`, `06:3683–3740`), `17` мёртвых `@keyframes` и `4` дубля `@keyframes`, дублирующиеся блоки `03:3–95`, `07:1354–1379`, `08:2854–2860`, `00:5556`;
   - свернуть `564` механических класса (`.s-hrt-*`, `.s-cfg-*`, `.s-ttv-*`, `.s-tlv-*`, `.s-pms-*`, `.s-psk-*`, `.u-plat-*` и т.д.) в семантические компоненты, заменить hex-обёртки `--pal-x-*`/`--rgb-c-*` на токены ролей, выровнять `s-psk-5`/`11` под шкалу скруглений (`--r-xs..--r-xl`), перевести `09_phase_c_components.css` с CRLF на LF.

### 6.2. `standards/src/template.html`, `head.js`, `tail.js`, `index.html`, `manifest.json`

- **`template.html`:** убрать все `14` статических `style="..."` (включая `z-index:95` на `#academy-snow-canvas`), ложные `✨ 100%` / `Белое каление (1350°C)` (`100–106`), устаревший `.tabbar` (`132–140`: `/`, `/map`, `/sandbox`), устаревший `href="#/srs"` (`80`), пустые атрибуты `data-open-*=""`, длинное тире в `<title>` (`15`).
- **`head.js`:** убрать `5` `var` и `1` пустой `catch (_e) {}`, учитывать `prefers-color-scheme: light` синхронно с `index.html`, добавить `/unit/` и `/:track/lesson/` в `data-boot-sprint="1"`, синхронизировать `<meta name="theme-color">`, снизить риск долгого `opacity: 0` при сбое (`2200 мс`).
- **`tail.js` (снег 60/120 FPS):** выключить постоянную анимацию по умолчанию на экранах фокуса (или ограничить FPS до `30–45` и `dpr <= 1.25`), не выделять `15` спрайтов и `4` pointer-слушателя при `enabled === false` / `prefers-reduced-motion: reduce`, не пересоздавать частицы при мелком мобильном `resize`, откладывать `clearRect` на конец `350ms` transition, обнулять `mouseVX`/`mouseVY` в `clearPointer()`, заменить `55` `var`, `3` пустых `catch` и `26` сырых `rgba()`, перенести глобалы `window.isAcademySnowEnabled`/`toggleAcademySnow` в единый мост, сохранить `MutationObserver`.
- **`index.html` и `manifest.json`:** убрать загрузку Google Fonts и рассинхрон `?v=111`/`?v=110` из `index.html` (сохраняя `location.search`), убрать `?v=260` в регистрации `sw.js` (`events/boot.js:223`), добавить в `manifest.json` PNG `192×192` и `512×512` (раздельно `any` и `maskable`), поля `id`, `scope`, `lang: "ru"`, `dir: "ltr"`, `categories`, `shortcuts`, добавить в `sw.js` таймаут Network-First, `.catch()` на `chunk-*.js`, проверку `undefined` на `caches.match('academy.html')` и `!networkResponse.redirected` в SWR.

### 6.3. Закрытие слепых зон `scripts/visual_precommit_check.py` и `scripts/quick_precommit_check.py`

1. **`visual_precommit_check.py`:**
   - считать ключи внутри `Object.assign(window|globalThis, ...)` и `globalThis.* =` (закрыть дыру `public_bridge.js`: `77` vs `win=5/15`);
   - включить в сканирование `template.html`, `head.js`, `tail.js` и `sw.js` (включая проверку `sw.js` precache ↔ `manifest.appBundle.startupFiles` + существования каждого файла на диске);
   - ловить `outerHTML =`, `insertAdjacentHTML(`, `document.write(`, `createContextualFragment(`, `setAttribute('on*', ...)`, `style.cssText`, `zIndex`/`z-index` в JS, `!important` в JS, `style='...'` и `style:` в объектах атрибутов;
   - учитывать динамические `import('./...')` в DAG-проверке (`649`), использовать `strip_css_comments` при подсчёте `!important` (`289`), не повреждать `http://`/`https://` наивной регуляркой комментариев (`534`, `660`), ловить `for (var ...)` и `catch (e) { /* ... */ }`, проверять `calc(var(--z-...) + N)`.
   - добавить запрет устаревшего префикса и двухсимвольного суффикса в CSS и JS-классах.
2. **`quick_precommit_check.py`:**
   - запускать `visual_precommit_check.py`, `test_dom_init_smoke.js`, `test_dry_architecture.js`, `test_mobile_perf_guard.js`, `npm run test:unit` и `esbuild --splitting --format=esm` при **любых** изменениях в `standards/src/` (включая `app/`, `data/`, `template.html`, `head.js`, `tail.js`, `sw.js`), а не только при пересобранном `academy.html`;
   - проверять `.mjs`-файлы и передавать `--error-on-warnings` в `biome check` (`136`).

---

## 7. Сборка, инфраструктура, ревизия `scripts/` и расширение тестового контура (Приоритет P3–P4)

### 7.1. Конвейер сборки и зависимости

- **Отказ от хрупкой regex-минификации (`assemble_standards.py:134–156`) [P1]:** `_compact_html_template_whitespace` работает по готовому минифицированному JS без AST и способна сжать переносы внутри `<pre>`/`<code>` в шаблонных строках. Заменить на AST-плагин или убрать.
- **Честные режимы `--standalone` и без `esbuild` (`assemble_standards.py:463–507`, `build.py:102–177`) [P1]:** запретить тихий возврат `True` со старым `standards.html` при отсутствии `esbuild` (нужен явный флаг `--allow-prebuilt`); не перезаписывать боевые `data/content/tracks/*` и `sw.js` при `--standalone`; добавить контроль бюджета для `--standalone` и предупреждение при запасе gzip `< 10%` (сейчас `~5%`).
- **Атомарная запись, `--metafile` и source maps (`assemble_standards.py:55–60, 172, 194, 416–432`, `sync_etalons.py:39`, `export_lazy_chunks.mjs:69, 75`) [P2]:** записывать артефакты через временный файл + `os.replace()`; чистить осиротевшие `*.json` в `tracks/` и `chunks/`; строить `startupFiles` из `--metafile` esbuild (ловит транзитивные статические импорты), добавить `sort_keys=True`; опционально генерировать скрытые `--sourcemap=external` для разбора prod-ошибок (не открывая через FastAPI allowlist).
- **Воспроизводимость Python и Docker [P2]:**
  - создать lock-файл с хэшами (`pip-compile --generate-hashes` / `uv.lock`) и ставить через `pip install --require-hashes --no-deps`;
  - в `Dockerfile`: добавить `--mount=type=cache` для `pip`, исключить `requirements-dev.txt` и `README.md` через `.dockerignore`;
  - в `docker-compose.yml`: добавить `pids_limit: 128`, `stop_grace_period: 30s`; параметризовать IP в `docker-compose.vps.yml`;
  - в `ci.yml`: добавить BuildKit/pip/npm кэши, runtime smoke-тест контейнера `--read-only` с `/readyz`, `pip-audit`, `trivy`, перевести `playwright-core@1.49.0` под lock-файл, добавить шаг `python scripts/audit_content_acceptance.py --tier all --strict` и полный прогон 401 задачи (отдельной job), убрать/харденить legacy `deploy/systemd/academy_fastapi.service`, вынести `REMOTE_SCRIPT` в `deploy/remote_deploy.sh` с проверкой `shellcheck`.
- **`install_hooks.py` [P2]:** использовать `REPO_ROOT="$(git rev-parse --show-toplevel)"`, безопасный `git diff -z` + `process.argv[1]`, поиск `py -3`/`python`/`python3` в `.bat`, добавить `pre-push` хук.
- **`package.json` [P3]:** переименовать устаревший `"name": "python-backend-academy-sync"`, добавить скрипты `lint:py`, `typecheck:py`, `audit:content`, `build:check`, `test:closed-loop`, `visual:check`, `hooks:install`.

### 7.2. Ревизия `scripts/` (22 не подключённых к конвейеру файла)

- **Сломанные валидаторы (переписать или удалить) [P1–P2]:**
  - `scripts/run_all_js_tests.js` – глотает падения всех тестов и всегда завершается с кодом `0`, не экранирует пробелы в путях и не запускает `tests/unit/*.test.mjs`. Переписать на `spawnSync` с подсчётом `failures` и `process.exit(1)`.
  - `scripts/verify_prohibited_terms.py` – ищет `"const STAR_SCENARIOS"` в тонком `standards.html` (получает пустую строку и всегда печатает `0`). Переписать на `standards/src/app/`, `standards/src/data/`, `data/content/` с `sys.exit(1)`.
  - `scripts/verify_didactic_invariants.py` – проверяет только 1-й `<script>`, пишет `scripts/temp_check.js` без `try/finally` (гонка в `audit_pipeline.py`), засчитывает любой `#` вместо `# >>>`, ищет UI-классы в тонком HTML.
- **Дубли и битые пути [P3]:**
  - `scripts/extract_remnote_data.py:722` – битый путь `../data/content/tier1_enrichment.json` (файл лежит в `scripts/tier1_enrichment.json`);
  - `scripts/test_all_401_tasks.py` – держит 2 649-строчную копию prelude и импортирует старый `TASKS_381` вместо `data/content/tasks/*.json` и `data/content/chunks/py_runtime.json`;
  - `scripts/export_canonical_content.py` – недетерминированный `exportedAt` и нет модуля `00` (HR);
  - `scripts/sync_content.py` – копирует через `shutil.copyfile` вместо `sync_etalons`, не поддерживает `EXTRA_LESSONS`, всегда читает `standards.html`;
  - `scripts/audit_pipeline.py` – запускает `quick_precommit_check.py` и гоночный `verify_didactic_invariants.py`, при `--fail-fast` не делает `cancel_futures=True`;
  - `scripts/backup_sqlite.py` – не переиспользуется в `ci.yml` и не покрыт pytest.
- **Разовые миграционные/устаревшие файлы (перенести в `scripts/legacy/` или архив) [P3]:**
  `build_python_mastery.py` (`16.8 КБ`), `build_task_tests.py` (`52.5 КБ`), `generate_new_lessons.py` (`195.1 КБ`), `split_and_enrich_mod2.py` (`178.9 КБ`), `take_quantized_screenshots.js` (`2.9 КБ`, жёсткий путь macOS `/Users/fury/...` и `file://`). Также задокументировать в `scripts/README.md` оставшиеся активные аудиторы (`audit_cheatsheets.py`, `audit_hr_full.py`, `audit_notes_cards_relationship.py`, `audit_tasks_vs_notes.py`, `canonical_unit_tests.json`, `tier1_enrichment.json`) и исправить неверное описание `export_lazy_chunks.mjs`.

### 7.3. Пробелы в тестовом контуре (`tests/` и `backend/tests/`)

1. **ESM code-splitting smoke-тест [P1]:** `tests/test_helpers.js:61–104, 171–203` пересобирает `standalone_entry.js` в IIFE вместо исполнения реальных `data/content/tracks/app.bundle.js` + `chunk-*.js`. Добавить тест на загрузку настоящих ESM-чанков и офлайн-сценарий SW в Playwright.
2. **Кросс-языковые golden-тесты `merge`/`sanitize` [P1]:** `tests/fixtures/sync_golden_cases.json` для одновременного прогона в `node --test` и `pytest` (покрывает `U+FFFD`, `resetEpoch`, `restoreEpoch`, `noteSrs`, `taskSrs`, `cardSrs`, `bugReports`, `selectedEchelon`, бюджет `< 250 КБ`).
3. **Непокрытые модули в `tests/unit/` (сейчас покрыты 6 из 117) [P2]:** `core/py_worker.js`, `core/py_runtime.js`, `core/sync.js`, `core/persistence.js`, `core/time_and_streak.js`, `core/date_utils.js`, `domain/echelons.js`, `domain/diagnostic.js`, `domain/lesson_engine.js`, `domain/practical_srs.js`, `domain/note_srs_sync.js`, `domain/tech_interview_srs.js`, `domain/tech_interview_sync.js`, `views/router.js`, `events/in_place_patches.js`.
4. **Пробелы в `backend/tests/` [P2]:** `RecursionError`/глубина JSON, не-ASCII `Bearer`, `NaN`/`Infinity`/`\x00`, лимиты ключей и списков, `scrypt` под `CapacityLimiter`, спуфинг `X-Forwarded-For`/`X-Forwarded-Host`, `GET /api/v1/feedback` с `SYNC_TOKEN`, CSRF edge cases, `validate_production_config` на плейсхолдерах `.env.example`, тест `sqlite_read_only` под активной write-транзакцией, сервисный тест PostgreSQL в CI, `alembic upgrade -> downgrade -> upgrade`, `/readyz` при read-only `data/db`, дубликат пуша без смены `updated_at_ms`, `Content-Length: -5`/`abc`, `Vary: Accept-Encoding` + `st_mtime_ns` на `304`, `dispose()` при ошибке миграции, перевод `test_task_srs_sync.py` с `unittest.TestCase` на `pytest` и замена `patch.object(settings, ...)` на DI `create_app(settings=...)`.
5. **Хрупкость существующих JS-тестов [P2]:**
   - `test_dom_init_smoke.js`: фейковый `<div>` вместо `null` в `querySelector`, отложенные `setTimeout` вне `try/catch`, проверка только `#/` без гидратации;
   - `test_descriptor_suite.js`: часть проверок смотрит на gitignored `AGENTS.md`/`PROJECT_CONTEXT.md` (в CI пропускаются), `Execution Watchdog 2000ms` и `iOS Zoom Guard 16px` проверяются строкой вместо реального кода/стиля;
   - `test_a11y_and_cwv.js:104` и `test_e2e_click_walkthrough.js:90`: `!fullPath.startsWith(ROOT)` допускает prefix-traversal; модалки в `test_a11y_and_cwv.js` не проверяются на mobile; `allowUndefined: true` и фиксированные `waitForTimeout(35)` в `test_e2e_click_walkthrough.js`;
   - `test_cards_trainer_regression.js`, `test_cards_char_layout_guard.js`, `test_notes_atomicity.js`, `test_srs_zero_jitter_invariants.js`: хрупкое текстовое вырезание функций через `indexOf`/`slice` вместо прямого импорта ES-модулей;
   - `scripts/visual_test.js`: нет защиты path traversal (`130`), зависимость от Google Fonts (`297`), старые fallback-цвета `[11, 15, 23]`/`[248, 250, 252]` (`449`), наивный diff-порог RGB `< 30` вместо вывода `pixelmatch` (`230–236`), не ждёт `indexedDB.deleteDatabase` (`338`).
6. **Несогласованность документации и сборочных описаний [P2]:** `verify_all.py:10` («525 файлов» vs `542`), `scripts/visual_test.js:5` (несуществующий «этап 6/6»), `PROJECT_CONTEXT.md:403` (удалённый `scripts/server.js`), `AGENTS.md:116` (утверждение про `S` на `scripts/` при `"scripts/*" = ["S"]` в `pyproject.toml`), `scripts/README.md:11` (перепутана зона ответственности `export_lazy_chunks.mjs`).

---

## 8. Дорожная карта исполнения (Волны 1–6) и чеклист «Ноль точек роста»

### Волна 1 – Критические поломки, офлайн и данные (P0)
- [x] Починить `sw.js` precache всех `startupFiles` (`P0-01`), добавить ротацию `CHUNKS_CACHE_NAME` (`MAX_CACHED_CHUNKS = 48`), `.catch()` на `fetch`/`cache.put` и гарантированный `503 Response` на промахе кэша (`P1-20`).
- [x] Исправить 5 P0-багов в ядре SRS и домене (`P0-02..P0-06`), включая чистый геттер `getNoteSrsInfo()` и явную идемпотентную миграцию `migrateReadNotesToNoteSrs()` на старте (`index.js`), а также `reviewedAt`/`lastSignalAt` в `tech_interview_srs.js`.
- [x] Починить таймеры `#/mock/hr` и `#/mock/tech` (`P0-07`), `.u-hidden` в модалке Zen IDE (`P0-08`), глобальный `Enter` с проверкой `currentRoute() === '/'` и приоритетом `.dash-card .dominant-btn` (`P0-09`).
- [x] Удалить дубли `:root` в `00_base_and_tokens.css:1091–1216` (`P0-10`) и вернуть `:focus-visible` `outline` (`P0-11`).

### Волна 2 – Безопасность, БД и отказоустойчивость бэкенда (P1)
- [x] Добавить `asyncpg`, `get_bind()` + `get_state_for_update()` (`ON CONFLICT DO NOTHING` + `FOR UPDATE`) в `sync_repo.py` и вызовы в `sync_service.py` (`P1-01..P1-02`), а также pre-begin `execution_options={'sqlite_read_only': True}` в `deps.py` (`P1-03`).
- [x] Закрыть DoS (`RecursionError`, лимиты ключей/списков, `CapacityLimiter` на `scrypt`, не-ASCII `Bearer`, `X-Forwarded-For` справа, `GET /feedback` -> `require_admin`) (`P1-04..P1-09`).
- [x] Убрать двойной запуск Alembic (`P1-10`), сделать `SERVER_KNOWN_HOSTS` fail-closed, починить `fresh_clone`, восстановление тега `:previous -> :latest` при откате Docker-образа и вынести CLI `healthcheck`/`backup_sqlite` (`P1-11`).
- [x] Усилить `Feedback`, `CSRF`, `RateLimiter`, `Auth/Sessions`, `CSP` и `/login`, `static_serving`, `Alembic`, `legacy_import`, fail-fast конфиг и `/readyz` (`§ 5.5`).
- [x] Зафиксировать SHA256-дайджесты в `Dockerfile` (`python:3.12-slim@sha256:df5f432e...`) и commit SHA GitHub Actions в `ci.yml` (`checkout`, `setup-python`, `setup-node`), заменить inline `python -c` smoke-проверку контейнера на HTTP `/readyz` smoke-тест с `--read-only` (`P1-11`), пропустить лишний `upsert_state`/`add_revision` при `is_duplicate_payload` и вернуть поле `device` в `SyncPushResponse` (`sync_service.py`), перевести `wal_checkpoint` на `PASSIVE` при `UVICORN_WORKERS > 1` и сузить `except` в `db/session.py` (`§ 5.4`, `§ 5.5`).

### Волна 3 – Клиентский рантайм, SRI, воркер и XSS-by-default (P1)
- [x] Перевести `py_worker.js` на тёплый переиспользуемый воркер с раздельными таймаутами `15 с / 2 с` и FIFO-очередью `_workerQueue` для защиты от гонки `onmessage`/`onerror` (`P1-13`).
- [x] Починить порядок гидратации в `index.js`, Pomodoro, `ensureExtendedState`, IndexedDB/storage-sync (в т.ч. LRU для `evictOlderIdeDrafts` через `practice-ide-drafts-meta`), сброс прогресса, `playSound()` (`P1-14..P1-19`).
- [x] Исправить баги `cardSrs`/`reps === 1`/`practical_srs`/`track_loader`/`diagnostic`/`lesson_engine`/`tech_interview_sync`/`click_chunks`/`router`/`closeMobileDrawer`/`executeIdeTaskRun`/`hr-task-editor`/`click_srs_notes`/`toggleDashAccordion` (`P1-21`, `P1-22(а)`, `P1-23..P1-30`).
- [x] Усилить `core/html.js` и перевести экраны роутера на `` html`...` `` (`render_trusted=0/0`, `trusted_html=4/4`).
- [x] Добавить реальные хэши `integrity` SRI (`sha384-`) и ленивую загрузку Brython/Pyodide строго на маршрутах с кодом (`P1-12`: удалены `<script defer brython*.js>` из `template.html`, `ensureBrythonLoaded()`, `preloadPythonRuntimeForRoute()`, `fetch + integrity + crypto.subtle.digest('SHA-384')` до `importScripts` в `py_worker.js`, очистка `window.pba_*` в `finally`, защита `copySnippetCode()` от залипания при двойном клике).
- [x] Доделать `P1-22(б)`: использовать `hasDeckCardAt`, `resetAt` (включая `cutoffTs`/`resetAt` в `memoKey`), `isDeckAllowedInSrsQueue` и `lastReview === today` в `getThermodynamicCooldownData` (`srs_thermo.js`).
- [x] Закрыть оставшиеся задачи `§ 4.2`: синхронизация `in_place_patches.js`/`card_flip.js`/`click_srs_notes.js`/`.srs-hidden` в `sync.js`, focus trap и возврат фокуса в модалках (`ui/modal_focus.js`), фикс `hasOpenModal()`/`Escape`/`hashchange` (`#settings-modal`), `resolveSafeSyncEndpoint`, `AbortController` таймаут `12 с`, проверка `content-type`, неблокирующий `401`-тост, `syncToIndexedDBAsync`, лимит `keepalive <= 60 КБ` и дедупликация подписок в `sync.js`, краевые случаи `date_utils.js`/`time_and_streak.js` (`epoch 0`, `parseStrictIsoKey`, `formatDurationHuman(0)`, DST-устойчивый `bumpStreak()` с сохранением неиспользованных заморозок).

### Волна 4 – Паритет данных, строгая типизация и рефакторинг (P2)
- [x] Завести `tests/fixtures/sync_golden_cases.json` и выровнять golden-тесты (`sync_golden.test.mjs` + `test_sync_golden.py` PASS).
- [x] Довести `mypy --strict backend/app/ backend/run.py` до `0` (`36` файлов) и `ruff check backend/ scripts/` до `0` с `ASYNC,C4,PERF,PIE,RET,S,PT` (`scripts/legacy` в `extend-exclude`).
- [x] Включить строгие флаги `tsc` (`noImplicitAny: true`, `strictBindCallApply`, `noUnusedLocals`, `noUnusedParameters`, `strictNullChecks`, `noImplicitReturns` – `0` ошибок) и `biome --error-on-warnings` (`0/0` на `app/` + `head.js` + `tail.js`).
- [x] Реализовать `createAppStore()`, сжать глобалы `public_bridge.js` с возвратом канонических `window.resolveSkillOrUnit` и `window.getDominantHeroCardData` (`bridge_globals=7/15`), добавить `O(1)`-индексы (`getDeckMaxReviewedAt` в `srs_filters.js`/`srs.js`, `_tasksByNoteCache` в `note_matching.js`) и довести A11y (`role="tab"`/`aria-selected` в `hr_interview_view.js`).
- [x] Включить `strictFunctionTypes: true` в `jsconfig.json`, убрать индексные сигнатуры `[key: string]: unknown` из 6 ключевых интерфейсов `types.d.ts` (`CardSrsEntry`, `NoteSrsEntry`, `TaskSrsEntry`, `DueQueueItem`, `BugReportItem`, `AcademyState` – дописаны явные поля, `tsc=0`), подключить `scripts/*.{js,mjs}` к `biome.json` (`0/0` после чистки `visual_test.js`).
- [x] Подэтап 4B: `standards/src/head.js` и `standards/src/tail.js` подключены к `jsconfig.json` (добавлен `ES2022.Object`, `tsc=0`), в `core/store.js` убран синхронный `loadState()` на импорте и все `19 export let`/`19 set_*` (введены `createDefaultAcademyState()`, `inPlaceTarget`, `hydrateStoreFromStorage()`, `syncViewStoresFromState()` и 4 типизированных стора), возвращены все 6 отключённых правил `biome.json` (`noParameterAssign`, `noDelete`, `noPrototypeBuiltins`, `noGlobalIsNan`, `noAssignInExpressions`, `useOptionalChain` – `0/0` по `166` файлам) (`§ 5.1`, `§ 5.3`).
- [x] Включить `DTZ` и `RUF` (с исключением `RUF001–003`) в `pyproject.toml` (`rate_limit.py`, `quality_gate.py`, `quality_gate_workflow.py`, 4 лишних `# noqa`), расширить `mypy --strict` на `backend/tests/` (`test_sync_golden.py`, `45` файлов = `0` ошибок) (`§ 5.2`).
- [x] Закрыть оставшиеся 6 узких мест `O(N×M)` в очередях SRS (`srs.js`, `tracks_echelon_meta.js`, `srs_filters.js`, `note_resolvers.js`, `practical_srs.js`, `tech_interview_lessons.js`, `§ 4.2`, строка `252`).

### Волна 5 – Дизайн-система, `template.html` / `head.js` / `tail.js` и стражи (P3)
- [x] Обнулить непарные селекторы тем (`only_light=0/0`, `only_not_dark=0/0`), `var(--font-mono)=0`, `transition: all=0`, `font-size < 11px=0`, вычистить `head.js`/`tail.js` (`shell_var=0/0`, `shell_empty_catch=0/0`) и `template.html` (`static_style=0/0`). Оставшиеся `4` `!important` в единственном блоке `@media (prefers-reduced-motion: reduce)` (`02_path_modes_and_ide.css:3233–3247`) сознательно сохранены под потолком `MAX_IMPORTANT = 4` для защиты каскада ожерелья бусин (`DESIGN.md § 5`).
- [x] Усилить `visual_precommit_check.py` (зафиксированы `template.html static_style=0`, `DOM XSS bypass=0`, `coddy/3d=0`, URL-безопасная очистка `//` в shell-сканере, `strip_css_comments` в `!important`) и `quick_precommit_check.py` (`head.js`/`tail.js` в `biome`, `sw.js` в `html_or_notes_changed`).
- [x] Свернуть все механические классы `.u-plat-*` (`17` -> `0`) и `.s-*` (`483` -> `0`: `7` мёртвых удалены, `476` переименованы в семантические имена), удалить 8 мёртвых экспортов.
- [x] Оптимизировать `backdrop-filter` (`26` `blur(24px)` → `blur(18px)`, `blur(24px)` только на `.sidebar`, `non_none_bf=201`), перевести `hexChallengePulse` на `transform: scale()` + `opacity` (убраны `hexPulse`, `quantumWaveRingPulse`, `27` мёртвых `@keyframes`, мёртвые правила кнопки баг-репорта и `.dash-accordion*`), вычистить `106` неиспользуемых JS-экспортов (`74 UNEXPORT` + `32 DELETE` + `TRAIL_ICON_PATHS`, `buildPriorityRoadmapWidgetHTML`, `trusted_html=1/4`), свести DRY-дубли (`buildPathEchelonModalHTML`, `getAllowedEchelonsForKind`, `cleanNoteTitle`/`cleanStepTitle`, `applyNotePenaltyEscalation`), убрать `84` остаточных `—`, маркеры времени и `14` устаревших CSS-комментариев `Coddy`/`3D`, синхронизировать описание 3 кнопок `#/notes-review` в `PROJECT_CONTEXT.md` и `AGENTS.md` с `DESIGN.md § 6.3`.
- [x] Дочистить `template.html` (очищены заглушки `<nav id="nav-desktop">` и `<nav class="tabbar">`, убраны `href="#/srs"`), `tail.js` (убраны блок-комментарий из `catch` и `PALETTE_RGB` → 12 CSS-токенов `--snow-*`, лимит `36 FPS`, `dpr <= 1.25`, пауза на экранах фокуса), синхронизировать фолбэк темы и убрать 2 inline-стиля в `index.html`, добавить PNG-иконки `icon-192.png`, `icon-512.png`, `icon-maskable-192.png`, `icon-maskable-512.png` в `manifest.json`, `sw.js`, `static_serving.py` и `Dockerfile` (`§ 6.2`).
- [x] Закрыть оставшиеся слепые зоны `visual_precommit_check.py` (`MAX_LEGACY_NON_NONE_BACKDROP = 201`, URL-безопасное удаление `//` на строках `537`/`663`, динамические `import('./...')` в DAG, расширенный `_pat_var`, блочные комментарии в shell-сканере, `calc(var(--z-...) ...)`, проверки `setAttribute('on*')=0`, `style.cssText<=4`, JS `!important<=3`, запрещённые термины в CSS/template/head/tail с исключением `preserve-3d`) и `quick_precommit_check.py` (`--splitting --format=esm` в `TemporaryDirectory`, `biome lint --error-on-warnings` для `tests/` и `scripts/*.{js,mjs}`, автозапуск `node tests/unit/run_unit_tests.mjs`) (`§ 6.3`).

### Волна 6 – Сборка, ревизия `scripts/` и полное покрытие тестами (P3–P4)
- [x] Архивировать разовые миграции в `scripts/legacy/` (исключены из `ruff`). Починены/подтверждены оставшиеся утилиты (`run_all_js_tests.js`, `verify_prohibited_terms.py`, `verify_didactic_invariants.py`, `extract_remnote_data.py`, `test_all_401_tasks.py`) (`§ 7.2`).
- [x] Внедрить атомарную запись `_write_if_changed`, удалить regex-минификацию в `assemble_standards.py`, добавить базовый smoke-тест `esm_chunks_smoke.test.mjs`, golden-тесты (`sync_golden`), `wave1_p0_regressions.test.mjs`, `wave3_4_regression.test.mjs` и `domain_engines.test.mjs` (`62/62` unit-тестов).
- [x] Перевести расчёт `startupFiles` в `assemble_standards.py` на `metafile.json` esbuild (без regex-поиска импортов), чистить осиротевшие `*.json` в `tracks/` и `chunks/`, перевести запись `sw.js` и `export_lazy_chunks.mjs` на атомарную, изолировать `--standalone` от перезаписи боевых `data/content/tracks/*`, `data/content/chunks/*` и `sw.js`, добавить явный `--allow-prebuilt` и предупреждение `< 15%` gzip в `build.py`, а также снизить `startupGzipBytes` (`198 128` Б -> `121 582` Б / `204 800` Б, запас **`40.6%`**, `app.bundle.js` `39 837` Б) через ленивый бандл `'srs'`, 4 бандла клик-обработчиков, `editor_drafts.js`, `card_flip.js`, прокси `lazy_views.js` и разгрузку `public_bridge.js`.
- [x] Добавить `backend/requirements.lock` (`27` пакетов с SHA-256 хэшами для `linux/amd64` + `linux/arm64` + `sdist`, установка `--require-hashes --no-deps` в `Dockerfile`, чистый `.dockerignore`, `pids_limit: 128` и `stop_grace_period: 30s` в `docker-compose.yml`), кэши `pip`/`npm`, `pip-audit`, `trivy` и `mypy --strict backend/tests/` в `ci.yml`, `pre-push` хуки в `install_hooks.py` (`§ 7.1`).
- [x] Добавить Playwright smoke-тест `tests/test_esm_and_sw_offline.js` (HTTP `200` всех `startupFiles`, `100%` SW precache, холодный офлайн-старт), закрыть prefix-traversal в `test_a11y_and_cwv.js`/`test_e2e_click_walkthrough.js`, расширить покрытие (`tests/unit/wave6_coverage.test.mjs`, `backend/tests/test_wave6_coverage.py`, чистый pytest в `test_task_srs_sync.py`) и синхронизировать документацию (`verify_all.py`, `scripts/visual_test.js`, `scripts/README.md`) (`§ 7.3`).

### Финальный критерий «Ноль точек роста»
- `tsc --strict` (или полный согласованный профиль с `noImplicitAny: true` и `strictFunctionTypes: true`) = `0`, `biome` по всему JS/MJS = `0`, `mypy --strict backend/app/ backend/run.py backend/tests/` = `0`, `ruff` с `ASYNC,DTZ,C4,PERF,PIE,RET,S,PT,RUF` = `0`.
- `renderTrustedHtml = 0`, `static_style = 0` (включая `template.html`), `!important = 0` в JS и `<= 4` строго в едином блоке `prefers-reduced-motion: reduce` (защита каскада бусин `DESIGN.md § 5`), `only_light = 0`, `only_not_dark = 0`, `var = 0` и `empty_catch = 0` (включая `head.js`/`tail.js`), `window.* <= 15` (с учётом `public_bridge.js`), `dead_exports = 0`, `mech_classes = 0`.
- Офлайн-PWA проходит холодный старт без сети после обновления SW, `sw.js` покрывает `100%` `startupFiles`, `sync_golden_cases.json` зелёный одновременно в Node и pytest, `verify_all.py` (этапы `1–3`), `audit_content_acceptance.py --tier all --strict`, `visual_test.js`, `test_a11y_and_cwv.js` и `test_e2e_click_walkthrough.js --full` проходят в CI, Docker-образ с `--read-only` проходит `/readyz` и `pip-audit`/`trivy`.
