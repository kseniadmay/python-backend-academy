import base64
import getpass
import hashlib
import hmac
import json
import secrets
import sys
import time
from urllib.parse import urlsplit

import anyio
from fastapi import Header, HTTPException, Request, Response, status

from backend.app.core.config import settings

SESSION_COOKIE_NAME = 'pba_session'
_SCRYPT_SCHEME = 'scrypt'
_SCRYPT_DEFAULT_N = 16384
_SCRYPT_DEFAULT_R = 8
_SCRYPT_DEFAULT_P = 1
_SCRYPT_DKLEN = 32


def _b64url_encode(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).rstrip(b'=').decode('ascii')


def _b64url_decode(data: str) -> bytes:
    padding = '=' * (-len(data) % 4)
    return base64.urlsafe_b64decode((data + padding).encode('ascii'))


def hash_password(
    password: str,
    *,
    n: int = _SCRYPT_DEFAULT_N,
    r: int = _SCRYPT_DEFAULT_R,
    p: int = _SCRYPT_DEFAULT_P,
) -> str:
    """Создаёт криптостойкий хэш пароля scrypt: scrypt$<n>$<r>$<p>$<salt>$<hash>."""
    if not password:
        raise ValueError('Пароль не может быть пустым')
    salt = secrets.token_bytes(16)
    derived = hashlib.scrypt(
        password.encode('utf-8'),
        salt=salt,
        n=n,
        r=r,
        p=p,
        maxmem=64 * 1024 * 1024,
        dklen=_SCRYPT_DKLEN,
    )
    return f'{_SCRYPT_SCHEME}:{n}:{r}:{p}:{_b64url_encode(salt)}:{_b64url_encode(derived)}'


def verify_password_hash(password: str, encoded_hash: str) -> bool:
    """Проверяет пароль по scrypt-хэшу (разделитель ':' или '$') в constant-time режиме."""
    if not password or not encoded_hash:
        return False
    raw = encoded_hash.strip()
    sep = ':' if raw.startswith(f'{_SCRYPT_SCHEME}:') else '$'
    parts = raw.split(sep)
    if len(parts) != 6 or parts[0] != _SCRYPT_SCHEME:
        return False
    try:
        n = int(parts[1])
        r = int(parts[2])
        p = int(parts[3])
        if n < 1024 or n > 1048576 or (n & (n - 1)) != 0 or r < 1 or r > 64 or p < 1 or p > 16:
            return False
        salt = _b64url_decode(parts[4])
        expected = _b64url_decode(parts[5])
        if len(salt) < 8 or len(expected) < 16:
            return False
        derived = hashlib.scrypt(
            password.encode('utf-8'),
            salt=salt,
            n=n,
            r=r,
            p=p,
            maxmem=64 * 1024 * 1024,
            dklen=len(expected),
        )
    except (ValueError, TypeError, OSError):
        return False
    return hmac.compare_digest(derived, expected)


def verify_sync_token(authorization_header: str | None) -> bool:
    """Проверяет Bearer token синхронизации (constant-time). Fail-closed в production или при SITE_LOCK."""
    if not settings.SYNC_TOKEN:
        return settings.APP_ENV != 'production' and not settings.SITE_LOCK_ENABLED
    if not authorization_header:
        return False
    prefix = 'Bearer '
    supplied = (
        authorization_header[len(prefix):]
        if authorization_header.startswith(prefix)
        else authorization_header
    )
    return hmac.compare_digest(supplied.strip(), settings.SYNC_TOKEN)


def verify_admin_credentials(username: str, password: str) -> bool:
    """
    Проверяет логин и scrypt-хэш пароля администратора.
    Открытые пароли не поддерживаются (fail-closed при пустом ADMIN_USERNAME или ADMIN_PASSWORD_HASH).
    """
    expected_user = settings.ADMIN_USERNAME
    expected_hash = settings.ADMIN_PASSWORD_HASH
    if not expected_user or not expected_hash:
        return False
    user_ok = hmac.compare_digest(username.encode('utf-8'), expected_user.encode('utf-8'))
    pass_ok = verify_password_hash(password, expected_hash)
    return user_ok and pass_ok


async def verify_admin_credentials_async(username: str, password: str) -> bool:
    """Неблокирующая проверка логина и scrypt-хэша пароля в worker-потоке."""
    expected_user = settings.ADMIN_USERNAME
    expected_hash = settings.ADMIN_PASSWORD_HASH
    if not expected_user or not expected_hash:
        return False
    user_ok = hmac.compare_digest(username.encode('utf-8'), expected_user.encode('utf-8'))
    pass_ok = await anyio.to_thread.run_sync(verify_password_hash, password, expected_hash)
    return user_ok and pass_ok


def _sign_payload(payload_b64: str) -> str:
    secret = settings.SESSION_SECRET.encode('utf-8')
    digest = hmac.new(secret, payload_b64.encode('ascii'), hashlib.sha256).digest()
    return _b64url_encode(digest)


def create_session_token(username: str, ttl_days: int | None = None) -> str:
    """Создаёт подписанный HMAC-SHA256 токен сессии с временем жизни и версией отзыва."""
    days = ttl_days if ttl_days is not None else settings.SESSION_TTL_DAYS
    exp = int(time.time()) + max(1, days) * 86400
    payload = json.dumps(
        {'u': username, 'exp': exp, 'v': settings.SESSION_VERSION},
        separators=(',', ':'),
        ensure_ascii=False,
    ).encode('utf-8')
    payload_b64 = _b64url_encode(payload)
    sig_b64 = _sign_payload(payload_b64)
    return f'{payload_b64}.{sig_b64}'


def verify_session_token(token: str | None) -> str | None:
    """Проверяет подпись HMAC-SHA256, срок действия и username. Защищён от не-ASCII токенов."""
    if not token or '.' not in token:
        return None
    parts = token.split('.')
    if len(parts) != 2:
        return None
    payload_b64, sig_b64 = parts
    try:
        expected_sig = _sign_payload(payload_b64)
        sig_bytes = sig_b64.encode('ascii')
        expected_bytes = expected_sig.encode('ascii')
    except UnicodeEncodeError:
        return None
    if not hmac.compare_digest(sig_bytes, expected_bytes):
        return None

    try:
        payload = json.loads(_b64url_decode(payload_b64).decode('utf-8'))
    except Exception:
        return None

    if not isinstance(payload, dict):
        return None
    username = payload.get('u')
    exp = payload.get('exp')
    if not isinstance(username, str) or not username or not isinstance(exp, (int, float)):
        return None
    if exp <= time.time():
        return None
    if settings.ADMIN_USERNAME and not hmac.compare_digest(
        username.encode('utf-8'),
        settings.ADMIN_USERNAME.encode('utf-8'),
    ):
        return None
    token_ver = str(payload.get('v', '1'))
    if not hmac.compare_digest(token_ver.encode('utf-8'), str(settings.SESSION_VERSION).encode('utf-8')):
        return None
    return username


def is_https_request(request: Request) -> bool:
    """Определяет HTTPS-соединение. X-Forwarded-Proto доверяется строго при TRUST_PROXY_HEADERS=True."""
    if request.url.scheme == 'https':
        return True
    if settings.TRUST_PROXY_HEADERS:
        forwarded_proto = request.headers.get('x-forwarded-proto', '').split(',')[0].strip().lower()
        return forwarded_proto == 'https'
    return False


def _extract_origin(url_value: str) -> str | None:
    parsed = urlsplit(url_value.strip())
    if not parsed.scheme or not parsed.netloc:
        return None
    return f'{parsed.scheme.lower()}://{parsed.netloc.lower()}'


def is_csrf_origin_allowed(request: Request) -> bool:
    """
    Защита от CSRF для изменяющих запросов (Fetch Metadata + Origin/Referer).
    Возвращает False, если браузер указал сторонний origin/site.
    """
    fetch_site = request.headers.get('sec-fetch-site', '').strip().lower()
    if fetch_site == 'cross-site':
        return False

    origin_hdr = request.headers.get('origin', '').strip()
    if origin_hdr.lower() == 'null':
        return False
    referer_hdr = request.headers.get('referer', '').strip()
    candidate = _extract_origin(origin_hdr) if origin_hdr else (_extract_origin(referer_hdr) if referer_hdr else None)
    if candidate is None:
        return True

    is_https = is_https_request(request)
    scheme = 'https' if is_https else request.url.scheme.lower()
    host = request.headers.get('host', '').strip().lower()
    if settings.TRUST_PROXY_HEADERS:
        fwd_host = request.headers.get('x-forwarded-host', '').split(',')[0].strip().lower()
        if fwd_host:
            host = fwd_host

    allowed: set[str] = {o.lower().rstrip('/') for o in settings.allowed_origins_list}
    if host:
        allowed.add(f'{scheme}://{host}')
        if not is_https:
            allowed.add(f'http://{host}')
    return candidate.rstrip('/') in allowed


def set_session_cookie(response: Response, request: Request, username: str) -> None:
    token = create_session_token(username)
    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=token,
        httponly=True,
        samesite='lax',
        max_age=settings.SESSION_TTL_DAYS * 86400,
        secure=is_https_request(request),
        path='/',
    )


def clear_session_cookie(response: Response, request: Request) -> None:
    response.delete_cookie(
        key=SESSION_COOKIE_NAME,
        httponly=True,
        samesite='lax',
        secure=is_https_request(request),
        path='/',
    )


def get_authenticated_admin(request: Request) -> str | None:
    token = request.cookies.get(SESSION_COOKIE_NAME)
    return verify_session_token(token)


def require_admin(request: Request) -> str:
    """FastAPI-зависимость: пропускает только запросы с валидной admin-cookie."""
    username = get_authenticated_admin(request)
    if not username:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Unauthorized')
    return username


def require_sync_auth(
    request: Request,
    authorization: str | None = Header(None),
) -> str | None:
    """
    Авторизация для синка: принимает валидный Bearer SYNC_TOKEN ИЛИ валидную admin-cookie.
    Если SYNC_TOKEN не задан и SITE_LOCK выключен – открыто для локальной разработки.
    """
    if get_authenticated_admin(request):
        return 'admin-session'
    if verify_sync_token(authorization):
        return authorization
    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail='Unauthorized: invalid sync token',
    )


def require_write_auth(
    request: Request,
    authorization: str | None = Header(None),
) -> str:
    """
    Авторизация для изменяющих ручек (feedback и др.):
    - если включён SITE_LOCK или задан SYNC_TOKEN, требует валидную admin-cookie или Bearer SYNC_TOKEN;
    - в чистом локальном dev-режиме (оба флага выключены) пропускает локальный запрос.
    """
    admin = get_authenticated_admin(request)
    if admin:
        return f'admin:{admin}'
    if settings.SYNC_TOKEN:
        if verify_sync_token(authorization):
            return 'sync-token'
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Unauthorized')
    if settings.SITE_LOCK_ENABLED:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Unauthorized')
    return 'local-dev'


def _cli_main(argv: list[str]) -> int:
    if len(argv) >= 2 and argv[1] == 'hash-password':
        pwd = argv[2] if len(argv) >= 3 else getpass.getpass('Введите пароль для ADMIN_PASSWORD_HASH: ')
        if not pwd:
            print('Ошибка: пароль не может быть пустым.', file=sys.stderr)
            return 1
        print(hash_password(pwd))
        return 0
    print('Использование: python -m backend.app.core.security hash-password [PASSWORD]', file=sys.stderr)
    return 1


if __name__ == '__main__':
    raise SystemExit(_cli_main(sys.argv))
