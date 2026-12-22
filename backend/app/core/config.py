import contextlib
import json
import logging
import os
import secrets
import tempfile
from pathlib import Path
from typing import Any

from pydantic import AliasChoices, Field, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

_DEFAULT_ROOT_DIR = Path(__file__).resolve().parents[3]
_EPHEMERAL_SESSION_SECRET = secrets.token_urlsafe(32)


def read_json_file(
    file_path: Path,
    default: Any = None,
    logger: logging.Logger | None = None,
) -> Any:
    """
    Безопасно читает и десериализует JSON-файл.
    При отсутствии файла или ошибке чтения возвращает default.
    """
    if not file_path.exists():
        return default
    try:
        with open(file_path, encoding='utf-8') as f:
            return json.load(f)
    except Exception as exc:
        if logger:
            logger.error('Ошибка чтения JSON-файла %s: %s', file_path, exc)
        return default


def atomic_write_json_file(file_path: Path, data: Any) -> None:
    """
    Атомарно сериализует данные в JSON-файл через уникальный временный файл,
    fsync и os.replace(), гарантируя целостность при конкурентной записи или сбое.
    """
    file_path.parent.mkdir(parents=True, exist_ok=True)
    temp_path: Path | None = None
    try:
        with tempfile.NamedTemporaryFile(
            mode='w',
            encoding='utf-8',
            dir=file_path.parent,
            prefix=f'.{file_path.name}.',
            suffix='.tmp',
            delete=False,
        ) as tmp_file:
            temp_path = Path(tmp_file.name)
            json.dump(data, tmp_file, ensure_ascii=False, indent=2)
            tmp_file.flush()
            os.fsync(tmp_file.fileno())
        os.replace(temp_path, file_path)
        temp_path = None
    finally:
        if temp_path is not None:
            with contextlib.suppress(OSError):
                temp_path.unlink(missing_ok=True)


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file='.env',
        env_file_encoding='utf-8',
        extra='ignore',
    )

    # Server Ports & Host
    PORT: int = Field(default=8080, validation_alias=AliasChoices('PORT', 'PBA_PORT'))
    HOST: str = '127.0.0.1'

    # CORS (через запятую в .env; при пустом значении — локальные адреса 127.0.0.1/localhost)
    ALLOWED_ORIGINS: str = ''

    # Security & Storage
    SYNC_TOKEN: str = ''
    DATABASE_URL: str = ''
    SYNC_DEVICE_TTL_MS: int = 60 * 1000
    # Локальный dev-раннер кода на базе exec(); в публичном окружении рекомендуется false
    ALLOW_CODE_RUNNER: bool = True

    # Rate Limiting (in-memory token bucket по IP) и лимит тела синка
    RATE_LIMIT_ENABLED: bool = True
    RATE_LIMIT_AUTH_CAPACITY: int = 20
    RATE_LIMIT_AUTH_REFILL_PER_SEC: float = 0.5
    RATE_LIMIT_SYNC_CAPACITY: int = 60
    RATE_LIMIT_SYNC_REFILL_PER_SEC: float = 2.0
    TRUST_PROXY_HEADERS: bool = False
    MAX_SYNC_PAYLOAD_BYTES: int = 2 * 1024 * 1024

    # Site-wide lock & personal profile
    SITE_LOCK_ENABLED: bool = False
    ADMIN_USERNAME: str = ''
    ADMIN_PASSWORD: str = ''
    SESSION_SECRET: str = ''
    SESSION_TTL_DAYS: int = 30
    PRIVATE_PROFILE_PATH: str = 'data/private/personal_profile.json'

    # Paths (derived from single _DEFAULT_ROOT_DIR)
    ROOT_DIR: Path = _DEFAULT_ROOT_DIR
    DATA_DIR: Path = _DEFAULT_ROOT_DIR / 'data'
    CLOUDFLARED_PATH: Path = _DEFAULT_ROOT_DIR / 'scripts' / 'cloudflared.exe'

    @model_validator(mode='after')
    def _ensure_session_secret(self) -> 'Settings':
        if not self.SESSION_SECRET:
            self.SESSION_SECRET = _EPHEMERAL_SESSION_SECRET
        return self

    @property
    def using_ephemeral_session_secret(self) -> bool:
        return self.SESSION_SECRET == _EPHEMERAL_SESSION_SECRET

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


settings = Settings()
