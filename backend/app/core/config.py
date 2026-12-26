import json
import logging
import secrets
from pathlib import Path
from typing import Any, Literal

from pydantic import AliasChoices, Field, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

_DEFAULT_ROOT_DIR = Path(__file__).resolve().parents[3]
_EPHEMERAL_SESSION_SECRET = secrets.token_urlsafe(32)
_SUPPORTED_DB_PREFIXES = (
    'sqlite+aiosqlite://',
    'sqlite://',
    'postgresql+asyncpg://',
    'postgresql://',
    'postgres://',
)


def read_json_file(
    file_path: Path,
    default: Any = None,
    logger: logging.Logger | None = None,
) -> Any:
    """Безопасно читает и десериализует JSON-файл. При ошибке возвращает default."""
    if not file_path.exists():
        return default
    try:
        with open(file_path, encoding='utf-8') as f:
            return json.load(f)
    except Exception as exc:
        if logger:
            logger.error('Ошибка чтения JSON-файла %s: %s', file_path, exc)
        return default


def normalize_async_database_url(raw_url: str, data_dir: Path) -> str:
    """Нормализует DATABASE_URL в async-диалект SQLAlchemy (aiosqlite / asyncpg)."""
    url = raw_url.strip()
    if not url:
        db_path = (data_dir / 'db' / 'academy.sqlite3').resolve()
        return f'sqlite+aiosqlite:///{db_path.as_posix()}'

    if not url.startswith(_SUPPORTED_DB_PREFIXES):
        raise ValueError(
            'Неподдерживаемая схема DATABASE_URL. '
            'Ожидается sqlite:///..., sqlite+aiosqlite:///... или postgresql+asyncpg://...'
        )

    if url.startswith('sqlite:///') and not url.startswith('sqlite+aiosqlite:///'):
        target = url.removeprefix('sqlite:///')
        if target == ':memory:':
            return 'sqlite+aiosqlite:///:memory:'
        return f'sqlite+aiosqlite:///{target}'
    if url.startswith('postgres://'):
        return 'postgresql+asyncpg://' + url.removeprefix('postgres://')
    if url.startswith('postgresql://') and not url.startswith('postgresql+asyncpg://'):
        return 'postgresql+asyncpg://' + url.removeprefix('postgresql://')
    return url


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file='.env',
        env_file_encoding='utf-8',
        extra='ignore',
    )

    # Environment & Logging
    APP_ENV: Literal['development', 'production'] = 'development'
    LOG_FORMAT: Literal['text', 'json'] = 'text'
    LOG_LEVEL: str = 'INFO'
    ENABLE_API_DOCS: bool | None = None

    # Server Ports & Host
    PORT: int = Field(default=8080, validation_alias=AliasChoices('PORT', 'PBA_PORT'))
    HOST: str = '127.0.0.1'
    UVICORN_WORKERS: int = 1

    # CORS (через запятую в .env; при пустом значении – локальные адреса)
    ALLOWED_ORIGINS: str = ''

    # Database & Sync
    DATABASE_URL: str = ''
    SYNC_TOKEN: str = ''
    SYNC_DEVICE_TTL_MS: int = 60 * 1000
    SYNC_MAX_REVISIONS: int = 50

    # Rate Limiting (token bucket по IP) & Payload Limits
    RATE_LIMIT_ENABLED: bool = True
    RATE_LIMIT_AUTH_CAPACITY: int = 20
    RATE_LIMIT_AUTH_REFILL_PER_SEC: float = 0.5
    RATE_LIMIT_SYNC_CAPACITY: int = 60
    RATE_LIMIT_SYNC_REFILL_PER_SEC: float = 2.0
    RATE_LIMIT_FEEDBACK_CAPACITY: int = 10
    RATE_LIMIT_FEEDBACK_REFILL_PER_SEC: float = 0.2
    TRUST_PROXY_HEADERS: bool = False
    MAX_JSON_BODY_BYTES: int = 64 * 1024
    MAX_SYNC_PAYLOAD_BYTES: int = 2 * 1024 * 1024

    # Site-wide lock & Admin Auth (только scrypt-хэш, без открытого пароля)
    SITE_LOCK_ENABLED: bool = False
    ADMIN_USERNAME: str = ''
    ADMIN_PASSWORD_HASH: str = ''
    SESSION_SECRET: str = ''
    SESSION_VERSION: str = '1'
    SESSION_TTL_DAYS: int = 30
    PRIVATE_PROFILE_PATH: str = 'data/private/personal_profile.json'

    # Paths
    ROOT_DIR: Path = _DEFAULT_ROOT_DIR
    DATA_DIR: Path = _DEFAULT_ROOT_DIR / 'data'

    @model_validator(mode='after')
    def _ensure_session_secret(self) -> 'Settings':
        if not self.SESSION_SECRET:
            self.SESSION_SECRET = _EPHEMERAL_SESSION_SECRET
        return self

    @property
    def using_ephemeral_session_secret(self) -> bool:
        return self.SESSION_SECRET == _EPHEMERAL_SESSION_SECRET

    @property
    def effective_database_url(self) -> str:
        return normalize_async_database_url(self.DATABASE_URL, self.DATA_DIR)

    @property
    def api_docs_enabled(self) -> bool:
        if self.ENABLE_API_DOCS is not None:
            return self.ENABLE_API_DOCS
        return self.APP_ENV != 'production'

    @property
    def allowed_origins_list(self) -> list[str]:
        if self.ALLOWED_ORIGINS.strip():
            return [origin.strip() for origin in self.ALLOWED_ORIGINS.split(',') if origin.strip()]
        defaults = [
            f'http://127.0.0.1:{self.PORT}',
            f'http://localhost:{self.PORT}',
            'http://127.0.0.1:8080',
            'http://localhost:8080',
        ]
        return list(dict.fromkeys(defaults))

    @property
    def progress_sync_file(self) -> Path:
        return self.DATA_DIR / 'progress_sync.json'

    @property
    def feedback_queue_file(self) -> Path:
        return self.DATA_DIR / 'user_feedback_queue.json'

    @property
    def private_profile_file(self) -> Path:
        p = Path(self.PRIVATE_PROFILE_PATH)
        return p if p.is_absolute() else (self.ROOT_DIR / p)

    def validate_production_config(self) -> None:
        """Fail-fast проверка критичных параметров безопасности в production-режиме."""
        # Проверяем синтаксис DATABASE_URL сразу при старте
        _ = self.effective_database_url
        if self.APP_ENV != 'production':
            return
        if self.SITE_LOCK_ENABLED:
            if self.using_ephemeral_session_secret or len(self.SESSION_SECRET) < 32:
                raise RuntimeError(
                    'APP_ENV=production и SITE_LOCK_ENABLED=true требуют постоянный SESSION_SECRET (минимум 32 символа)'
                )
            if not self.ADMIN_USERNAME or not self.ADMIN_PASSWORD_HASH:
                raise RuntimeError(
                    'APP_ENV=production и SITE_LOCK_ENABLED=true требуют ADMIN_USERNAME и ADMIN_PASSWORD_HASH (scrypt)'
                )
        elif not self.SYNC_TOKEN:
            raise RuntimeError(
                'APP_ENV=production требует SITE_LOCK_ENABLED=true или заданный SYNC_TOKEN (fail-open запрещён)'
            )


settings = Settings()
