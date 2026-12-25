from typing import List, Annotated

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
from app.schemas.qcm import QCMCreate, QCMRead, QCMResponse, QCMResult


router = APIRouter(prefix="/qcms", tags=["qcm"])


@router.get("/", response_model=List[QCMRead])
def list_qcms(
    db: Session = Depends(get_db_session),
    current_user: Annotated[User, Depends(get_current_active_user)] = None,
):
    """Liste tous les QCM disponibles (étudiant connecté requis)."""
    qcms = db.query(QCM).order_by(QCM.ordre_affichage).all()
    return qcms


@router.post("/", response_model=QCMRead, status_code=status.HTTP_201_CREATED)
def create_qcm(
    qcm_in: QCMCreate,
    db: Session = Depends(get_db_session),
    current_user: Annotated[User, Depends(get_current_admin_user)] = None,
):
    """Crée un nouveau QCM (admin uniquement)."""
    new_qcm = QCM(**qcm_in.model_dump())
    db.add(new_qcm)
    db.commit()
    db.refresh(new_qcm)
    return new_qcm


@router.post("/{qcm_id}/submit", response_model=QCMResult)
def submit_qcm(
    qcm_id: int,
    response_in: QCMResponse,
    db: Session = Depends(get_db_session),
    current_user: Annotated[User, Depends(get_current_active_user)] = None,
):
    """Soumet une réponse à un QCM et retourne le résultat avec correction."""
    qcm = db.query(QCM).filter(QCM.id == qcm_id).first()
    if not qcm:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="QCM non trouvé",
        )

    # Un étudiant ne peut répondre qu'une fois à un même QCM
    existing_result = (
        db.query(Result)
        .filter(Result.utilisateur_id == current_user.id)
        .filter(Result.qcm_id == qcm_id)
        .first()
    )
    if existing_result:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ce QCM a déjà été répondu",
        )

    est_correct = response_in.reponse_etudiant == qcm.bonne_reponse
    score = 1.0 if est_correct else 0.0

    new_result = Result(
        utilisateur_id=current_user.id,
        qcm_id=qcm_id,
        score=score,
        reponse_etudiant=response_in.reponse_etudiant,
        est_correct=est_correct,
    )
    db.add(new_result)
    db.commit()
    db.refresh(new_result)

    return QCMResult(
        qcm_id=qcm.id,
        bonne_reponse=qcm.bonne_reponse,
        reponse_etudiant=response_in.reponse_etudiant,
        est_correct=est_correct,
        explication=qcm.explication,
        score=score,
    )


@router.get("/{qcm_id}", response_model=QCMRead)
def get_qcm(
    qcm_id: int,
    db: Session = Depends(get_db_session),
    current_user: Annotated[User, Depends(get_current_active_user)] = None,
):
    """Récupère un QCM par son identifiant."""
    qcm = db.query(QCM).filter(QCM.id == qcm_id).first()
    if not qcm:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="QCM non trouvé",
        )
    return qcm