# Развёртывание в продакшене (`deploy/`, Docker Compose)

Платформа разворачивается в изолированном Docker-контейнере (`python:3.12-slim`, non-root `appuser`, `read_only: true`, автомиграции Alembic при старте, `HEALTHCHECK` на `/readyz`) за reverse proxy (Caddy/Nginx) на порту `127.0.0.1:8765`.

---

## Подготовка VPS при переходе со systemd на Docker (одноразово)

1. **Убедиться, что установлен Docker и плагин Compose:**
   ```bash
   docker --version && docker compose version
   ```
2. **Обновить `.env` на VPS (заменить открытый пароль на `scrypt`-хэш):**
   ```bash
   cd /home/fury/python-backend-academy
   python3 -m backend.app.core.security hash-password
   ```
   Скопировать полученную строку `scrypt$...` в `.env`:
   - добавить `ADMIN_PASSWORD_HASH=scrypt$...`
   - удалить старую строку `ADMIN_PASSWORD=...`
   - убедиться, что `SESSION_SECRET` содержит минимум 32 случайных символа, `SITE_LOCK_ENABLED=true`, `TRUST_PROXY_HEADERS=true`, `APP_ENV=production`.
3. **Подготовить каталоги для томов и перенести существующий прогресс (если был JSON):**
   ```bash
   mkdir -p data/db data/private
   [ -f data/progress_sync.json ] && cp -a data/progress_sync.json data/db/progress_sync.json
   [ -f data/user_feedback_queue.json ] && cp -a data/user_feedback_queue.json data/db/user_feedback_queue.json
   ```
   При первом запуске контейнера `legacy_import.py` автоматически импортирует эти файлы в `data/db/academy.sqlite3` и сохранит `.migrated.bak`.
4. **Остановить старый systemd-юнит и запустить контейнер:**
   ```bash
   systemctl --user disable --now academy.service || true
   docker compose up -d --build
   curl -fsS http://127.0.0.1:8765/readyz
   ```
5. **(Рекомендуется) Зафиксировать host key сервера в GitHub Secrets:**
   Добавить секрет `SERVER_KNOWN_HOSTS` (вывод `ssh-keyscan -p <PORT> <HOST>`), чтобы деплой в CI использовал строгий `StrictHostKeyChecking=yes`.

---

## Повседневные команды на VPS

```bash
# Логи (структурированный JSON с request_id):
docker compose logs -f --tail=100 academy

# Горячий бэкап SQLite без остановки сервиса:
docker compose exec academy python -c "import sqlite3; src=sqlite3.connect('/app/data/db/academy.sqlite3'); dst=sqlite3.connect('/app/data/db/manual_backup.sqlite3'); src.backup(dst); dst.close(); src.close()"

# Проверка готовности:
curl -fsS http://127.0.0.1:8765/readyz
```
