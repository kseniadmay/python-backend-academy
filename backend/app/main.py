import logging
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse, PlainTextResponse, Response
from starlette.middleware.gzip import GZipMiddleware

from backend.app.api.legacy_compat import legacy_router
from backend.app.api.v1.router import api_v1_router
from backend.app.core.config import settings
from backend.app.core.middleware import NO_STORE_HEADERS, site_lock_and_headers_middleware
from backend.app.core.network import get_local_ip
from backend.app.core.static_serving import render_login_page_html, resolve_and_serve_static

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s [%(levelname)s] %(name)s: %(message)s',
)
logger = logging.getLogger('academy')


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncGenerator[None, None]:
    local_ip = get_local_ip()
    port = settings.PORT
    logger.info('Python Backend Academy – FastAPI Core запущен')
    logger.info('Рабочая директория: %s', settings.ROOT_DIR)
    logger.info('Локальный адрес на ПК: http://127.0.0.1:%s/#/ (Swagger: http://127.0.0.1:%s/docs)', port, port)
    logger.info('Локальный адрес (Wi-Fi): http://%s:%s/#/', local_ip, port)
    if settings.ALLOW_CODE_RUNNER and settings.HOST not in {'127.0.0.1', 'localhost', '::1'}:
        logger.warning(
            'ALLOW_CODE_RUNNER=true при HOST=%s – для публичного окружения рекомендуется ALLOW_CODE_RUNNER=false',
            settings.HOST,
        )
    if settings.SITE_LOCK_ENABLED and settings.using_ephemeral_session_secret:
        logger.warning(
            'SITE_LOCK_ENABLED=true, но SESSION_SECRET не задан – сессии будут сбрасываться после перезапуска',
        )
    yield


app = FastAPI(
    title='Python Backend Academy API',
    description='Высокопроизводительное ядро платформы подготовки Junior+ Python Backend разработчиков',
    version='1.0.0',
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list,
    allow_credentials=False,
    allow_methods=['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allow_headers=['Authorization', 'Content-Type'],
)
app.add_middleware(GZipMiddleware, minimum_size=1024)
app.middleware('http')(site_lock_and_headers_middleware)


@app.get('/robots.txt', include_in_schema=False)
def robots_txt() -> PlainTextResponse:
    body = 'User-agent: *\nDisallow: /\n' if settings.SITE_LOCK_ENABLED else 'User-agent: *\nAllow: /\n'
    return PlainTextResponse(body, media_type='text/plain; charset=utf-8')


@app.get('/login', include_in_schema=False)
def login_page() -> HTMLResponse:
    return HTMLResponse(render_login_page_html(settings.ROOT_DIR), headers=dict(NO_STORE_HEADERS))


app.include_router(legacy_router)
app.include_router(api_v1_router)


@app.get('/{full_path:path}')
async def serve_spa_or_static(full_path: str, request: Request) -> Response:
    return resolve_and_serve_static(full_path, settings.ROOT_DIR, request)
