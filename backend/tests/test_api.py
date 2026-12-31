import json
from unittest.mock import patch

from fastapi.testclient import TestClient

from backend.app.core.config import settings
from backend.app.services.sync_service import merge_academy_states
from backend.tests.conftest import TEST_ADMIN_HASH, TEST_ADMIN_PASSWORD, TEST_ADMIN_USER


def test_health_and_ping_endpoints(client: TestClient) -> None:
    assert client.get('/healthz').json() == {'ok': True}
    assert client.get('/api/v1/health').json() == {'ok': True}
    ping = client.get('/api/ping')
    assert ping.status_code == 200
    assert ping.json()['status'] == 'ok'
    assert isinstance(ping.json()['time'], int)


def test_sync_push_pull_revisions_and_restore(client: TestClient) -> None:
    # 1. Начальное состояние пустое
    init_res = client.get('/api/v1/sync')
    assert init_res.status_code == 200
    assert init_res.json()['updatedAt'] == 0
    assert init_res.json()['bundle'] is None

    # 2. Первый пуш (v1)
    push1 = client.post(
        '/api/v1/sync',
        json={
            'bundle': {
                'academyState': {'xp': 150, 'streak': 3, 'readNotes': ['К-001']},
                'ideStatus': {'1': 'passed'},
                'ideDrafts': {'1': 'def solve(): return 1'},
            },
            'baseUpdatedAt': 0,
            'device': 'pc-main',
            'clientId': 'client-pc',
        },
    )
    assert push1.status_code == 200
    ts1 = push1.json()['updatedAt']
    assert push1.json()['bundle']['academyState']['xp'] == 150

    # 3. Второй пуш через legacy /api/sync с монотонным слиянием
    push2 = client.post(
        '/api/sync',
        json={
            'bundle': {
                'academyState': {'xp': 220, 'streak': 4, 'readNotes': ['К-002']},
                'ideStatus': {'2': 'passed'},
                'ideDrafts': {'2': 'def solve2(): return 2'},
            },
            'baseUpdatedAt': ts1,
            'device': 'pc-main',
            'clientId': 'client-pc',
        },
    )
    assert push2.status_code == 200
    merged = push2.json()['bundle']
    assert merged['academyState']['xp'] == 220
    assert merged['academyState']['readNotes'] == ['К-001', 'К-002']
    assert merged['ideStatus'] == {'1': 'passed', '2': 'passed'}

    # 4. Ревизии и восстановление доступны только администратору
    assert client.get('/api/v1/sync/revisions').status_code == 401
    with (
        patch.object(settings, 'ADMIN_USERNAME', TEST_ADMIN_USER),
        patch.object(settings, 'ADMIN_PASSWORD_HASH', TEST_ADMIN_HASH),
    ):
        login_res = client.post(
            '/api/v1/auth/login',
            json={'username': TEST_ADMIN_USER, 'password': TEST_ADMIN_PASSWORD},
        )
        assert login_res.status_code == 200

        revs_res = client.get('/api/v1/sync/revisions?limit=10')
        assert revs_res.status_code == 200
        revs_data = revs_res.json()
        assert revs_data['total'] == 2
        oldest_rev_id = revs_data['revisions'][-1]['id']

        restore_res = client.post(
            f'/api/v1/sync/revisions/{oldest_rev_id}/restore',
            headers={'Origin': 'http://testserver', 'Sec-Fetch-Site': 'same-origin'},
        )
        assert restore_res.status_code == 200
        assert restore_res.json()['restoredFromRevisionId'] == oldest_rev_id
        assert restore_res.json()['bundle']['academyState']['xp'] == 150
        assert restore_res.json()['bundle']['academyState']['readNotes'] == ['К-001']

        # Несуществующая ревизия -> 404
        assert (
            client.post(
                '/api/v1/sync/revisions/99999/restore',
                headers={'Origin': 'http://testserver', 'Sec-Fetch-Site': 'same-origin'},
            ).status_code
            == 404
        )


def test_sync_conflict_lost_update_guard(client: TestClient) -> None:
    res_a = client.post(
        '/api/sync',
        json={
            'bundle': {'academyState': {'xp': 200}, 'ideStatus': {}, 'ideDrafts': {}},
            'baseUpdatedAt': 0,
            'device': 'device-A',
            'clientId': 'client-A',
        },
    )
    assert res_a.status_code == 200

    conflict_res = client.post(
        '/api/sync',
        json={
            'bundle': {'academyState': {'xp': 100}, 'ideStatus': {}, 'ideDrafts': {}},
            'baseUpdatedAt': 0,
            'device': 'device-B',
            'clientId': 'client-B',
        },
    )
    assert conflict_res.status_code == 409
    assert conflict_res.json()['conflict'] is True
    assert conflict_res.json()['device'] == 'device-A'


def test_feedback_create_list_and_delete(client: TestClient) -> None:
    # Фронтенд шлёт поле 'text'
    r1 = client.post('/api/bug-report', json={'context': '#/path', 'text': 'Кнопка смещена'})
    assert r1.status_code == 200
    assert r1.json()['count'] == 1
    report_id = r1.json()['id']

    # Альтернативное поле 'message' тоже поддерживается
    r2 = client.post('/api/v1/feedback', json={'context': '#/cards', 'message': 'Опечатка в карточке'})
    assert r2.status_code == 200
    assert r2.json()['count'] == 2

    # Просмотр списка и удаление требуют прав администратора
    assert client.get('/api/v1/feedback').status_code == 401
    assert client.delete(f'/api/v1/feedback/{report_id}').status_code == 401
    with (
        patch.object(settings, 'ADMIN_USERNAME', TEST_ADMIN_USER),
        patch.object(settings, 'ADMIN_PASSWORD_HASH', TEST_ADMIN_HASH),
    ):
        assert client.post(
            '/api/v1/auth/login',
            json={'username': TEST_ADMIN_USER, 'password': TEST_ADMIN_PASSWORD},
        ).status_code == 200
        listing = client.get('/api/v1/feedback')
        assert listing.status_code == 200
        assert listing.json()['count'] == 2
        texts = {item['text'] for item in listing.json()['reports']}
        assert texts == {'Кнопка смещена', 'Опечатка в карточке'}

        same_origin = {'Origin': 'http://testserver', 'Sec-Fetch-Site': 'same-origin'}
        del_res = client.delete(f'/api/v1/feedback/{report_id}', headers=same_origin)
        assert del_res.status_code == 200
        assert del_res.json()['deletedId'] == report_id
        assert del_res.json()['count'] == 1
        assert client.delete('/api/v1/feedback/999999', headers=same_origin).status_code == 404


def test_sync_sanitizes_corrupted_utf8_keys_and_preserves_progress(client: TestClient) -> None:
    dirty = {
        'xp': 10889,
        'streak': 25,
        'readNotes': ['\ufffd\ufffd-004', 'К-001'],
        'reviewedDecks': ['\ufffd-025'],
        'noteSrs': {'\ufffd\ufffd-004': {'step': 2, 'interval': 7, 'lastReview': '2026-11-27'}},
        'cardSrs': {'\ufffd-025:3': {'reps': 3, 'interval': 10, 'lastReview': '2026-11-27'}},
        'completedNoteSteps': {'\ufffd\ufffd-004:1': True},
        'unlockedChunks': {'skill:\ufffd-005:1:2': True, 'lesson:1.1:0:1': True},
        'bugReports': [
            {'text': '\ufffd\ufffd\ufffdБаг кнопки', 'context': '\ufffd#/path', 'timestamp': '2026-11-27T10:00:00Z'},
            {'text': '\ufffd\u0007', 'context': 'empty', 'timestamp': '2026-11-27T10:01:00Z'},
        ],
    }

    merged = merge_academy_states({}, dirty)
    assert '\ufffd' not in json.dumps(merged, ensure_ascii=False)
    assert merged['readNotes'] == ['К-004', 'К-001']
    assert merged['reviewedDecks'] == ['Ф-025']
    assert 'К-004' in merged['noteSrs']
    assert 'Ф-025:3' in merged['cardSrs']
    assert len(merged['bugReports']) == 1

    push_res = client.post(
        '/api/sync',
        json={
            'bundle': {'academyState': dirty, 'ideStatus': {}, 'ideDrafts': {}},
            'baseUpdatedAt': 0,
            'device': 'test-mobile',
            'clientId': 'test-mobile-01',
        },
    )
    assert push_res.status_code == 200
    assert '\ufffd' not in json.dumps(push_res.json(), ensure_ascii=False)

    pull_res = client.get('/api/sync')
    assert pull_res.status_code == 200
    assert '\ufffd' not in json.dumps(pull_res.json(), ensure_ascii=False)


def test_static_serving_allowlist_and_removed_stub_routes(client: TestClient) -> None:
    assert client.get('/').status_code == 200
    assert client.get('/manifest.json').status_code == 200
    for icon in ('/icon.svg', '/icon-dark.svg', '/icon-light.svg'):
        assert client.get(icon).status_code == 200

    # Чанки треков доступны по allowlist
    manifest_res = client.get('/data/content/tracks/manifest.json')
    assert manifest_res.status_code == 200
    assert 'tracks' in manifest_res.json()
    assert client.get('/data/content/tracks/app.bundle.js').status_code == 200

    # Скрытые и внутренние пути всегда 404
    blocked = (
        '/.env',
        '/.env.example',
        '/.git/config',
        '/backend/app/core/config.py',
        '/data/content/notes.json',
        '/data/db/academy.sqlite3',
        '/scripts/build.py',
        '/README.md',
        '/frontend/../.env',
        '/api/v1/practice/run',
        '/api/v1/mock/session',
        '/api/v1/srs/due',
        '/api/v1/navigation/meta',
        '/api/v1/path/overview',
        '/api/v1/content/summary',
    )
    for path in blocked:
        assert client.get(path).status_code in (404, 405), f'Путь {path} должен быть закрыт'


def test_sync_merge_handles_malformed_types_and_skips_duplicate_revisions(client: TestClient) -> None:
    base = {
        'xp': 500,
        'streak': 7,
        'bestStreak': 10,
        'diagScore': 8,
        'diagCompleted': True,
    }
    malformed = {
        'xp': 'not-a-number',
        'streak': True,
        'bestStreak': float('inf'),
        'diagScore': float('nan'),
        'diagCompleted': False,
        'cardSrs': {'Ф-001:0': {'reps': 'oops', 'interval': float('nan'), 'ease': float('inf')}},
        'noteSrs': {'К-001': {'step': 'bad', 'interval': None}},
    }
    merged = merge_academy_states(base, malformed)
    assert merged['xp'] == 500
    assert merged['streak'] == 7
    assert merged['bestStreak'] == 10
    assert merged['diagScore'] == 8
    assert merged['diagCompleted'] is True
    # Сериализация со строгим allow_nan=False не падает
    json.dumps(merged, allow_nan=False)

    # Идентичный повторный пуш не плодит дубликаты в sync_revisions
    payload = {
        'bundle': {'academyState': {'xp': 123, 'readNotes': ['К-001']}, 'ideStatus': {}, 'ideDrafts': {}},
        'baseUpdatedAt': 0,
        'device': 'pc\r\nFAKE LOG',
        'clientId': 'dedup-client',
    }
    assert client.post('/api/v1/sync', json=payload).status_code == 200
    assert client.post('/api/v1/sync', json=payload).status_code == 200

    with (
        patch.object(settings, 'ADMIN_USERNAME', TEST_ADMIN_USER),
        patch.object(settings, 'ADMIN_PASSWORD_HASH', TEST_ADMIN_HASH),
    ):
        assert client.post(
            '/api/v1/auth/login',
            json={'username': TEST_ADMIN_USER, 'password': TEST_ADMIN_PASSWORD},
        ).status_code == 200
        revs = client.get('/api/v1/sync/revisions').json()['revisions']
        assert len(revs) == 1
