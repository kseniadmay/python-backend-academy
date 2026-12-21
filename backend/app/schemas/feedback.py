from typing import Any

from pydantic import Field

from backend.app.schemas.common import CompatBaseModel


class BugReportCreate(CompatBaseModel):
    context: str | None = Field(default='general', description='Контекст или экран возникновения замечания')
    message: str | None = Field(default='', description='Текст замечания или отзыва')
    userAgent: str | None = Field(default=None, description='User-Agent браузера устройства')
    timestamp: str | None = Field(default=None, description='ISO 8601 временная метка')
    createdAt: str | None = Field(default=None, description='Человекочитаемая дата и время создания')
    meta: dict[str, Any] | None = Field(default=None, description='Дополнительные технические метаданные')


class BugReportResponse(CompatBaseModel):
    ok: bool = True
    count: int
    id: int


class BugReportListResponse(CompatBaseModel):
    ok: bool = True
    count: int
    reports: list[dict[str, Any]]
