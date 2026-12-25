import json
from typing import Any

from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse

from backend.app.api.deps import get_db_manager
from backend.app.core.config import settings
from backend.app.db.migrations import get_expected_alembic_head
from backend.app.db.session import DatabaseManager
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
    """Проверяет реальную готовность БД (SQLAlchemy + Alembic), manifest.json и academy.html."""
    expected_head = get_expected_alembic_head()
    checks: dict[str, dict[str, Any]] = {
        'database': await db_manager.check_health(expected_alembic_head=expected_head),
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
    db_manager: DatabaseManager = Depends(get_db_manager),
) -> JSONResponse:
    """Readiness-проба сервиса (БД, Alembic, manifest.json и academy.html)."""
    return await build_readiness_response(db_manager)
