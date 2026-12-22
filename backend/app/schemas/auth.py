from pydantic import BaseModel, Field


class LoginRequest(BaseModel):
    username: str = Field(..., min_length=1, max_length=128)
    password: str = Field(..., min_length=1, max_length=256)


class AuthLoginResponse(BaseModel):
    authenticated: bool
    username: str


class AuthLogoutResponse(BaseModel):
    authenticated: bool


class AuthMeResponse(BaseModel):
    authenticated: bool
    site_lock_enabled: bool
    has_private_profile: bool
