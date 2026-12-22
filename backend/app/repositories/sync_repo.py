from sqlalchemy import delete, desc, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.db.models import SyncRevision, SyncState


class SyncRepository:
    """Асинхронный репозиторий состояния синхронизации и журнала ревизий."""

    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def get_state(self) -> SyncState | None:
        return await self._session.get(SyncState, 1)

    async def upsert_state(
        self,
        *,
        updated_at_ms: int,
        device: str,
        client_id: str,
        payload_sha256: str,
        bundle_json: str,
    ) -> SyncState:
        state = await self.get_state()
        if state is None:
            state = SyncState(
                id=1,
                updated_at_ms=updated_at_ms,
                device=device,
                client_id=client_id,
                payload_sha256=payload_sha256,
                bundle_json=bundle_json,
            )
            self._session.add(state)
        else:
            state.updated_at_ms = updated_at_ms
            state.device = device
            state.client_id = client_id
            state.payload_sha256 = payload_sha256
            state.bundle_json = bundle_json
        return state

    async def add_revision(
        self,
        *,
        created_at_ms: int,
        device: str,
        client_id: str,
        base_updated_at_ms: int,
        status: str,
        payload_sha256: str,
        bundle_json: str,
    ) -> SyncRevision:
        rev = SyncRevision(
            created_at_ms=created_at_ms,
            device=device,
            client_id=client_id,
            base_updated_at_ms=base_updated_at_ms,
            status=status,
            payload_sha256=payload_sha256,
            bundle_json=bundle_json,
        )
        self._session.add(rev)
        await self._session.flush()
        return rev

    async def prune_revisions(self, keep_last: int) -> int:
        """Удаляет старые ревизии сверх лимита keep_last."""
        if keep_last <= 0:
            return 0
        keep_ids_subq = (
            select(SyncRevision.id)
            .order_by(desc(SyncRevision.id))
            .limit(keep_last)
        )
        result = await self._session.execute(
            delete(SyncRevision).where(SyncRevision.id.not_in(keep_ids_subq))
        )
        return int(getattr(result, 'rowcount', 0) or 0)

    async def list_revisions(self, *, limit: int = 20, offset: int = 0) -> tuple[int, list[SyncRevision]]:
        total = int(await self._session.scalar(select(func.count()).select_from(SyncRevision)) or 0)
        stmt = (
            select(SyncRevision)
            .order_by(desc(SyncRevision.id))
            .offset(offset)
            .limit(limit)
        )
        rows = list((await self._session.scalars(stmt)).all())
        return total, rows

    async def get_revision(self, revision_id: int) -> SyncRevision | None:
        return await self._session.get(SyncRevision, revision_id)
