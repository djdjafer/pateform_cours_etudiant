from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    UniqueConstraint,
)
from sqlalchemy.sql import func

from app.database import Base


class Result(Base):
    """Result model — student's answer to a QCM."""

    __tablename__ = "results"

    id = Column(Integer, primary_key=True, index=True)
    utilisateur_id = Column(String, ForeignKey("users.id"), nullable=False)
    qcm_id = Column(Integer, ForeignKey("qcms.id"), nullable=False)
    score = Column(Float, nullable=False)  # 1.0 for correct, 0.0 for incorrect
    date_reponse = Column(DateTime(timezone=True), server_default=func.now())
    reponse_etudiant = Column(String, nullable=False)  # "A", "B", "C", or "D"
    est_correct = Column(Boolean, default=False)

    __table_args__ = (
        # Un étudiant ne peut répondre qu'une fois à un même QCM
        UniqueConstraint("utilisateur_id", "qcm_id", name="uq_result_user_qcm"),
    )