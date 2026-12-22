import json
import tempfile
import threading
import unittest
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient

from backend.app.core.config import atomic_write_json_file, settings
from backend.app.core.rate_limit import TokenBucketRateLimiter, rate_limiter
from backend.app.core.security import verify_session_token
from backend.app.main import app


class TestSecurityAndReadyzApi(unittest.TestCase):
    def setUp(self) -> None:
        rate_limiter.reset()
        self.client = TestClient(app)

    def tearDown(self) -> None:
        rate_limiter.reset()

    def test_csp_header_present_and_compatible_with_runtimes(self) -> None:
        for path in ('/', '/login', '/healthz', '/readyz', '/api/v1/content/summary'):
            res = self.client.get(path)
            self.assertEqual(res.status_code, 200, f'Unexpected status for {path}')
            csp = res.headers.get('content-security-policy', '')
            self.assertIn("default-src 'self'", csp)
            self.assertIn("script-src 'self'", csp)
            self.assertIn("'wasm-unsafe-eval'", csp)
            self.assertIn('https://cdnjs.cloudflare.com', csp)
            self.assertIn('https://cdn.jsdelivr.net', csp)
            self.assertIn("object-src 'none'", csp)
            self.assertIn("frame-ancestors 'none'", csp)

    def test_rate_limit_auth_endpoints_return_429_with_retry_after(self) -> None:
        with (
            patch.object(settings, 'RATE_LIMIT_ENABLED', True),
            patch.object(settings, 'RATE_LIMIT_AUTH_CAPACITY', 2),
            patch.object(settings, 'RATE_LIMIT_AUTH_REFILL_PER_SEC', 0.01),
            patch.object(settings, 'ADMIN_USERNAME', 'admin'),
            patch.object(settings, 'ADMIN_PASSWORD', 'secret-pass-123'),
        ):
            r1 = self.client.post('/api/v1/auth/login', json={'username': 'admin', 'password': 'bad'})
            r2 = self.client.post('/api/v1/auth/login', json={'username': 'admin', 'password': 'bad'})
            r3 = self.client.post('/api/v1/auth/login', json={'username': 'admin', 'password': 'bad'})
            self.assertEqual(r1.status_code, 401)
            self.assertEqual(r2.status_code, 401)
            self.assertEqual(r3.status_code, 429)
            self.assertEqual(r3.json(), {'detail': 'Too Many Requests'})
            self.assertGreaterEqual(int(r3.headers.get('retry-after', '0')), 1)
            self.assertIn("default-src 'self'", r3.headers.get('content-security-policy', ''))
            self.assertIn('no-store', r3.headers.get('cache-control', ''))

    def test_rate_limit_sync_endpoints_and_proxy_ip_isolation(self) -> None:
        with (
            patch.object(settings, 'RATE_LIMIT_ENABLED', True),
            patch.object(settings, 'RATE_LIMIT_SYNC_CAPACITY', 2),
            patch.object(settings, 'RATE_LIMIT_SYNC_REFILL_PER_SEC', 0.01),
            patch.object(settings, 'TRUST_PROXY_HEADERS', True),
        ):
            h_ip1 = {'X-Forwarded-For': '203.0.113.10, 10.0.0.1'}
            h_ip2 = {'X-Forwarded-For': '203.0.113.11'}
            self.assertEqual(self.client.get('/api/v1/sync', headers=h_ip1).status_code, 200)
            self.assertEqual(self.client.get('/api/sync', headers=h_ip1).status_code, 200)
            blocked = self.client.get('/api/v1/sync', headers=h_ip1)
            self.assertEqual(blocked.status_code, 429)
            # Другой IP имеет независимый bucket
            other = self.client.get('/api/v1/sync', headers=h_ip2)
            self.assertEqual(other.status_code, 200)

    def test_token_bucket_refill_over_time(self) -> None:
        now = [100.0]
        limiter = TokenBucketRateLimiter(clock=lambda: now[0])
        self.assertEqual(limiter.consume('auth', '1.2.3.4', 1, 0.5), (True, 0))
        allowed, retry = limiter.consume('auth', '1.2.3.4', 1, 0.5)
        self.assertFalse(allowed)
        self.assertEqual(retry, 2)
        now[0] += 2.0
        self.assertEqual(limiter.consume('auth', '1.2.3.4', 1, 0.5), (True, 0))

    def test_etag_and_if_none_match_returns_304(self) -> None:
        for path in ('/', '/data/content/tracks/manifest.json'):
            first = self.client.get(path)
            self.assertEqual(first.status_code, 200)
            etag = first.headers.get('etag')
            self.assertIsNotNone(etag)
            second = self.client.get(path, headers={'If-None-Match': str(etag)})
            self.assertEqual(second.status_code, 304)
            self.assertEqual(second.headers.get('etag'), etag)
            self.assertEqual(second.content, b'')

    def test_readyz_healthy_and_degraded_states(self) -> None:
        ok_res = self.client.get('/readyz')
        self.assertEqual(ok_res.status_code, 200)
        body = ok_res.json()
        self.assertTrue(body['ok'])
        self.assertTrue(body['checks']['sqlite']['ok'])
        self.assertTrue(body['checks']['manifest']['ok'])
        self.assertTrue(body['checks']['manifest']['version'])
        self.assertGreater(body['checks']['manifest']['tracksCount'], 0)
        self.assertIn('no-store', ok_res.headers.get('cache-control', ''))

        # Проверка с явным файловым SQLite DATABASE_URL
        with tempfile.TemporaryDirectory() as tmpdir:
            tmp_root = Path(tmpdir)
            tracks_dir = tmp_root / 'content' / 'tracks'
            tracks_dir.mkdir(parents=True)
            (tracks_dir / 'manifest.json').write_text(
                json.dumps({'version': 'test123', 'tracks': {'python': {'file': 'python.json'}}}),
                encoding='utf-8',
            )
            db_file = tmp_root / 'academy.sqlite3'
            with (
                patch.object(settings, 'DATA_DIR', tmp_root),
                patch.object(settings, 'DATABASE_URL', f'sqlite:///{db_file.as_posix()}'),
            ):
                res_file_db = self.client.get('/readyz')
                self.assertEqual(res_file_db.status_code, 200)
                self.assertEqual(res_file_db.json()['checks']['sqlite']['mode'], 'file')
                self.assertEqual(res_file_db.json()['checks']['manifest']['version'], 'test123')

            # Отсутствующий manifest.json -> 503
            (tracks_dir / 'manifest.json').unlink()
            with patch.object(settings, 'DATA_DIR', tmp_root):
                res_missing = self.client.get('/readyz')
                self.assertEqual(res_missing.status_code, 503)
                self.assertFalse(res_missing.json()['ok'])
                self.assertFalse(res_missing.json()['checks']['manifest']['ok'])

            # Несуществующий каталог для SQLite -> 503
            (tracks_dir / 'manifest.json').write_text(
                json.dumps({'v': 'test123', 'tracks': {'python': {'file': 'python.json'}}}),
                encoding='utf-8',
            )
            missing_db = tmp_root / 'no_such_dir' / 'academy.sqlite3'
            with (
                patch.object(settings, 'DATA_DIR', tmp_root),
                patch.object(settings, 'DATABASE_URL', f'sqlite:///{missing_db.as_posix()}'),
            ):
                res_bad_db = self.client.get('/readyz')
                self.assertEqual(res_bad_db.status_code, 503)
                self.assertFalse(res_bad_db.json()['ok'])
                self.assertFalse(res_bad_db.json()['checks']['sqlite']['ok'])

    def test_verify_session_token_rejects_non_ascii_without_500(self) -> None:
        self.assertIsNone(verify_session_token('привет.подпись'))
        self.assertIsNone(verify_session_token('valid_payload.caf\xe9'))
        with patch.object(settings, 'SITE_LOCK_ENABLED', True):
            self.client.cookies.set('pba_session', 'not_valid_b64!.bad_sig')
            res = self.client.get('/api/v1/content/summary')
            self.assertEqual(res.status_code, 401)
            self.client.cookies.clear()

    def test_request_id_header_generation_and_sanitization(self) -> None:
        res_auto = self.client.get('/healthz')
        self.assertEqual(res_auto.status_code, 200)
        auto_id = res_auto.headers.get('x-request-id', '')
        self.assertEqual(len(auto_id), 16)

        res_echo = self.client.get('/healthz', headers={'X-Request-ID': 'trace-abc_123.ok'})
        self.assertEqual(res_echo.headers.get('x-request-id'), 'trace-abc_123.ok')

        res_bad = self.client.get('/healthz', headers={'X-Request-ID': 'bad id with spaces!'})
        bad_echo = res_bad.headers.get('x-request-id', '')
        self.assertNotEqual(bad_echo, 'bad id with spaces!')
        self.assertEqual(len(bad_echo), 16)

    def test_sync_payload_too_large_returns_413(self) -> None:
        with patch.object(settings, 'MAX_SYNC_PAYLOAD_BYTES', 64):
            oversized = {'device': 'pc', 'bundle': {'academyState': {'pad': 'x' * 200}}}
            res = self.client.post('/api/v1/sync', json=oversized)
            self.assertEqual(res.status_code, 413)
            self.assertIn('x-request-id', res.headers)
            self.assertIn('content-security-policy', res.headers)

    def test_auth_login_enforces_field_length_limits(self) -> None:
        res = self.client.post(
            '/api/v1/auth/login',
            json={'username': 'admin', 'password': 'p' * 300},
        )
        self.assertEqual(res.status_code, 422)

    def test_atomic_write_json_file_thread_safe_and_cleans_tmp_on_error(self) -> None:
        with tempfile.TemporaryDirectory() as tmpdir:
            root = Path(tmpdir)
            target = root / 'state.json'
            lock = threading.Lock()

            def _writer(idx: int) -> None:
                with lock:
                    atomic_write_json_file(target, {'writer': idx, 'ok': True})

            with ThreadPoolExecutor(max_workers=6) as pool:
                list(pool.map(_writer, range(24)))

            loaded = json.loads(target.read_text(encoding='utf-8'))
            self.assertTrue(loaded['ok'])
            self.assertEqual(list(root.glob('*.tmp')), [])

            with self.assertRaises(TypeError):
                atomic_write_json_file(root / 'broken.json', {'bad': object()})
            self.assertEqual(list(root.glob('*.tmp')), [])


if __name__ == '__main__':
    unittest.main()
