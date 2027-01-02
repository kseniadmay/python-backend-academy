import json
import os
from pathlib import Path
from typing import Annotated, Any

from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse

from backend.app.api.deps import get_db_manager
from backend.app.core.config import settings
from backend.app.db.migrations import get_expected_alembic_head
from backend.app.db.session import DatabaseManager
from backend.app.schemas.common import HealthResponse, ReadinessResponse

router = APIRouter(prefix='/health', tags=['Health'])
probes_router = APIRouter(tags=['Health'])

_manifest_cache: tuple[str, int, int, dict[str, Any]] | None = None


def _check_manifest() -> dict[str, Any]:
    global _manifest_cache
    manifest_path = settings.DATA_DIR / 'content' / 'tracks' / 'manifest.json'
    if not manifest_path.is_file():
        return {'ok': False, 'error': 'manifest_missing'}
    try:
        st = manifest_path.stat()
        path_str = str(manifest_path)
        if (
            _manifest_cache is not None
            and _manifest_cache[0] == path_str
            and _manifest_cache[1] == st.st_mtime_ns
            and _manifest_cache[2] == st.st_size
        ):
            return dict(_manifest_cache[3])
        data = json.loads(manifest_path.read_text(encoding='utf-8'))
    except (OSError, json.JSONDecodeError) as exc:
        return {'ok': False, 'error': f'manifest_invalid: {type(exc).__name__}'}
    if not isinstance(data, dict) or not isinstance(data.get('tracks'), dict) or not data['tracks']:
        return {'ok': False, 'error': 'manifest_empty_tracks'}
    res: dict[str, Any] = {
        'ok': True,
        'version': str(data.get('version') or data.get('v') or ''),
        'tracksCount': len(data['tracks']),
    }
    _manifest_cache = (path_str, st.st_mtime_ns, st.st_size, dict(res))
    return res


def _check_db_writable(db_manager: DatabaseManager) -> dict[str, Any]:
    url = db_manager.database_url
    if not url.startswith('sqlite') or ':memory:' in url or ':///' not in url:
        return {'ok': True}
    raw_path = url.split(':///', 1)[1].split('?', 1)[0]
    if not raw_path:
        return {'ok': True}
    db_file = Path(raw_path)
    parent = db_file.parent
    if not parent.exists():
        return {'ok': False, 'error': 'db_dir_missing'}
    if not os.access(parent, os.W_OK):
        return {'ok': False, 'error': 'db_dir_not_writable'}
    if db_file.exists() and not os.access(db_file, os.W_OK):
        return {'ok': False, 'error': 'db_file_not_writable'}
    return {'ok': True}


def _check_spa_entry() -> dict[str, Any]:
    spa_path = settings.ROOT_DIR / 'academy.html'
    if not spa_path.is_file():
        return {'ok': False, 'error': 'academy_html_missing'}
    try:
        size = spa_path.stat().st_size
    except OSError as exc:
        return {'ok': False, 'error': f'academy_html_stat_error: {type(exc).__name__}'}
    return {'ok': size > 0, 'sizeBytes': size}


async def build_readiness_response(db_manager: DatabaseManager) -> JSONResponse:
    """Проверяет реальную готовность БД (SQLAlchemy + Alembic + права записи), manifest.json и academy.html."""
    expected_head = get_expected_alembic_head()
    db_check = await db_manager.check_health(expected_alembic_head=expected_head)
    writable_check = _check_db_writable(db_manager)
    if db_check.get('ok') and not writable_check.get('ok'):
        db_check = {**db_check, **writable_check}
    checks: dict[str, dict[str, Any]] = {
        'database': db_check,
        'manifest': _check_manifest(),
        'spa': _check_spa_entry(),
    }
    ready = all(bool(item.get('ok')) for item in checks.values())
    payload = ReadinessResponse(ok=ready, checks=checks).model_dump()
    return JSONResponse(content=payload, status_code=200 if ready else 503)


@router.api_route('', methods=['GET', 'HEAD'], response_model=HealthResponse)
async def get_health() -> HealthResponse:
    """Liveness-проба сервиса."""
    return HealthResponse(ok=True)


@router.api_route('/ready', methods=['GET', 'HEAD'], response_model=ReadinessResponse)
async def get_readiness(
    db_manager: Annotated[DatabaseManager, Depends(get_db_manager)],
) -> JSONResponse:
    """Readiness-проба сервиса (БД, Alembic, manifest.json и academy.html)."""
    return await build_readiness_response(db_manager)


@probes_router.api_route('/healthz', methods=['GET', 'HEAD'], response_model=HealthResponse)
async def root_healthz() -> HealthResponse:
    """Корневая liveness-проба сервиса."""
    return HealthResponse(ok=True)


@probes_router.api_route('/readyz', methods=['GET', 'HEAD'], response_model=ReadinessResponse)
async def root_readyz(
    db_manager: Annotated[DatabaseManager, Depends(get_db_manager)],
) -> JSONResponse:
    """Корневая readiness-проба сервиса (БД, Alembic, manifest.json и academy.html)."""
    return await build_readiness_response(db_manager)
