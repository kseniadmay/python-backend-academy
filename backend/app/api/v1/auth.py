import time
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status

from backend.app.api.deps import SessionDep
from backend.app.core.config import read_json_file, settings
from backend.app.core.security import (
    clear_session_cookie,
    get_authenticated_admin,
    require_admin,
    set_session_cookie,
    verify_admin_credentials_async,
)
from backend.app.repositories.session_repository import SessionRepository
from backend.app.schemas.auth import (
    AuthLoginResponse,
    AuthLogoutResponse,
    AuthMeResponse,
    LoginRequest,
)

auth_router = APIRouter(prefix='/auth', tags=['Auth'])
private_router = APIRouter(prefix='/private', tags=['Private Profile'])


@auth_router.post('/login', response_model=AuthLoginResponse)
async def login(payload: LoginRequest, request: Request, response: Response) -> AuthLoginResponse:
    response.headers['Cache-Control'] = 'no-store'
    if not await verify_admin_credentials_async(payload.username, payload.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail='Invalid credentials',
            headers={'Cache-Control': 'no-store'},
        )
    set_session_cookie(response, request, payload.username)
    return AuthLoginResponse(authenticated=True, username=payload.username)


@auth_router.post('/logout', response_model=AuthLogoutResponse)
async def logout(request: Request, response: Response, session: SessionDep) -> AuthLogoutResponse:
    response.headers['Cache-Control'] = 'no-store'
    revoked = clear_session_cookie(response, request)
    if revoked is not None:
        jti, exp = revoked
        await SessionRepository(session).add_revoked(jti, exp, int(time.time()))
        await session.commit()
    return AuthLogoutResponse(authenticated=False)


@auth_router.get('/me', response_model=AuthMeResponse)
async def auth_me(request: Request, response: Response) -> AuthMeResponse:
    response.headers['Cache-Control'] = 'no-store'
    username = get_authenticated_admin(request)
    return AuthMeResponse(
        authenticated=bool(username),
        site_lock_enabled=bool(settings.SITE_LOCK_ENABLED),
        has_private_profile=settings.private_profile_file.is_file(),
    )


@private_router.get('/profile')
async def get_private_profile(
    response: Response,
    _admin: str = Depends(require_admin),
) -> dict[str, Any]:
    response.headers['Cache-Control'] = 'no-store'
    data = read_json_file(settings.private_profile_file, default={})
    return data if isinstance(data, dict) else {}
