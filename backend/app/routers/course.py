from typing import List, Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.core.deps import get_db_session, get_current_active_user
from app.models.course import Course
from app.models.user import User
from app.schemas.course import CourseRead


router = APIRouter(prefix="/courses", tags=["courses"])


@router.get("/", response_model=List[CourseRead])
def list_courses(
    db: Session = Depends(get_db_session),
    current_user: Annotated[User, Depends(get_current_active_user)] = None,
):
    """List all active course modules (student access required)."""
    courses = (
        db.query(Course)
        .filter(Course.is_active == True)  # noqa: E712
        .order_by(Course.display_order)
        .all()
    )
    return courses


@router.get("/{course_id}", response_model=CourseRead)
def get_course(
    course_id: int,
    db: Session = Depends(get_db_session),
    current_user: Annotated[User, Depends(get_current_active_user)] = None,
):
    """Get a specific course module by ID."""
    course = db.query(Course).filter(Course.id == course_id).first()
    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found",
        )
    return course


@router.get("/{course_id}/file")
def download_course_file(
    course_id: int,
    db: Session = Depends(get_db_session),
    current_user: Annotated[User, Depends(get_current_active_user)] = None,
):
    """Download the course file (PDF) for a specific module."""
    course = db.query(Course).filter(Course.id == course_id).first()
    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found",
        )

    if not course.file_path:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No file attached to this course",
        )

    import os

    if not os.path.exists(course.file_path):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course file not found on server",
        )

    return FileResponse(
        path=course.file_path,
        media_type="application/pdf",
        filename=course.file_path.split("/")[-1],
    )
