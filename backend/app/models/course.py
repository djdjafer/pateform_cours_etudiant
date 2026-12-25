from sqlalchemy import Boolean, Column, DateTime, Integer, String, Text, func

from app.database import Base


class Course(Base):
    """Course model — pedagogical modules/chapters for students."""

    __tablename__ = "courses"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    chapter = Column(String, nullable=False)
    content_summary = Column(Text, nullable=True)
    file_path = Column(String, nullable=True)  # path to PDF/handbook file
    display_order = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)
    date_creation = Column(DateTime(timezone=True), server_default=func.now())
