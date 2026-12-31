import time
from typing import Annotated

from fastapi import APIRouter, Depends, Response
from fastapi.responses import JSONResponse

from backend.app.api.deps import (
    get_db_manager,
    get_feedback_service,
    get_read_feedback_service,
    get_read_sync_service,
    get_sync_service,
)
from backend.app.api.v1.health import build_readiness_response
from backend.app.core.security import require_admin, require_sync_auth, require_write_auth
from backend.app.db.session import DatabaseManager
from backend.app.schemas.common import HealthResponse, PingResponse, ReadinessResponse
from backend.app.schemas.feedback import BugReportCreate, BugReportListResponse, BugReportResponse
from backend.app.schemas.progress import SyncPullResponse, SyncPushRequest, SyncPushResponse
from backend.app.services.feedback_service import FeedbackService
from backend.app.services.sync_service import SyncService

legacy_router = APIRouter(tags=['Legacy Compatibility'])


@legacy_router.api_route('/healthz', methods=['GET', 'HEAD'], response_model=HealthResponse)
async def legacy_healthz() -> HealthResponse:
    return HealthResponse(ok=True)


@legacy_router.api_route('/readyz', methods=['GET', 'HEAD'], response_model=ReadinessResponse)
async def legacy_readyz(
    db_manager: Annotated[DatabaseManager, Depends(get_db_manager)],
) -> JSONResponse:
    return await build_readiness_response(db_manager)


@legacy_router.get('/api/ping', response_model=PingResponse)
async def legacy_ping() -> PingResponse:
    return PingResponse(status='ok', time=int(time.time() * 1000))


@legacy_router.get('/api/bug-report', response_model=BugReportListResponse)
async def legacy_get_bug_reports(
    _admin: Annotated[str, Depends(require_admin)],
    service: Annotated[FeedbackService, Depends(get_read_feedback_service)],
) -> BugReportListResponse:
    return await service.list_reports()


@legacy_router.post('/api/bug-report', response_model=BugReportResponse)
async def legacy_post_bug_report(
    report: BugReportCreate,
    _auth: Annotated[str, Depends(require_write_auth)],
    service: Annotated[FeedbackService, Depends(get_feedback_service)],
) -> BugReportResponse:
    return await service.add_report(report)


@legacy_router.get('/api/sync', response_model=SyncPullResponse)
async def legacy_get_sync(
    _auth: Annotated[str | None, Depends(require_sync_auth)],
    service: Annotated[SyncService, Depends(get_read_sync_service)],
) -> SyncPullResponse:
    return await service.pull_progress()


@legacy_router.post('/api/sync', response_model=SyncPushResponse)
async def legacy_post_sync(
    payload: SyncPushRequest,
    response: Response,
    _auth: Annotated[str | None, Depends(require_sync_auth)],
    service: Annotated[SyncService, Depends(get_sync_service)],
) -> SyncPushResponse:
    result, http_status = await service.process_push(payload)
    response.status_code = http_status
    return result
