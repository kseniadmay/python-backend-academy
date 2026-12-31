import pytest
from fastapi.testclient import TestClient
from starlette.types import Message, Receive, Scope, Send

from backend.app.core.config import Settings
from backend.app.core.middleware import AcademySecurityMiddleware


@pytest.mark.parametrize(
    'icon_name',
    [
        'icon-192.png',
        'icon-512.png',
        'icon-maskable-192.png',
        'icon-maskable-512.png',
    ],
)
def test_png_icons_served_with_etag_and_304(client: TestClient, icon_name: str) -> None:
    res = client.get(f'/{icon_name}')
    assert res.status_code == 200
    assert res.headers.get('content-type', '').startswith('image/png')
    assert 'Accept-Encoding' in res.headers.get('vary', '')
    etag = res.headers.get('etag')
    assert etag

    res_304 = client.get(f'/{icon_name}', headers={'If-None-Match': etag})
    assert res_304.status_code == 304
    assert res_304.headers.get('etag') == etag
    assert 'Accept-Encoding' in res_304.headers.get('vary', '')


@pytest.mark.anyio
@pytest.mark.parametrize('bad_len', ['-5', 'abc'])
async def test_invalid_content_length_returns_400(bad_len: str) -> None:
    async def dummy_app(scope: Scope, receive: Receive, send: Send) -> None:
        raise AssertionError('downstream app must not be called on invalid Content-Length')

    middleware = AcademySecurityMiddleware(dummy_app)
    sent_messages: list[Message] = []

    async def fake_receive() -> Message:
        return {'type': 'http.request', 'body': b'', 'more_body': False}

    async def fake_send(msg: Message) -> None:
        sent_messages.append(msg)

    scope: Scope = {
        'type': 'http',
        'asgi': {'version': '3.0', 'spec_version': '2.3'},
        'http_version': '1.1',
        'method': 'POST',
        'scheme': 'http',
        'path': '/api/v1/sync',
        'raw_path': b'/api/v1/sync',
        'query_string': b'',
        'headers': [(b'content-length', bad_len.encode('ascii'))],
        'client': ('127.0.0.1', 50000),
        'server': ('127.0.0.1', 8080),
    }
    await middleware(scope, fake_receive, fake_send)
    start_msg = next(m for m in sent_messages if m.get('type') == 'http.response.start')
    assert start_msg['status'] == 400


def test_validate_production_config_rejects_placeholder_secrets() -> None:
    cfg_tok = Settings(
        APP_ENV='production',
        SITE_LOCK_ENABLED=False,
        SYNC_TOKEN='change-me-to-long-random-secret-at-least-32-chars',
    )
    with pytest.raises(RuntimeError, match='SYNC_TOKEN'):
        cfg_tok.validate_production_config()

    cfg_sess = Settings(
        APP_ENV='production',
        SITE_LOCK_ENABLED=True,
        SESSION_SECRET='change-me-to-long-random-secret-at-least-32-chars',
        ADMIN_USERNAME='admin',
        ADMIN_PASSWORD_HASH='scrypt:16384:8:1:00:00',
    )
    with pytest.raises(RuntimeError, match='SESSION_SECRET'):
        cfg_sess.validate_production_config()
