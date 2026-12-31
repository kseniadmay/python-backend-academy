from typing import Any

from pydantic import BaseModel, Field, field_validator

MAX_BUNDLE_DEPTH = 16
MAX_BUNDLE_MAP_KEYS = 20_000
MAX_BUNDLE_LIST_ITEMS = 20_000
MAX_BUG_REPORTS = 50
MAX_DRAFT_VALUE_LEN = 64_000


def _validate_bundle_shape(value: dict[str, Any] | None, *, field_name: str) -> dict[str, Any] | None:
    if value is None:
        return None
    stack: list[tuple[Any, int]] = [(value, 0)]
    while stack:
        cur, depth = stack.pop()
        if depth > MAX_BUNDLE_DEPTH:
            raise ValueError(f'{field_name}: превышена максимальная глубина вложенности ({MAX_BUNDLE_DEPTH})')
        if isinstance(cur, dict):
            if len(cur) > MAX_BUNDLE_MAP_KEYS:
                raise ValueError(f'{field_name}: превышен лимит ключей ({MAX_BUNDLE_MAP_KEYS})')
            stack.extend((val, depth + 1) for val in cur.values() if isinstance(val, (dict, list)))
        elif isinstance(cur, list):
            if len(cur) > MAX_BUNDLE_LIST_ITEMS:
                raise ValueError(f'{field_name}: превышена длина списка ({MAX_BUNDLE_LIST_ITEMS})')
            stack.extend((item, depth + 1) for item in cur if isinstance(item, (dict, list)))
    return value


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

    @field_validator('academyState')
    @classmethod
    def _validate_academy_state(cls, value: dict[str, Any]) -> dict[str, Any]:
        checked = _validate_bundle_shape(value, field_name='academyState')
        if checked is None:
            raise ValueError('academyState не может быть пустым')
        bug_reports = checked.get('bugReports')
        if isinstance(bug_reports, list) and len(bug_reports) > MAX_BUG_REPORTS:
            raise ValueError(f'academyState.bugReports: максимум {MAX_BUG_REPORTS} записей')
        return checked

    @field_validator('ideStatus', 'techInterviewState')
    @classmethod
    def _validate_aux_maps(cls, value: dict[str, Any] | None, info: Any) -> dict[str, Any] | None:
        return _validate_bundle_shape(value, field_name=str(info.field_name or 'map'))

    @field_validator('ideDrafts')
    @classmethod
    def _validate_ide_drafts(cls, value: dict[str, Any] | None) -> dict[str, Any] | None:
        checked = _validate_bundle_shape(value, field_name='ideDrafts')
        if checked is None:
            return None
        for key, draft_val in checked.items():
            if isinstance(draft_val, str) and len(draft_val) > MAX_DRAFT_VALUE_LEN:
                raise ValueError(f'ideDrafts[{key}]: превышена длина черновика ({MAX_DRAFT_VALUE_LEN})')
        return checked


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
