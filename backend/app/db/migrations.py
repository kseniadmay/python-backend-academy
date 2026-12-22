from pathlib import Path

from alembic import command
from alembic.config import Config
from alembic.script import ScriptDirectory
from sqlalchemy.engine import Connection
from sqlalchemy.ext.asyncio import AsyncEngine

_BACKEND_DIR = Path(__file__).resolve().parents[2]
_ALEMBIC_INI_PATH = _BACKEND_DIR / 'alembic.ini'
_ALEMBIC_SCRIPT_DIR = _BACKEND_DIR / 'alembic'


def build_alembic_config(database_url: str | None = None) -> Config:
    """Создаёт конфигурацию Alembic с привязкой к каталогу backend/alembic."""
    cfg = Config(str(_ALEMBIC_INI_PATH))
    cfg.set_main_option('script_location', str(_ALEMBIC_SCRIPT_DIR))
    cfg.attributes['configure_logger'] = False
    if database_url:
        cfg.set_main_option('sqlalchemy.url', database_url)
    return cfg


def get_expected_alembic_head() -> str | None:
    """Возвращает ID актуальной head-ревизии миграций из backend/alembic/versions."""
    cfg = build_alembic_config()
    script = ScriptDirectory.from_config(cfg)
    return script.get_current_head()


def _run_upgrade_on_connection(connection: Connection, database_url: str) -> None:
    cfg = build_alembic_config(database_url)
    cfg.attributes['connection'] = connection
    command.upgrade(cfg, 'head')


async def upgrade_database_to_head(engine: AsyncEngine, database_url: str) -> None:
    """Асинхронно прогоняет миграции Alembic до head через существующий AsyncEngine."""
    async with engine.connect() as conn:
        await conn.run_sync(_run_upgrade_on_connection, database_url)
        await conn.commit()
