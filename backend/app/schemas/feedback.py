import json
import re
from typing import Any

from pydantic import BaseModel, Field, field_validator, model_validator

_CTRL_CLEAN_RE = re.compile(r'[\ufffd\x00-\x08\x0b\x0c\x0e-\x1f]+')
_MAX_META_DEPTH = 4
_MAX_META_KEYS = 32


def _clean_text(val: str | None) -> str | None:
    if val is None:
        return None
    return _CTRL_CLEAN_RE.sub('', val)


def _validate_meta_depth(obj: Any) -> None:
    stack: list[tuple[Any, int]] = [(obj, 0)]
    seen_keys = 0
    while stack:
        cur, depth = stack.pop()
        if depth > _MAX_META_DEPTH:
            raise ValueError('meta превышает допустимую глубину вложенности')
        if isinstance(cur, dict):
            seen_keys += len(cur)
            if seen_keys > _MAX_META_KEYS:
                raise ValueError('meta содержит слишком много ключей')
            stack.extend((val, depth + 1) for val in cur.values() if isinstance(val, (dict, list)))
        elif isinstance(cur, list):
            if len(cur) > _MAX_META_KEYS:
                raise ValueError('meta содержит слишком длинный список')
            stack.extend((item, depth + 1) for item in cur if isinstance(item, (dict, list)))


class BugReportCreate(BaseModel):
    context: str | None = Field(default='general', max_length=500, description='Контекст или экран замечания')
    text: str | None = Field(default=None, max_length=2000, description='Текст замечания (основное поле SPA)')
    message: str | None = Field(default=None, max_length=2000, description='Альтернативное поле текста замечания')
    userAgent: str | None = Field(default=None, max_length=512, description='User-Agent браузера')
    timestamp: str | None = Field(default=None, max_length=64, description='ISO 8601 временная метка (игнорируется сервером)')
    createdAt: str | None = Field(default=None, max_length=64, description='Человекочитаемая дата создания (игнорируется сервером)')
    meta: dict[str, Any] | None = Field(default=None, description='Дополнительные технические метаданные')

    @field_validator('context', 'text', 'message', 'userAgent', mode='before')
    @classmethod
    def _strip_control_chars(cls, value: Any) -> Any:
        if isinstance(value, str):
            return _clean_text(value)
        return value

    @field_validator('meta')
    @classmethod
    def _validate_meta(cls, value: dict[str, Any] | None) -> dict[str, Any] | None:
        if value is None:
            return None
        _validate_meta_depth(value)
        try:
            json.dumps(value, allow_nan=False, ensure_ascii=False)
        except (TypeError, ValueError) as exc:
            raise ValueError('meta содержит недопустимые JSON-значения (NaN/Infinity)') from exc
        return value

    @model_validator(mode='after')
    def _require_non_empty_text(self) -> 'BugReportCreate':
        if not self.resolved_text():
            raise ValueError('Текст замечания не может быть пустым')
        return self

    def resolved_text(self) -> str:
        raw = self.text if self.text is not None else (self.message or '')
        cleaned = _clean_text(raw) or ''
        return cleaned.strip()[:2000]


class BugReportItem(BaseModel):
    id: int
    context: str
    text: str
    message: str
    userAgent: str | None = None
    timestamp: str
    createdAt: str
    meta: dict[str, Any] | None = None


class BugReportResponse(BaseModel):
    ok: bool = True
    count: int
    id: int


class BugReportListResponse(BaseModel):
    ok: bool = True
    count: int
    reports: list[BugReportItem]


class BugReportDeleteResponse(BaseModel):
    ok: bool = True
    deletedId: int
    count: int
