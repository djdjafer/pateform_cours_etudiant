from pydantic import BaseModel, EmailStr, Field
from typing import Optional


class UserCreate(BaseModel):
    """Schema for user account creation (sign-up)."""

    email: EmailStr
    first_name: str = Field(..., min_length=1, max_length=100)
    full_name: str = Field(..., min_length=1, max_length=200)
    password: str = Field(..., min_length=6)
    matricule: str = Field(..., min_length=1, max_length=50)
    group: Optional[str] = Field(default=None, max_length=100)


class UserRead(BaseModel):
    """Schema for reading a user (without password hash)."""

    id: str
    email: str
    first_name: str
    full_name: str
    role: str
    is_active: bool
    is_validated: bool

    class Config:
        from_attributes = True


class UserInDBBase(UserRead):
    """Extended schema including password hash (internal use only)."""

    password_hash: str

    class Config:
        from_attributes = True


class UserUpdate(BaseModel):
    """Schema for updating a user profile."""

    first_name: Optional[str] = Field(default=None, min_length=1, max_length=100)
    full_name: Optional[str] = Field(default=None, min_length=1, max_length=200)
    group: Optional[str] = Field(default=None, max_length=100)