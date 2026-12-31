import json
import logging
from datetime import UTC, datetime

from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.core.config import settings
from backend.app.repositories.feedback_repo import FeedbackRepository
from backend.app.schemas.feedback import (
    BugReportCreate,
    BugReportDeleteResponse,
    BugReportItem,
    BugReportListResponse,
    BugReportResponse,
)

logger = logging.getLogger('academy.feedback')


class FeedbackService:
    """Асинхронный сервис замечаний и обратной связи поверх SQLAlchemy."""

    def __init__(self, session: AsyncSession) -> None:
        self._session = session
        self._repo = FeedbackRepository(session)

    async def list_reports(self, *, limit: int = 200, offset: int = 0) -> BugReportListResponse:
        total, rows = await self._repo.list_all(limit=limit, offset=offset)
        items: list[BugReportItem] = []
        for row in rows:
            meta_dict = None
            if row.meta_json:
                try:
                    parsed = json.loads(row.meta_json)
                    if isinstance(parsed, dict):
                        meta_dict = parsed
                except json.JSONDecodeError:
                    meta_dict = None
            items.append(
                BugReportItem(
                    id=row.id,
                    context=row.context,
                    text=row.text,
                    message=row.text,
                    userAgent=row.user_agent,
                    timestamp=row.timestamp,
                    createdAt=row.created_at_display,
                    meta=meta_dict,
                )
            )
        return BugReportListResponse(ok=True, count=total, reports=items)

    async def add_report(self, payload: BugReportCreate) -> BugReportResponse:
        now_utc = datetime.now(UTC)
        context_val = (payload.context or 'general').strip()[:500] or 'general'
        text_val = payload.resolved_text()
        # Всегда используем серверную UTC-метку времени, не доверяя клиентским timestamp/createdAt
        ts_val = now_utc.isoformat()
        created_val = now_utc.strftime('%d.%m.%Y, %H:%M:%S')
        meta_json = (
            json.dumps(payload.meta, ensure_ascii=False, allow_nan=False)
            if isinstance(payload.meta, dict)
            else None
        )

        report, total = await self._repo.create(
            context=context_val,
            text=text_val,
            user_agent=payload.userAgent.strip()[:512] if payload.userAgent else None,
            timestamp=ts_val,
            created_at_display=created_val,
            meta_json=meta_json,
        )
        max_reports = max(10, int(settings.FEEDBACK_MAX_REPORTS or 500))
        if total > max_reports:
            pruned = await self._repo.prune_reports(max_reports)
            if pruned > 0:
                total = max(0, total - pruned)
        await self._session.commit()
        logger.info('Новое замечание #%d сохранено в БД (всего: %d)', report.id, total)
        return BugReportResponse(ok=True, count=total, id=report.id)

    async def delete_report(self, report_id: int) -> BugReportDeleteResponse | None:
        deleted, total = await self._repo.delete_by_id(report_id)
        if not deleted:
            return None
        await self._session.commit()
        logger.info('Замечание #%d удалено из БД (осталось: %d)', report_id, total)
        return BugReportDeleteResponse(ok=True, deletedId=report_id, count=total)
