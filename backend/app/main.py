import logging
import time
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse, PlainTextResponse, RedirectResponse, Response
from starlette.middleware.gzip import GZipMiddleware

from backend.app.api.legacy_compat import legacy_router
from backend.app.api.v1.router import api_v1_router
from backend.app.core.config import settings
from backend.app.core.errors import register_exception_handlers
from backend.app.core.logging_config import configure_logging
from backend.app.core.middleware import NO_STORE_HEADERS, AcademySecurityMiddleware
from backend.app.core.network import get_local_ip
from backend.app.core.security import load_revoked_jtis
from backend.app.core.static_serving import render_login_page_html, resolve_and_serve_static
from backend.app.db.legacy_import import import_legacy_json_if_needed
from backend.app.db.migrations import upgrade_database_to_head
from backend.app.db.session import DatabaseManager
from backend.app.repositories.session_repository import SessionRepository

configure_logging(log_format=settings.LOG_FORMAT, log_level=settings.LOG_LEVEL)
logger = logging.getLogger('academy')


def create_app(
    database_url: str | None = None,
    *,
    run_migrations_on_startup: bool | None = None,
) -> FastAPI:
    """Фабрика FastAPI-приложения с изолированным DatabaseManager и жизненным циклом."""
    should_migrate = (
        settings.RUN_MIGRATIONS_ON_STARTUP
        if run_migrations_on_startup is None
        else run_migrations_on_startup
    )

    @asynccontextmanager
    async def lifespan(application: FastAPI) -> AsyncGenerator[None, None]:
        settings.validate_production_config()
        effective_url = database_url or settings.effective_database_url
        db_manager = DatabaseManager(effective_url)
        application.state.db_manager = db_manager
        try:
            if should_migrate:
                await upgrade_database_to_head(db_manager.engine, effective_url)
            else:
                await db_manager.create_all_tables()

            async with db_manager.session_factory() as session:
                imported = await import_legacy_json_if_needed(session, settings.DATA_DIR)
                if imported['sync'] or imported['feedback']:
                    logger.info('Выполнен одноразовый перенос legacy JSON в БД: %s', imported)
                now_ts = int(time.time())
                session_repo = SessionRepository(session)
                await session_repo.purge_expired(now_ts)
                await session.commit()
                load_revoked_jtis(await session_repo.list_active_revoked(now_ts))

            port = settings.PORT
            logger.info('Python Backend Academy – FastAPI Core запущен (env=%s)', settings.APP_ENV)
            logger.info('Рабочая директория: %s', settings.ROOT_DIR)
            if settings.APP_ENV != 'production':
                local_ip = get_local_ip()
                logger.info('Локальный адрес: http://127.0.0.1:%s/#/ | LAN: http://%s:%s/#/', port, local_ip, port)

            if settings.SITE_LOCK_ENABLED and settings.using_ephemeral_session_secret:
                logger.warning(
                    'SITE_LOCK_ENABLED=true, но SESSION_SECRET не задан – сессии будут сбрасываться после перезапуска',
                )
            if settings.SITE_LOCK_ENABLED and not settings.ADMIN_PASSWORD_HASH:
                logger.warning('SITE_LOCK_ENABLED=true, но ADMIN_PASSWORD_HASH не задан – вход будет закрыт')

            yield
        finally:
            await db_manager.dispose()
            logger.info('Соединения БД корректно закрыты')

    docs_url = '/docs' if settings.api_docs_enabled else None
    redoc_url = '/redoc' if settings.api_docs_enabled else None
    openapi_url = '/openapi.json' if settings.api_docs_enabled else None

    application = FastAPI(
        title='Python Backend Academy API',
        description='Асинхронный FastAPI BFF платформы Python Backend Academy (SQLAlchemy 2.0 + Alembic)',
        version='2.0.0',
        lifespan=lifespan,
        docs_url=docs_url,
        redoc_url=redoc_url,
        openapi_url=openapi_url,
    )

    register_exception_handlers(application)

    # LIFO: последний add_middleware становится самым внешним слоем (CORSMiddleware отвечает и на OPTIONS/401)
    origins = settings.allowed_origins_list
    application.add_middleware(GZipMiddleware, minimum_size=1024)
    application.add_middleware(AcademySecurityMiddleware)
    application.add_middleware(
        CORSMiddleware,
        allow_origins=origins,
        allow_credentials='*' not in origins,
        allow_methods=['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allow_headers=['Authorization', 'Content-Type', 'X-Request-ID'],
    )

    @application.api_route('/robots.txt', methods=['GET', 'HEAD'], include_in_schema=False)
    async def robots_txt() -> PlainTextResponse:
        body = 'User-agent: *\nDisallow: /\n' if settings.SITE_LOCK_ENABLED else 'User-agent: *\nAllow: /\n'
        return PlainTextResponse(body, media_type='text/plain; charset=utf-8')

    @application.api_route('/login', methods=['GET', 'HEAD'], include_in_schema=False)
    async def login_page() -> Response:
        if not settings.SITE_LOCK_ENABLED:
            return RedirectResponse(url='/', status_code=302, headers=dict(NO_STORE_HEADERS))
        return HTMLResponse(render_login_page_html(settings.ROOT_DIR), headers=dict(NO_STORE_HEADERS))

    application.include_router(legacy_router)
    application.include_router(api_v1_router)

    @application.api_route('/{full_path:path}', methods=['GET', 'HEAD'])
    async def serve_spa_or_static(full_path: str, request: Request) -> Response:
        return resolve_and_serve_static(full_path, settings.ROOT_DIR, request)

    return application


app = create_app()
