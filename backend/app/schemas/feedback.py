from typing import Any

from pydantic import BaseModel, Field


class BugReportCreate(BaseModel):
    context: str | None = Field(default='general', max_length=500, description='Контекст или экран замечания')
    text: str | None = Field(default=None, max_length=2000, description='Текст замечания (основное поле SPA)')
    message: str | None = Field(default=None, max_length=2000, description='Альтернативное поле текста замечания')
    userAgent: str | None = Field(default=None, max_length=512, description='User-Agent браузера')
    timestamp: str | None = Field(default=None, max_length=64, description='ISO 8601 временная метка')
    createdAt: str | None = Field(default=None, max_length=64, description='Человекочитаемая дата создания')
    meta: dict[str, Any] | None = Field(default=None, description='Дополнительные технические метаданные')

    def resolved_text(self) -> str:
        raw = self.text if self.text is not None else (self.message or '')
        return raw.strip()[:2000]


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
