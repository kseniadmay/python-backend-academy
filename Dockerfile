# syntax=docker/dockerfile:1.7

FROM python:3.12-slim@sha256:df5f432ededef71dda688441d1e57f631b2427541ac6cce5cf65da41745d3f76 AS builder

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

WORKDIR /build
RUN python -m venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"

COPY backend/requirements.lock ./backend/requirements.lock
RUN --mount=type=cache,target=/root/.cache/pip \
    pip install --upgrade pip && pip install --require-hashes --no-deps -r backend/requirements.lock


FROM python:3.12-slim@sha256:df5f432ededef71dda688441d1e57f631b2427541ac6cce5cf65da41745d3f76 AS runtime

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
COPY academy.html manifest.json sw.js icon.svg icon-dark.svg icon-light.svg icon-192.png icon-512.png icon-maskable-192.png icon-maskable-512.png apple-touch-icon.png ./
COPY data/content/tracks/ ./data/content/tracks/
COPY data/content/chunks/ ./data/content/chunks/
COPY data/content/tasks/*.json ./data/content/tasks/

RUN sed -i 's/\r$//' /app/deploy/docker-entrypoint.sh \
    && chmod +x /app/deploy/docker-entrypoint.sh \
    && mkdir -p /app/data/db /app/data/private \
    && chown -R appuser:appuser /app/data/db \
    && rm -rf /usr/local/lib/python3.12/ensurepip \
              /usr/local/lib/python3.12/site-packages/pip* \
              /usr/local/lib/python3.12/site-packages/setuptools* \
              /usr/local/lib/python3.12/site-packages/wheel* \
              /usr/local/bin/pip* \
              /opt/venv/lib/python3.12/site-packages/pip* \
              /opt/venv/lib/python3.12/site-packages/setuptools* \
              /opt/venv/lib/python3.12/site-packages/wheel* \
              /opt/venv/bin/pip*

USER appuser

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
    CMD python -m backend.app.cli.healthcheck

ENTRYPOINT ["/app/deploy/docker-entrypoint.sh"]
