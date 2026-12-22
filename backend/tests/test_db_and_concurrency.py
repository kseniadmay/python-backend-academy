import asyncio
import json
from pathlib import Path
from unittest.mock import patch

import httpx
import pytest
from fastapi.testclient import TestClient

from backend.app.core.config import settings
from backend.app.main import create_app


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
