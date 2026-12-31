import ipaddress
import logging
import re
import time
import uuid
from typing import Any

from fastapi import Request
from fastapi.responses import JSONResponse, RedirectResponse, Response
from starlette.datastructures import MutableHeaders
from starlette.types import ASGIApp, Message, Receive, Scope, Send

from backend.app.core.config import settings
from backend.app.core.logging_config import request_id_var
from backend.app.core.rate_limit import rate_limiter
from backend.app.core.security import (
    get_authenticated_admin,
    is_csrf_origin_allowed,
    is_https_request,
    verify_sync_token,
)

logger = logging.getLogger('academy.http')

_SAFE_REQUEST_ID_RE = re.compile(r'^[A-Za-z0-9._-]{1,64}$')
_MUTATING_METHODS = frozenset({'POST', 'PUT', 'PATCH', 'DELETE'})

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

API_CONTENT_SECURITY_POLICY: str = (
    "default-src 'none'; "
    "frame-ancestors 'none'; "
    "base-uri 'none'"
)

LOGIN_CONTENT_SECURITY_POLICY: str = (
    "default-src 'self'; "
    "script-src 'self' 'unsafe-inline'; "
    "style-src 'self' 'unsafe-inline'; "
    "img-src 'self' data:; "
    "connect-src 'self'; "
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
    '/api/v1/auth/logout',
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
    '/apple-touch-icon.png',
    '/manifest.json',
    '/sw.js',
})

_SYNC_TOKEN_ALLOWED_METHODS: dict[str, frozenset[str]] = {
    '/api/v1/sync': frozenset({'GET', 'POST'}),
    '/api/sync': frozenset({'GET', 'POST'}),
    '/api/v1/feedback': frozenset({'POST'}),
    '/api/bug-report': frozenset({'POST'}),
}


def _is_sync_token_authorized_for_path(request: Request, path: str) -> bool:
    if not settings.SYNC_TOKEN:
        return False
    allowed_methods = _SYNC_TOKEN_ALLOWED_METHODS.get(path)
    if not allowed_methods or request.method not in allowed_methods:
        return False
    return verify_sync_token(request.headers.get('authorization'))


def _parse_valid_ip(raw: str) -> str | None:
    try:
        return str(ipaddress.ip_address(raw.strip()))
    except ValueError:
        return None


def _get_client_ip(request: Request) -> str:
    peer_ip = _parse_valid_ip(request.client.host) if request.client and request.client.host else None
    if settings.TRUST_PROXY_HEADERS:
        trusted_ips = settings.trusted_proxy_ips_set
        peer_trusted = (not trusted_ips) or (peer_ip is not None and peer_ip in trusted_ips)
        if peer_trusted:
            forwarded = request.headers.get('x-forwarded-for', '').strip()
            if forwarded:
                raw_parts = [p.strip() for p in forwarded.split(',') if p.strip()]
                valid_ips = [ip for ip in (_parse_valid_ip(part) for part in raw_parts) if ip is not None]
                if valid_ips:
                    hops = max(1, int(settings.TRUSTED_PROXY_HOPS or 1))
                    # Читаем цепочку справа налево, отбрасывая доверенные прокси-хопы
                    if trusted_ips:
                        while valid_ips and valid_ips[-1] in trusted_ips:
                            valid_ips.pop()
                        if valid_ips:
                            return valid_ips[-1]
                    idx = max(0, len(valid_ips) - hops)
                    return valid_ips[idx]
    return peer_ip or 'unknown'


def _resolve_rate_limit_rule(method: str, path: str) -> tuple[str, int, float] | None:
    if path == '/api/v1/auth/login' and method == 'POST':
        return ('auth_login', settings.RATE_LIMIT_AUTH_CAPACITY, settings.RATE_LIMIT_AUTH_REFILL_PER_SEC)
    if path == '/login' or path.startswith('/api/v1/auth/'):
        return ('auth', settings.RATE_LIMIT_AUTH_CAPACITY, settings.RATE_LIMIT_AUTH_REFILL_PER_SEC)
    if path.startswith('/api/v1/private/'):
        return ('private', settings.RATE_LIMIT_AUTH_CAPACITY, settings.RATE_LIMIT_AUTH_REFILL_PER_SEC)
    if path.startswith(('/api/v1/sync', '/api/sync')):
        return ('sync', settings.RATE_LIMIT_SYNC_CAPACITY, settings.RATE_LIMIT_SYNC_REFILL_PER_SEC)
    if path.startswith(('/api/v1/feedback', '/api/bug-report')):
        return ('feedback', settings.RATE_LIMIT_FEEDBACK_CAPACITY, settings.RATE_LIMIT_FEEDBACK_REFILL_PER_SEC)
    return None


def _resolve_request_id(request: Request) -> str:
    incoming = request.headers.get('x-request-id', '').strip()
    if incoming and _SAFE_REQUEST_ID_RE.match(incoming):
        return incoming
    return uuid.uuid4().hex[:16]


def _resolve_body_limit(method: str, path: str) -> int:
    if method not in _MUTATING_METHODS:
        return 0
    if path.startswith(('/api/v1/sync', '/api/sync')):
        return max(0, settings.MAX_SYNC_PAYLOAD_BYTES)
    return max(0, settings.MAX_JSON_BODY_BYTES)


def _apply_headers_to_mutable(
    headers: MutableHeaders,
    path: str,
    request_id: str,
    *,
    is_https: bool = False,
    force_no_store: bool = False,
) -> None:
    for key, val in SECURITY_HEADERS.items():
        if key not in headers:
            headers[key] = val
    if path.startswith(('/api/', '/healthz', '/readyz')):
        headers['Content-Security-Policy'] = API_CONTENT_SECURITY_POLICY
    elif path == '/login':
        headers['Content-Security-Policy'] = LOGIN_CONTENT_SECURITY_POLICY
    headers['X-Request-ID'] = request_id
    if is_https and 'Strict-Transport-Security' not in headers:
        headers['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains'
    if (
        force_no_store or path.startswith(('/api/', '/healthz', '/readyz')) or path == '/login'
    ):
        for key, val in NO_STORE_HEADERS.items():
            headers[key] = val
    if settings.SITE_LOCK_ENABLED:
        headers['X-Robots-Tag'] = 'noindex, nofollow, noarchive'


def apply_security_headers(
    response: Response,
    path: str,
    request_id: str | None = None,
    *,
    is_https: bool = False,
    force_no_store: bool = False,
) -> Response:
    """Проставляет security-заголовки на готовый Response."""
    _apply_headers_to_mutable(
        response.headers,
        path,
        request_id or request_id_var.get(),
        is_https=is_https,
        force_no_store=force_no_store,
    )
    return response


class AcademySecurityMiddleware:
    """
    Единый ASGI middleware:
    - X-Request-ID + ContextVar для структурированных логов;
    - access-логирование (метод, путь, статус, latency, client_ip);
    - token-bucket rate limiting (auth / sync / feedback);
    - SITE_LOCK gate + CSRF Origin/Fetch-Metadata проверка;
    - потоковый контроль размера тела (413 без OOM при chunked transfer);
    - security-заголовки (CSP, HSTS, X-Frame-Options, no-store, X-Robots-Tag).
    """

    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope['type'] != 'http':
            await self.app(scope, receive, send)
            return

        request = Request(scope, receive)
        path = request.url.path
        method = request.method
        request_id = _resolve_request_id(request)
        client_ip = _get_client_ip(request)
        https = is_https_request(request)
        scope.setdefault('state', {})['request_id'] = request_id

        rid_token = request_id_var.set(request_id)
        started_at = time.perf_counter()
        status_code_box = [500]

        async def _send_early(resp: Response, *, force_no_store: bool = False) -> None:
            status_code_box[0] = resp.status_code
            apply_security_headers(resp, path, request_id, is_https=https, force_no_store=force_no_store)
            await resp(scope, receive, send)

        try:
            # 1. Rate limiting
            if settings.RATE_LIMIT_ENABLED:
                rule = _resolve_rate_limit_rule(method, path)
                if rule is not None:
                    rl_scope, capacity, refill = rule
                    allowed, retry_after = rate_limiter.consume(rl_scope, client_ip, capacity, refill)
                    if not allowed:
                        limited = JSONResponse(
                            {'detail': 'Too Many Requests', 'request_id': request_id},
                            status_code=429,
                            headers={'Retry-After': str(retry_after)},
                        )
                        await _send_early(limited, force_no_store=True)
                        return

            # 2. SITE_LOCK gate
            if (
                settings.SITE_LOCK_ENABLED
                and path not in SITE_LOCK_ALLOWLIST
                and not get_authenticated_admin(request)
                and not _is_sync_token_authorized_for_path(request, path)
            ):
                blocked: Response
                if path.startswith(('/api/', '/data/content/')):
                    blocked = JSONResponse({'detail': 'Unauthorized', 'request_id': request_id}, status_code=401)
                else:
                    blocked = RedirectResponse(url='/login', status_code=302)
                await _send_early(blocked, force_no_store=True)
                return

            # 3. CSRF Origin / Fetch-Metadata проверка на изменяющих запросах
            if method in _MUTATING_METHODS and not is_csrf_origin_allowed(request):
                csrf_resp = JSONResponse(
                    {'detail': 'CSRF validation failed', 'request_id': request_id},
                    status_code=403,
                )
                await _send_early(csrf_resp, force_no_store=True)
                return

            # 4. Потоковый контроль размера тела (защита от OOM при chunked transfer без Content-Length)
            body_limit = _resolve_body_limit(method, path)
            downstream_receive: Receive = receive
            if body_limit > 0:
                raw_cl = request.headers.get('content-length')
                if raw_cl is not None:
                    try:
                        cl_val = int(raw_cl)
                    except ValueError:
                        await _send_early(
                            JSONResponse({'detail': 'Invalid Content-Length header', 'request_id': request_id}, status_code=400),
                            force_no_store=True,
                        )
                        return
                    if cl_val < 0:
                        await _send_early(
                            JSONResponse({'detail': 'Invalid Content-Length header', 'request_id': request_id}, status_code=400),
                            force_no_store=True,
                        )
                        return
                    if cl_val > body_limit:
                        await _send_early(
                            JSONResponse({'detail': 'Payload Too Large', 'request_id': request_id}, status_code=413),
                            force_no_store=True,
                        )
                        return

                # Потоково читаем тело с немедленной остановкой при превышении body_limit
                chunks: list[bytes] = []
                received_bytes = 0
                more_body = True
                while more_body:
                    message = await receive()
                    msg_type = message.get('type')
                    if msg_type == 'http.disconnect':
                        status_code_box[0] = 499
                        return
                    if msg_type == 'http.request':
                        chunk = message.get('body', b'')
                        if chunk:
                            received_bytes += len(chunk)
                            if received_bytes > body_limit:
                                await _send_early(
                                    JSONResponse({'detail': 'Payload Too Large', 'request_id': request_id}, status_code=413),
                                    force_no_store=True,
                                )
                                return
                            chunks.append(chunk)
                        more_body = bool(message.get('more_body', False))
                    else:
                        more_body = False

                buffered_body = b''.join(chunks)
                sent_buffered = False

                async def _replay_receive() -> Message:
                    nonlocal sent_buffered
                    if not sent_buffered:
                        sent_buffered = True
                        return {'type': 'http.request', 'body': buffered_body, 'more_body': False}
                    return await receive()

                downstream_receive = _replay_receive

            async def _send_wrapper(message: Message) -> None:
                if message['type'] == 'http.response.start':
                    status_code_box[0] = int(message['status'])
                    headers = MutableHeaders(scope=message)
                    _apply_headers_to_mutable(headers, path, request_id, is_https=https)
                await send(message)

            await self.app(scope, downstream_receive, _send_wrapper)
        finally:
            duration_ms = round((time.perf_counter() - started_at) * 1000.0, 2)
            extra: dict[str, Any] = {
                'method': method,
                'path': path,
                'status_code': status_code_box[0],
                'duration_ms': duration_ms,
                'client_ip': client_ip,
            }
            if path in {'/healthz', '/api/v1/health'} or (
                path in {'/readyz', '/api/v1/health/ready'} and status_code_box[0] == 200
            ):
                logger.debug('%s %s -> %s (%.2f ms)', method, path, status_code_box[0], duration_ms, extra={'extra_fields': extra})
            elif duration_ms >= 500.0 or status_code_box[0] >= 500:
                logger.warning('%s %s -> %s (%.2f ms)', method, path, status_code_box[0], duration_ms, extra={'extra_fields': extra})
            else:
                logger.info('%s %s -> %s (%.2f ms)', method, path, status_code_box[0], duration_ms, extra={'extra_fields': extra})
            request_id_var.reset(rid_token)
