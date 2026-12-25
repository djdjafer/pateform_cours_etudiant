from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class CourseBase(BaseModel):
    title: str
    chapter: str
    content_summary: Optional[str] = None
    file_path: Optional[str] = None
    display_order: int = 0
    is_active: bool = True


class CourseCreate(CourseBase):
    pass


class CourseRead(CourseBase):
    id: int
    date_creation: Optional[datetime] = None

    class Config:
        from_attributes = True
