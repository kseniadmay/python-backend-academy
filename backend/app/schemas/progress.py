from typing import Any

from pydantic import BaseModel, Field


class ProgressBundle(BaseModel):
    academyState: dict[str, Any] = Field(
        ...,
        description='Основное состояние профиля академии (XP, стрик, уроки, карточки)',
    )
    ideStatus: dict[str, Any] | None = Field(default_factory=dict, description='Статусы решённых задач в IDE')
    ideDrafts: dict[str, Any] | None = Field(default_factory=dict, description='Черновики кода в IDE')
    techInterviewState: dict[str, Any] | None = Field(
        default_factory=dict,
        description='Состояние подготовки к техническому собеседованию',
    )


class SyncPullResponse(BaseModel):
    ok: bool = True
    updatedAt: int = Field(default=0, description='Unix timestamp последнего обновления в миллисекундах')
    device: str | None = Field(default=None, description='Имя устройства, выполнившего последнее сохранение')
    bundle: ProgressBundle | None = Field(default=None, description='Пакет данных прогресса')


class SyncPushRequest(BaseModel):
    bundle: ProgressBundle = Field(..., description='Пакет синхронизации прогресса')
    baseUpdatedAt: int | None = Field(default=0, ge=0, description='Timestamp версии, от которой отталкивался клиент')
    device: str | None = Field(default='unknown', max_length=128, description='Имя устройства клиента')
    clientId: str | None = Field(default=None, max_length=128, description='Уникальный ID клиентской инсталляции')


class SyncPushResponse(BaseModel):
    ok: bool = True
    updatedAt: int
    bundle: ProgressBundle
    conflict: bool | None = None
    device: str | None = None


class SyncRevisionItem(BaseModel):
    id: int
    createdAtMs: int
    device: str
    clientId: str
    baseUpdatedAtMs: int
    status: str
    payloadSha256: str


class SyncRevisionListResponse(BaseModel):
    ok: bool = True
    total: int
    revisions: list[SyncRevisionItem]


class SyncRestoreResponse(BaseModel):
    ok: bool = True
    restoredFromRevisionId: int
    updatedAt: int
    bundle: ProgressBundle
