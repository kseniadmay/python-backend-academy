import logging
from collections.abc import AsyncIterator
from pathlib import Path
from typing import Any

from sqlalchemy import event, text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)
from sqlalchemy.pool import StaticPool

from backend.app.core.config import settings
from backend.app.db.base import Base

logger = logging.getLogger('academy.db')


def _is_sqlite_url(url: str) -> bool:
    return url.startswith('sqlite')


def _is_sqlite_memory_url(url: str) -> bool:
    return ':memory:' in url


def _ensure_sqlite_parent_dir(url: str) -> None:
    if not _is_sqlite_url(url) or _is_sqlite_memory_url(url):
        return
    if ':///' not in url:
        return
    raw_path = url.split(':///', 1)[1].split('?', 1)[0]
    if not raw_path:
        return
    Path(raw_path).parent.mkdir(parents=True, exist_ok=True)


class DatabaseManager:
    """Управляет жизненным циклом AsyncEngine и фабрикой AsyncSession."""

    def __init__(self, database_url: str) -> None:
        self.database_url = database_url
        self._is_sqlite = _is_sqlite_url(database_url)
        _ensure_sqlite_parent_dir(database_url)

        engine_kwargs: dict[str, Any] = {'future': True}
        if self._is_sqlite:
            engine_kwargs['connect_args'] = {'timeout': 15.0}
            if _is_sqlite_memory_url(database_url):
                engine_kwargs['poolclass'] = StaticPool
        else:
            engine_kwargs['pool_pre_ping'] = True
            engine_kwargs['pool_size'] = 5
            engine_kwargs['max_overflow'] = 10

        self.engine: AsyncEngine = create_async_engine(database_url, **engine_kwargs)
        if self._is_sqlite:
            self._configure_sqlite_hooks()

        self.session_factory: async_sessionmaker[AsyncSession] = async_sessionmaker(
            bind=self.engine,
            class_=AsyncSession,
            expire_on_commit=False,
            autoflush=False,
        )

    def _configure_sqlite_hooks(self) -> None:
        is_memory = _is_sqlite_memory_url(self.database_url)

        @event.listens_for(self.engine.sync_engine, 'connect')
        def _on_sqlite_connect(dbapi_connection: Any, _connection_record: Any) -> None:
            # Отключаем неявный BEGIN драйвера, чтобы SQLAlchemy явно начинал BEGIN IMMEDIATE
            dbapi_connection.isolation_level = None
            cursor = dbapi_connection.cursor()
            try:
                cursor.execute('PRAGMA foreign_keys = ON;')
                cursor.execute('PRAGMA busy_timeout = 15000;')
                if not is_memory:
                    cursor.execute('PRAGMA journal_mode = WAL;')
                    cursor.execute('PRAGMA synchronous = NORMAL;')
            finally:
                cursor.close()

        @event.listens_for(self.engine.sync_engine, 'begin')
        def _on_sqlite_begin(conn: Any) -> None:
            # Read-only операции не должны брать write-лок; для записей BEGIN IMMEDIATE предотвращает SQLITE_BUSY
            if conn.get_execution_options().get('sqlite_read_only'):
                conn.exec_driver_sql('BEGIN')
            else:
                conn.exec_driver_sql('BEGIN IMMEDIATE')

    async def create_all_tables(self) -> None:
        """Создаёт таблицы по метаданным Base (используется для in-memory/изолированных тестов)."""
        async with self.engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)

    async def session_scope(self) -> AsyncIterator[AsyncSession]:
        async with self.session_factory() as session:
            yield session

    async def check_health(self, expected_alembic_head: str | None = None) -> dict[str, Any]:
        """Реальная проверка соединения с БД и версии миграций Alembic (без write-лока)."""
        dialect = 'sqlite' if self._is_sqlite else 'postgresql'
        try:
            async with self.engine.connect() as conn:
                if self._is_sqlite:
                    conn = await conn.execution_options(isolation_level='AUTOCOMMIT')
                ping = (await conn.execute(text('SELECT 1'))).scalar()
                if ping != 1:
                    return {'ok': False, 'dialect': dialect, 'error': 'db_ping_failed'}

                alembic_rev: str | None = None
                try:
                    rev_res = await conn.execute(text('SELECT version_num FROM alembic_version LIMIT 1'))
                    row = rev_res.first()
                    if row:
                        alembic_rev = str(row[0])
                except SQLAlchemyError:
                    alembic_rev = None

                if expected_alembic_head and alembic_rev != expected_alembic_head:
                    return {
                        'ok': False,
                        'dialect': dialect,
                        'error': 'alembic_missing' if alembic_rev is None else 'alembic_out_of_date',
                        'revision': alembic_rev,
                        'expected': expected_alembic_head,
                    }

                return {
                    'ok': True,
                    'dialect': dialect,
                    'mode': 'memory' if _is_sqlite_memory_url(self.database_url) else 'persistent',
                    'revision': alembic_rev or 'metadata',
                }
        except (SQLAlchemyError, OSError) as exc:
            logger.warning('Проверка готовности БД завершилась ошибкой: %s', exc)
            return {'ok': False, 'dialect': dialect, 'error': f'db_error: {type(exc).__name__}'}

    async def dispose(self) -> None:
        if self._is_sqlite and not _is_sqlite_memory_url(self.database_url):
            try:
                async with self.engine.connect() as conn:
                    conn = await conn.execution_options(isolation_level='AUTOCOMMIT')
                    checkpoint_sql = (
                        'PRAGMA wal_checkpoint(PASSIVE)'
                        if settings.UVICORN_WORKERS > 1
                        else 'PRAGMA wal_checkpoint(TRUNCATE)'
                    )
                    await conn.execute(text(checkpoint_sql))
            except (SQLAlchemyError, OSError) as exc:
                logger.debug('Не удалось выполнить WAL checkpoint при завершении: %s', exc)
        await self.engine.dispose()
