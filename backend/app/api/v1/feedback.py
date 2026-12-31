from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status

from backend.app.api.deps import get_feedback_service, get_read_feedback_service
from backend.app.core.security import require_admin, require_write_auth
from backend.app.schemas.feedback import (
    BugReportCreate,
    BugReportDeleteResponse,
    BugReportListResponse,
    BugReportResponse,
)
from backend.app.services.feedback_service import FeedbackService

router = APIRouter(prefix='/feedback', tags=['Feedback'])


@router.get('', response_model=BugReportListResponse)
async def list_reports(
    _admin: Annotated[str, Depends(require_admin)],
    service: Annotated[FeedbackService, Depends(get_read_feedback_service)],
    limit: int = Query(200, ge=1, le=500),
    offset: int = Query(0, ge=0),
) -> BugReportListResponse:
    """Получение списка накопленных замечаний и отзывов (только для администратора)."""
    return await service.list_reports(limit=limit, offset=offset)


@router.post('', response_model=BugReportResponse)
async def submit_report(
    report: BugReportCreate,
    _auth: Annotated[str, Depends(require_write_auth)],
    service: Annotated[FeedbackService, Depends(get_feedback_service)],
) -> BugReportResponse:
    """Отправка замечания или сообщения об ошибке из интерфейса."""
    return await service.add_report(report)


@router.delete('/{report_id}', response_model=BugReportDeleteResponse)
async def delete_report(
    report_id: int,
    _admin: Annotated[str, Depends(require_admin)],
    service: Annotated[FeedbackService, Depends(get_feedback_service)],
) -> BugReportDeleteResponse:
    """Удаление обработанного замечания по ID."""
    result = await service.delete_report(report_id)
    if result is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f'Замечание #{report_id} не найдено',
        )
    return result
