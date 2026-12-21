from collections.abc import Awaitable, Callable

from fastapi import Request
from fastapi.responses import JSONResponse, RedirectResponse, Response

from backend.app.core.config import settings
from backend.app.core.rate_limit import rate_limiter
from backend.app.core.security import get_authenticated_admin

CONTENT_SECURITY_POLICY: str = (
    "default-src 'self'; "
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' https://cdnjs.cloudflare.com https://cdn.jsdelivr.net; "
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
    "font-src 'self' data: https://fonts.gstatic.com; "
    "img-src 'self' data: blob:; "
    "connect-src 'self' https://cdnjs.cloudflare.com https://cdn.jsdelivr.net https://fonts.googleapis.com https://fonts.gstatic.com; "
    "worker-src 'self' blob:; "
    "media-src 'self' blob: data:; "
    "object-src 'none'; "
    "base-uri 'self'; "
    "frame-ancestors 'none'; "
    "form-action 'self'"
)

NO_STORE_HEADERS: dict[str, str] = {
    'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0',
    'Pragma': 'no-cache',
    'Expires': '0',
    'Surrogate-Control': 'no-store',
}

SECURITY_HEADERS: dict[str, str] = {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Content-Security-Policy': CONTENT_SECURITY_POLICY,
}

SITE_LOCK_ALLOWLIST: frozenset[str] = frozenset({
    '/login',
    '/api/v1/auth/login',
    '/api/v1/auth/me',
    '/api/v1/health',
    '/api/v1/health/ready',
    '/healthz',
    '/readyz',
    '/robots.txt',
    '/favicon.ico',
    '/icon.svg',
    '/icon-dark.svg',
    '/icon-light.svg',
    '/manifest.json',
})


def _get_client_ip(request: Request) -> str:
    if settings.TRUST_PROXY_HEADERS:
        forwarded = request.headers.get('x-forwarded-for', '').strip()
        if forwarded:
            first = forwarded.split(',')[0].strip()
            if first:
                return first
    if request.client and request.client.host:
        return request.client.host
    return 'unknown'


def _resolve_rate_limit_rule(path: str) -> tuple[str, int, float] | None:
    if path == '/login' or path.startswith('/api/v1/auth/'):
        return ('auth', settings.RATE_LIMIT_AUTH_CAPACITY, settings.RATE_LIMIT_AUTH_REFILL_PER_SEC)
    if path.startswith('/api/v1/sync') or path.startswith('/api/sync'):
        return ('sync', settings.RATE_LIMIT_SYNC_CAPACITY, settings.RATE_LIMIT_SYNC_REFILL_PER_SEC)
    return None


def apply_security_headers(response: Response, path: str) -> Response:
    """Проставляет security-заголовки (включая CSP), no-store для API/auth/probes и X-Robots-Tag при SITE_LOCK."""
    for key, val in SECURITY_HEADERS.items():
        response.headers.setdefault(key, val)
    if path.startswith('/api/') or path.startswith('/healthz') or path.startswith('/readyz') or path == '/login':
        for key, val in NO_STORE_HEADERS.items():
            response.headers[key] = val
    if settings.SITE_LOCK_ENABLED:
        response.headers['X-Robots-Tag'] = 'noindex, nofollow, noarchive'
    return response


async def site_lock_and_headers_middleware(
    request: Request,
    call_next: Callable[[Request], Awaitable[Response]],
) -> Response:
    """Глобальный HTTP middleware: rate limiting, блокировка сайта (SITE_LOCK) и security-заголовки."""
    path = request.url.path

    if settings.RATE_LIMIT_ENABLED:
        rule = _resolve_rate_limit_rule(path)
        if rule is not None:
            scope, capacity, refill = rule
            allowed, retry_after = rate_limiter.consume(scope, _get_client_ip(request), capacity, refill)
            if not allowed:
                limited_resp = JSONResponse(
                    {'detail': 'Too Many Requests'},
                    status_code=429,
                    headers={'Retry-After': str(retry_after)},
                )
                return apply_security_headers(limited_resp, path)

    if settings.SITE_LOCK_ENABLED and path not in SITE_LOCK_ALLOWLIST and not get_authenticated_admin(request):
        blocked_resp: Response
        if path.startswith('/api/'):
            blocked_resp = JSONResponse({'detail': 'Unauthorized'}, status_code=401)
        else:
            blocked_resp = RedirectResponse(url='/login', status_code=302)
        for key, val in SECURITY_HEADERS.items():
            blocked_resp.headers.setdefault(key, val)
        for key, val in NO_STORE_HEADERS.items():
            blocked_resp.headers[key] = val
        blocked_resp.headers['X-Robots-Tag'] = 'noindex, nofollow, noarchive'
        return blocked_resp

    response = await call_next(request)
    return apply_security_headers(response, path)
