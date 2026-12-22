from typing import Any

from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    ok: bool = Field(default=True, description='Статус жизнеспособности сервиса')


class PingResponse(BaseModel):
    status: str = Field(default='ok')
    time: int = Field(..., description='Текущее время сервера в миллисекундах Unix')


class ReadinessResponse(BaseModel):
    ok: bool = Field(default=True, description='Флаг готовности сервиса принимать трафик')
    checks: dict[str, dict[str, Any]] = Field(default_factory=dict, description='Детали проверок готовности')


class ErrorResponse(BaseModel):
    detail: str = Field(..., description='Сообщение об ошибке')
    request_id: str | None = Field(default=None, description='Идентификатор запроса для корреляции логов')
