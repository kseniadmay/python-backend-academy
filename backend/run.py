import uvicorn

from backend.app.core.config import settings


def main() -> None:
    uvicorn.run(
        'backend.app.main:app',
        host=settings.HOST,
        port=settings.PORT,
        workers=max(1, settings.UVICORN_WORKERS),
        proxy_headers=settings.TRUST_PROXY_HEADERS,
        forwarded_allow_ips='*' if settings.TRUST_PROXY_HEADERS else None,
        access_log=False,
        reload=False,
    )


if __name__ == '__main__':
    main()
