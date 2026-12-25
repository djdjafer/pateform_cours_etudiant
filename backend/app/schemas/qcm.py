from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class QCMBase(BaseModel):
    libelle_question: str
    proposition_a: str
    proposition_b: str
    proposition_c: str
    proposition_d: str
    bonne_reponse: str = Field(..., pattern="^[ABCD]$")
    explication: Optional[str] = None
    chapitre_id: Optional[int] = None
    niveau_difficulte: str = "beginner"
    ordre_affichage: int = 0


class QCMCreate(QCMBase):
    pass


class QCMRead(QCMBase):
    id: int
    date_creation: Optional[datetime] = None

    class Config:
        from_attributes = True


class QCMResponse(BaseModel):
    """Schema for a student's answer to a QCM."""

    qcm_id: int
    reponse_etudiant: str = Field(..., pattern="^[ABCD]$")


class QCMResult(BaseModel):
    """QCM result schema."""

    qcm_id: int
    bonne_reponse: str
    reponse_etudiant: str
    est_correct: bool
    explication: Optional[str] = None
    score: float


class ResultRead(BaseModel):
    """Student's QCM result with question info, for history listing."""

    id: int
    qcm_id: int
    libelle_question: str
    bonne_reponse: str
    score: float
    date_reponse: Optional[datetime] = None
    reponse_etudiant: str
    est_correct: bool
    explication: Optional[str] = None

    class Config:
        from_attributes = True