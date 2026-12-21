from collections.abc import Awaitable, Callable

from fastapi import Request
from fastapi.responses import JSONResponse, RedirectResponse, Response

from backend.app.core.config import settings
from backend.app.core.security import get_authenticated_admin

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
}

SITE_LOCK_ALLOWLIST: frozenset[str] = frozenset({
    '/login',
    '/api/v1/auth/login',
    '/api/v1/auth/me',
    '/api/v1/health',
    '/robots.txt',
    '/favicon.ico',
    '/icon.svg',
    '/icon-dark.svg',
    '/icon-light.svg',
    '/manifest.json',
})


def apply_security_headers(response: Response, path: str) -> Response:
    """Проставляет security-заголовки, no-store для API/auth и X-Robots-Tag при SITE_LOCK."""
    for key, val in SECURITY_HEADERS.items():
        response.headers.setdefault(key, val)
    if path.startswith('/api/') or path.startswith('/healthz') or path == '/login':
        for key, val in NO_STORE_HEADERS.items():
            response.headers[key] = val
    if settings.SITE_LOCK_ENABLED:
        response.headers['X-Robots-Tag'] = 'noindex, nofollow, noarchive'
    return response


async def site_lock_and_headers_middleware(
    request: Request,
    call_next: Callable[[Request], Awaitable[Response]],
) -> Response:
    """Глобальный HTTP middleware: блокировка сайта (SITE_LOCK) и security-заголовки."""
    path = request.url.path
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
