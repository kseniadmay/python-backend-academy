from datetime import UTC, datetime

from sqlalchemy import BigInteger, DateTime, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from backend.app.db.base import Base


def _utc_now() -> datetime:
    return datetime.now(UTC)


class SyncState(Base):
    """Актуальное состояние синхронизации прогресса (singleton-строка id=1)."""

    __tablename__ = 'sync_state'

    id: Mapped[int] = mapped_column(Integer, primary_key=True, default=1)
    updated_at_ms: Mapped[int] = mapped_column(BigInteger, nullable=False, default=0)
    device: Mapped[str] = mapped_column(String(128), nullable=False, default='unknown')
    client_id: Mapped[str] = mapped_column(String(128), nullable=False, default='unknown')
    payload_sha256: Mapped[str] = mapped_column(String(64), nullable=False, default='')
    bundle_json: Mapped[str] = mapped_column(Text, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=_utc_now,
        onupdate=_utc_now,
    )


class SyncRevision(Base):
    """Журнал ревизий прогресса с возможностью аудита и отката."""

    __tablename__ = 'sync_revisions'

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    created_at_ms: Mapped[int] = mapped_column(BigInteger, nullable=False, index=True)
    device: Mapped[str] = mapped_column(String(128), nullable=False, default='unknown')
    client_id: Mapped[str] = mapped_column(String(128), nullable=False, default='unknown')
    base_updated_at_ms: Mapped[int] = mapped_column(BigInteger, nullable=False, default=0)
    status: Mapped[str] = mapped_column(String(32), nullable=False, default='applied')
    payload_sha256: Mapped[str] = mapped_column(String(64), nullable=False, default='')
    bundle_json: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=_utc_now,
    )


class RevokedSession(Base):
    """Отозванные сессии (jti) для сохранения logout после рестарта процесса."""

    __tablename__ = 'revoked_sessions'

    jti: Mapped[str] = mapped_column(String(64), primary_key=True)
    expires_at: Mapped[int] = mapped_column(BigInteger, nullable=False, index=True)
    revoked_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=_utc_now,
    )


class FeedbackReport(Base):
    """Очередь замечаний и сообщений об ошибках из интерфейса."""

    __tablename__ = 'feedback_reports'

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    context: Mapped[str] = mapped_column(String(500), nullable=False, default='general')
    text: Mapped[str] = mapped_column(Text, nullable=False)
    user_agent: Mapped[str | None] = mapped_column(String(512), nullable=True)
    timestamp: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at_display: Mapped[str] = mapped_column(String(64), nullable=False)
    meta_json: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=_utc_now,
    )
