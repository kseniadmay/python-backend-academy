# syntax=docker/dockerfile:1.7

FROM python:3.12-slim AS builder

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

WORKDIR /build
RUN python -m venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"

COPY backend/requirements.txt ./backend/requirements.txt
RUN pip install --upgrade pip && pip install -r backend/requirements.txt


FROM python:3.12-slim AS runtime

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PATH="/opt/venv/bin:$PATH" \
    APP_ENV=production \
    HOST=0.0.0.0 \
    PORT=8080 \
    LOG_FORMAT=json

RUN groupadd --gid 1000 appuser \
    && useradd --uid 1000 --gid 1000 --create-home --shell /bin/sh appuser

WORKDIR /app

COPY --from=builder /opt/venv /opt/venv
COPY backend/ ./backend/
COPY deploy/docker-entrypoint.sh ./deploy/docker-entrypoint.sh
COPY academy.html manifest.json sw.js icon.svg icon-dark.svg icon-light.svg apple-touch-icon.png ./
COPY data/content/tracks/ ./data/content/tracks/
COPY data/content/chunks/ ./data/content/chunks/
COPY data/content/tasks/*.json ./data/content/tasks/

RUN sed -i 's/\r$//' /app/deploy/docker-entrypoint.sh \
    && chmod +x /app/deploy/docker-entrypoint.sh \
    && mkdir -p /app/data/db /app/data/private \
    && chown -R appuser:appuser /app/data/db

USER appuser

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
    CMD python -c "import os, urllib.request, sys; port = os.environ.get('PORT', '8080'); r = urllib.request.urlopen(f'http://127.0.0.1:{port}/readyz', timeout=3); sys.exit(0 if r.status == 200 else 1)"

ENTRYPOINT ["/app/deploy/docker-entrypoint.sh"]
