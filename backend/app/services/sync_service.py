import hashlib
import json
import logging
import re
import time
from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.core.config import settings
from backend.app.repositories.sync_repo import SyncRepository
from backend.app.schemas.progress import (
    ProgressBundle,
    SyncPullResponse,
    SyncPushRequest,
    SyncPushResponse,
    SyncRestoreResponse,
    SyncRevisionItem,
    SyncRevisionListResponse,
)
from backend.app.services.sync_merge import (
    merge_academy_states,
    merge_tech_interview_states,
    sanitize_academy_state,
    state_epoch,
)

logger = logging.getLogger('academy.sync')

__all__ = [
    'SyncService',
    'merge_academy_states',
    'sanitize_academy_state',
]


_LOG_CONTROL_RE = re.compile(r'[\r\n\x00-\x1f]+')


def _safe_log_str(val: str | None) -> str:
    return _LOG_CONTROL_RE.sub(' ', str(val or '')).strip()[:128]


def _serialize_bundle(bundle: dict[str, Any]) -> tuple[str, str]:
    raw = json.dumps(bundle, ensure_ascii=False, separators=(',', ':'), allow_nan=False)
    digest = hashlib.sha256(raw.encode('utf-8')).hexdigest()
    return raw, digest


def _merge_ide_status(base_map: Any, inc_map: Any) -> dict[str, Any]:
    out: dict[str, Any] = dict(base_map) if isinstance(base_map, dict) else {}
    inc = inc_map if isinstance(inc_map, dict) else {}
    solved_vals = {'mastered', 'solved', 'passed'}
    for k, v in inc.items():
        if out.get(k) in solved_vals and v not in solved_vals:
            continue
        out[k] = v
    return out


def _merge_ide_drafts(base_map: Any, inc_map: Any) -> dict[str, Any]:
    out: dict[str, Any] = dict(base_map) if isinstance(base_map, dict) else {}
    inc = inc_map if isinstance(inc_map, dict) else {}
    for k, v in inc.items():
        if (isinstance(v, str) and v.strip()) or k not in out:
            out[k] = v
    return out


def _parse_bundle(bundle_json: str) -> dict[str, Any]:
    parsed = json.loads(bundle_json)
    if not isinstance(parsed, dict):
        return {'academyState': {}, 'ideStatus': {}, 'ideDrafts': {}, 'techInterviewState': {}}
    if isinstance(parsed.get('academyState'), dict):
        parsed['academyState'] = sanitize_academy_state(parsed['academyState'])
    if not isinstance(parsed.get('techInterviewState'), dict):
        parsed['techInterviewState'] = {}
    return parsed


class SyncService:
    """Асинхронный сервис синхронизации прогресса поверх SQLAlchemy (ACID + журнал ревизий)."""

    def __init__(self, session: AsyncSession) -> None:
        self._session = session
        self._repo = SyncRepository(session)

    async def pull_progress(self) -> SyncPullResponse:
        state = await self._repo.get_state()
        if state is None:
            return SyncPullResponse(ok=True, updatedAt=0, device=None, bundle=None)

        bundle_dict = _parse_bundle(state.bundle_json)
        return SyncPullResponse(
            ok=True,
            updatedAt=state.updated_at_ms,
            device=state.device,
            bundle=ProgressBundle.model_validate(bundle_dict),
        )

    async def process_push(self, payload: SyncPushRequest) -> tuple[SyncPushResponse, int]:
        bundle = payload.bundle.model_dump()
        device = str(payload.device or 'unknown')[:128]
        client_id = str(payload.clientId or device)[:128]
        base_updated_at = int(payload.baseUpdatedAt or 0)

        stored = await self._repo.get_state_for_update()
        now_ms = int(time.time() * 1000)

        if stored is not None:
            stored_client_id = stored.client_id or stored.device or ''
            stored_updated_at = int(stored.updated_at_ms or 0)
            is_stale = (
                bool(stored_client_id)
                and stored_client_id != client_id
                and stored_updated_at > (base_updated_at + settings.SYNC_DEVICE_TTL_MS)
            )
            if is_stale:
                logger.warning(
                    'Конфликт устройств (%s vs %s) – требуется повторное слияние',
                    _safe_log_str(device),
                    _safe_log_str(stored.device),
                )
                stored_bundle = _parse_bundle(stored.bundle_json)
                return (
                    SyncPushResponse(
                        ok=False,
                        conflict=True,
                        updatedAt=stored_updated_at,
                        device=stored.device,
                        bundle=ProgressBundle.model_validate(stored_bundle),
                    ),
                    409,
                )

            # Гарантируем монотонность updatedAt даже при одновременных запросах в одну мс
            if now_ms <= stored_updated_at:
                now_ms = stored_updated_at + 1

            stored_bundle = _parse_bundle(stored.bundle_json)
            stored_epoch = state_epoch(stored_bundle.get('academyState'))
            inc_epoch = state_epoch(bundle.get('academyState'))
            if inc_epoch > stored_epoch:
                next_bundle: dict[str, Any] = {
                    'academyState': merge_academy_states({}, bundle.get('academyState')),
                    'ideStatus': _merge_ide_status({}, bundle.get('ideStatus')),
                    'ideDrafts': _merge_ide_drafts({}, bundle.get('ideDrafts')),
                    'techInterviewState': merge_tech_interview_states({}, bundle.get('techInterviewState')),
                }
            elif stored_epoch > inc_epoch:
                next_bundle = {
                    'academyState': merge_academy_states({}, stored_bundle.get('academyState')),
                    'ideStatus': _merge_ide_status({}, stored_bundle.get('ideStatus')),
                    'ideDrafts': _merge_ide_drafts({}, stored_bundle.get('ideDrafts')),
                    'techInterviewState': merge_tech_interview_states({}, stored_bundle.get('techInterviewState')),
                }
            else:
                next_bundle = {
                    'academyState': merge_academy_states(
                        stored_bundle.get('academyState'),
                        bundle.get('academyState'),
                    ),
                    'ideStatus': _merge_ide_status(stored_bundle.get('ideStatus'), bundle.get('ideStatus')),
                    'ideDrafts': _merge_ide_drafts(stored_bundle.get('ideDrafts'), bundle.get('ideDrafts')),
                    'techInterviewState': merge_tech_interview_states(
                        stored_bundle.get('techInterviewState'),
                        bundle.get('techInterviewState'),
                    ),
                }
        else:
            next_bundle = {
                'academyState': merge_academy_states({}, bundle.get('academyState')),
                'ideStatus': _merge_ide_status({}, bundle.get('ideStatus')),
                'ideDrafts': _merge_ide_drafts({}, bundle.get('ideDrafts')),
                'techInterviewState': merge_tech_interview_states({}, bundle.get('techInterviewState')),
            }

        bundle_json, payload_sha = _serialize_bundle(next_bundle)
        is_duplicate_payload = stored is not None and stored.payload_sha256 == payload_sha
        if is_duplicate_payload and stored is not None:
            effective_updated_at = int(stored.updated_at_ms or 0)
            effective_device = stored.device or device
            await self._session.rollback()
            logger.debug(
                'Дубликат payload пропущен без записи в БД (device=%s, updatedAt=%s)',
                _safe_log_str(effective_device),
                effective_updated_at,
            )
            return (
                SyncPushResponse(
                    ok=True,
                    updatedAt=effective_updated_at,
                    device=effective_device,
                    bundle=ProgressBundle.model_validate(next_bundle),
                ),
                200,
            )

        await self._repo.upsert_state(
            updated_at_ms=now_ms,
            device=device,
            client_id=client_id,
            payload_sha256=payload_sha,
            bundle_json=bundle_json,
        )
        await self._repo.add_revision(
            created_at_ms=now_ms,
            device=device,
            client_id=client_id,
            base_updated_at_ms=base_updated_at,
            status='applied',
            payload_sha256=payload_sha,
            bundle_json=bundle_json,
        )
        await self._repo.prune_revisions(settings.SYNC_MAX_REVISIONS)
        await self._session.commit()

        logger.info('Прогресс сохранён в БД (device=%s, updatedAt=%s)', _safe_log_str(device), now_ms)
        return (
            SyncPushResponse(
                ok=True,
                updatedAt=now_ms,
                device=device,
                bundle=ProgressBundle.model_validate(next_bundle),
            ),
            200,
        )

    async def list_revisions(self, *, limit: int = 20, offset: int = 0) -> SyncRevisionListResponse:
        total, rows = await self._repo.list_revisions(limit=limit, offset=offset)
        items = [
            SyncRevisionItem(
                id=r.id,
                createdAtMs=r.created_at_ms,
                device=r.device,
                clientId=r.client_id,
                baseUpdatedAtMs=r.base_updated_at_ms,
                status=r.status,
                payloadSha256=r.payload_sha256,
            )
            for r in rows
        ]
        return SyncRevisionListResponse(ok=True, total=total, revisions=items)

    async def restore_revision(self, revision_id: int, *, actor: str = 'admin') -> SyncRestoreResponse | None:
        target = await self._repo.get_revision(revision_id)
        if target is None:
            return None

        stored = await self._repo.get_state_for_update()
        now_ms = int(time.time() * 1000)
        if stored is not None and now_ms <= stored.updated_at_ms:
            now_ms = stored.updated_at_ms + 1

        prev_epoch = 0
        if stored is not None:
            prev_epoch = state_epoch(_parse_bundle(stored.bundle_json).get('academyState'))
        restore_epoch = max(now_ms, prev_epoch + 1)

        bundle_dict = _parse_bundle(target.bundle_json)
        if not isinstance(bundle_dict.get('academyState'), dict):
            bundle_dict['academyState'] = {}
        bundle_dict['academyState']['restoreEpoch'] = restore_epoch
        bundle_dict['academyState']['updatedAt'] = now_ms
        bundle_json, payload_sha = _serialize_bundle(bundle_dict)

        device = f'restore:{actor}'[:128]
        await self._repo.upsert_state(
            updated_at_ms=now_ms,
            device=device,
            client_id=device,
            payload_sha256=payload_sha,
            bundle_json=bundle_json,
        )
        await self._repo.add_revision(
            created_at_ms=now_ms,
            device=device,
            client_id=device,
            base_updated_at_ms=target.created_at_ms,
            status='restored',
            payload_sha256=payload_sha,
            bundle_json=bundle_json,
        )
        await self._repo.prune_revisions(settings.SYNC_MAX_REVISIONS)
        await self._session.commit()

        logger.info('Прогресс восстановлен из ревизии #%s (actor=%s)', revision_id, actor)
        return SyncRestoreResponse(
            ok=True,
            restoredFromRevisionId=revision_id,
            updatedAt=now_ms,
            bundle=ProgressBundle.model_validate(bundle_dict),
        )
