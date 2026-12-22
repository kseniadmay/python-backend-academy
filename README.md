<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="icon-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="icon-light.svg" />
  <img src="icon-dark.svg" alt="Python Backend Academy" width="88" height="88" />
</picture>

<h1>Python Backend Academy</h1>

<p>
  <strong>Личная EdTech-платформа подготовки по Python Backend</strong><br />
  Модульное offline-first SPA + PWA с исполнением Python в браузере, базой знаний в Markdown и асинхронным FastAPI BFF в Docker.
</p>

<p>
  <a href="https://www.python.org/"><img src="https://img.shields.io/badge/Python-3.12-0d1016?style=flat-square&logo=python&logoColor=34d399" alt="Python 3.12" /></a>
  <a href="https://fastapi.tiangolo.com/"><img src="https://img.shields.io/badge/FastAPI-0.115+-0d1016?style=flat-square&logo=fastapi&logoColor=10b981" alt="FastAPI" /></a>
  <a href="https://www.sqlalchemy.org/"><img src="https://img.shields.io/badge/SQLAlchemy-2.0%20async-0d1016?style=flat-square&logo=sqlalchemy&logoColor=f59e0b" alt="SQLAlchemy 2.0" /></a>
  <a href="Dockerfile"><img src="https://img.shields.io/badge/Docker-non--root%20%7C%20read--only-0d1016?style=flat-square&logo=docker&logoColor=38bdf8" alt="Docker" /></a>
  <a href="#интерфейс"><img src="https://img.shields.io/badge/PWA-offline--first-0d1016?style=flat-square&logo=pwa&logoColor=a78bfa" alt="PWA" /></a>
  <a href="https://github.com/kseniadmay/python-backend-academy/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/kseniadmay/python-backend-academy/ci.yml?branch=main&style=flat-square&label=CI&color=059669" alt="CI" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-0d1016?style=flat-square&color=334155" alt="MIT License" /></a>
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
  <source media="(prefers-color-scheme: dark)" srcset="scripts/visual_baselines/dashboard_desktop.png" />
  <source media="(prefers-color-scheme: light)" srcset="scripts/visual_baselines/dashboard_light_desktop.png" />
  <img src="scripts/visual_baselines/dashboard_desktop.png" alt="Дашборд Python Backend Academy" width="100%" />
</picture>

<sub>Дашборд платформы – темы «Вечерний Обсидиан» и «Утренний Шёлк» подстраиваются под системную тему GitHub автоматически.</sub>

</div>

<br />

## В цифрах

| Контент | Интерактив | Сборка и производительность | Качество кода |
| :--- | :--- | :--- | :--- |
| **246** конспектов в Markdown | **1 069** практических задач в браузере | **1.46 МБ** App Shell (`257 КБ` gzip) | `ruff` (с `S`) · `mypy` py312 · `Biome` · `tsc` = **0** |
| **6 276** карточек FSRS/SRS | **295** колод + повторение конспектов | **116** ES-модулей со строгим DAG | **27** pytest бэкенда + **27** JS unit-тестов |
| **8** модулей · **49** тем · **134** навыка | **4** эшелона от старта до Middle | `CLS = 0` · `LCP < 1200 мс` · PWA | Playwright a11y/CWV + E2E (**434** экрана) |

---

## Интерфейс

<table>
  <tr>
    <td width="50%" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="scripts/visual_baselines/path_game_seed_desktop.png" />
        <source media="(prefers-color-scheme: light)" srcset="scripts/visual_baselines/path_game_light_desktop.png" />
        <img src="scripts/visual_baselines/path_game_seed_desktop.png" alt="Путь обучения" width="100%" />
      </picture>
      <p align="center"><strong>Путь обучения</strong><br /><sub>4 эшелона готовности, 49 тем, главы и рубежные зачёты</sub></p>
    </td>
    <td width="50%" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="scripts/visual_baselines/cards_hub_revealed_desktop.png" />
        <source media="(prefers-color-scheme: light)" srcset="scripts/visual_baselines/cards_hub_light_revealed_desktop.png" />
        <img src="scripts/visual_baselines/cards_hub_revealed_desktop.png" alt="Интервальное повторение SRS" width="100%" />
      </picture>
      <p align="center"><strong>Карточки SRS</strong><br /><sub>Чистый суточный поток FSRS/SRS, подсказка и 4-ступенчатая оценка</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="scripts/visual_baselines/skill_python_1_1_1_desktop.png" alt="Конспекты и сквозная цепь бусин" width="100%" />
      <p align="center"><strong>Сквозная цепь урока</strong><br /><sub>Конспект ➔ карточки ➔ практика в Zen IDE ➔ рубежный зачёт</sub></p>
    </td>
    <td width="50%" valign="top">
      <img src="scripts/visual_baselines/sandbox_desktop.png" alt="Песочница Python в браузере" width="100%" />
      <p align="center"><strong>Python прямо в браузере</strong><br /><sub>Brython 3.13 (&lt; 50 мс) + Pyodide WASM fallback без серверного exec()</sub></p>
    </td>
  </tr>
</table>

---

## Архитектура

```mermaid
flowchart TB
    subgraph SRC["Источники контента и UI"]
        KB["knowledge_base/ · 542 Markdown-файла"]
        TASKS["data/content/ · 1 069 задач"]
        SSOT["standards/src/ · 116 ES-модулей + 10 CSS-слоёв"]
    end

    BUILD["scripts/build.py · esbuild --splitting --minify"]

    subgraph CLIENT["Браузер · Offline-First SPA и PWA"]
        SHELL["academy.html · App Shell 1.46 МБ + sw.js"]
        CHUNKS["Ленивые JS/JSON-чанки треков и задач"]
        PY["Brython 3.13 + Pyodide 0.26 WASM"]
    end

    subgraph BFF["FastAPI BFF · Docker · Python 3.12"]
        MW["ASGI Middleware · CSP · CSRF · Rate Limit · 413 · request_id"]
        LAYERS["api/v1 ➔ services ➔ repositories"]
        DB["SQLAlchemy 2.0 Async + Alembic · SQLite WAL / PostgreSQL"]
    end

    KB --> BUILD
    TASKS --> BUILD
    SSOT --> BUILD
    BUILD --> SHELL
    BUILD --> CHUNKS
    SHELL <--> PY
    SHELL <--> CHUNKS
    SHELL <-->|"HTTPS · JSON · ETag/304"| MW
    MW --> LAYERS --> DB
```

**Ключевые решения:**

- **Модульный SSOT и строгий DAG** – фронтенд разделён на 116 ES-модулей (`core -> domain -> ui -> views -> events -> root`) и 10 CSS-слоёв в `standards/src/` с побайтовой синхронизацией `standards/standards.html == academy.html`.
- **Чистый асинхронный BFF без заглушек** – сервер отвечает только за авторизацию, транзакционную синхронизацию прогресса, журнал ревизий, очередь замечаний и безопасную раздачу статики (`api -> services -> repositories -> db`).
- **Безопасное исполнение кода** – задачи запускаются локально в браузере через Brython + Pyodide WASM; серверного `exec()`-раннера в приложении нет.
- **ACID-синк с откатом ревизий** – SQLite работает в режиме `WAL` + `BEGIN IMMEDIATE` с авто-ротацией ревизий (SHA-256) и прозрачной поддержкой `postgresql+asyncpg://` через `DATABASE_URL`.

---

## Стек и инженерия

| Слой | Технологии и стандарты |
| :--- | :--- |
| **Backend** | Python 3.12, FastAPI 0.115+, Uvicorn, Pydantic v2 / `pydantic-settings`, SQLAlchemy 2.0 (`AsyncSession`), Alembic, `aiosqlite` (WAL + `BEGIN IMMEDIATE`, поддержка PostgreSQL) |
| **Безопасность BFF** | Только `scrypt`-хэш пароля, HMAC-SHA256 HttpOnly-cookie (`SITE_LOCK`), fail-fast валидация prod-конфига, CSRF (`Origin`/`Referer`/`Sec-Fetch-Site`), потоковый лимит тела `413`, token-bucket rate limiter, `CSP`/`HSTS`/`no-store`, allowlist-статика с RFC 9110 `ETag`/`304` |
| **Наблюдаемость** | Единые JSON-ошибки без стектрейсов, структурированные JSON-логи с `ContextVar(request_id)` и `duration_ms`, пробы `/healthz` и `/readyz` (БД + `alembic_version` + `manifest.json` + `academy.html`) |
| **Frontend** | Vanilla JS (116 ES-модулей, `<= 700 LOC`), 10 CSS-слоёв без raw hex/rgba и статических inline `style`, `esbuild --splitting --minify`, PWA + Service Worker (`sw.js`) |
| **Браузерный Python** | Brython 3.13.0 (`< 50 мс`) + Pyodide 0.26.4 (WebAssembly fallback для CPython/SQLite) |
| **Инфраструктура** | Multi-stage [Dockerfile](Dockerfile) (`python:3.12-slim`, non-root `appuser`, `read_only: true`, `no-new-privileges`, `HEALTHCHECK`), [docker-compose.yml](docker-compose.yml), GitHub Actions CI/CD с горячим бэкапом SQLite |
| **Контроль качества** | `ruff` (включая `S`), `mypy` (Python 3.12), `pytest` + `pytest-asyncio`, `tsc --checkJs` (`strictNullChecks`), `Biome`, `node --test`, Playwright (a11y/CWV + E2E) |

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
| `GET` / `POST` / `DELETE` | `/api/v1/feedback`, `/api/v1/feedback/{id}` | Очередь замечаний и удаление обработанных записей | Auth / Admin cookie |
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

# Бэкенд: линт (включая security-правила S), типы (Python 3.12) и 27 pytest-тестов
python -m ruff check backend/ scripts/
python -m mypy backend/app/
npm run test:backend

# Фронтенд: strictNullChecks, Biome, 27 unit-тестов и статические гейты CSS/JS
npm run typecheck
npm run lint
npm run test:unit
python scripts/visual_precommit_check.py

# Сквозная верификация, a11y/CWV, E2E и аудит учебного контента
python verify_all.py --quick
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
│   ├── tests/                # 27 pytest-тестов (БД, миграции, конкурентность, безопасность, API)
│   └── alembic.ini / README.md / requirements.txt / requirements-dev.txt / run.py
├── standards/                # Канонический эталон (standards.html) и модульный SSOT
│   └── src/                  # app/ (116 ES-модулей + types.d.ts), styles/ (10 слоёв), data/, template
├── data/content/             # Контент курса и ленивые чанки (tracks/, chunks/, tasks/)
├── knowledge_base/           # 542 Markdown-файла (246 конспектов, 295 колод, 6 276 карточек)
├── scripts/                  # Конвейер сборки (build.py, assemble_standards.py) и аудита
├── tests/                    # Модульные (tests/unit/), a11y/CWV, E2E и регрессионные JS-стражи
├── deploy/                   # docker-entrypoint.sh и инструкция продакшен-деплоя (README.md)
├── Dockerfile                # Multi-stage образ (python:3.12-slim, non-root, HEALTHCHECK)
├── docker-compose.yml        # Базовая Docker Compose конфигурация (read_only, лимиты, ротация логов)
├── docker-compose.vps.yml    # Продакшен-override для reverse proxy на VPS
├── academy.html              # Тонкий App Shell SPA (побайтово равен standards/standards.html)
├── sw.js / manifest.json     # Service Worker и метаданные PWA
├── pyproject.toml            # Конфигурация ruff (с правилами S), mypy (Python 3.12) и pytest
├── jsconfig.json / biome.json / package.json
├── .env.example              # Шаблон переменных окружения
├── DESIGN.md                 # Единый канон стиля, дизайна и визуала (SSOT)
└── README.md                 # Документация проекта
```

</details>

---

**Документация:** [Серверное ядро (`backend/README.md`)](backend/README.md) · [Продакшен-деплой (`deploy/README.md`)](deploy/README.md) · [Дизайн-система (`DESIGN.md`)](DESIGN.md) · [Лицензия (`MIT`)](LICENSE)
