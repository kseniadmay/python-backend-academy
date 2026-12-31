from typing import Any

from sqlalchemy import delete, desc, func, select
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.db.models import SyncRevision, SyncState


class SyncRepository:
    """Асинхронный репозиторий состояния синхронизации и журнала ревизий."""

    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    def _is_postgres(self) -> bool:
        bind: Any
        try:
            bind = self._session.get_bind()
        except Exception:
            bind = self._session.bind
        return bool(bind is not None and bind.dialect.name == 'postgresql')

    async def get_state(self, *, for_update: bool = False) -> SyncState | None:
        stmt = select(SyncState).where(SyncState.id == 1)
        if for_update and self._is_postgres():
            stmt = stmt.with_for_update()
        return await self._session.scalar(stmt)

    async def get_state_for_update(self) -> SyncState | None:
        """Возвращает строку sync_state с row-level блокировкой на PostgreSQL (и сериализацией первого пуша)."""
        if self._is_postgres():
            await self._session.execute(
                pg_insert(SyncState)
                .values(
                    id=1,
                    updated_at_ms=0,
                    device='',
                    client_id='',
                    payload_sha256='',
                    bundle_json='{}',
                )
                .on_conflict_do_nothing(index_elements=['id'])
            )
            row = await self._session.scalar(
                select(SyncState).where(SyncState.id == 1).with_for_update()
            )
            if row is not None and row.updated_at_ms == 0 and row.payload_sha256 == '':
                return None
            return row
        return await self.get_state()

    async def upsert_state(
        self,
        *,
        updated_at_ms: int,
        device: str,
        client_id: str,
        payload_sha256: str,
        bundle_json: str,
    ) -> SyncState:
        if self._is_postgres():
            await self._session.execute(
                pg_insert(SyncState)
                .values(
                    id=1,
                    updated_at_ms=updated_at_ms,
                    device=device,
                    client_id=client_id,
                    payload_sha256=payload_sha256,
                    bundle_json=bundle_json,
                )
                .on_conflict_do_nothing(index_elements=['id'])
            )
            state = await self.get_state(for_update=True)
            if state is None:
                raise RuntimeError('Не удалось получить строку sync_state после ON CONFLICT DO NOTHING')
            state.updated_at_ms = updated_at_ms
            state.device = device
            state.client_id = client_id
            state.payload_sha256 = payload_sha256
            state.bundle_json = bundle_json
            return state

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
        cutoff_stmt = (
            select(SyncRevision.id)
            .order_by(desc(SyncRevision.id))
            .offset(keep_last - 1)
            .limit(1)
        )
        cutoff_id = await self._session.scalar(cutoff_stmt)
        if cutoff_id is None:
            return 0
        result = await self._session.execute(
            delete(SyncRevision).where(SyncRevision.id < cutoff_id)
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
