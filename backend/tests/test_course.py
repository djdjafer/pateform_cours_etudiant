"""Tests unitaires pour les endpoints de cours."""

from app.models.course import Course
from app.models.user import User
from app.core.security import hash_password


def _make_student(db_session):
    """Helper: crée un étudiant validé et retourne son token."""
    student = User(
        id="2024003",
        email="paul@test.com",
        password_hash=hash_password("test123"),
        full_name="Paul Langevin",
        first_name="Paul",
        role="student",
        matricule="2024003",
        group="L3 EA 1",
        is_active=True,
        is_validated=True,
    )
    db_session.add(student)
    db_session.commit()


def _get_token(client, email="paul@test.com", password="test123"):
    """Helper: se connecte et retourne le token JWT."""
    resp = client.post("/api/auth/login", data={"email": email, "password": password})
    assert resp.status_code == 200
    return resp.json()["access_token"]


def test_list_courses(client, db_session):
    """Test la liste des cours disponibles (authentification requise)."""
    _make_student(db_session)
    token = _get_token(client)

    # Créer des cours en base
    c1 = Course(
        title="Cours 1",
        chapter="Chapitre 1",
        content_summary="Resume 1",
        file_path="/tmp/test.pdf",
        display_order=1,
        is_active=True,
    )
    c2 = Course(
        title="Cours 2",
        chapter="Chapitre 2",
        content_summary="Resume 2",
        file_path="/tmp/test.pdf",
        display_order=2,
        is_active=True,
    )
    c_inactive = Course(
        title="Cours inactif",
        chapter="Chapitre X",
        content_summary="Resume X",
        file_path=None,
        display_order=3,
        is_active=False,
    )
    db_session.add(c1)
    db_session.add(c2)
    db_session.add(c_inactive)
    db_session.commit()

    response = client.get(
        "/api/courses/",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 2  # seuls les cours actifs
    assert data[0]["title"] == "Cours 1"
    assert data[1]["title"] == "Cours 2"


def test_get_course(client, db_session):
    """Test la recuperation d'un cours par son ID."""
    _make_student(db_session)
    token = _get_token(client)

    course = Course(
        title="Cours unique",
        chapter="Chapitre unique",
        content_summary="Resume unique",
        file_path="/tmp/test.pdf",
        display_order=1,
        is_active=True,
    )
    db_session.add(course)
    db_session.commit()
    course_id = course.id

    response = client.get(
        f"/api/courses/{course_id}",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["title"] == "Cours unique"
    assert data["chapter"] == "Chapitre unique"


def test_get_course_not_found(client, db_session):
    """Test qu'un cours inexistant retourne 404."""
    _make_student(db_session)
    token = _get_token(client)

    response = client.get(
        "/api/courses/99999",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 404


def test_list_courses_requires_auth(client, db_session):
    """Test que la liste des cours requiert une authentification (401 sans token)."""
    response = client.get("/api/courses/")
    assert response.status_code == 401
