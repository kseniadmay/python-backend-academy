import json
import logging
from collections.abc import Iterator
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient

from backend.app.core.config import settings
from backend.app.core.logging_config import JsonLogFormatter, RequestIdFilter, request_id_var
from backend.app.core.rate_limit import TokenBucketRateLimiter
from backend.app.core.security import verify_session_token
from backend.app.db.migrations import get_expected_alembic_head
from backend.app.main import create_app
from backend.tests.conftest import TEST_ADMIN_HASH, TEST_ADMIN_PASSWORD, TEST_ADMIN_USER


def test_csp_and_security_headers_and_hsts_proxy_trust(client: TestClient) -> None:
    # Без TRUST_PROXY_HEADERS=True заголовок X-Forwarded-Proto не включает HSTS
    with patch.object(settings, 'TRUST_PROXY_HEADERS', False):
        r_untrusted = client.get('/healthz', headers={'X-Forwarded-Proto': 'https'})
        assert r_untrusted.status_code == 200
        assert 'strict-transport-security' not in r_untrusted.headers
        csp = r_untrusted.headers.get('content-security-policy', '')
        assert "default-src 'none'" in csp
        assert "frame-ancestors 'none'" in csp
        # На HTML-странице отдаётся полный CSP с 'self' и wasm-unsafe-eval
        r_html = client.get('/')
        html_csp = r_html.headers.get('content-security-policy', '')
        assert "default-src 'self'" in html_csp
        assert "'wasm-unsafe-eval'" in html_csp
        assert "object-src 'none'" in html_csp
        assert "frame-ancestors 'none'" in html_csp

    with patch.object(settings, 'TRUST_PROXY_HEADERS', True):
        r_trusted = client.get('/healthz', headers={'X-Forwarded-Proto': 'https'})
        assert r_trusted.status_code == 200
        assert 'max-age=31536000' in r_trusted.headers.get('strict-transport-security', '')


def test_csrf_blocks_cross_origin_and_allows_same_origin(client: TestClient) -> None:
    # Чужой Origin -> 403
    bad_origin = client.post(
        '/api/v1/feedback',
        json={'context': '#/path', 'text': 'evil'},
        headers={'Origin': 'https://evil.example.com'},
    )
    assert bad_origin.status_code == 403
    assert 'request_id' in bad_origin.json()

    # Fetch Metadata cross-site -> 403
    bad_fetch = client.post(
        '/api/v1/feedback',
        json={'context': '#/path', 'text': 'evil'},
        headers={'Sec-Fetch-Site': 'cross-site'},
    )
    assert bad_fetch.status_code == 403

    # Свой Origin -> 200
    good_origin = client.post(
        '/api/v1/feedback',
        json={'context': '#/path', 'text': 'legit'},
        headers={'Origin': 'http://testserver', 'Sec-Fetch-Site': 'same-origin'},
    )
    assert good_origin.status_code == 200


def test_rate_limit_auth_sync_and_feedback(client: TestClient) -> None:
    with (
        patch.object(settings, 'RATE_LIMIT_ENABLED', True),
        patch.object(settings, 'RATE_LIMIT_AUTH_CAPACITY', 2),
        patch.object(settings, 'RATE_LIMIT_AUTH_REFILL_PER_SEC', 0.01),
        patch.object(settings, 'ADMIN_USERNAME', TEST_ADMIN_USER),
        patch.object(settings, 'ADMIN_PASSWORD_HASH', TEST_ADMIN_HASH),
    ):
        assert client.post('/api/v1/auth/login', json={'username': 'admin', 'password': 'bad'}).status_code == 401
        assert client.post('/api/v1/auth/login', json={'username': 'admin', 'password': 'bad'}).status_code == 401
        r3 = client.post('/api/v1/auth/login', json={'username': 'admin', 'password': 'bad'})
        assert r3.status_code == 429
        assert int(r3.headers['retry-after']) >= 1
        assert 'request_id' in r3.json()

    with (
        patch.object(settings, 'RATE_LIMIT_ENABLED', True),
        patch.object(settings, 'RATE_LIMIT_FEEDBACK_CAPACITY', 1),
        patch.object(settings, 'RATE_LIMIT_FEEDBACK_REFILL_PER_SEC', 0.01),
    ):
        assert client.post('/api/v1/feedback', json={'text': 'first'}).status_code == 200
        assert client.post('/api/v1/feedback', json={'text': 'second'}).status_code == 429


def test_token_bucket_refill_over_time() -> None:
    now = [100.0]
    limiter = TokenBucketRateLimiter(clock=lambda: now[0])
    assert limiter.consume('auth', '1.2.3.4', 1, 0.5) == (True, 0)
    allowed, retry = limiter.consume('auth', '1.2.3.4', 1, 0.5)
    assert not allowed
    assert retry == 2
    now[0] += 2.0
    assert limiter.consume('auth', '1.2.3.4', 1, 0.5) == (True, 0)


def test_streaming_payload_limit_returns_413_even_without_content_length(client: TestClient) -> None:
    with patch.object(settings, 'MAX_SYNC_PAYLOAD_BYTES', 128):
        # 1. Обычный запрос с Content-Length
        oversized = {'device': 'pc', 'bundle': {'academyState': {'pad': 'x' * 300}}}
        r1 = client.post('/api/v1/sync', json=oversized)
        assert r1.status_code == 413
        assert 'x-request-id' in r1.headers

        # 2. Потоковый chunked-запрос без заголовка Content-Length
        def _chunk_gen() -> Iterator[bytes]:
            yield b'{"device":"pc","bundle":{"academyState":{"pad":"'
            for _ in range(10):
                yield b'x' * 64
            yield b'"}}}'

        r2 = client.post(
            '/api/v1/sync',
            content=_chunk_gen(),
            headers={'Content-Type': 'application/json'},
        )
        assert r2.status_code == 413


def test_etag_rfc9110_list_and_304(client: TestClient) -> None:
    first = client.get('/data/content/tracks/manifest.json')
    assert first.status_code == 200
    etag = first.headers['etag']

    # Точное совпадение
    second = client.get('/data/content/tracks/manifest.json', headers={'If-None-Match': etag})
    assert second.status_code == 304
    assert second.content == b''

    # Список ETag по RFC 9110
    third = client.get('/data/content/tracks/manifest.json', headers={'If-None-Match': f'"other", {etag}'})
    assert third.status_code == 304


def test_request_id_sanitization_and_json_log_correlation(client: TestClient) -> None:
    r_echo = client.get('/healthz', headers={'X-Request-ID': 'trace-abc_123.ok'})
    assert r_echo.headers['x-request-id'] == 'trace-abc_123.ok'

    r_bad = client.get('/healthz', headers={'X-Request-ID': 'bad id with spaces!'})
    assert r_bad.headers['x-request-id'] != 'bad id with spaces!'
    assert len(r_bad.headers['x-request-id']) == 16

    # Проверяем форматтер JSON-логов и ContextVar
    tok = request_id_var.set('req-log-42')
    try:
        formatter = JsonLogFormatter()
        flt = RequestIdFilter()
        rec = logging.LogRecord('academy.test', logging.INFO, __file__, 1, 'hello', (), None)
        flt.filter(rec)
        parsed = json.loads(formatter.format(rec))
        assert parsed['request_id'] == 'req-log-42'
        assert parsed['message'] == 'hello'
    finally:
        request_id_var.reset(tok)


def test_readyz_healthy_and_degraded_states(client: TestClient, tmp_path: Path) -> None:
    ok_res = client.get('/readyz')
    assert ok_res.status_code == 200
    body = ok_res.json()
    assert body['ok'] is True
    assert body['checks']['database']['ok'] is True
    assert body['checks']['database']['revision'] == get_expected_alembic_head()
    assert body['checks']['manifest']['ok'] is True
    assert body['checks']['spa']['ok'] is True
    assert 'no-store' in ok_res.headers.get('cache-control', '')

    # Отсутствующий manifest.json -> 503
    with patch.object(settings, 'DATA_DIR', tmp_path):
        degraded = client.get('/readyz')
        assert degraded.status_code == 503
        assert degraded.json()['ok'] is False
        assert degraded.json()['checks']['manifest']['ok'] is False


def test_verify_session_token_rejects_non_ascii_without_500(client: TestClient) -> None:
    assert verify_session_token('привет.подпись') is None
    assert verify_session_token('valid_payload.caf\xe9') is None
    with patch.object(settings, 'SITE_LOCK_ENABLED', True):
        client.cookies.set('pba_session', 'not_valid_b64!.bad_sig')
        res = client.get('/api/v1/sync')
        assert res.status_code == 401
        client.cookies.clear()


def test_unhandled_500_does_not_leak_internal_details(isolated_db_url: str) -> None:
    from fastapi.routing import APIRoute

    app = create_app(database_url=isolated_db_url, run_migrations_on_startup=True)

    async def _boom() -> dict[str, str]:
        raise RuntimeError('secret_db_password_inside_traceback')

    # Вставляем тестовый маршрут перед SPA catch-all
    app.router.routes.insert(0, APIRoute('/api/v1/_boom_test', endpoint=_boom, methods=['GET']))

    with TestClient(app, raise_server_exceptions=False) as tc:
        res = tc.get('/api/v1/_boom_test', headers={'X-Request-ID': 'err-trace-99'})
        assert res.status_code == 500
        body = res.json()
        assert body == {'detail': 'Internal Server Error', 'request_id': 'err-trace-99'}
        assert 'secret_db_password' not in res.text
        assert res.headers.get('x-request-id') == 'err-trace-99'


def test_auth_login_enforces_field_length_limits(client: TestClient) -> None:
    secret_long = 'VerySecretPass_' + 'p' * 285
    res = client.post(
        '/api/v1/auth/login',
        json={'username': TEST_ADMIN_USER, 'password': secret_long},
    )
    assert res.status_code == 422
    assert 'request_id' in res.json()
    assert 'VerySecretPass_' not in res.text
    assert secret_long != TEST_ADMIN_PASSWORD


def test_head_requests_return_200_on_public_and_health_routes(client: TestClient) -> None:
    for path in ('/', '/academy.html', '/sw.js', '/robots.txt', '/login', '/healthz', '/readyz'):
        res = client.head(path)
        assert res.status_code == 200, f'HEAD {path} вернул {res.status_code}'
        assert res.content == b''


def test_site_lock_allows_bearer_sync_sw_logout_and_returns_401_json_for_chunks(client: TestClient) -> None:
    with (
        patch.object(settings, 'SITE_LOCK_ENABLED', True),
        patch.object(settings, 'SYNC_TOKEN', 'sync-secret-tok'),
    ):
        assert client.get('/sw.js').status_code == 200
        assert client.post('/api/v1/auth/logout').status_code == 200

        chunk_res = client.get('/data/content/tracks/manifest.json', follow_redirects=False)
        assert chunk_res.status_code == 401
        assert chunk_res.json().get('detail') == 'Unauthorized'

        assert client.get('/api/v1/sync').status_code == 401
        sync_res = client.get('/api/v1/sync', headers={'Authorization': 'Bearer sync-secret-tok'})
        assert sync_res.status_code == 200


def test_production_config_fails_closed_without_auth_guards() -> None:
    import pytest

    with (
        patch.object(settings, 'APP_ENV', 'production'),
        patch.object(settings, 'SITE_LOCK_ENABLED', False),
        patch.object(settings, 'SYNC_TOKEN', ''),
        patch.object(settings, 'ALLOWED_ORIGINS', 'https://app.example.com'),
        pytest.raises(RuntimeError, match='SITE_LOCK_ENABLED=true или заданный SYNC_TOKEN'),
    ):
        settings.validate_production_config()


def test_readyz_fails_when_alembic_version_empty(isolated_db_url: str) -> None:
    import sqlite3

    app = create_app(database_url=isolated_db_url, run_migrations_on_startup=True)
    with TestClient(app) as tc:
        assert tc.get('/readyz').status_code == 200
        db_file = isolated_db_url.replace('sqlite+aiosqlite:///', '', 1)
        conn = sqlite3.connect(db_file)
        try:
            conn.execute('DELETE FROM alembic_version')
            conn.commit()
        finally:
            conn.close()
        res = tc.get('/readyz')
        assert res.status_code == 503
        assert res.json()['checks']['database']['ok'] is False
        assert res.json()['checks']['database']['error'] == 'alembic_missing'


def test_csrf_blocks_null_origin_and_http_downgrade(client: TestClient) -> None:
    res_null = client.post(
        '/api/v1/auth/logout',
        headers={'Origin': 'null'},
    )
    assert res_null.status_code == 403

    with patch.object(settings, 'TRUST_PROXY_HEADERS', True):
        res_downgrade = client.post(
            '/api/v1/auth/logout',
            headers={
                'Host': 'academy.example.com',
                'X-Forwarded-Proto': 'https',
                'Origin': 'http://academy.example.com',
            },
        )
        assert res_downgrade.status_code == 403


def test_delete_enforces_body_size_limit(client: TestClient) -> None:
    big_body = b'x' * (settings.MAX_JSON_BODY_BYTES + 1024)
    res = client.request(
        'DELETE',
        '/api/v1/feedback',
        content=big_body,
        headers={'Content-Type': 'application/json'},
    )
    assert res.status_code == 413


def test_session_version_revokes_old_cookies() -> None:
    from backend.app.core.security import create_session_token, verify_session_token

    with patch.object(settings, 'SESSION_VERSION', '1'):
        token_v1 = create_session_token(TEST_ADMIN_USER)
        assert verify_session_token(token_v1) == TEST_ADMIN_USER

    with patch.object(settings, 'SESSION_VERSION', '2'):
        assert verify_session_token(token_v1) is None
        token_v2 = create_session_token(TEST_ADMIN_USER)
        assert verify_session_token(token_v2) == TEST_ADMIN_USER
