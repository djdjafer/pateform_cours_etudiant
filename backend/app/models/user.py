from sqlalchemy import Boolean, Column, DateTime, String
from sqlalchemy.sql import func

from app.database import Base


class User(Base):
    """User model — students and administrators."""

    __tablename__ = "users"

    id = Column(String, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    full_name = Column(String, nullable=False)
    first_name = Column(String, nullable=False)
    role = Column(String, default="student")  # "admin" or "student"
    group = Column(String, nullable=True)
    matricule = Column(String, unique=True, nullable=False)
    date_inscription = Column(DateTime(timezone=True), server_default=func.now())
    date_validation = Column(DateTime(timezone=True), nullable=True)
    is_active = Column(Boolean, default=False)  # False until validated
    is_validated = Column(Boolean, default=False)