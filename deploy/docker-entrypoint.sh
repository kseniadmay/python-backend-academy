#!/bin/sh
set -eu

echo "[entrypoint] Применение миграций Alembic..."
alembic -c /app/backend/alembic.ini upgrade head

echo "[entrypoint] Запуск Python Backend Academy (FastAPI)..."
exec python -m backend.run
