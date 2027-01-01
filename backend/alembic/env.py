import asyncio
from logging.config import fileConfig
from typing import Any

from alembic import context
from sqlalchemy import event, pool
from sqlalchemy.engine import Connection
from sqlalchemy.ext.asyncio import async_engine_from_config

from backend.app.core.config import settings
from backend.app.db.base import Base
from backend.app.db.models import FeedbackReport, SyncRevision, SyncState  # noqa: F401

config = context.config

if config.config_file_name is not None and config.attributes.get('configure_logger', True):
    fileConfig(config.config_file_name, disable_existing_loggers=False)

target_metadata = Base.metadata


def _get_url() -> str:
    configured = config.get_main_option('sqlalchemy.url')
    if configured:
        return configured
    return settings.effective_database_url


def run_migrations_offline() -> None:
    url = _get_url()
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={'paramstyle': 'named'},
        render_as_batch=url.startswith('sqlite'),
    )
    with context.begin_transaction():
        context.run_migrations()


def _do_run_migrations(connection: Connection) -> None:
    context.configure(
        connection=connection,
        target_metadata=target_metadata,
        render_as_batch=connection.dialect.name == 'sqlite',
    )
    with context.begin_transaction():
        context.run_migrations()


async def _run_async_migrations() -> None:
    url = _get_url()
    section = config.get_section(config.config_ini_section) or {}
    section['sqlalchemy.url'] = url
    connectable = async_engine_from_config(
        section,
        prefix='sqlalchemy.',
        poolclass=pool.NullPool,
    )
    if url.startswith('sqlite'):
        is_memory = ':memory:' in url

        @event.listens_for(connectable.sync_engine, 'connect')
        def _on_sqlite_connect(dbapi_connection: Any, _connection_record: Any) -> None:
            cursor = dbapi_connection.cursor()
            try:
                cursor.execute('PRAGMA foreign_keys = ON;')
                cursor.execute('PRAGMA busy_timeout = 15000;')
                if not is_memory:
                    cursor.execute('PRAGMA journal_mode = WAL;')
            finally:
                cursor.close()

    async with connectable.connect() as connection:
        await connection.run_sync(_do_run_migrations)
        await connection.commit()
    await connectable.dispose()


def run_migrations_online() -> None:
    connection = config.attributes.get('connection', None)
    if connection is not None:
        _do_run_migrations(connection)
        return
    asyncio.run(_run_async_migrations())


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
