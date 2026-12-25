from datetime import timedelta
from typing import Annotated

from fastapi import APIRouter, Depends, Form, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import get_db_session
from app.core.security import (
    create_access_token,
    hash_password,
    verify_password,
)
from app.config import settings
from app.models.user import User
from app.utils.email import send_validation_notification_admin
from app.schemas.auth import Token
from app.schemas.user import UserCreate, UserRead


router = APIRouter(prefix="/auth", tags=["authentication"])


@router.post("/register", response_model=UserRead, status_code=status.HTTP_201_CREATED)
def register(
    user_in: UserCreate,
    db: Session = Depends(get_db_session),
):
    """Student sign-up. Account is created pending admin validation."""
    # Check if email already exists
    existing = db.query(User).filter(User.email == user_in.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This email is already in use",
        )

    # Check if matricule already exists
    existing_matricule = (
        db.query(User).filter(User.matricule == user_in.matricule).first()
    )
    if existing_matricule:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This matricule is already in use",
        )

    # Create the user (pending validation)
    hashed_password = hash_password(user_in.password)
    new_user = User(
        id=user_in.matricule,  # Use matricule as ID
        email=user_in.email,
        password_hash=hashed_password,
        full_name=user_in.full_name,
        first_name=user_in.first_name,
        role="student",
        group=user_in.group,
        matricule=user_in.matricule,
        is_active=False,
        is_validated=False,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # Notify the administrator that a new registration is pending validation
    send_validation_notification_admin(
        user_email=new_user.email,
        user_name=new_user.full_name,
    )

    return new_user


@router.post("/login", response_model=Token)
def login(
    email: str = Form(...),
    password: str = Form(...),
    db: Session = Depends(get_db_session),
):
    """User authentication. Returns a JWT if credentials are valid."""
    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    if not verify_password(password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    if not user.is_validated:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account is not yet validated by the administrator",
        )

    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.id}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}