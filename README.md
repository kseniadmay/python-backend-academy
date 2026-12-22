# PYTHON BACKEND ACADEMY

[![Python 3.10+](https://img.shields.io/badge/Python-3.10+-blue)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688)](https://fastapi.tiangolo.com/)
[![PWA: offline-ready](https://img.shields.io/badge/PWA-offline--ready-brightgreen)](#возможности)
[![CI](https://github.com/kseniadmay/python-backend-academy/actions/workflows/ci.yml/badge.svg)](https://github.com/kseniadmay/python-backend-academy/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow)](LICENSE)

Личная EdTech-платформа и система управления знаниями и практикой по Python Backend.
Проект объединяет клиентское SPA (модульный ES-фронтенд + PWA), базу знаний в Markdown и единый сервер на FastAPI.
Поддерживает автономную работу в браузере, интервальное повторение карточек (FSRS/SRS), встроенную практику Python без бэкенда и развёртывание на VPS.

## Стек технологий

- **Backend:** Python 3.10+ (проверено на 3.10 в проде и 3.13 в CI), FastAPI 0.115+, Uvicorn, Pydantic v2 / `pydantic-settings`, SQLite
- **Frontend:** Vanilla JavaScript (116 ES-модулей со строгим DAG), HTML5, CSS3 (10 слоёв дизайн-токенов), `esbuild --splitting --minify`, PWA + Service Worker
- **Браузерный Python-рантайм:** Brython 3.13.0 (мгновенный старт `< 50 мс`) + Pyodide 0.26.4 (WebAssembly fallback для CPython/SQLite)
- **Качество и тесты:** `ruff`, `mypy`, `unittest` (55 тестов бэкенда), TypeScript `tsc --checkJs` (`strictNullChecks`), `Biome`, `node --test` (27 модульных тестов), Playwright (a11y/CWV + E2E)

## Возможности

### Основные функции

- **Практика в Zen IDE**: 1 069 задач с автотестами, 4-уровневыми подсказками Сократа и шпаргалками  
  _Реализация:_ Brython + Pyodide WASM в браузере (или локальный dev-раннер `CodeRunnerService`)

- **Конспекты и теория**: 246 структурированных конспектов по 8 модулям курса (49 юнитов, 134 навыка, 4 эшелона готовности)  
  _Реализация:_ база в Markdown (`knowledge_base/`) и модульный SSOT `standards/src/`, сборка через `python scripts/build.py`

- **Интервальное повторение**: 295 колод / 6 276 карточек с чистым суточным потоком (Daily Due Stream) и повторением конспектов  
  _Реализация:_ алгоритмы FSRS/SRS и сохранение прогресса на клиенте (`localStorage`) с кросс-девайс синхронизацией

- **Симулятор собеседований**: лайв-кодинг и разбор сценариев с подсказками и проверкой решений  
  _Реализация:_ маршруты `/api/v1/mock/*` и клиентские сценарии SPA (`#/mock`)

### Системные возможности

- **Тонкий App Shell + ленивые чанки**: `academy.html` (`1.46 МБ`, `257 КБ` gzip) с ленивой подгрузкой треков (`data/content/tracks/`), JSON-чанков (`data/content/chunks/`) и задач (`data/content/tasks/`) + автономная сборка одним файлом `--standalone`
- **REST API, безопасность и наблюдаемость**: FastAPI + Pydantic v2, `Content-Security-Policy`, `SITE_LOCK`, token-bucket rate limiter, `ETag`/`304`, пробы `/healthz` и `/readyz` (проверка SQLite и `manifest.json`)
- **Автономная работа (PWA)**: Service Worker (`sw.js`) с автообновляемым списком чанков и `manifest.json`

## Установка и запуск

### 1. Клонирование репозитория

```bash
git clone https://github.com/kseniadmay/python-backend-academy.git
cd python-backend-academy
```

### 2. Создание и активация виртуального окружения

```bash
python -m venv .venv
.venv\Scripts\activate      # Windows
source .venv/bin/activate   # Linux/macOS
```

### 3. Установка зависимостей

```bash
# Зависимости сервера
pip install -r backend/requirements.txt

# Зависимости разработки и тестов (ruff, mypy, httpx, pytest)
pip install -r backend/requirements-dev.txt

# Инструменты сборки и проверки фронтенда (esbuild, TypeScript, Biome)
npm install
```

### 4. Настройка переменных окружения (опционально)

```bash
cp .env.example .env
```

Для локального запуска настройки по умолчанию уже готовы.

### 5. Запуск сервера (FastAPI)

```bash
python -m backend.run
# или
npm start
```

На Windows также доступны ярлыки `.\start_fastapi.cmd` и `.\start_mobile.cmd` (оба запускают FastAPI-сервер).

> **Важно про безопасность:** встроенный `CodeRunnerService` (`/api/v1/practice/run` и `/api/v1/mock/evaluate`) – это строго локальный dev-инструмент на базе `exec()` без изолированной песочницы. В публичном окружении отключайте его через `ALLOW_CODE_RUNNER=false` (в браузере задачи выполняются через Brython/Pyodide).

### Сборка SPA и автономный режим

```bash
# Основная сборка: тонкий App Shell + ленивые JS/JSON чанки + обновление sw.js
python scripts/build.py

# Сборка для отладки без минификации
python scripts/build.py --dev

# Автономная офлайн-сборка одним самодостаточным файлом academy.html
python scripts/build.py --standalone
```

## Документация API

После запуска сервера доступны:

- **Веб-интерфейс платформы**: `/`
- **Swagger UI**: `/docs`
- **ReDoc**: `/redoc`
- **Liveness / Readiness Probes**: `/healthz`, `/readyz` (`/api/v1/health`, `/api/v1/health/ready`)

## Модули курса

0. **Карьера и портфолио** – структура технического резюме, оформление проектов на GitHub, презентация решений и метод STAR.
1. **Python Core** – модель памяти, структуры данных, итераторы, ООП, типизация, `asyncio`, `pytest`.
2. **Web и протоколы** – HTTP/HTTPS, WebSockets, сокеты, REST API, безопасность OWASP.
3. **Бэкенд и API** – FastAPI, Pydantic v2, аутентификация/JWT, слоистый API, Django/DRF/Flask.
4. **Алгоритмы** – оценка сложности Big-O, поиск, структуры данных, деревья, графы, DP.
5. **Базы данных** – PostgreSQL, транзакции, индексы, SQLAlchemy 2.0, Redis.
6. **Архитектура** – принципы SOLID, Clean/DDD, паттерны GoF, System Design.
7. **Инфраструктура** – Git, Linux, Docker, CI/CD, очереди, наблюдаемость.

## Основные эндпоинты API

### Контент и навигация

`GET /api/v1/content/summary` – сводка по материалам курса  
`GET /api/v1/content/modules` – список модулей и тем  
`GET /api/v1/content/tasks` – список практических задач  
`GET /api/v1/content/search` – поиск по базе знаний  
`GET /api/v1/path/overview` – обзор учебного маршрута по эшелонам

### Интервальное повторение и конспекты

`GET /api/v1/srs/due` – карточки к повторению на сегодня  
`POST /api/v1/srs/rate` – оценка карточки и пересчёт интервала  
`GET /api/v1/notes/due` – конспекты к повторению  
`POST /api/v1/notes/progress` – сохранение прогресса чтения конспекта

### Практика, синхронизация и эксплуатация

`POST /api/v1/practice/run` – локальный запуск решения задачи (`ALLOW_CODE_RUNNER=true`)  
`POST /api/v1/mock/evaluate` – проверка решения в симуляторе собеседования  
`GET /api/v1/sync` – получение сохранённого прогресса  
`POST /api/v1/sync` – отправка локального прогресса на сервер  
`GET /healthz` – проверка жизнеспособности процесса  
`GET /readyz` – проверка готовности (SQLite + `data/content/tracks/manifest.json`)

## Тестирование и проверки качества

```bash
# Бэкенд: линт, типы (Python 3.10) и 55 unit-тестов
python -m ruff check backend/ scripts/
python -m mypy backend/app/
npm run test:backend

# Сборка SPA и быстрая верификация базы знаний, синтаксиса и эталона (Invariant 0)
python scripts/build.py
python verify_all.py --quick

# Фронтенд: строгий typecheck (strictNullChecks), Biome, 27 unit-тестов и CSS/JS-гейты
npm run typecheck
npm run lint
npm run test:unit
python scripts/visual_precommit_check.py

# Аудит доступности (a11y/CWV), полный E2E-обход и аудит учебного контента
npm run test:a11y
npm run test:e2e:full
python scripts/audit_content_acceptance.py --tier all --strict
```

## Ключевые решения

- **Модульный SSOT и строгий DAG** – фронтенд разбит на 116 ES-модулей (`core -> domain -> ui -> views -> events -> root`) и 10 CSS-слоёв в `standards/src/`, собираемых через `esbuild --splitting --minify` с побайтовой синхронизацией `standards/standards.html == academy.html`.
- **Двухконтурный браузерный Python** – задачи исполняются локально в браузере (Brython 3.13.0 + авто-fallback на Pyodide 0.26.4 WASM) с сохранением `Content-Security-Policy`.
- **Офлайн-first и кросс-девайс синк** – Service Worker прекэширует все треки и чанки, а состояние прогресса и FSRS/SRS синхронизируется с FastAPI.

## Архитектура

```text
┌───────────────────┐      ┌──────────────────────┐
│  knowledge_base/  │      │     data/content/    │
│  (542 .md файла)  │      │ (1069 задач, чанки)  │
└─────────┬─────────┘      └──────────┬───────────┘
          │                           │
          └─────────────┬─────────────┘
                        ▼ python scripts/build.py (esbuild --splitting)
┌──────────────────────────────────────────────────────────┐
│              МОДУЛЬНЫЙ SSOT (standards/src/)             │
│  app/ (116 ES-модулей) + styles/ (10 слоёв) + data/      │
└───────────────────────┬──────────────────────────────────┘
                        ▼ standards.html == academy.html + chunks + sw.js
┌──────────────────────────────────────────────────────────┐
│            ТОНКИЙ APP SHELL & PWA В БРАУЗЕРЕ             │
│  academy.html + tracks/chunks + Brython + Pyodide WASM   │
└───────────────────────┬──────────────────────────────────┘
                        │ HTTP / JSON (/api/v1/*, CSP, ETag, Rate Limit)
                        ▼
┌──────────────────────────────────────────────────────────┐
│                     FastAPI BACKEND                      │
│   api/v1 -> schemas -> services -> SQLite / JSON data    │
└──────────────────────────────────────────────────────────┘
```

## Структура проекта

```text
python-backend-academy/
├── backend/                  # Единый сервер FastAPI (Python 3.10+, ruff=0, mypy=0)
│   ├── app/
│   │   ├── api/              # Роутеры v1 (/api/v1/*), /healthz, /readyz и legacy_compat
│   │   ├── core/             # Настройки, CSP/SITE_LOCK middleware, rate_limit, static_serving
│   │   ├── schemas/          # Pydantic v2 схемы и DTO
│   │   ├── services/         # Бизнес-логика (Content, Sync, SRS, Notes, CodeRunner)
│   │   └── main.py           # Инициализация FastAPI
│   ├── tests/                # 55 unit-тестов бэкенда
│   ├── requirements.txt      # Runtime-зависимости сервера
│   ├── requirements-dev.txt  # Зависимости разработки и тестов
│   └── run.py                # Точка входа uvicorn
├── standards/                # Канонический эталон (standards.html) и модульный SSOT
│   └── src/                  # app/ (116 ES-модулей + types.d.ts), styles/ (10 слоёв), data/, template
├── data/content/             # Контент курса и ленивые чанки (tracks/, chunks/, tasks/)
├── knowledge_base/           # 542 Markdown-файла (246 конспектов, 295 колод, 6 276 карточек)
├── scripts/                  # Конвейер сборки (build.py, assemble_standards.py) и аудита
├── tests/                    # Модульные (tests/unit/), a11y/CWV, E2E и регрессионные JS-стражи
├── deploy/                   # Конфигурация systemd для VPS (academy_fastapi.service)
├── docs/                     # Архитектурные спецификации и журналы решений
├── academy.html              # Тонкий App Shell SPA (побайтово равен standards/standards.html)
├── index.html                # Стартовый шлюз PWA
├── sw.js                     # Service Worker для офлайн-режима (автообновляется сборщиком)
├── manifest.json             # Метаданные PWA
├── verify_all.py             # Сквозная проверка базы знаний, JS и эталона
├── pyproject.toml            # Конфигурация ruff и mypy (Python 3.10)
├── jsconfig.json / biome.json / package.json
├── .env.example              # Шаблон переменных окружения
├── DESIGN.md                 # Единый канон стиля, дизайна и визуала (SSOT)
├── PROJECT_CONTEXT.md        # Канон архитектуры, сборки, маршрутизации и контента (SSOT)
└── README.md                 # Документация проекта
```

## Лицензия

MIT License
