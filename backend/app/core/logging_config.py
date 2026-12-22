import contextvars
import json
import logging
import sys
from datetime import UTC, datetime
from typing import Any

request_id_var: contextvars.ContextVar[str] = contextvars.ContextVar('request_id', default='-')


class RequestIdFilter(logging.Filter):
    """Автоматически прикрепляет текущий request_id из ContextVar к каждой записи лога."""

    def filter(self, record: logging.LogRecord) -> bool:
        if not hasattr(record, 'request_id'):
            record.request_id = request_id_var.get()
        return True


class JsonLogFormatter(logging.Formatter):
    """Структурированный JSON-форматтер для production (Docker / journalctl)."""

    def format(self, record: logging.LogRecord) -> str:
        payload: dict[str, Any] = {
            'ts': datetime.fromtimestamp(record.created, tz=UTC).isoformat(),
            'level': record.levelname,
            'logger': record.name,
            'request_id': getattr(record, 'request_id', request_id_var.get()),
            'message': record.getMessage(),
        }
        extra_fields = getattr(record, 'extra_fields', None)
        if isinstance(extra_fields, dict):
            payload.update(extra_fields)
        if record.exc_info:
            payload['exception'] = self.formatException(record.exc_info)
        return json.dumps(payload, ensure_ascii=False)


class TextLogFormatter(logging.Formatter):
    """Читаемый текстовый форматтер с request_id для локальной разработки."""

    def __init__(self) -> None:
        super().__init__(
            fmt='%(asctime)s [%(levelname)s] [req=%(request_id)s] %(name)s: %(message)s',
            datefmt='%Y-%m-%d %H:%M:%S',
        )


def configure_logging(log_format: str = 'text', log_level: str = 'INFO') -> None:
    """Настраивает корневой логгер приложения с RequestIdFilter и выбранным форматтером."""
    level = getattr(logging, log_level.upper(), logging.INFO)
    handler = logging.StreamHandler(sys.stdout)
    handler.addFilter(RequestIdFilter())
    handler.setFormatter(JsonLogFormatter() if log_format == 'json' else TextLogFormatter())

    root = logging.getLogger()
    root.handlers.clear()
    root.setLevel(level)
    root.addHandler(handler)

    # Приглушаем шумные системные логгеры до WARNING
    logging.getLogger('uvicorn.access').setLevel(logging.WARNING)
    logging.getLogger('aiosqlite').setLevel(logging.WARNING)
