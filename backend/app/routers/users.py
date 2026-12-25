from typing import Annotated, List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import (
    get_current_active_user,
    get_current_admin_user,
    get_db_session,
)
from app.models.qcm import QCM
from app.models.result import Result
from app.models.user import User
from app.schemas.qcm import ResultRead
from app.schemas.user import UserRead, UserUpdate
from app.utils.email import send_validation_confirmation_student


router = APIRouter(prefix="/users", tags=["users"])


@router.get("/me", response_model=UserRead)
def read_user_me(
    current_user: Annotated[User, Depends(get_current_active_user)],
):
    """Return the connected user's profile."""
    return current_user


@router.get("/", response_model=List[UserRead])
def list_users(
    db: Session = Depends(get_db_session),
    current_user: Annotated[User, Depends(get_current_admin_user)] = None,
):
    """List all users (admin only)."""
    users = db.query(User).all()
    return users


@router.get("/pending", response_model=List[UserRead])
def list_pending_registrations(
    db: Session = Depends(get_db_session),
    current_user: Annotated[User, Depends(get_current_admin_user)] = None,
):
    """List registrations pending validation (admin only)."""
    pending = db.query(User).filter(User.is_validated == False).all()  # noqa: E712
    return pending


@router.put("/{user_id}/validate", response_model=UserRead)
def validate_user(
    user_id: str,
    db: Session = Depends(get_db_session),
    current_user: Annotated[User, Depends(get_current_admin_user)] = None,
):
    """Validate a user's registration (admin only)."""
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


@router.post("/{user_id}/refuse", response_model=UserRead)
def refuse_user(
    user_id: str,
    db: Session = Depends(get_db_session),
    current_user: Annotated[User, Depends(get_current_admin_user)] = None,
):
    """Refuse a user's registration (admin only)."""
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


@router.put("/me", response_model=UserRead)
def update_user_me(
    user_in: UserUpdate,
    db: Session = Depends(get_db_session),
    current_user: Annotated[User, Depends(get_current_active_user)] = None,
):
    """Update the connected user's profile."""
    if user_in.first_name is not None:
        current_user.first_name = user_in.first_name
    if user_in.full_name is not None:
        current_user.full_name = user_in.full_name
    if user_in.group is not None:
        current_user.group = user_in.group

    db.commit()
    db.refresh(current_user)
    return current_user


@router.get("/me/results", response_model=List[ResultRead])
def list_my_results(
    db: Session = Depends(get_db_session),
    current_user: Annotated[User, Depends(get_current_active_user)] = None,
):
    """List the connected student's QCM results with question details."""
    results = (
        db.query(Result, QCM)
        .join(QCM, Result.qcm_id == QCM.id)
        .filter(Result.utilisateur_id == current_user.id)
        .order_by(Result.date_reponse.desc())
        .all()
    )
    return [
        ResultRead(
            id=r.Result.id,
            qcm_id=r.Result.qcm_id,
            libelle_question=r.QCM.libelle_question,
            bonne_reponse=r.QCM.bonne_reponse,
            score=r.Result.score,
            date_reponse=r.Result.date_reponse,
            reponse_etudiant=r.Result.reponse_etudiant,
            est_correct=r.Result.est_correct,
            explication=r.QCM.explication,
        )
        for r in results
    ]