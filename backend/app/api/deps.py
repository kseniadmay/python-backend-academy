from collections.abc import AsyncIterator
from typing import Annotated

from fastapi import Depends, Request
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.db.session import DatabaseManager
from backend.app.services.feedback_service import FeedbackService
from backend.app.services.sync_service import SyncService


def get_db_manager(request: Request) -> DatabaseManager:
    db_manager: DatabaseManager = request.app.state.db_manager
    return db_manager


DbManagerDep = Annotated[DatabaseManager, Depends(get_db_manager)]


async def get_session(db_manager: DbManagerDep) -> AsyncIterator[AsyncSession]:
    async with db_manager.session_factory() as session:
        yield session


async def get_read_session(db_manager: DbManagerDep) -> AsyncIterator[AsyncSession]:
    async with db_manager.session_factory() as session:
        if db_manager._is_sqlite:
            await session.connection(execution_options={'sqlite_read_only': True})
        yield session


SessionDep = Annotated[AsyncSession, Depends(get_session)]
ReadSessionDep = Annotated[AsyncSession, Depends(get_read_session)]


def get_sync_service(session: SessionDep) -> SyncService:
    return SyncService(session)


def get_read_sync_service(session: ReadSessionDep) -> SyncService:
    return SyncService(session)


def get_feedback_service(session: SessionDep) -> FeedbackService:
    return FeedbackService(session)


def get_read_feedback_service(session: ReadSessionDep) -> FeedbackService:
    return FeedbackService(session)
