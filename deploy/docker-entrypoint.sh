#!/bin/sh
set -eu

echo "[entrypoint] Применение миграций Alembic..."
alembic -c /app/backend/alembic.ini upgrade head

echo "[entrypoint] Запуск Python Backend Academy (FastAPI)..."
export RUN_MIGRATIONS_ON_STARTUP=false
exec python -m backend.run
