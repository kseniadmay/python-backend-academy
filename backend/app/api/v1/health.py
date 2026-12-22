import contextlib
import json
import sqlite3
from pathlib import Path
from typing import Any

from fastapi import APIRouter
from fastapi.responses import JSONResponse

from backend.app.core.config import settings
from backend.app.schemas.common import HealthResponse, ReadinessResponse

router = APIRouter(prefix='/health', tags=['Health'])


def _check_manifest() -> dict[str, Any]:
    manifest_path = settings.DATA_DIR / 'content' / 'tracks' / 'manifest.json'
    if not manifest_path.is_file():
        return {'ok': False, 'error': 'manifest_missing'}
    try:
        data = json.loads(manifest_path.read_text(encoding='utf-8'))
    except (OSError, json.JSONDecodeError) as exc:
        return {'ok': False, 'error': f'manifest_invalid: {type(exc).__name__}'}
    if not isinstance(data, dict) or not isinstance(data.get('tracks'), dict) or not data['tracks']:
        return {'ok': False, 'error': 'manifest_empty_tracks'}
    return {
        'ok': True,
        'version': str(data.get('version') or data.get('v') or ''),
        'tracksCount': len(data['tracks']),
    }


def _check_sqlite() -> dict[str, Any]:
    db_url = (settings.DATABASE_URL or '').strip()
    if db_url.startswith('sqlite:///'):
        raw_target = db_url.removeprefix('sqlite:///')
        target = raw_target
        if target != ':memory:':
            db_path = Path(target)
            if not db_path.parent.is_dir():
                return {'ok': False, 'error': 'sqlite_dir_missing'}
            target = str(db_path)
        try:
            with contextlib.closing(sqlite3.connect(target, timeout=2.0)) as conn:
                row = conn.execute('SELECT 1').fetchone()
            return {'ok': bool(row and row[0] == 1), 'mode': 'file' if target != ':memory:' else 'memory'}
        except sqlite3.Error as exc:
            return {'ok': False, 'error': f'sqlite_error: {type(exc).__name__}'}

    if not settings.DATA_DIR.is_dir():
        return {'ok': False, 'error': 'data_dir_missing'}
    try:
        with contextlib.closing(sqlite3.connect(':memory:', timeout=2.0)) as conn:
            row = conn.execute('SELECT 1').fetchone()
        return {'ok': bool(row and row[0] == 1), 'mode': 'memory'}
    except sqlite3.Error as exc:
        return {'ok': False, 'error': f'sqlite_error: {type(exc).__name__}'}


def build_readiness_response() -> JSONResponse:
    """Проверяет готовность SQLite и манифеста треков."""
    checks: dict[str, dict[str, Any]] = {
        'sqlite': _check_sqlite(),
        'manifest': _check_manifest(),
    }
    ready = all(bool(item.get('ok')) for item in checks.values())
    payload = ReadinessResponse(ok=ready, checks=checks).model_dump()
    return JSONResponse(content=payload, status_code=200 if ready else 503)


@router.get('', response_model=HealthResponse)
def get_health() -> HealthResponse:
    """
    Проверка жизнеспособности сервиса.
    """
    return HealthResponse(ok=True)


@router.get('/ready', response_model=ReadinessResponse)
def get_readiness() -> JSONResponse:
    """
    Проверка готовности сервиса (SQLite и manifest.json треков).
    """
    return build_readiness_response()
