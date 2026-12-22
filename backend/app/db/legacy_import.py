import hashlib
import json
import logging
import time
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.core.config import read_json_file
from backend.app.db.models import FeedbackReport, SyncRevision, SyncState
from backend.app.services.sync_merge import sanitize_academy_state

logger = logging.getLogger('academy.db.import')


def _backup_legacy_file(src: Path) -> None:
    backup = src.with_name(f'{src.name}.migrated.bak')
    try:
        if not backup.exists():
            src.replace(backup)
        else:
            src.unlink(missing_ok=True)
    except OSError as exc:
        logger.warning('Не удалось переименовать legacy-файл %s в %s: %s', src, backup, exc)


def _hash_bundle_json(bundle_json: str) -> str:
    return hashlib.sha256(bundle_json.encode('utf-8')).hexdigest()


async def import_legacy_json_if_needed(session: AsyncSession, data_dir: Path) -> dict[str, int]:
    """
    Одноразово переносит legacy JSON-файлы (progress_sync.json и user_feedback_queue.json)
    в таблицы SQLite/PostgreSQL, если таблицы ещё пусты.
    """
    imported = {'sync': 0, 'feedback': 0}

    sync_candidates = [data_dir / 'db' / 'progress_sync.json', data_dir / 'progress_sync.json']
    sync_file = next((p for p in sync_candidates if p.is_file()), None)
    if sync_file is not None:
        existing_sync = await session.scalar(select(func.count()).select_from(SyncState))
        if not existing_sync:
            raw = read_json_file(sync_file, default=None, logger=logger)
            if isinstance(raw, dict) and isinstance(raw.get('bundle'), dict):
                bundle: dict[str, Any] = dict(raw['bundle'])
                if isinstance(bundle.get('academyState'), dict):
                    bundle['academyState'] = sanitize_academy_state(bundle['academyState'])
                bundle_json = json.dumps(bundle, ensure_ascii=False, separators=(',', ':'))
                payload_hash = _hash_bundle_json(bundle_json)
                updated_at_ms = int(raw.get('updatedAt') or int(time.time() * 1000))
                device = str(raw.get('device') or 'legacy-import')[:128]
                client_id = str(raw.get('clientId') or device)[:128]

                session.add(
                    SyncState(
                        id=1,
                        updated_at_ms=updated_at_ms,
                        device=device,
                        client_id=client_id,
                        payload_sha256=payload_hash,
                        bundle_json=bundle_json,
                    )
                )
                session.add(
                    SyncRevision(
                        created_at_ms=updated_at_ms,
                        device=device,
                        client_id=client_id,
                        base_updated_at_ms=0,
                        status='imported',
                        payload_sha256=payload_hash,
                        bundle_json=bundle_json,
                    )
                )
                await session.commit()
                _backup_legacy_file(sync_file)
                imported['sync'] = 1
                logger.info('Импортирован legacy progress_sync.json в БД (updatedAt=%s)', updated_at_ms)

    fb_candidates = [data_dir / 'db' / 'user_feedback_queue.json', data_dir / 'user_feedback_queue.json']
    feedback_file = next((p for p in fb_candidates if p.is_file()), None)
    if feedback_file is not None:
        existing_fb = await session.scalar(select(func.count()).select_from(FeedbackReport))
        if not existing_fb:
            raw_list = read_json_file(feedback_file, default=None, logger=logger)
            if isinstance(raw_list, list) and raw_list:
                now_iso = datetime.now(UTC).isoformat()
                now_display = datetime.now(UTC).strftime('%d.%m.%Y, %H:%M:%S')
                count = 0
                for item in raw_list:
                    if not isinstance(item, dict):
                        continue
                    text_val = str(item.get('text') or item.get('message') or '').strip()[:2000]
                    context_val = str(item.get('context') or 'general').strip()[:500] or 'general'
                    if not text_val and context_val == 'general':
                        continue
                    meta_val = item.get('meta')
                    meta_json = json.dumps(meta_val, ensure_ascii=False) if isinstance(meta_val, dict) else None
                    session.add(
                        FeedbackReport(
                            context=context_val,
                            text=text_val,
                            user_agent=str(item['userAgent'])[:512] if item.get('userAgent') else None,
                            timestamp=str(item.get('timestamp') or now_iso)[:64],
                            created_at_display=str(item.get('createdAt') or now_display)[:64],
                            meta_json=meta_json,
                        )
                    )
                    count += 1
                if count > 0:
                    await session.commit()
                    imported['feedback'] = count
                    logger.info('Импортировано %d legacy замечаний в БД', count)
                _backup_legacy_file(feedback_file)

    return imported
