import uvicorn

from backend.app.core.config import settings
from backend.app.core.logging_config import configure_logging


def main() -> None:
    configure_logging(log_format=settings.LOG_FORMAT, log_level=settings.LOG_LEVEL)
    forwarded_ips: str | list[str] | None = None
    if settings.TRUST_PROXY_HEADERS:
        trusted = sorted(settings.trusted_proxy_ips_set)
        forwarded_ips = trusted if trusted else '127.0.0.1'
    uvicorn.run(
        'backend.app.main:app',
        host=settings.HOST,
        port=settings.PORT,
        workers=max(1, settings.UVICORN_WORKERS),
        proxy_headers=settings.TRUST_PROXY_HEADERS,
        forwarded_allow_ips=forwarded_ips,
        timeout_graceful_shutdown=20,
        access_log=False,
        reload=False,
    )


if __name__ == '__main__':
    main()
