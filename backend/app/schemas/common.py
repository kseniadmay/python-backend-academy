from typing import Any

from pydantic import BaseModel, Field


class CompatBaseModel(BaseModel):
    """
    Единая базовая модель Pydantic с прозрачной совместимостью API v1 и v2
    (предоставляет model_dump и model_validate в обоих окружениях).
    """

    def model_dump(self, *args: Any, **kwargs: Any) -> dict[str, Any]:
        if hasattr(super(), 'model_dump'):
            return super().model_dump(*args, **kwargs)
        return self.dict(*args, **kwargs)

    @classmethod
    def model_validate(cls, obj: Any, *args: Any, **kwargs: Any) -> Any:
        if hasattr(super(), 'model_validate'):
            return super().model_validate(obj, *args, **kwargs)
        return cls.parse_obj(obj)


class HealthResponse(CompatBaseModel):
    ok: bool = Field(default=True, description='Статус здоровья сервиса')


class ReadinessResponse(CompatBaseModel):
    ok: bool = Field(default=True, description='Флаг готовности сервиса принимать трафик')
    checks: dict[str, dict[str, Any]] = Field(default_factory=dict, description='Детали проверок готовности')


class ErrorResponse(CompatBaseModel):
    ok: bool = Field(default=False, description='Флаг ошибки')
    error: str = Field(..., description='Сообщение об ошибке')
    detail: str | None = Field(default=None, description='Подробная отладочная информация')
