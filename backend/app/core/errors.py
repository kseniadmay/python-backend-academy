import logging
from typing import Any

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from backend.app.core.logging_config import request_id_var

logger = logging.getLogger('academy.errors')


def _get_request_id(request: Request) -> str:
    state_rid = getattr(request.state, 'request_id', None)
    if isinstance(state_rid, str) and state_rid:
        return state_rid
    return request_id_var.get()


def register_exception_handlers(app: FastAPI) -> None:
    """Регистрирует единые JSON-обработчики ошибок с request_id и без утечки стектрейсов."""

    @app.exception_handler(StarletteHTTPException)
    async def _http_exception_handler(request: Request, exc: StarletteHTTPException) -> JSONResponse:
        rid = _get_request_id(request)
        headers = dict(exc.headers) if exc.headers else {}
        headers['X-Request-ID'] = rid
        detail: Any = exc.detail if exc.detail is not None else 'HTTP Error'
        return JSONResponse(
            status_code=exc.status_code,
            content={'detail': detail, 'request_id': rid},
            headers=headers,
        )

    @app.exception_handler(RequestValidationError)
    async def _validation_exception_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
        rid = _get_request_id(request)
        # Исключаем поле 'input', чтобы не отражать пароли и токены в HTTP 422
        safe_errors = [
            {
                'loc': err.get('loc', ()),
                'msg': err.get('msg', 'Invalid value'),
                'type': err.get('type', 'value_error'),
            }
            for err in exc.errors()
        ]
        return JSONResponse(
            status_code=422,
            content={
                'detail': 'Validation Error',
                'errors': safe_errors,
                'request_id': rid,
            },
            headers={'X-Request-ID': rid},
        )

    @app.exception_handler(Exception)
    async def _unhandled_exception_handler(request: Request, exc: Exception) -> JSONResponse:
        rid = _get_request_id(request)
        logger.exception(
            'Необработанная ошибка на %s %s (request_id=%s): %s',
            request.method,
            request.url.path,
            rid,
            type(exc).__name__,
        )
        return JSONResponse(
            status_code=500,
            content={'detail': 'Internal Server Error', 'request_id': rid},
            headers={'X-Request-ID': rid},
        )
