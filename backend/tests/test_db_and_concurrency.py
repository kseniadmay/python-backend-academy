import asyncio
import contextlib
import json
import sqlite3
from pathlib import Path
from typing import Any
from unittest.mock import AsyncMock, MagicMock, patch

import httpx
import pytest
from alembic import command
from fastapi.testclient import TestClient
from sqlalchemy import event
from sqlalchemy.exc import OperationalError

from backend.app.core.config import settings
from backend.app.db.migrations import build_alembic_config, get_expected_alembic_head
from backend.app.db.session import DatabaseManager
from backend.app.main import create_app
from backend.app.repositories.sync_repo import SyncRepository
from backend.app.schemas.progress import SyncPushRequest
from backend.app.services.sync_service import SyncService
from backend.tests.conftest import TEST_ADMIN_HASH, TEST_ADMIN_PASSWORD, TEST_ADMIN_USER


def test_legacy_json_auto_import_and_idempotency(tmp_path: Path) -> None:
    data_dir = tmp_path / 'data'
    db_dir = data_dir / 'db'
    db_dir.mkdir(parents=True)

    legacy_sync = data_dir / 'progress_sync.json'
    legacy_sync.write_text(
        json.dumps(
            {
                'updatedAt': 1796923000000,
                'device': 'old-phone',
                'clientId': 'old-phone-id',
                'bundle': {
                    'academyState': {'xp': 777, 'readNotes': ['\ufffd-003']},
                    'ideStatus': {'5': 'passed'},
                    'ideDrafts': {'5': 'def f(): return 5'},
                },
            },
            ensure_ascii=False,
        ),
        encoding='utf-8',
    )
    legacy_fb = data_dir / 'user_feedback_queue.json'
    legacy_fb.write_text(
        json.dumps([{'context': '#/cards', 'text': 'Старое замечание', 'timestamp': '2026-10-01T10:00:00Z'}]),
        encoding='utf-8',
    )

    db_url = f"sqlite+aiosqlite:///{(db_dir / 'academy.sqlite3').as_posix()}"
    with patch.object(settings, 'DATA_DIR', data_dir):
        app = create_app(database_url=db_url, run_migrations_on_startup=True)
        with TestClient(app) as tc:
            sync_res = tc.get('/api/v1/sync')
            assert sync_res.status_code == 200
            data = sync_res.json()
            assert data['updatedAt'] == 1796923000000
            assert data['bundle']['academyState']['xp'] == 777
            assert data['bundle']['academyState']['readNotes'] == ['К-003']

            assert tc.get('/api/v1/feedback').status_code == 401
            with (
                patch.object(settings, 'ADMIN_USERNAME', TEST_ADMIN_USER),
                patch.object(settings, 'ADMIN_PASSWORD_HASH', TEST_ADMIN_HASH),
            ):
                assert tc.post(
                    '/api/v1/auth/login',
                    json={'username': TEST_ADMIN_USER, 'password': TEST_ADMIN_PASSWORD},
                ).status_code == 200
                fb_res = tc.get('/api/v1/feedback')
                assert fb_res.status_code == 200
                assert fb_res.json()['count'] == 1
                assert fb_res.json()['reports'][0]['text'] == 'Старое замечание'

    # Оригинальные файлы безопасно перенесены в .migrated.bak
    assert not legacy_sync.exists()
    assert (data_dir / 'progress_sync.json.migrated.bak').is_file()
    assert not legacy_fb.exists()
    assert (data_dir / 'user_feedback_queue.json.migrated.bak').is_file()


@pytest.mark.asyncio
async def test_concurrent_async_sync_and_feedback_writes_sqlite_wal(tmp_path: Path) -> None:
    """Настоящий конкурентный стресс-тест без внешних локов: 16 параллельных записей в SQLite WAL."""
    db_file = tmp_path / 'concurrent.sqlite3'
    db_url = f'sqlite+aiosqlite:///{db_file.as_posix()}'
    app = create_app(database_url=db_url, run_migrations_on_startup=True)

    async with app.router.lifespan_context(app):
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(transport=transport, base_url='http://testserver') as ac:
            with patch.object(settings, 'RATE_LIMIT_ENABLED', False):
                async def _push_note(idx: int) -> httpx.Response:
                    return await ac.post(
                        '/api/v1/sync',
                        json={
                            'bundle': {
                                'academyState': {'xp': 100 + idx, 'readNotes': [f'К-{idx:03d}']},
                                'ideStatus': {str(idx): 'passed'},
                                'ideDrafts': {},
                            },
                            'baseUpdatedAt': 0,
                            'device': 'same-device',
                            'clientId': 'same-client',
                        },
                    )

                async def _post_fb(idx: int) -> httpx.Response:
                    return await ac.post(
                        '/api/v1/feedback',
                        json={'context': f'#/unit/{idx}', 'text': f'Параллельный отзыв {idx}'},
                    )

                sync_tasks = [_push_note(i) for i in range(1, 13)]
                fb_tasks = [_post_fb(i) for i in range(1, 9)]
                responses = await asyncio.gather(*sync_tasks, *fb_tasks)

                for resp in responses:
                    assert resp.status_code == 200, f'Ошибка конкурентной записи: {resp.status_code} {resp.text}'

                final_sync = await ac.get('/api/v1/sync')
                assert final_sync.status_code == 200
                final_notes = set(final_sync.json()['bundle']['academyState']['readNotes'])
                expected_notes = {f'К-{i:03d}' for i in range(1, 13)}
                assert final_notes == expected_notes

                assert await ac.get('/api/v1/feedback') is not None
                with (
                    patch.object(settings, 'ADMIN_USERNAME', TEST_ADMIN_USER),
                    patch.object(settings, 'ADMIN_PASSWORD_HASH', TEST_ADMIN_HASH),
                ):
                    await ac.post(
                        '/api/v1/auth/login',
                        json={'username': TEST_ADMIN_USER, 'password': TEST_ADMIN_PASSWORD},
                    )
                    final_fb = await ac.get('/api/v1/feedback')
                    assert final_fb.status_code == 200
                    assert final_fb.json()['count'] == 8


def test_sync_revisions_auto_prune_respects_limit(tmp_path: Path) -> None:
    db_file = tmp_path / 'prune.sqlite3'
    db_url = f'sqlite+aiosqlite:///{db_file.as_posix()}'
    app = create_app(database_url=db_url, run_migrations_on_startup=True)

    with (
        patch.object(settings, 'SYNC_MAX_REVISIONS', 5),
        patch.object(settings, 'RATE_LIMIT_ENABLED', False),
        TestClient(app) as tc,
    ):
        for i in range(1, 9):
            res = tc.post(
                '/api/v1/sync',
                json={
                    'bundle': {'academyState': {'xp': i * 10}, 'ideStatus': {}, 'ideDrafts': {}},
                    'baseUpdatedAt': 0,
                    'device': 'pc',
                    'clientId': 'pc-1',
                },
            )
            assert res.status_code == 200

        # Проверяем через прямое обращение к БД через login -> revisions
        from backend.tests.conftest import TEST_ADMIN_HASH, TEST_ADMIN_PASSWORD, TEST_ADMIN_USER

        with (
            patch.object(settings, 'ADMIN_USERNAME', TEST_ADMIN_USER),
            patch.object(settings, 'ADMIN_PASSWORD_HASH', TEST_ADMIN_HASH),
        ):
            assert tc.post(
                '/api/v1/auth/login',
                json={'username': TEST_ADMIN_USER, 'password': TEST_ADMIN_PASSWORD},
            ).status_code == 200
            revs = tc.get('/api/v1/sync/revisions?limit=20')
            assert revs.status_code == 200
            assert revs.json()['total'] == 5


@pytest.mark.asyncio
async def test_read_endpoints_do_not_block_on_active_sqlite_write_lock(tmp_path: Path) -> None:
    """GET-ручки должны открывать BEGIN (без IMMEDIATE) и не блокироваться на активном write-локе SQLite WAL."""
    db_file = tmp_path / 'readonly_check.sqlite3'
    db_url = f'sqlite+aiosqlite:///{db_file.as_posix()}'
    app = create_app(database_url=db_url, run_migrations_on_startup=True)

    begin_statements: list[str] = []

    async with app.router.lifespan_context(app):
        sync_engine = app.state.db_manager.engine.sync_engine

        @event.listens_for(sync_engine, 'before_cursor_execute')
        def _capture_begin(
            _conn: Any,
            _cursor: Any,
            statement: str,
            _parameters: Any,
            _context: Any,
            _executemany: bool,
        ) -> None:
            stripped = statement.strip().upper()
            if stripped.startswith('BEGIN'):
                begin_statements.append(stripped)

        writer = sqlite3.connect(db_file, timeout=0.2, isolation_level=None)
        try:
            writer.execute('PRAGMA journal_mode = WAL;')
            writer.execute('BEGIN IMMEDIATE;')
            transport = httpx.ASGITransport(app=app)
            async with httpx.AsyncClient(transport=transport, base_url='http://testserver') as ac:
                resp = await ac.get('/api/v1/sync')
            assert resp.status_code == 200
            assert 'BEGIN' in begin_statements
            assert 'BEGIN IMMEDIATE' not in begin_statements
        finally:
            with contextlib.suppress(sqlite3.Error):
                writer.execute('ROLLBACK;')
            writer.close()


@pytest.mark.asyncio
async def test_sync_service_uses_get_state_for_update_and_detects_postgres_bind(tmp_path: Path) -> None:
    """SyncRepository._is_postgres() использует get_bind(), а SyncService вызывает get_state_for_update()."""
    pg_session = MagicMock()
    pg_bind = MagicMock()
    pg_bind.dialect.name = 'postgresql'
    pg_session.get_bind.return_value = pg_bind
    pg_session.bind = None
    assert SyncRepository(pg_session)._is_postgres() is True

    db_file = tmp_path / 'for_update_check.sqlite3'
    db_url = f'sqlite+aiosqlite:///{db_file.as_posix()}'
    app = create_app(database_url=db_url, run_migrations_on_startup=True)

    async with app.router.lifespan_context(app), app.state.db_manager.session_factory() as session:
        service = SyncService(session)
        with patch.object(
            service._repo,
            'get_state_for_update',
            new=AsyncMock(wraps=service._repo.get_state_for_update),
        ) as spy_lock:
            payload = SyncPushRequest.model_validate(
                {
                    'bundle': {'academyState': {'xp': 42}, 'ideStatus': {}, 'ideDrafts': {}},
                    'baseUpdatedAt': 0,
                    'device': 'test-dev',
                    'clientId': 'test-client',
                }
            )
            _, status_code = await service.process_push(payload)
            assert status_code == 200
            assert spy_lock.await_count == 1

            revs = await service.list_revisions(limit=5, offset=0)
            assert revs.total == 1
            rev_id = revs.revisions[0].id
            restored = await service.restore_revision(rev_id, actor='admin')
            assert restored is not None
            assert spy_lock.await_count == 2


@pytest.mark.asyncio
async def test_sync_push_returns_device_and_skips_upsert_on_duplicate_payload(tmp_path: Path) -> None:
    """Дубликат payload не вызывает upsert_state/add_revision и сохраняет прежние updatedAt и device."""
    db_file = tmp_path / 'dup_payload.sqlite3'
    db_url = f'sqlite+aiosqlite:///{db_file.as_posix()}'
    app = create_app(database_url=db_url, run_migrations_on_startup=True)

    async with app.router.lifespan_context(app):
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(transport=transport, base_url='http://testserver') as ac:
            bundle = {
                'academyState': {'xp': 321, 'readNotes': ['К-001']},
                'ideStatus': {'1': 'passed'},
                'ideDrafts': {},
            }
            r1 = await ac.post(
                '/api/v1/sync',
                json={'bundle': bundle, 'baseUpdatedAt': 0, 'device': 'pc-main', 'clientId': 'client-1'},
            )
            assert r1.status_code == 200
            d1 = r1.json()
            assert d1['device'] == 'pc-main'
            ts1 = d1['updatedAt']

            r2 = await ac.post(
                '/api/v1/sync',
                json={'bundle': bundle, 'baseUpdatedAt': ts1, 'device': 'phone-second', 'clientId': 'client-1'},
            )
            assert r2.status_code == 200
            d2 = r2.json()
            assert d2['updatedAt'] == ts1
            assert d2['device'] == 'pc-main'

        async with app.state.db_manager.session_factory() as session:
            service = SyncService(session)
            with (
                patch.object(service._repo, 'upsert_state', new=AsyncMock()) as spy_upsert,
                patch.object(service._repo, 'add_revision', new=AsyncMock()) as spy_rev,
            ):
                payload = SyncPushRequest.model_validate(
                    {'bundle': bundle, 'baseUpdatedAt': ts1, 'device': 'phone-third', 'clientId': 'client-1'}
                )
                resp, status_code = await service.process_push(payload)
                assert status_code == 200
                assert resp.updatedAt == ts1
                assert resp.device == 'pc-main'
                spy_upsert.assert_not_awaited()
                spy_rev.assert_not_awaited()


@pytest.mark.asyncio
async def test_db_dispose_selects_wal_checkpoint_mode_by_workers(tmp_path: Path) -> None:
    """При UVICORN_WORKERS > 1 вызывается PASSIVE checkpoint, при 1 – TRUNCATE."""
    for workers, expected_sql in ((2, 'PRAGMA wal_checkpoint(PASSIVE)'), (1, 'PRAGMA wal_checkpoint(TRUNCATE)')):
        db_file = tmp_path / f'wal_mode_{workers}.sqlite3'
        manager = DatabaseManager(f'sqlite+aiosqlite:///{db_file.as_posix()}')
        await manager.create_all_tables()
        captured_sql: list[str] = []

        @event.listens_for(manager.engine.sync_engine, 'before_cursor_execute')
        def _capture(
            _conn: Any,
            _cursor: Any,
            statement: str,
            _params: Any,
            _ctx: Any,
            _many: bool,
            _captured: list[str] = captured_sql,
        ) -> None:
            if 'wal_checkpoint' in statement:
                _captured.append(statement)

        with patch.object(settings, 'UVICORN_WORKERS', workers):
            await manager.dispose()
        assert expected_sql in captured_sql


@pytest.mark.asyncio
async def test_db_check_health_handles_missing_alembic_and_sqlalchemy_error() -> None:
    """check_health возвращает metadata/alembic_missing без alembic_version и db_error при SQLAlchemyError."""
    manager = DatabaseManager('sqlite+aiosqlite:///:memory:')
    try:
        res_ok = await manager.check_health()
        assert res_ok['ok'] is True
        assert res_ok['revision'] == 'metadata'

        res_missing = await manager.check_health(expected_alembic_head='0001')
        assert res_missing['ok'] is False
        assert res_missing['error'] == 'alembic_missing'

        fake_engine = MagicMock()
        fake_engine.connect.side_effect = OperationalError('SELECT 1', {}, Exception('boom'))
        with patch.object(manager, 'engine', fake_engine):
            res_err = await manager.check_health()
        assert res_err['ok'] is False
        assert res_err['error'] == 'db_error: OperationalError'
    finally:
        await manager.dispose()


def test_cli_alembic_upgrade_head_commits_version_for_readyz(tmp_path: Path) -> None:
    """CLI alembic upgrade head должен коммитить alembic_version, чтобы /readyz отдавал 200 (как в docker-entrypoint.sh)."""
    db_file = tmp_path / 'cli_entrypoint.sqlite3'
    db_url = f'sqlite+aiosqlite:///{db_file.as_posix()}'

    command.upgrade(build_alembic_config(db_url), 'head')

    app = create_app(database_url=db_url, run_migrations_on_startup=False)
    with TestClient(app) as tc:
        res = tc.get('/readyz')
        assert res.status_code == 200, res.text
        payload = res.json()
        assert payload['ok'] is True
        assert payload['checks']['database']['ok'] is True
        assert payload['checks']['database']['revision'] == get_expected_alembic_head()
