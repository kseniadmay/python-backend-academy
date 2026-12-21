from typing import Any

from pydantic import Field

from backend.app.schemas.common import CompatBaseModel


class ProgressBundle(CompatBaseModel):
    academyState: dict[str, Any] = Field(..., description='Основное состояние профиля академии (XP, стрик, уроки, карточки)')
    ideStatus: dict[str, Any] | None = Field(default_factory=dict, description='Статусы решенных задач в IDE')
    ideDrafts: dict[str, Any] | None = Field(default_factory=dict, description='Черновики незавершенного кода в IDE')


class SyncPullResponse(CompatBaseModel):
    ok: bool = True
    updatedAt: int = Field(default=0, description='Unix timestamp последнего обновления в миллисекундах')
    device: str | None = Field(default=None, description='Имя устройства, выполнившего последнее сохранение')
    bundle: ProgressBundle | None = Field(default=None, description='Пакет данных прогресса')


class SyncPushRequest(CompatBaseModel):
    bundle: ProgressBundle = Field(..., description='Пакет синхронизации прогресса')
    baseUpdatedAt: int | None = Field(default=0, description='Timestamp версии, от которой отталкивался клиент')
    device: str | None = Field(default='unknown', description='Идентификатор или имя устройства клиента')
    clientId: str | None = Field(default=None, description='Уникальный ID клиентской инсталляции')


class SyncPushResponse(CompatBaseModel):
    ok: bool = True
    updatedAt: int
    bundle: ProgressBundle
    conflict: bool | None = None
    device: str | None = None
