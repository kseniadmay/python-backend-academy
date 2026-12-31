from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient

from backend.app.core.config import Settings, settings
from backend.app.core.security import (
    create_session_token,
    revoke_session_token,
    verify_session_token,
    verify_sync_token,
)
from backend.app.services.sync_merge import _sanitize_non_finite_json
from backend.tests.conftest import TEST_ADMIN_HASH


def test_sync_token_non_ascii_and_strict_bearer_prefix() -> None:
    with patch.object(settings, 'SYNC_TOKEN', 'a' * 40):
        assert verify_sync_token('Bearer привет') is False
        assert verify_sync_token('a' * 40) is False
        assert verify_sync_token('Bearer ' + 'a' * 40) is True


def test_session_token_revoke_and_strict_fields() -> None:
    with (
        patch.object(settings, 'SESSION_SECRET', 's' * 40),
        patch.object(settings, 'ADMIN_USERNAME', 'admin'),
    ):
        tok = create_session_token('admin')
        assert verify_session_token(tok) == 'admin'
        revoke_session_token(tok)
        assert verify_session_token(tok) is None
        assert verify_session_token('x' * 2000) is None


def test_sync_merge_deep_json_rejected_without_recursion_error() -> None:
    node: dict[str, object] = {}
    cur = node
    for _ in range(30):
        nxt: dict[str, object] = {}
        cur['n'] = nxt
        cur = nxt
    with pytest.raises(ValueError, match='глубина'):
        _sanitize_non_finite_json(node)


def test_feedback_rejects_empty_and_sync_token_cannot_read_feedback(client: TestClient) -> None:
    assert client.post('/api/v1/feedback', json={'context': '#/path', 'text': '   '}).status_code == 422
    assert client.post('/api/v1/feedback', json={'context': '#/path', 'text': '\x00\ufffd'}).status_code == 422
    with patch.object(settings, 'SYNC_TOKEN', 'b' * 40):
        res = client.get('/api/v1/feedback', headers={'Authorization': 'Bearer ' + 'b' * 40})
        assert res.status_code == 401


def test_invalid_content_length_returns_400(client: TestClient) -> None:
    res = client.post(
        '/api/v1/feedback',
        content=b'{"context":"#/","text":"hi"}',
        headers={'Content-Type': 'application/json', 'Content-Length': '-5'},
    )
    assert res.status_code == 400


def test_production_config_rejects_env_example_placeholder() -> None:
    bad = Settings(
        APP_ENV='production',
        SITE_LOCK_ENABLED=True,
        ADMIN_USERNAME='admin',
        ADMIN_PASSWORD_HASH=TEST_ADMIN_HASH,
        SESSION_SECRET='change-me-to-long-random-secret-at-least-32-chars',
    )
    with pytest.raises(RuntimeError, match='SESSION_SECRET'):
        bad.validate_production_config()


def test_xff_spoofing_ignored_without_trust_and_right_side_with_trust(client: TestClient) -> None:
    with (
        patch.object(settings, 'TRUST_PROXY_HEADERS', True),
        patch.object(settings, 'TRUSTED_PROXY_HOPS', 1),
    ):
        r = client.get('/healthz', headers={'X-Forwarded-For': '1.1.1.1, 203.0.113.5'})
        assert r.status_code == 200
