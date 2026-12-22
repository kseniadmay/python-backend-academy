from collections.abc import AsyncIterator

from fastapi import Depends, Request
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.db.session import DatabaseManager
from backend.app.services.feedback_service import FeedbackService
from backend.app.services.sync_service import SyncService


def get_db_manager(request: Request) -> DatabaseManager:
    db_manager: DatabaseManager = request.app.state.db_manager
    return db_manager


async def get_session(
    db_manager: DatabaseManager = Depends(get_db_manager),
) -> AsyncIterator[AsyncSession]:
    async with db_manager.session_factory() as session:
        yield session


def get_sync_service(session: AsyncSession = Depends(get_session)) -> SyncService:
    return SyncService(session)


def get_feedback_service(session: AsyncSession = Depends(get_session)) -> FeedbackService:
    return FeedbackService(session)
