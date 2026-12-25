from pydantic import BaseModel
from typing import Optional


class Token(BaseModel):
    """JWT token schema returned after login."""

    access_token: str
    token_type: str = "bearer"


class TokenPayload(BaseModel):
    """Decoded JWT payload."""

    sub: Optional[str] = None  # user_id
    exp: Optional[int] = None


class TokenData(BaseModel):
    """Data extracted from the token for authentication."""

    user_id: Optional[str] = None