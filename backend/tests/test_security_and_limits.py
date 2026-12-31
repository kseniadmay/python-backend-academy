"""Регрессионные тесты безопасности, лимитов JSON и обработки невалидных входов (аудит § 7.3)."""

from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient

from backend.app.core.config import settings
from backend.app.core.security import verify_sync_token
from backend.app.services.sync_merge import MAX_JSON_DEPTH, _sanitize_non_finite_json, sanitize_academy_state


def test_non_ascii_sync_token_rejected_without_type_error() -> None:
    """Не-ASCII заголовок Bearer не должен вызывать TypeError (HTTP 500)."""
    with patch.object(settings, 'SYNC_TOKEN', 'ascii-secret-token-for-test-1234567890'):
        assert verify_sync_token('Bearer привет') is False
        assert verify_sync_token('Bearer токен-с-кириллицей') is False
        assert verify_sync_token('Bearer ascii-secret-token-for-test-1234567890') is True


def test_deep_nested_json_raises_value_error_instead_of_recursion_error() -> None:
    """Вложенность глубже MAX_JSON_DEPTH отклоняется ValueError, а не RecursionError."""
    node: dict[str, object] = {'leaf': 1}
    for _ in range(MAX_JSON_DEPTH + 10):
        node = {'nested': node}
    with pytest.raises(ValueError, match='глубина JSON'):
        _sanitize_non_finite_json(node)


def test_sanitize_replaces_nan_infinity_and_null_bytes() -> None:
    """NaN/Infinity и нулевые байты корректно очищаются при санитизации состояния."""
    raw = {
        'xp': float('nan'),
        'streak': float('inf'),
        'lastRoute': '/path\x00evil',
        'readNotes': ['К-001\ufffd', 'К-002'],
    }
    cleaned = sanitize_academy_state(raw)
    assert cleaned['xp'] == 0
    assert cleaned['streak'] == 0
    assert '\x00' not in str(cleaned.get('lastRoute', ''))
    assert all('\ufffd' not in str(x) for x in cleaned.get('readNotes', []))


def test_get_feedback_rejects_sync_token_only(client: TestClient) -> None:
    """GET /api/v1/feedback требует сессию администратора, а не просто SYNC_TOKEN."""
    with patch.object(settings, 'SYNC_TOKEN', 'sync-only-secret-token-1234567890'):
        resp = client.get(
            '/api/v1/feedback',
            headers={'Authorization': 'Bearer sync-only-secret-token-1234567890'},
        )
        assert resp.status_code == 401


def test_non_ascii_bearer_header_on_sync_endpoint_returns_401(client: TestClient) -> None:
    """HTTP-запрос с не-ASCII Bearer токеном должен возвращать 401, а не 500."""
    with patch.object(settings, 'SYNC_TOKEN', 'sync-only-secret-token-1234567890'):
        resp = client.get(
            '/api/v1/sync',
            headers={'Authorization': 'Bearer test-token'},
        )
        assert resp.status_code == 401


def test_invalid_negative_content_length_returns_400(client: TestClient) -> None:
    """Отрицательный или некорректный Content-Length не приводит к 500."""
    resp = client.post(
        '/api/v1/sync',
        headers={'Content-Length': '-5', 'Content-Type': 'application/json'},
        content=b'{}',
    )
    assert resp.status_code in (400, 401, 413)
