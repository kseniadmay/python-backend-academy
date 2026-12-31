<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="icon-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="icon-light.svg" />
  <img src="icon-dark.svg" alt="Python Backend Academy" width="88" height="88" />
</picture>

<h1>Python Backend Academy</h1>

<p>
  <strong>Личная EdTech-платформа подготовки по Python Backend</strong><br />
  Offline-first SPA + PWA с Python в браузере, базой знаний в Markdown и асинхронным FastAPI BFF.
</p>

<p>
  <a href="https://www.python.org/"><img src="https://img.shields.io/badge/Python-3.12-059669?style=flat-square&labelColor=1e293b&logo=python&logoColor=ffffff" alt="Python 3.12" /></a>
  <a href="https://fastapi.tiangolo.com/"><img src="https://img.shields.io/badge/FastAPI-0.115+-0d9488?style=flat-square&labelColor=1e293b&logo=fastapi&logoColor=ffffff" alt="FastAPI" /></a>
  <a href="https://www.sqlalchemy.org/"><img src="https://img.shields.io/badge/SQLAlchemy-2.0%20async-b45309?style=flat-square&labelColor=1e293b&logo=sqlalchemy&logoColor=ffffff" alt="SQLAlchemy 2.0" /></a>
  <a href="Dockerfile"><img src="https://img.shields.io/badge/Docker-non--root%20%7C%20read--only-0284c7?style=flat-square&labelColor=1e293b&logo=docker&logoColor=ffffff" alt="Docker" /></a>
  <a href="#интерфейс"><img src="https://img.shields.io/badge/PWA-offline--first-6d28d9?style=flat-square&labelColor=1e293b&logo=pwa&logoColor=ffffff" alt="PWA" /></a>
  <a href="https://github.com/kseniadmay/python-backend-academy/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/kseniadmay/python-backend-academy/ci.yml?branch=main&style=flat-square&label=CI&labelColor=1e293b&color=059669" alt="CI" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-475569?style=flat-square&labelColor=1e293b" alt="MIT License" /></a>
</p>

<p>
  <a href="#интерфейс">Интерфейс</a> ·
  <a href="#архитектура">Архитектура</a> ·
  <a href="#стек-и-инженерия">Стек</a> ·
  <a href="#api">API</a> ·
  <a href="#быстрый-старт">Запуск</a> ·
  <a href="#модули-курса">Курс</a>
</p>

<br />

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/dashboard_dark.png" />
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/readme/dashboard_light.png" />
  <img src="docs/assets/readme/dashboard_dark.png" alt="Дашборд Python Backend Academy" width="100%" />
</picture>

<sub>Дашборд платформы – темы «Вечерний Обсидиан» и «Утренний Шёлк» подстраиваются под системную тему GitHub автоматически.</sub>

</div>

<br />

## В цифрах

| Контент | Интерактив | Сборка и производительность | Качество кода |
| :--- | :--- | :--- | :--- |
| **246** конспектов в Markdown | **1 069** практических задач в браузере | **1.50 МБ** App Shell · `258 КБ` gzip | `ruff` · `mypy --strict` · `Biome` · `tsc` = **0** |
| **6 276** карточек FSRS/SRS | **295** колод + повторение конспектов | **128** ES-модулей · старт JS `122 КБ` gzip | **66** pytest бэкенда + **80** JS unit-тестов |
| **8** модулей · **49** тем · **134** навыка | **4** эшелона от старта до Middle | `CLS = 0` · `LCP < 1200 мс` · PWA | Playwright ESM/SW + a11y/CWV + E2E (**434** экрана) |

---

## Интерфейс

<table>
  <tr>
    <td width="50%" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/path_dark.png" />
        <source media="(prefers-color-scheme: light)" srcset="docs/assets/readme/path_light.png" />
        <img src="docs/assets/readme/path_dark.png" alt="Путь обучения" width="100%" />
      </picture>
      <p align="center"><strong>Путь обучения</strong><br /><sub>4 эшелона готовности, 49 тем, главы и рубежные зачёты</sub></p>
    </td>
    <td width="50%" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/cards_dark.png" />
        <source media="(prefers-color-scheme: light)" srcset="docs/assets/readme/cards_light.png" />
        <img src="docs/assets/readme/cards_dark.png" alt="Интервальное повторение SRS" width="100%" />
      </picture>
      <p align="center"><strong>Карточки SRS</strong><br /><sub>Чистый суточный поток FSRS/SRS, подсказка и 4-ступенчатая оценка</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/lesson_dark.png" />
        <source media="(prefers-color-scheme: light)" srcset="docs/assets/readme/lesson_light.png" />
        <img src="docs/assets/readme/lesson_dark.png" alt="Конспекты и сквозная цепь бусин" width="100%" />
      </picture>
      <p align="center"><strong>Сквозная цепь урока</strong><br /><sub>Конспект с кодом и схемами ➔ карточки ➔ практика ➔ рубежный зачёт</sub></p>
    </td>
    <td width="50%" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/ide_dark.png" />
        <source media="(prefers-color-scheme: light)" srcset="docs/assets/readme/ide_light.png" />
        <img src="docs/assets/readme/ide_dark.png" alt="Практика в Zen IDE с выполнением Python в браузере" width="100%" />
      </picture>
      <p align="center"><strong>Практика в Zen IDE</strong><br /><sub>Исполнение Python и автотесты в браузере (Brython 3.13 + Pyodide WASM)</sub></p>
    </td>
  </tr>
</table>

---

## Архитектура

```mermaid
flowchart TB
    subgraph SRC["Источники"]
        KB["knowledge_base/<br/>542 Markdown"]
        TASKS["data/content/<br/>1 069 задач"]
        SSOT["standards/src/<br/>128 ES + 10 CSS"]
    end

    BUILD["scripts/build.py · esbuild --splitting --minify"]

    subgraph CLIENT["Браузер · SPA + PWA"]
        SHELL["academy.html · 1.50 МБ + sw.js"]
        CHUNKS["Ленивые JS/JSON-чанки"]
        PY["Brython 3.13 + Pyodide WASM"]
        SHELL <--> CHUNKS
        SHELL <--> PY
    end

    subgraph BFF["FastAPI BFF · Docker"]
        API["ASGI Middleware · api/v1 ➔ services ➔ repos"]
        DB["SQLAlchemy 2.0 Async · SQLite WAL / PG"]
        API --> DB
    end

    KB --> BUILD
    TASKS --> BUILD
    SSOT --> BUILD
    BUILD --> SHELL
    BUILD -. "статика · ETag/304" .-> API
    SHELL <-->|"HTTPS · JSON · Sync"| API

    classDef srcNode fill:#1e293b,stroke:#475569,color:#f8fafc
    classDef buildNode fill:#065f46,stroke:#10b981,color:#ecfdf5
    classDef clientNode fill:#1e1b4b,stroke:#6366f1,color:#eef2ff
    classDef bffNode fill:#172554,stroke:#3b82f6,color:#eff6ff

    class KB,TASKS,SSOT srcNode
    class BUILD buildNode
    class SHELL,CHUNKS,PY clientNode
    class API,DB bffNode

    style SRC fill:transparent,stroke:#64748b,stroke-dasharray:4 4
    style CLIENT fill:transparent,stroke:#6366f1,stroke-dasharray:4 4
    style BFF fill:transparent,stroke:#3b82f6,stroke-dasharray:4 4
```

**Ключевые решения:**

- **Модульный SSOT и строгий DAG** – фронтенд разделён на 128 ES-модулей (`core -> domain -> ui -> views -> events -> root`) и 10 CSS-слоёв в `standards/src/` с побайтовой синхронизацией `standards/standards.html == academy.html`.
- **Чистый асинхронный BFF без заглушек** – сервер отвечает только за авторизацию, транзакционную синхронизацию прогресса, журнал ревизий, очередь замечаний и безопасную раздачу статики (`api -> services -> repositories -> db`).
- **Безопасное исполнение кода** – задачи запускаются локально в браузере через Brython + Pyodide WASM; серверного `exec()`-раннера в приложении нет.
- **ACID-синк с откатом ревизий** – SQLite работает в режиме `WAL` + `BEGIN IMMEDIATE` с авто-ротацией ревизий (SHA-256) и прозрачной поддержкой `postgresql+asyncpg://` через `DATABASE_URL`.

---

## Стек и инженерия

| Слой | Технологии и стандарты |
| :--- | :--- |
| **Backend** | Python 3.12, FastAPI 0.115+, Uvicorn, Pydantic v2 / `pydantic-settings`, SQLAlchemy 2.0 (`AsyncSession`), Alembic, `aiosqlite` (WAL + `BEGIN IMMEDIATE`, поддержка PostgreSQL), детерминированный `requirements.lock` с SHA-256 (`--require-hashes`) |
| **Безопасность BFF** | Только `scrypt`-хэш пароля, HMAC-SHA256 HttpOnly-cookie (`SITE_LOCK`), fail-fast валидация prod-конфига, CSRF (`Origin`/`Referer`/`Sec-Fetch-Site`), потоковый лимит тела `413`, token-bucket rate limiter, `CSP`/`HSTS`/`no-store`, allowlist-статика с RFC 9110 `ETag`/`304` |
| **Наблюдаемость** | Единые JSON-ошибки без стектрейсов, структурированные JSON-логи с `ContextVar(request_id)` и `duration_ms`, пробы `/healthz` и `/readyz` (БД + `alembic_version` + `manifest.json` + `academy.html`) |
| **Frontend** | Vanilla JS (128 ES-модулей, `<= 700 LOC`, старт JS `369.5 КБ` / `122.3 КБ` gzip), 10 CSS-слоёв без raw hex/rgba и статических inline `style`, `esbuild --splitting --minify`, PWA + Service Worker (`sw.js`) + PNG-иконки (`192`/`512` и `maskable`) |
| **Браузерный Python** | Ленивый Brython 3.13.0 с SRI (`< 50 мс`) + Pyodide 0.26.4 (WebAssembly fallback для CPython/SQLite) |
| **Инфраструктура** | Multi-stage [Dockerfile](Dockerfile) (`python:3.12-slim`, non-root `appuser`, `read_only: true`, `no-new-privileges`, `HEALTHCHECK`), [docker-compose.yml](docker-compose.yml) (`pids_limit`, `stop_grace_period`), GitHub Actions CI/CD с `pip-audit`, `Trivy` и горячим бэкапом SQLite |
| **Контроль качества** | `ruff` (`S`, `DTZ`, `RUF`), `mypy --strict` (Python 3.12, включая `backend/tests/`), `pytest` + `pytest-asyncio`, `tsc --checkJs` (`strictNullChecks`, `noImplicitAny`, `strictFunctionTypes`), `Biome`, `node --test`, Playwright (ESM/SW офлайн-старт + a11y/CWV + E2E) |

---

## API

В режиме `development` доступны Swagger UI (`/docs`) и ReDoc (`/redoc`); в `production` они отключены по умолчанию. Подробности сервера – в [backend/README.md](backend/README.md).

| Метод | Маршрут | Назначение | Доступ |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/login` | Вход администратора (`scrypt` + HttpOnly-cookie) | Public (rate-limited) |
| `POST` | `/api/v1/auth/logout` | Сброс cookie сессии | Session |
| `GET` | `/api/v1/auth/me` | Статус текущей сессии и флага `SITE_LOCK` | Public |
| `GET` | `/api/v1/private/profile` | Приватный профиль пользователя | Admin cookie |
| `GET` | `/api/v1/sync` | Получение актуального состояния прогресса | Admin cookie / Bearer |
| `POST` | `/api/v1/sync` | ACID-слияние и сохранение прогресса (`409` при конфликте) | Admin cookie / Bearer |
| `GET` | `/api/v1/sync/revisions` | Постраничный журнал ревизий с SHA-256 | Admin cookie |
| `POST` | `/api/v1/sync/revisions/{id}/restore` | Откат состояния прогресса к выбранной ревизии | Admin cookie |
| `GET` `POST` `DELETE` | `/api/v1/feedback`, `/api/v1/feedback/{id}` | Очередь замечаний и удаление обработанных записей | Auth / Admin cookie |
| `GET` | `/healthz`, `/readyz` | Liveness и честная readiness-проба (БД, Alembic, manifest, SPA) | Public |

<sub>Совместимые клиентские маршруты (`/api/sync`, `/api/bug-report`, `/api/ping`) поддерживаются через `backend/app/api/legacy_compat.py`.</sub>

---

## Быстрый старт

### Через Docker Compose

```bash
git clone https://github.com/kseniadmay/python-backend-academy.git
cd python-backend-academy
cp .env.example .env
docker compose up -d --build
```

Приложение поднимается на `http://127.0.0.1:8765/#/` с автоматическим применением миграций Alembic. Продакшен-настройка VPS с `scrypt`-хэшем и reverse proxy описана в [deploy/README.md](deploy/README.md).

### Локально (разработка)

```bash
python -m venv .venv
source .venv/bin/activate                 # Windows: .venv\Scripts\activate
pip install -r backend/requirements-dev.txt
npm install

# Опционально: сгенерировать scrypt-хэш для ADMIN_PASSWORD_HASH в .env
python -m backend.app.core.security hash-password

# Запуск FastAPI на http://127.0.0.1:8080/#/
python -m backend.run
```

На Windows также доступны ярлыки `.\start_fastapi.cmd` и `.\start_mobile.cmd`.

---

## Модули курса

| # | Модуль | Ключевые темы |
| :-: | :--- | :--- |
| `0` | **Карьера и портфолио** | Техническое резюме, оформление репозиториев, самопитч и метод STAR |
| `1` | **Python Core** | Модель памяти, структуры данных, итераторы, ООП, типизация, `asyncio`, `pytest` |
| `2` | **Web и протоколы** | HTTP/HTTPS, WebSockets, сокеты, REST API, безопасность OWASP |
| `3` | **Бэкенд и API** | FastAPI, Pydantic v2, аутентификация/JWT, слоистый API, Django/DRF/Flask |
| `4` | **Алгоритмы** | Big-O, поиск, структуры данных, деревья, графы, динамическое программирование |
| `5` | **Базы данных** | PostgreSQL, транзакции, индексы, SQLAlchemy 2.0, Redis |
| `6` | **Архитектура** | SOLID, Clean/DDD, паттерны GoF, System Design |
| `7` | **Инфраструктура** | Git, Linux, Docker, CI/CD, очереди сообщений, наблюдаемость |

---

## Справочник разработчика

<details>
<summary><strong>Команды сборки, линтинга и тестирования</strong></summary>

<br />

```bash
# Сборка SPA: тонкий App Shell + ленивые чанки + обновление sw.js
python scripts/build.py
python scripts/build.py --dev          # без минификации
python scripts/build.py --standalone   # один автономный HTML-файл

# Бэкенд: линт (включая S, DTZ, RUF), строгие типы (Python 3.12) и 66 pytest-тестов
python -m ruff check backend/ scripts/
python -m mypy --strict backend/app/ backend/run.py backend/tests/
npm run test:backend

# Фронтенд: strictNullChecks/noImplicitAny/strictFunctionTypes, Biome, 80 unit-тестов и статические гейты CSS/JS
npm run typecheck
npm run lint
npm run test:unit
python scripts/visual_precommit_check.py

# Сквозная верификация, ESM/SW офлайн-старт, a11y/CWV, E2E и аудит учебного контента
python verify_all.py --quick
npm run test:offline
npm run test:a11y
npm run test:e2e:full
python scripts/audit_content_acceptance.py --tier all --strict
```

</details>

<details>
<summary><strong>Структура репозитория</strong></summary>

<br />

```text
python-backend-academy/
├── backend/                  # Асинхронный FastAPI BFF (Python 3.12, SQLAlchemy 2.0, Alembic)
│   ├── alembic/              # Async-миграции схемы БД (0001_initial_schema)
│   ├── app/
│   │   ├── api/              # Роутеры v1 (health, auth, sync, feedback), deps.py, legacy_compat.py
│   │   ├── core/             # config, logging_config, errors, middleware, security, rate_limit, static_serving
│   │   ├── db/               # base, models, session (WAL + BEGIN IMMEDIATE), migrations, legacy_import
│   │   ├── repositories/     # SyncRepository, FeedbackRepository
│   │   ├── schemas/          # Pydantic v2 схемы и DTO
│   │   ├── services/         # SyncService, sync_merge, FeedbackService
│   │   ├── templates/        # login.html
│   │   └── main.py           # Фабрика create_app() и lifespan
│   ├── tests/                # 66 pytest-тестов (БД, миграции, конкурентность, безопасность, API)
│   └── alembic.ini / README.md / requirements.txt / requirements-dev.txt / requirements.lock / run.py
├── standards/                # Канонический эталон (standards.html) и модульный SSOT
│   └── src/                  # app/ (128 ES-модулей + types.d.ts), styles/ (10 слоёв), data/, template
├── data/content/             # Контент курса и ленивые чанки (tracks/, chunks/, tasks/)
├── knowledge_base/           # 542 Markdown-файла (246 конспектов, 295 колод, 6 276 карточек)
├── docs/assets/readme/       # Парные Dark/Light витринные скриншоты для README
├── scripts/                  # Конвейер сборки (build.py, assemble_standards.py) и аудита
├── tests/                    # Модульные (tests/unit/), a11y/CWV, E2E и регрессионные JS-стражи
├── deploy/                   # docker-entrypoint.sh и инструкция продакшен-деплоя (README.md)
├── Dockerfile                # Multi-stage образ (python:3.12-slim, non-root, HEALTHCHECK)
├── docker-compose.yml        # Базовая Docker Compose конфигурация (read_only, лимиты, ротация логов)
├── docker-compose.vps.yml    # Продакшен-override для reverse proxy на VPS
├── academy.html              # Тонкий App Shell SPA (побайтово равен standards/standards.html)
├── sw.js / manifest.json     # Service Worker, метаданные и PNG-иконки PWA (192/512 + maskable)
├── pyproject.toml            # Конфигурация ruff (S, DTZ, RUF), mypy --strict (Python 3.12) и pytest
├── jsconfig.json / biome.json / package.json
├── .env.example              # Шаблон переменных окружения
├── DESIGN.md                 # Единый канон стиля, дизайна и визуала (SSOT)
└── README.md                 # Документация проекта
```

</details>

---

**Документация:** [Серверное ядро](backend/README.md) · [Продакшен-деплой](deploy/README.md) · [Дизайн-система](DESIGN.md) · [Лицензия MIT](LICENSE)
