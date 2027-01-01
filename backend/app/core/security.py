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
SECURE_SESSION_COOKIE_NAME = '__Host-pba_session'
_SCRYPT_SCHEME = 'scrypt'
_SCRYPT_DEFAULT_N = 16384
_SCRYPT_DEFAULT_R = 8
_SCRYPT_DEFAULT_P = 1
_SCRYPT_DKLEN = 32
_SCRYPT_LIMITER = anyio.CapacityLimiter(2)
_MAX_SESSION_TOKEN_LEN = 1024
_REVOKED_JTIS: dict[str, float] = {}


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
    """Проверяет Bearer token синхронизации (constant-time SHA-256). Fail-closed в production или при SITE_LOCK."""
    if not settings.SYNC_TOKEN:
        return settings.APP_ENV != 'production' and not settings.SITE_LOCK_ENABLED
    if not authorization_header:
        return False
    prefix = 'Bearer '
    if not authorization_header.startswith(prefix):
        return False
    supplied = authorization_header[len(prefix):].strip()
    if not supplied:
        return False
    supplied_digest = hashlib.sha256(supplied.encode('utf-8')).digest()
    expected_digest = hashlib.sha256(settings.SYNC_TOKEN.encode('utf-8')).digest()
    return hmac.compare_digest(supplied_digest, expected_digest)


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
    """Неблокирующая проверка логина и scrypt-хэша пароля в ограниченном пуле worker-потоков."""
    expected_user = settings.ADMIN_USERNAME
    expected_hash = settings.ADMIN_PASSWORD_HASH
    if not expected_user or not expected_hash:
        return False
    user_ok = hmac.compare_digest(username.encode('utf-8'), expected_user.encode('utf-8'))
    pass_ok = await anyio.to_thread.run_sync(
        verify_password_hash,
        password,
        expected_hash,
        limiter=_SCRYPT_LIMITER,
    )
    return user_ok and pass_ok


def _sign_payload(payload_b64: str) -> str:
    secret = settings.SESSION_SECRET.encode('utf-8')
    digest = hmac.new(secret, payload_b64.encode('ascii'), hashlib.sha256).digest()
    return _b64url_encode(digest)


def _prune_revoked_jtis(now: float) -> None:
    if len(_REVOKED_JTIS) < 256:
        return
    expired = [jti for jti, exp in _REVOKED_JTIS.items() if exp <= now]
    for jti in expired:
        _REVOKED_JTIS.pop(jti, None)


def create_session_token(username: str, ttl_days: int | None = None) -> str:
    """Создаёт подписанный HMAC-SHA256 токен сессии с временем жизни, jti и версией отзыва."""
    days = ttl_days if ttl_days is not None else settings.SESSION_TTL_DAYS
    exp = int(time.time()) + max(1, days) * 86400
    jti = secrets.token_urlsafe(12)
    payload = json.dumps(
        {'u': username, 'exp': exp, 'v': str(settings.SESSION_VERSION), 'jti': jti},
        separators=(',', ':'),
        ensure_ascii=False,
    ).encode('utf-8')
    payload_b64 = _b64url_encode(payload)
    sig_b64 = _sign_payload(payload_b64)
    return f'{payload_b64}.{sig_b64}'


def extract_session_jti_and_exp(token: str | None) -> tuple[str, int] | None:
    """Проверяет подпись HMAC-SHA256 токена и возвращает (jti, exp) для ещё не истёкшей сессии."""
    if not token or len(token) > _MAX_SESSION_TOKEN_LEN or '.' not in token:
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
    jti = payload.get('jti')
    exp = payload.get('exp')
    if isinstance(jti, str) and jti and isinstance(exp, int) and not isinstance(exp, bool) and exp > time.time():
        return (jti, exp)
    return None


def load_revoked_jtis(entries: dict[str, float]) -> None:
    """Заменяет in-memory кэш отозванных jti актуальными записями из БД."""
    now = time.time()
    _REVOKED_JTIS.clear()
    for jti, exp in entries.items():
        if jti and exp > now:
            _REVOKED_JTIS[jti] = float(exp)


def clear_revoked_jtis() -> None:
    """Очищает in-memory кэш отозванных jti (используется в тестах рестарта)."""
    _REVOKED_JTIS.clear()


def revoke_session_token(token: str | None) -> tuple[str, int] | None:
    """Добавляет валидно подписанный jti токена в in-memory список отозванных сессий."""
    extracted = extract_session_jti_and_exp(token)
    if extracted is None:
        return None
    jti, exp = extracted
    _prune_revoked_jtis(time.time())
    _REVOKED_JTIS[jti] = float(exp)
    return extracted


def verify_session_token(token: str | None) -> str | None:
    """Проверяет подпись HMAC-SHA256, длину, срок действия, версию, jti и username."""
    if not token or len(token) > _MAX_SESSION_TOKEN_LEN or '.' not in token:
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
    if (
        not isinstance(username, str)
        or not username
        or not isinstance(exp, int)
        or isinstance(exp, bool)
    ):
        return None
    now = time.time()
    if exp <= now:
        return None
    jti = payload.get('jti')
    if isinstance(jti, str) and jti in _REVOKED_JTIS:
        return None
    if settings.ADMIN_USERNAME and not hmac.compare_digest(
        username.encode('utf-8'),
        settings.ADMIN_USERNAME.encode('utf-8'),
    ):
        return None
    if 'v' not in payload:
        return None
    token_ver = str(payload['v'])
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
    if not parsed.scheme or not parsed.netloc or '@' in parsed.netloc:
        return None
    scheme = parsed.scheme.lower()
    if scheme not in ('http', 'https'):
        return None
    host = (parsed.hostname or '').lower()
    if not host:
        return None
    port = parsed.port
    default_port = 443 if scheme == 'https' else 80
    if ':' in host and not host.startswith('['):
        host = f'[{host}]'
    netloc = host if (port is None or port == default_port) else f'{host}:{port}'
    return f'{scheme}://{netloc}'


def _get_session_cookie_value(request: Request) -> str | None:
    return request.cookies.get(SECURE_SESSION_COOKIE_NAME) or request.cookies.get(SESSION_COOKIE_NAME)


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
        has_cookie = bool(_get_session_cookie_value(request))
        has_bearer = request.headers.get('authorization', '').startswith('Bearer ')
        return not (has_cookie and not has_bearer and fetch_site not in ('same-origin', 'none'))

    is_https = is_https_request(request)
    scheme = 'https' if is_https else request.url.scheme.lower()
    host = request.headers.get('host', '').strip().lower()
    if settings.TRUST_PROXY_HEADERS and settings.TRUST_FORWARDED_HOST:
        fwd_host = request.headers.get('x-forwarded-host', '').split(',')[0].strip().lower()
        if fwd_host and '@' not in fwd_host:
            host = fwd_host

    allowed: set[str] = set()
    for orig in settings.allowed_origins_list:
        norm = _extract_origin(orig)
        if norm:
            allowed.add(norm)
    if host:
        norm_host = _extract_origin(f'{scheme}://{host}')
        if norm_host:
            allowed.add(norm_host)
        if not is_https:
            norm_http = _extract_origin(f'http://{host}')
            if norm_http:
                allowed.add(norm_http)
    return candidate in allowed


def _active_cookie_name(request: Request) -> str:
    return SECURE_SESSION_COOKIE_NAME if is_https_request(request) else SESSION_COOKIE_NAME


def set_session_cookie(response: Response, request: Request, username: str) -> None:
    token = create_session_token(username)
    secure = is_https_request(request)
    response.set_cookie(
        key=_active_cookie_name(request),
        value=token,
        httponly=True,
        samesite='lax',
        max_age=settings.SESSION_TTL_DAYS * 86400,
        secure=secure,
        path='/',
    )


def clear_session_cookie(response: Response, request: Request) -> tuple[str, int] | None:
    token = _get_session_cookie_value(request)
    revoked = revoke_session_token(token)
    secure = is_https_request(request)
    for cname in (SESSION_COOKIE_NAME, SECURE_SESSION_COOKIE_NAME):
        if cname == SECURE_SESSION_COOKIE_NAME and not secure:
            continue
        response.delete_cookie(
            key=cname,
            httponly=True,
            samesite='lax',
            secure=secure,
            path='/',
        )
    return revoked


def get_authenticated_admin(request: Request) -> str | None:
    token = _get_session_cookie_value(request)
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
        if len(argv) >= 3:
            print(
                'Ошибка: передача пароля через аргумент командной строки запрещена (используйте stdin или интерактивный ввод).',
                file=sys.stderr,
            )
            return 1
        pwd = sys.stdin.readline().rstrip('\r\n') if not sys.stdin.isatty() else getpass.getpass(
            'Введите пароль для ADMIN_PASSWORD_HASH: '
        )
        if not pwd:
            print('Ошибка: пароль не может быть пустым.', file=sys.stderr)
            return 1
        print(hash_password(pwd))
        return 0
    print('Использование: python -m backend.app.core.security hash-password', file=sys.stderr)
    return 1


if __name__ == '__main__':
    raise SystemExit(_cli_main(sys.argv))
