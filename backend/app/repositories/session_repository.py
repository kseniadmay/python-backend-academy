from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.db.models import RevokedSession


class SessionRepository:
    """Асинхронный репозиторий отозванных сессионных токенов (jti)."""

    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def list_active_revoked(self, now_ts: int) -> dict[str, float]:
        stmt = select(RevokedSession).where(RevokedSession.expires_at > now_ts)
        rows = (await self._session.scalars(stmt)).all()
        return {row.jti: float(row.expires_at) for row in rows}

    async def purge_expired(self, now_ts: int) -> int:
        stmt = delete(RevokedSession).where(RevokedSession.expires_at <= now_ts)
        res = await self._session.execute(stmt)
        return int(getattr(res, 'rowcount', 0) or 0)

    async def add_revoked(self, jti: str, expires_at: int, now_ts: int) -> None:
        await self.purge_expired(now_ts)
        existing = await self._session.get(RevokedSession, jti)
        if existing is not None:
            if expires_at > existing.expires_at:
                existing.expires_at = expires_at
            return
        self._session.add(RevokedSession(jti=jti, expires_at=expires_at))
