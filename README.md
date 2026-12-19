# PYTHON BACKEND ACADEMY

[![Python 3.13](https://img.shields.io/badge/Python-3.13-blue)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688)](https://fastapi.tiangolo.com/)
[![PWA: offline-ready](https://img.shields.io/badge/PWA-offline--ready-brightgreen)](#возможности)
[![CI](https://github.com/kseniadmay/python-backend-academy/actions/workflows/ci.yml/badge.svg)](https://github.com/kseniadmay/python-backend-academy/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow)](LICENSE)

Личная EdTech-платформа и система управления знаниями и практикой по Python Backend.  
Проект объединяет клиентское SPA (HTML/JS/PWA), базу знаний в Markdown и модульный сервер на FastAPI.  
Поддерживает автономную работу в браузере, интервальное повторение карточек (SRS), встроенную песочницу для практики и развёртывание на VPS.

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

- **Практика в Zen IDE**: 1 069 задач с автотестами, наводящими подсказками и встроенными шпаргалками  
_Реализация:_ Brython в браузере или локальный FastAPI-раннер (`CodeRunnerService`)

- **Конспекты и теория**: 246 структурированных конспектов по 8 модулям курса (49 юнитов, 134 навыка, 4 уровня освоения)  
_Реализация:_ исходники в Markdown (`knowledge_base/`) и модульный SSOT `standards/src/`, сборка через `scripts/assemble_standards.py` и `scripts/build.py`

- **Интервальное повторение**: 295 колод / 6 276 карточек с графиком повторения прочитанных конспектов  
_Реализация:_ алгоритмы SuperMemo-2 / FSRS и сохранение прогресса на клиенте и сервере

- **Пошаговый разбор задач**: сценарии самостоятельной практики с наводящими подсказками и проверкой решений  
_Реализация:_ эндпоинты `/api/v1/mock/*` и клиентские сценарии SPA

### Системные возможности

- **REST API и синхронизация**: выдача контента, прогресса, черновиков и перенос состояния между устройствами  
_Реализация:_ FastAPI + Pydantic v2 + Swagger/ReDoc

- **Автономная работа (PWA)**: запуск прямо из файла `academy.html` и работа без сети  
_Реализация:_ Service Worker (`sw.js`) и `manifest.json`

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

- **Веб-интерфейс платформы**: корневой адрес локального сервера
- **Swagger UI**: `/docs`
- **ReDoc**: `/redoc`
- **Health Check**: `/api/v1/health`

## Модули курса

0. **Карьера и портфолио** – структура технического резюме, оформление проектов на GitHub, презентация решений и метод STAR.
1. **Python Core** – модель памяти, структуры данных, итераторы, ООП, типизация.
2. **Web и протоколы** – HTTP/HTTPS, WebSockets, сокеты, REST API.
3. **Бэкенд и API** – FastAPI, Django, `asyncio`, Pydantic.
4. **Алгоритмы** – оценка сложности Big-O, поиск, структуры данных, графы.
5. **Базы данных** – PostgreSQL, транзакции, индексы, SQLAlchemy ORM.
6. **Архитектура** – принципы SOLID, слоистое разделение ответственности, паттерны проектирования.
7. **Инфраструктура** – Docker, CI/CD, Celery, Redis.

## Основные эндпоинты API

### Контент и навигация

`GET /api/v1/content/summary` – сводка по материалам курса  
`GET /api/v1/content/modules` – список модулей и тем  
`GET /api/v1/content/tasks` – список практических задач  
`GET /api/v1/content/search` – поиск по базе знаний  
`GET /api/v1/path/overview` – обзор учебного маршрута по уровням  

### Интервальное повторение и конспекты

`GET /api/v1/srs/due` – карточки к повторению на сегодня  
`POST /api/v1/srs/rate` – оценка карточки и пересчёт интервала  
`GET /api/v1/notes/due` – конспекты к повторению  
`POST /api/v1/notes/progress` – сохранение прогресса чтения конспекта  

### Практика, синхронизация и состояние

`POST /api/v1/practice/run` – локальный запуск решения задачи  
`POST /api/v1/mock/evaluate` – проверка решения в режиме пошагового разбора  
`GET /api/v1/sync` – получение сохранённого прогресса  
`POST /api/v1/sync` – отправка локального прогресса на сервер  
`GET /api/v1/health` – проверка доступности сервиса  

## Тестирование

```bash
# Тесты FastAPI-бэкенда
python -m pytest backend/tests -q

# Все Python-тесты (бэкенд, SQLite и конкурентность)
python -m unittest discover -s . -v

# Быстрая проверка базы знаний, синтаксиса JS и эталона
python verify_all.py --quick

# Архитектурный тест соответствия принципу DRY
node tests/test_dry_architecture.js

# Проверка покрытия контура, атомарности конспектов и оформления карточек
node tests/test_closed_loop_coverage.js
node tests/test_notes_atomicity.js
node tests/test_cards_inline_code_consistency.js

# Сборка эталона и синхронизация SPA
python scripts/build.py
```

## Ключевые решения

- **Модульный SSOT вместо дублирования** – интерфейс, данные и стили собираются из `standards/src/` в единый `academy.html` без ручной рассинхронизации.
- **Локальное исполнение Python (Brython)** – задачи работают прямо в браузере без серверного `exec()` в публичном доступе.
- **Офлайн-first и SRS** – Service Worker позволяет учиться без сети, а прогресс SuperMemo-2 / FSRS синхронизируется с FastAPI-бэкендом.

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

## Лицензия

MIT License
