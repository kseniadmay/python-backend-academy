# PYTHON BACKEND ACADEMY

[![Python 3.13](https://img.shields.io/badge/Python-3.13-blue)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688)](https://fastapi.tiangolo.com/)
[![PWA: offline-ready](https://img.shields.io/badge/PWA-offline--ready-brightgreen)](#возможности)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow)](LICENSE)

Интерактивный тренажёр для системной подготовки к собеседованиям на позицию Python Backend-разработчика.  
Проект объединяет клиентское SPA (HTML/JS/PWA), базу знаний в Markdown и локальный сервер на FastAPI.  
Поддерживает автономную работу в браузере, интервальное повторение карточек и проверку Python-задач в реальном времени.

## Стек технологий

- Python 3.13
- FastAPI 0.115+ / Uvicorn
- Pydantic v2 / pydantic-settings
- Vanilla JavaScript / HTML5 / CSS3 (PWA, Service Worker)
- Brython (исполнение Python-кода в браузере)
- Markdown / JSON (база знаний и файловое хранилище прогресса)
- `unittest` / Node.js (автотесты бэкенда, БД и JS-инвариантов)

## Возможности

### Основные функции

- **Практика в Zen IDE**: 1069 задач с автотестами, наводящими подсказками и `noteRefs` (149 `noteRefs` по всем 7 чанкам, 1 069/1 069 объяснений, 10 междисциплинарных вкладок шпаргалок с SRS-подъёмом только реально открытых вкладок)  
_Реализация:_ Brython в браузере или локальный FastAPI-раннер (`CodeRunnerService`)

- **Конспекты и теория**: 246 структурированных конспектов (1 239 атомарных шагов, 6 028 чанков, в среднем 4.87/шаг, 100% покрытие карточками) по 8 модулям курса (49 юнитов, 134 навыка, 4 эшелона готовности)  
_Реализация:_ исходники в Markdown (`knowledge_base/`) и модульный SSOT `standards/src/` (9 файлов в `app/`, 9 в `data/`, 9 в `styles/`, `template.html`, `head.js`, `tail.js`), сборка через `scripts/assemble_standards.py` и `scripts/build.py`

- **Интервальное повторение**: 295 колод и 6 276 карточек (6 527 публичных, 13 556 полей, 1 492 290 символов, 0 дефектов) с графиком повторения прочитанных конспектов  
_Реализация:_ алгоритмы SuperMemo-2 / FSRS и сохранение прогресса на клиенте и сервере

- **Тренажёр собеседований**: пошаговый разбор задач с подсказками и проверкой решений  
_Реализация:_ эндпоинты `/api/v1/mock/*` и клиентские сценарии SPA

### Системные возможности

- **REST API и синхронизация**: выдача контента, прогресса, черновиков и перенос состояния между устройствами  
_Реализация:_ FastAPI + Pydantic v2 + Swagger/ReDoc

- **Автономная работа (PWA)**: запуск прямо из файла `academy.html` и работа без сети  
_Реализация:_ Service Worker (`sw.js`) и `manifest.json`

## Модули курса

0. **Карьера и HR** – ATS-резюме, витрина GitHub, самопрезентация, метод STAR, HR-скрининг и торг по офферу.
1. **Python Core** – модель памяти, структуры данных, итераторы, ООП, типизация.
2. **Web и протоколы** – HTTP/HTTPS, WebSockets, сокеты, REST API.
3. **Бэкенд и API** – FastAPI, Django, `asyncio`, Pydantic.
4. **Алгоритмы** – оценка сложности Big-O, поиск, структуры данных, графы.
5. **Базы данных** – PostgreSQL, транзакции, индексы, SQLAlchemy ORM.
6. **Архитектура** – принципы SOLID, слоистое разделение ответственности, паттерны проектирования.
7. **Инфраструктура** – Docker, CI/CD, Celery, Redis.

## Endpoints

### Контент и навигация

`GET /api/v1/content/summary` – сводка по материалам курса  
`GET /api/v1/content/modules` – список модулей и тем  
`GET /api/v1/content/tasks` – список практических задач  
`GET /api/v1/content/search` – поиск по базе знаний  
`GET /api/v1/path/overview` – обзор пути обучения по эшелонам  

### Интервальное повторение и конспекты

`GET /api/v1/srs/due` – карточки к повторению на сегодня  
`POST /api/v1/srs/rate` – оценка карточки и пересчёт интервала  
`GET /api/v1/notes/due` – конспекты к повторению  
`POST /api/v1/notes/progress` – сохранение прогресса чтения конспекта  

### Практика, синхронизация и состояние

`POST /api/v1/practice/run` – локальный запуск решения задачи  
`POST /api/v1/mock/evaluate` – проверка решения в режиме собеседования  
`GET /api/v1/sync` – получение сохранённого прогресса  
`POST /api/v1/sync` – отправка локального прогресса на сервер  
`GET /api/v1/health` – проверка доступности сервиса  

## Установка и запуск

### 1. Клонирование репозитория

```bash
# Получите исходный код проекта и перейдите в его корень.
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
# Зависимости для запуска сервера
pip install -r backend/requirements.txt

# Зависимости для разработки и запуска тестов (включая httpx и pytest)
pip install -r backend/requirements-dev.txt
```

### 4. Настройка переменных окружения (опционально)

```bash
cp .env.example .env
```

Для локального запуска настройки по умолчанию уже готовы.

### 5. Запуск сервера (FastAPI)

```bash
python -m backend.run
```

На Windows также доступен скрипт `.\start_fastapi.cmd`.

> **Важно про безопасность:** встроенный `CodeRunnerService` (`/api/v1/practice/run` и `/api/v1/mock/evaluate`) – это строго локальный dev-инструмент, который выполняет Python-код через `exec()` без изолированной песочницы (sandbox) и жёстких ограничений окружения. Не используйте его в публичном доступе без отключения через `ALLOW_CODE_RUNNER=false`.

### Альтернативные режимы запуска

- **Без сервера (офлайн)**: откройте файл `academy.html` в любом современном браузере.
- **Со смартфона в локальной сети**: установите Node-зависимости (`npm install`) и запустите `node scripts/server.js` (на Windows – `.\start_mobile.cmd`).

## Документация API

После запуска сервера доступны:

- **Интерфейс тренажёра**: корневой адрес локального сервера
- **Swagger UI**: `/docs`
- **ReDoc**: `/redoc`
- **Health Check**: `/api/v1/health`

## Тестирование

```bash
# 47 тестов FastAPI-бэкенда
python -m pytest backend/tests -q

# Все 48 Python-тестов (бэкенд + SQLite + конкурентность)
python -m unittest discover -s . -v

# Быстрая проверка базы знаний (542 файла), синтаксиса JS и эталона
python verify_all.py --quick

# Архитектурный тест соответствия принципу DRY
node tests/test_dry_architecture.js

# Замкнутость контура (100% покрытие, 0 пустых шагов, 149 noteRefs), атомарность и инлайн-код карточек
node tests/test_closed_loop_coverage.js
node tests/test_notes_atomicity.js
node tests/test_cards_inline_code_consistency.js

# Сборка эталона и синхронизация SPA (11/11 pre-commit проверок)
python scripts/build.py
```

## Архитектура

```text
┌───────────────────┐      ┌──────────────────────┐
│  knowledge_base/  │      │     data/content/    │
│ (542 .md файла)   │      │  (1069 задач, тесты) │
└─────────┬─────────┘      └──────────┬───────────┘
          │                           │
          └─────────────┬─────────────┘
                        ▼ scripts/assemble_standards.py
┌─────────────────────────────────────────────────┐
│        МОДУЛЬНЫЙ SSOT (standards/src/)          │
│  app/ (9) + data/ (9) + styles/ (9) + template  │
└───────────────────────┬─────────────────────────┘
                        ▼ standards.html -> academy.html
┌─────────────────────────────────────────────────┐
│             ВЕБ-ЯДРО ПЛАТФОРМЫ (PWA)            │
│  academy.html + index.html + sw.js + Brython    │
└───────────────────────┬─────────────────────────┘
                        │ HTTP / JSON (/api/v1/*)
                        ▼
┌─────────────────────────────────────────────────┐
│                 FastAPI BACKEND                 │
│   api/v1 ─► schemas ─► services ─► JSON / data  │
└─────────────────────────────────────────────────┘
```

Компоненты:

- `academy.html` / `frontend/` – клиентское SPA, стили, логика обучения и локальное исполнение кода в Brython
- `knowledge_base/` и `data/content/` – исходные Markdown-конспекты, колоды карточек и 1069 задач
- `standards/src/` – модульный SSOT интерфейса (`app/` 9, `data/` 9, `styles/` 9, `template.html`, `head.js`, `tail.js`), собираемый через `scripts/assemble_standards.py` в `standards/standards.html` → `academy.html`
- `backend/` – сервер на FastAPI для выдачи контента, синхронизации прогресса и локального запуска кода

## Структура проекта

```text
python-backend-academy/
├── backend/                  # Серверное ядро FastAPI
│   ├── app/
│   │   ├── api/              # Роутеры v1 и маршруты совместимости
│   │   ├── core/             # Настройки (Pydantic Settings), авторизация, утилиты
│   │   ├── schemas/          # Pydantic v2 схемы и DTO
│   │   ├── services/         # Бизнес-логика (Content, Sync, SRS, CodeRunner)
│   │   └── main.py           # Инициализация FastAPI и раздача статики
│   ├── tests/                # 47 тестов бэкенда
│   ├── requirements.txt      # Runtime-зависимости сервера
│   ├── requirements-dev.txt  # Зависимости для разработки и тестов
│   └── run.py                # Точка входа для локального запуска
├── knowledge_base/           # 542 Markdown-файла (246 конспектов, 295 колод, 6 276 карточек)
├── data/                     # Контент курса (content/) и файлы синхронизации
├── frontend/                 # Модульный JS/CSS и собранные ассеты (dist/)
├── scripts/                  # Скрипты сборки (build.py, assemble_standards.py) и проверки
├── standards/                # Канонический эталон (standards.html) и модульный SSOT
│   └── src/                  # app/ (9), data/ (9), styles/ (9), template.html, head/tail
├── tests/                    # Тесты БД, конкурентности и JS-регрессии
├── deploy/                   # Конфигурации systemd для развёртывания
├── docs/                     # Архитектурные спецификации
├── academy.html              # Главное клиентское SPA (100% синхронно с эталоном)
├── index.html                # Стартовый шлюз PWA
├── sw.js                     # Service Worker для офлайн-режима
├── manifest.json             # Метаданные PWA
├── verify_all.py             # Сквозная проверка базы знаний, JS и эталона
├── .env.example              # Шаблон переменных окружения
├── DESIGN.md                 # Единый свод правил стиля, дизайна и визуала
└── README.md                 # Документация проекта
```

<!-- batches-1-34-final-a0f78f6 -->
## Актуальный статус (LIVE: `a0f78f6`, 2026-12-18)

- **Прод (`origin main` и `vps-host`, `academy.service active`)**: коммит `a0f78f6`, SHA-256 (`standards/standards.html == academy.html`): `3e4a132539`.
- **`data/content/`**: `7` модулей, `404` задачи в сборке (`1 069` практических задач суммарно, `1 069/1 069` объяснений, `149` `noteRefs` по всем 7 чанкам – было `51`, `+98` в Batch 31).
- **Конспекты**: `246` конспектов, `1 239` шагов, `6 028` чанков (в среднем `4.87`/шаг, `0` пустых, `0` хвостовых комментариев, `0` необработанных тонких шагов).
- **Карточки**: `295` колод, `6 276` карточек (`6 527` публичных, `13 556` полей, `1 492 290` символов, `0` дефектов).
- **Ключевые улучшения Batches 1–34**: `48` `comparison_tradeoff` (`8 → 48`, Batch 29); `115` уточнённых слабых `q` (`answer_leak=25, yes_no=52, vague=38`, Batch 30); `31` модернизированная карточка (`sqlalchemy=3, typing=8, docker_compose=20`, Batch 33; Pydantic v2, `lifespan`, `asyncio`, `datetime` проверены); `35` разведённых кросс-колодных дублей `q` (`0` дублей внутри и между колодами, `0` удалено, Batch 34); `+40` сценариев отладки инцидентов (`6 236 → 6 276`, Batch 32); `1 071` усиленная лаконичная карточка (`0` `< 35` plain chars, Batches 26–28).

### Заметки для контрибьюторов

- `scripts/sync_content.py --all-tasks` отключён после разделения `standards/src/` – пересобирайте задачи напрямую через `python scripts/build.py`.
- Новые карточки обязаны использовать `"noteId"` + `"noteStepIndex"` (никогда не `"noteRef"`).
- `tests/test_cards_char_layout_guard.js` печатает 1-based индексы (`#22` = JSON `[21]`), отклоняет надстрочный символ `¹`, кириллические единицы (`МиБ`), `)` сразу после `</code>` внутри скобок и вопросы SRS без `?` на конце.

## Лицензия

MIT License
