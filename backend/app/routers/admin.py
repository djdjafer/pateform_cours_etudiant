from typing import List, Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import get_current_admin_user, get_db_session
from app.models.user import User
from app.schemas.user import UserRead
from app.utils.email import send_validation_confirmation_student


router = APIRouter(prefix="/admin", tags=["administration"])


@router.get("/users/pending", response_model=List[UserRead])
def list_pending_users(
    db: Session = Depends(get_db_session),
    current_user: Annotated[User, Depends(get_current_admin_user)] = None,
):
    """List all registrations pending validation."""
    pending = db.query(User).filter(User.is_validated == False).all()  # noqa: E712
    return pending


@router.post("/users/{user_id}/validate", response_model=UserRead)
def validate_user(
    user_id: str,
    db: Session = Depends(get_db_session),
    current_user: Annotated[User, Depends(get_current_admin_user)] = None,
):
    """Validate a pending user registration."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    user.is_validated = True
    user.is_active = True
    from datetime import datetime, timezone
    user.date_validation = datetime.now(timezone.utc)
    db.commit()
    db.refresh(user)

    # Confirm the student that their registration has been validated
    send_validation_confirmation_student(
        user_email=user.email,
        user_name=user.full_name,
    )

    return user


@router.post("/users/{user_id}/refuse", response_model=UserRead)
def refuse_user(
    user_id: str,
    db: Session = Depends(get_db_session),
    current_user: Annotated[User, Depends(get_current_admin_user)] = None,
):
    """Refuse a pending user registration."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    user.is_active = False
    db.commit()
    db.refresh(user)
    return user