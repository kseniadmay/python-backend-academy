import json
from pathlib import Path
from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient

from backend.app.core.config import Settings, settings
from backend.app.core.security import clear_revoked_jtis, hash_password, verify_password_hash
from backend.app.main import create_app
from backend.tests.conftest import TEST_ADMIN_HASH, TEST_ADMIN_PASSWORD, TEST_ADMIN_USER


def test_scrypt_password_hashing_and_rejection_of_plaintext() -> None:
    encoded = hash_password('MySuperSecret#99', n=1024, r=8, p=1)
    assert encoded.startswith('scrypt:1024:8:1:')
    assert verify_password_hash('MySuperSecret#99', encoded) is True
    assert verify_password_hash('MySuperSecret#99', encoded.replace(':', '$')) is True
    assert verify_password_hash('wrong-password', encoded) is False
    # Открытый текст или повреждённый формат никогда не проходят
    assert verify_password_hash('plain', 'plain') is False
    assert verify_password_hash('plain', 'scrypt:bad:format') is False
    assert verify_password_hash('', encoded) is False


def test_production_config_fail_fast_validation() -> None:
    bad_prod = Settings(
        APP_ENV='production',
        SITE_LOCK_ENABLED=True,
        ADMIN_USERNAME='admin',
        ADMIN_PASSWORD_HASH='',
        SESSION_SECRET='',
    )
    with pytest.raises(RuntimeError, match='SESSION_SECRET'):
        bad_prod.validate_production_config()

    bad_prod_no_hash = Settings(
        APP_ENV='production',
        SITE_LOCK_ENABLED=True,
        ADMIN_USERNAME='admin',
        ADMIN_PASSWORD_HASH='',
        SESSION_SECRET='a' * 40,
    )
    with pytest.raises(RuntimeError, match='ADMIN_PASSWORD_HASH'):
        bad_prod_no_hash.validate_production_config()

    good_prod = Settings(
        APP_ENV='production',
        SITE_LOCK_ENABLED=True,
        ADMIN_USERNAME='admin',
        ADMIN_PASSWORD_HASH=TEST_ADMIN_HASH,
        SESSION_SECRET='a' * 40,
    )
    good_prod.validate_production_config()


def test_site_lock_blocks_root_and_api_and_serves_login_template(client: TestClient) -> None:
    with (
        patch.object(settings, 'SITE_LOCK_ENABLED', True),
        patch.object(settings, 'ADMIN_USERNAME', TEST_ADMIN_USER),
        patch.object(settings, 'ADMIN_PASSWORD_HASH', TEST_ADMIN_HASH),
    ):
        root_res = client.get('/', follow_redirects=False)
        assert root_res.status_code == 302
        assert root_res.headers.get('location') == '/login'
        assert 'no-store' in root_res.headers.get('cache-control', '')
        assert root_res.headers.get('x-robots-tag') == 'noindex, nofollow, noarchive'

        api_res = client.get('/api/v1/sync')
        assert api_res.status_code == 401
        assert 'no-store' in api_res.headers.get('cache-control', '')
        assert api_res.headers.get('x-robots-tag') == 'noindex, nofollow, noarchive'

        robots_res = client.get('/robots.txt')
        assert robots_res.status_code == 200
        assert robots_res.text == 'User-agent: *\nDisallow: /\n'

        login_page = client.get('/login')
        assert login_page.status_code == 200
        assert 'autocomplete="username"' in login_page.text
        assert 'autocomplete="current-password"' in login_page.text
        assert 'no-store' in login_page.headers.get('cache-control', '')


def test_login_logout_and_private_profile(client: TestClient, tmp_path: Path) -> None:
    profile_path = tmp_path / 'personal_profile.json'
    profile_path.write_text(
        json.dumps({'ui': {'screeningBadgeTitle': 'TEST_BADGE'}}, ensure_ascii=False),
        encoding='utf-8',
    )

    with (
        patch.object(settings, 'SITE_LOCK_ENABLED', True),
        patch.object(settings, 'ADMIN_USERNAME', TEST_ADMIN_USER),
        patch.object(settings, 'ADMIN_PASSWORD_HASH', TEST_ADMIN_HASH),
        patch.object(settings, 'SESSION_TTL_DAYS', 30),
        patch.object(settings, 'PRIVATE_PROFILE_PATH', str(profile_path)),
    ):
        bad_res = client.post(
            '/api/v1/auth/login',
            json={'username': TEST_ADMIN_USER, 'password': 'wrong-password'},
        )
        assert bad_res.status_code == 401

        ok_res = client.post(
            '/api/v1/auth/login',
            json={'username': TEST_ADMIN_USER, 'password': TEST_ADMIN_PASSWORD},
        )
        assert ok_res.status_code == 200
        assert ok_res.json() == {'authenticated': True, 'username': TEST_ADMIN_USER}
        set_cookie = ok_res.headers.get('set-cookie', '')
        assert 'pba_session=' in set_cookie
        assert 'HttpOnly' in set_cookie
        assert 'Max-Age=2592000' in set_cookie

        me_res = client.get('/api/v1/auth/me')
        assert me_res.status_code == 200
        assert me_res.json()['authenticated'] is True
        assert me_res.json()['has_private_profile'] is True

        prof_res = client.get('/api/v1/private/profile')
        assert prof_res.status_code == 200
        assert prof_res.json() == {'ui': {'screeningBadgeTitle': 'TEST_BADGE'}}

        # Прямой доступ к файлу профиля всегда 404
        assert client.get('/data/private/personal_profile.json').status_code == 404

        logout_res = client.post(
            '/api/v1/auth/logout',
            headers={'Origin': 'http://testserver', 'Sec-Fetch-Site': 'same-origin'},
        )
        assert logout_res.status_code == 200
        assert logout_res.json() == {'authenticated': False}
        assert client.get('/api/v1/private/profile').status_code == 401


def test_write_endpoints_require_auth_when_sync_token_configured(client: TestClient) -> None:
    with patch.object(settings, 'SYNC_TOKEN', 'super-secret-sync-token'):
        assert client.post('/api/v1/feedback', json={'context': '#/path', 'text': 'test'}).status_code == 401
        assert client.get('/api/v1/sync').status_code == 401

        ok_fb = client.post(
            '/api/v1/feedback',
            json={'context': '#/path', 'text': 'authorized'},
            headers={'Authorization': 'Bearer super-secret-sync-token'},
        )
        assert ok_fb.status_code == 200
        ok_sync = client.get('/api/v1/sync', headers={'Authorization': 'Bearer super-secret-sync-token'})
        assert ok_sync.status_code == 200


def test_logout_revocation_persists_across_app_restart(tmp_path: Path) -> None:
    db_file = tmp_path / 'auth_restart.sqlite3'
    db_url = f'sqlite+aiosqlite:///{db_file.as_posix()}'

    with (
        patch.object(settings, 'SITE_LOCK_ENABLED', True),
        patch.object(settings, 'ADMIN_USERNAME', TEST_ADMIN_USER),
        patch.object(settings, 'ADMIN_PASSWORD_HASH', TEST_ADMIN_HASH),
        patch.object(settings, 'SESSION_SECRET', 'restart-test-secret-0123456789abcdef'),
    ):
        app1 = create_app(database_url=db_url, run_migrations_on_startup=True)
        with TestClient(app1) as c1:
            login_res = c1.post(
                '/api/v1/auth/login',
                json={'username': TEST_ADMIN_USER, 'password': TEST_ADMIN_PASSWORD},
            )
            assert login_res.status_code == 200
            cookie_val = login_res.cookies.get('pba_session')
            assert cookie_val
            c1.cookies.set('pba_session', cookie_val)

            assert c1.get('/api/v1/auth/me').json()['authenticated'] is True

            logout_res = c1.post(
                '/api/v1/auth/logout',
                headers={'Origin': 'http://testserver', 'Sec-Fetch-Site': 'same-origin'},
            )
            assert logout_res.status_code == 200
            assert c1.get('/api/v1/auth/me').json()['authenticated'] is False

        # Имитация перезапуска контейнера: сброс in-memory кэша и новый экземпляр приложения
        clear_revoked_jtis()
        app2 = create_app(database_url=db_url, run_migrations_on_startup=True)
        with TestClient(app2) as c2:
            c2.cookies.set('pba_session', cookie_val)
            me_after_restart = c2.get('/api/v1/auth/me')
            assert me_after_restart.status_code == 200
            assert me_after_restart.json()['authenticated'] is False
