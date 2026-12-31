from sqlalchemy import delete, desc, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.db.models import FeedbackReport


class FeedbackRepository:
    """Асинхронный репозиторий замечаний и отзывов."""

    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def list_all(self, *, limit: int = 200, offset: int = 0) -> tuple[int, list[FeedbackReport]]:
        total = int(await self._session.scalar(select(func.count()).select_from(FeedbackReport)) or 0)
        stmt = (
            select(FeedbackReport)
            .order_by(desc(FeedbackReport.id))
            .offset(offset)
            .limit(limit)
        )
        rows = list((await self._session.scalars(stmt)).all())
        return total, rows

    async def create(
        self,
        *,
        context: str,
        text: str,
        user_agent: str | None,
        timestamp: str,
        created_at_display: str,
        meta_json: str | None,
    ) -> tuple[FeedbackReport, int]:
        report = FeedbackReport(
            context=context,
            text=text,
            user_agent=user_agent,
            timestamp=timestamp,
            created_at_display=created_at_display,
            meta_json=meta_json,
        )
        self._session.add(report)
        await self._session.flush()
        total = int(await self._session.scalar(select(func.count()).select_from(FeedbackReport)) or 0)
        return report, total

    async def prune_reports(self, keep_last: int) -> int:
        if keep_last <= 0:
            return 0
        cutoff_stmt = (
            select(FeedbackReport.id)
            .order_by(desc(FeedbackReport.id))
            .offset(keep_last - 1)
            .limit(1)
        )
        cutoff_id = await self._session.scalar(cutoff_stmt)
        if cutoff_id is None:
            return 0
        result = await self._session.execute(
            delete(FeedbackReport).where(FeedbackReport.id < cutoff_id)
        )
        return int(getattr(result, 'rowcount', 0) or 0)

    async def delete_by_id(self, report_id: int) -> tuple[bool, int]:
        report = await self._session.get(FeedbackReport, report_id)
        if report is None:
            total = int(await self._session.scalar(select(func.count()).select_from(FeedbackReport)) or 0)
            return False, total
        await self._session.delete(report)
        await self._session.flush()
        total = int(await self._session.scalar(select(func.count()).select_from(FeedbackReport)) or 0)
        return True, total
