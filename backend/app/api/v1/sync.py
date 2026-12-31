from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status

from backend.app.api.deps import get_read_sync_service, get_sync_service
from backend.app.core.security import require_admin, require_sync_auth
from backend.app.schemas.progress import (
    SyncPullResponse,
    SyncPushRequest,
    SyncPushResponse,
    SyncRestoreResponse,
    SyncRevisionListResponse,
)
from backend.app.services.sync_service import SyncService

router = APIRouter(prefix='/sync', tags=['Sync'])


@router.get('', response_model=SyncPullResponse)
async def pull_progress(
    _auth: Annotated[str | None, Depends(require_sync_auth)],
    service: Annotated[SyncService, Depends(get_read_sync_service)],
) -> SyncPullResponse:
    """Получение актуального прогресса из БД."""
    return await service.pull_progress()


@router.post('', response_model=SyncPushResponse)
async def push_progress(
    payload: SyncPushRequest,
    response: Response,
    _auth: Annotated[str | None, Depends(require_sync_auth)],
    service: Annotated[SyncService, Depends(get_sync_service)],
) -> SyncPushResponse:
    """Сохранение прогресса с транзакционным слиянием, журналом ревизий и защитой от потерянных обновлений."""
    result, http_status = await service.process_push(payload)
    response.status_code = http_status
    return result


@router.get('/revisions', response_model=SyncRevisionListResponse)
async def list_sync_revisions(
    _admin: Annotated[str, Depends(require_admin)],
    service: Annotated[SyncService, Depends(get_read_sync_service)],
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
) -> SyncRevisionListResponse:
    """Просмотр журнала сохранённых ревизий прогресса (для аудита и восстановления)."""
    return await service.list_revisions(limit=limit, offset=offset)


@router.post('/revisions/{revision_id}/restore', response_model=SyncRestoreResponse)
async def restore_sync_revision(
    revision_id: int,
    admin: Annotated[str, Depends(require_admin)],
    service: Annotated[SyncService, Depends(get_sync_service)],
) -> SyncRestoreResponse:
    """Восстановление актуального прогресса из выбранной ревизии."""
    restored = await service.restore_revision(revision_id, actor=admin)
    if restored is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f'Ревизия #{revision_id} не найдена',
        )
    return restored
