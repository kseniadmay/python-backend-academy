import unittest

from fastapi.testclient import TestClient

from backend.app.main import app


class TestBackendApi(unittest.TestCase):
    def setUp(self) -> None:
        self.client = TestClient(app)

    def test_healthz_endpoint(self) -> None:
        res = self.client.get('/healthz')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json(), {'ok': True})

    def test_api_v1_health_endpoint(self) -> None:
        res = self.client.get('/api/v1/health')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json(), {'ok': True})

    def test_api_ping_endpoint(self) -> None:
        res = self.client.get('/api/ping')
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data.get('status'), 'ok')
        self.assertIn('time', data)

    def test_sync_push_and_pull_lifecycle(self) -> None:
        # 1. Pull initial state
        res = self.client.get('/api/sync')
        self.assertEqual(res.status_code, 200)
        initial_data = res.json()
        self.assertTrue(initial_data['ok'])
        base_time = initial_data.get('updatedAt', 0)

        # 2. Push state with baseUpdatedAt from previous pull
        payload = {
            'bundle': {
                'academyState': {'xp': 150, 'streak': 3},
                'ideStatus': {'task_1': 'passed'},
                'ideDrafts': {}
            },
            'baseUpdatedAt': base_time,
            'device': 'unittest-device',
            'clientId': 'unittest-client-01'
        }
        push_res = self.client.post('/api/sync', json=payload)
        self.assertEqual(push_res.status_code, 200)
        push_data = push_res.json()
        self.assertTrue(push_data['ok'])
        self.assertEqual(push_data['bundle']['academyState']['xp'], 150)

        # 3. Pull again and verify persistence
        pull_res = self.client.get('/api/sync')
        self.assertEqual(pull_res.status_code, 200)
        pulled = pull_res.json()
        self.assertEqual(pulled['bundle']['academyState']['xp'], 150)
        self.assertEqual(pulled['device'], 'unittest-device')

    def test_sync_conflict_lost_update_guard(self) -> None:
        # Устройство А пушит прогресс
        pull_res = self.client.get('/api/sync')
        base_time = pull_res.json().get('updatedAt', 0)

        self.client.post('/api/sync', json={
            'bundle': {'academyState': {'xp': 200}, 'ideStatus': {}, 'ideDrafts': {}},
            'baseUpdatedAt': base_time,
            'device': 'device-A',
            'clientId': 'client-A'
        })

        # Устройство Б пытается запушить со старым baseUpdatedAt (0)
        conflict_res = self.client.post('/api/sync', json={
            'bundle': {'academyState': {'xp': 100}, 'ideStatus': {}, 'ideDrafts': {}},
            'baseUpdatedAt': 0,
            'device': 'device-B',
            'clientId': 'client-B'
        })
        self.assertEqual(conflict_res.status_code, 409)
        self.assertTrue(conflict_res.json().get('conflict'))

    def test_feedback_submission(self) -> None:
        report = {
            'context': 'test-runner',
            'message': 'Проверка отправки отзыва через FastAPI'
        }
        res = self.client.post('/api/bug-report', json=report)
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertTrue(data['ok'])
        self.assertGreaterEqual(data['count'], 1)

    def test_content_summary(self) -> None:
        res = self.client.get('/api/v1/content/summary')
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertTrue(data['ok'])
        self.assertEqual(data['modulesCount'], 7)
        self.assertEqual(data['tasksCount'], 404)
        self.assertEqual(data['notesCount'], 246)

    def test_content_modules(self) -> None:
        res = self.client.get('/api/v1/content/modules')
        self.assertEqual(res.status_code, 200)
        modules = res.json()
        self.assertEqual(len(modules), 7)
        self.assertEqual(modules[0]['id'], '01')
        self.assertEqual(modules[0]['title'], 'Python Core')

    def test_content_get_note(self) -> None:
        res = self.client.get('/api/v1/content/notes/К-001')
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertTrue(data['ok'])
        self.assertEqual(data['note']['id'], 'К-001')
        self.assertGreater(len(data['note']['steps']), 0)

    def test_content_get_deck(self) -> None:
        res = self.client.get('/api/v1/content/cards/Ф-001')
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertTrue(data['ok'])
        self.assertEqual(data['deck']['id'], 'Ф-001')
        self.assertGreater(len(data['deck']['cards']), 0)

    def test_content_tasks_and_filter(self) -> None:
        res = self.client.get('/api/v1/content/tasks?level=1')
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertTrue(data['ok'])
        self.assertGreater(data['count'], 0)
        for t in data['tasks']:
            self.assertEqual(t['level'], 1)

    def test_content_get_single_task(self) -> None:
        res = self.client.get('/api/v1/content/tasks/1')
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertTrue(data['ok'])
        self.assertEqual(data['task']['id'], 1)
        self.assertGreater(len(data['task']['solution']), 0)

    def test_content_search(self) -> None:
        res = self.client.get('/api/v1/content/search?q=dict')
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertTrue(data['ok'])
        self.assertGreater(data['count'], 0)

    def test_spa_root_serve(self) -> None:
        res = self.client.get('/')
        self.assertEqual(res.status_code, 200)
        self.assertIn('text/html', res.headers.get('content-type', ''))

    def test_public_pwa_assets_and_removed_frontend_404(self) -> None:
        # 1. Allowed root PWA assets
        manifest_res = self.client.get('/manifest.json')
        self.assertEqual(manifest_res.status_code, 200)
        for icon_path in ('/icon.svg', '/icon-dark.svg', '/icon-light.svg'):
            icon_res = self.client.get(icon_path)
            self.assertEqual(icon_res.status_code, 200, f'Expected 200 for {icon_path}')

        # 2. Removed legacy frontend/ directory returns 404
        for legacy_path in ('/frontend/index.html', '/frontend/css/main.css', '/frontend/js/api.js'):
            legacy_res = self.client.get(legacy_path)
            self.assertEqual(legacy_res.status_code, 404, f'Expected 404 for {legacy_path}')

    def test_security_headers_present_on_responses(self) -> None:
        res = self.client.get('/healthz')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.headers.get('x-content-type-options'), 'nosniff')
        self.assertEqual(res.headers.get('x-frame-options'), 'DENY')
        self.assertEqual(res.headers.get('referrer-policy'), 'strict-origin-when-cross-origin')
        self.assertIn('camera=()', res.headers.get('permissions-policy', ''))

    def test_security_blocks_dotfiles_and_env(self) -> None:
        for path in ('/.env', '/.env.example', '/.git/config', '/.gitignore'):
            res = self.client.get(path)
            self.assertEqual(res.status_code, 404, f'Доступ к {path} должен быть закрыт (404)')

    def test_security_blocks_internal_directories(self) -> None:
        for path in (
            '/backend/app/core/config.py',
            '/data/content/tasks.json',
            '/scripts/build.py',
            '/deploy/systemd/academy_fastapi.service',
        ):
            res = self.client.get(path)
            self.assertEqual(res.status_code, 404, f'Доступ к {path} должен быть закрыт (404)')

    def test_security_blocks_path_traversal_and_arbitrary_root_files(self) -> None:
        for path in ('/frontend/../.env', '/frontend/../../.git/config', '/README.md', '/verify_all.py'):
            res = self.client.get(path)
            self.assertEqual(res.status_code, 404, f'Доступ к {path} должен быть закрыт (404)')


class TestSyncSanitization(unittest.TestCase):
    def test_sync_sanitizes_corrupted_utf8_keys_and_preserves_progress(self) -> None:
        import json
        import tempfile
        from pathlib import Path
        from unittest import mock

        from backend.app.services import sync_service as sync_service_module
        from backend.app.services.sync_service import merge_academy_states

        dirty = {
            'xp': 10889,
            'streak': 25,
            'readNotes': ['\ufffd\ufffd-004', 'К-001'],
            'reviewedDecks': ['\ufffd-025'],
            'noteSrs': {
                '\ufffd\ufffd-004': {'step': 2, 'interval': 7, 'lastReview': '2026-11-27'}
            },
            'cardSrs': {
                '\ufffd-025:3': {'reps': 3, 'interval': 10, 'lastReview': '2026-11-27'}
            },
            'completedNoteSteps': {'\ufffd\ufffd-004:1': True},
            'unlockedChunks': {'skill:\ufffd-005:1:2': True, 'lesson:1.1:0:1': True},
            'bugReports': [
                {'text': '\ufffd\ufffd\ufffdБаг кнопки', 'context': '\ufffd#/path', 'timestamp': '2026-11-27T10:00:00Z'},
                {'text': '\ufffd\u0007', 'context': 'empty', 'timestamp': '2026-11-27T10:01:00Z'},
            ],
        }

        merged = merge_academy_states({}, dirty)
        serialized = json.dumps(merged, ensure_ascii=False)
        self.assertNotIn('\ufffd', serialized)
        self.assertEqual(merged.get('xp'), 10889)
        self.assertEqual(merged.get('streak'), 25)
        self.assertEqual(merged.get('readNotes'), ['К-004', 'К-001'])
        self.assertEqual(merged.get('reviewedDecks'), ['Ф-025'])
        self.assertIn('К-004', merged.get('noteSrs', {}))
        self.assertIn('Ф-025:3', merged.get('cardSrs', {}))
        self.assertTrue(merged.get('completedNoteSteps', {}).get('К-004:1'))
        self.assertTrue(merged.get('unlockedChunks', {}).get('skill:К-005:1:2'))
        self.assertTrue(merged.get('unlockedChunks', {}).get('lesson:1.1:0:1'))
        self.assertEqual(len(merged.get('bugReports', [])), 1)
        self.assertEqual(merged['bugReports'][0]['text'], 'Баг кнопки')

        with (
            tempfile.TemporaryDirectory() as tmpdir,
            mock.patch.object(sync_service_module.settings, 'DATA_DIR', Path(tmpdir)),
        ):
            client = TestClient(app)
            push_res = client.post('/api/sync', json={
                'bundle': {'academyState': dirty, 'ideStatus': {}, 'ideDrafts': {}},
                'baseUpdatedAt': 0,
                'device': 'test-mobile',
                'clientId': 'test-mobile-01',
            })
            self.assertEqual(push_res.status_code, 200)
            push_json = push_res.json()
            self.assertNotIn('\ufffd', json.dumps(push_json, ensure_ascii=False))
            self.assertEqual(push_json['bundle']['academyState']['xp'], 10889)
            self.assertIn('Ф-025:3', push_json['bundle']['academyState']['cardSrs'])

            pull_res = client.get('/api/sync')
            self.assertEqual(pull_res.status_code, 200)
            self.assertNotIn('\ufffd', json.dumps(pull_res.json(), ensure_ascii=False))

    def test_tracks_static_chunks_serving(self) -> None:
        client = TestClient(app)
        manifest_res = client.get('/data/content/tracks/manifest.json')
        self.assertEqual(manifest_res.status_code, 200)
        self.assertIn('etag', {k.lower() for k in manifest_res.headers})
        manifest = manifest_res.json()
        self.assertIn('tracks', manifest)
        self.assertIn('python', manifest['tracks'])

        hr_res = client.get('/data/content/tracks/hr.json')
        self.assertEqual(hr_res.status_code, 200)
        self.assertIn('notes', hr_res.json())

        bundle_res = client.get('/data/content/tracks/app.bundle.js')
        self.assertEqual(bundle_res.status_code, 200)
        self.assertIn('javascript', bundle_res.headers.get('content-type', '').lower())

        blocked_res = client.get('/data/content/notes.json')
        self.assertEqual(blocked_res.status_code, 404)


if __name__ == '__main__':
    unittest.main()
