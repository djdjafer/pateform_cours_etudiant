from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.sql import func

from app.database import Base


class QCM(Base):
    """QCM model — multiple choice question."""

    __tablename__ = "qcms"

    id = Column(Integer, primary_key=True, index=True)
    libelle_question = Column(Text, nullable=False)
    proposition_a = Column(String, nullable=False)
    proposition_b = Column(String, nullable=False)
    proposition_c = Column(String, nullable=False)
    proposition_d = Column(String, nullable=False)
    bonne_reponse = Column(String, nullable=False)  # "A", "B", "C", or "D"
    explication = Column(Text, nullable=True)
    chapitre_id = Column(Integer, nullable=True)
    niveau_difficulte = Column(String, default="beginner")  # beginner, intermediate, advanced
    ordre_affichage = Column(Integer, default=0)
    date_creation = Column(DateTime(timezone=True), server_default=func.now())