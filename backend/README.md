# Серверное ядро FastAPI (`backend/`)

Асинхронный FastAPI BFF платформы **Python Backend Academy** на базе **Python 3.12**, **SQLAlchemy 2.0 (`AsyncSession`)**, **Alembic**, **Pydantic v2** и **SQLite WAL** (с прозрачной поддержкой PostgreSQL через `DATABASE_URL`).

---

## Архитектура

Слоистая структура с инъекцией зависимостей (`api` -> `services` -> `repositories` -> `db`):

```text
backend/
├── alembic.ini
├── alembic/
│   ├── env.py                     # Async Alembic runner (SQLite WAL + PostgreSQL)
│   └── versions/
│       ├── 0001_initial_schema.py   # Таблицы sync_state, sync_revisions, feedback_reports
│       └── 0002_revoked_sessions.py # Персистентная таблица отозванных сессий revoked_sessions
├── app/
│   ├── api/
│   │   ├── deps.py                # FastAPI Depends (AsyncSession, сервисы)
│   │   └── v1/                    # health (+ корневые /healthz, /readyz), auth (+ private/profile), sync (+ revisions/restore), feedback
│   ├── core/                      # config, logging_config (JSON/request_id), errors, middleware (ASGI), security (scrypt/CSRF), rate_limit, static_serving
│   ├── db/                        # base, models, session (WAL + BEGIN IMMEDIATE), migrations, legacy_import
│   ├── repositories/              # SyncRepository, FeedbackRepository, SessionRepository
│   ├── schemas/                   # Pydantic v2 DTO
│   ├── services/                  # SyncService, sync_merge, state_sanitize, FeedbackService
│   ├── templates/login.html       # Вынесенный шаблон страницы входа
│   └── main.py                    # Фабрика create_app() и lifespan
├── tests/                         # Тесты БД, миграций, конкурентности, безопасности, API и observability
├── requirements.txt
├── requirements-dev.txt
├── requirements.lock
└── run.py
```

---

## Локальный запуск и команды

```bash
# Установка зависимостей:
pip install -r backend/requirements-dev.txt

# Генерация scrypt-хэша пароля для ADMIN_PASSWORD_HASH в .env:
python -m backend.app.core.security hash-password

# Применение миграций Alembic:
alembic -c backend/alembic.ini upgrade head

# Локальный запуск (127.0.0.1:8080):
python -m backend.run

# Линтер, типы и тесты бэкенда:
python -m ruff check backend/ scripts/
python -m mypy --strict backend/app/ backend/run.py backend/tests/
python -m pytest backend/tests -v
```

- **Swagger UI** (отключается в `APP_ENV=production`): `http://127.0.0.1:8080/docs`
- **Liveness**: `http://127.0.0.1:8080/healthz`
- **Readiness** (SQLAlchemy + Alembic + `manifest.json` + `academy.html`): `http://127.0.0.1:8080/readyz`
