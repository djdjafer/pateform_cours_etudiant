"""Tests unitaires pour les endpoints d'authentification."""

from app.models.user import User
from app.core.security import hash_password


def test_register_student(client):
    """Test l'inscription d'un étudiant (compte en attente de validation)."""
    response = client.post("/api/auth/register", json={
        "email": "etudiant@test.com",
        "first_name": "Jean",
        "full_name": "Jean Dupont",
        "password": "test123",
        "matricule": "2024001",
        "group": "L3 EA 1"
    })
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "etudiant@test.com"
    assert data["first_name"] == "Jean"
    assert data["role"] == "student"
    assert data["is_validated"] is False
    assert data["is_active"] is False


def test_register_duplicate_email(client):
    """Test qu'on ne peut pas s'inscrire avec un email déjà utilisé."""
    client.post("/api/auth/register", json={
        "email": "etudiant@test.com",
        "first_name": "Jean",
        "full_name": "Jean Dupont",
        "password": "test123",
        "matricule": "2024001",
        "group": "L3 EA 1"
    })
    response = client.post("/api/auth/register", json={
        "email": "etudiant@test.com",
        "first_name": "Marie",
        "full_name": "Marie Curie",
        "password": "test123",
        "matricule": "2024002",
        "group": "L3 EA 1"
    })
    assert response.status_code == 400


def test_login_unvalidated_account(client, db_session):
    """Test qu'un compte non validé ne peut pas se connecter."""
    # Inscription
    client.post("/api/auth/register", json={
        "email": "etudiant@test.com",
        "first_name": "Jean",
        "full_name": "Jean Dupont",
        "password": "test123",
        "matricule": "2024001",
        "group": "L3 EA 1"
    })

    # Tentative de connexion (devrait échouer car non validé)
    response = client.post("/api/auth/login", data={
        "email": "etudiant@test.com",
        "password": "test123"
    })
    assert response.status_code == 403


def test_login_wrong_password(client, db_session):
    """Test qu'un mauvais mot de passe est refusé."""
    client.post("/api/auth/register", json={
        "email": "etudiant@test.com",
        "first_name": "Jean",
        "full_name": "Jean Dupont",
        "password": "test123",
        "matricule": "2024001",
        "group": "L3 EA 1"
    })

    response = client.post("/api/auth/login", data={
        "email": "etudiant@test.com",
        "password": "wrongpassword"
    })
    assert response.status_code == 401


def test_get_user_me(client, db_session):
    """Test l'accès au profil utilisateur avec un token valide."""
    # Créer un utilisateur validé directement en base
    user = User(
        id="2024001",
        email="etudiant@test.com",
        password_hash=hash_password("test123"),
        full_name="Jean Dupont",
        first_name="Jean",
        role="student",
        matricule="2024001",
        group="L3 EA 1",
        is_active=True,
        is_validated=True,
    )
    db_session.add(user)
    db_session.commit()

    # Se connecter pour obtenir un token
    login_response = client.post("/api/auth/login", data={
        "email": "etudiant@test.com",
        "password": "test123"
    })
    assert login_response.status_code == 200
    token = login_response.json()["access_token"]

    # Accéder au profil
    response = client.get(
        "/api/users/me",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == "etudiant@test.com"
    assert data["role"] == "student"


def test_admin_validate_user(client, db_session):
    """Test qu'un admin peut valider une inscription."""
    # Créer un admin et un étudiant non validé en base
    admin = User(
        id="ADMIN001",
        email="admin@test.com",
        password_hash=hash_password("admin123"),
        full_name="Djelloul Djafer",
        first_name="Djelloul",
        role="admin",
        matricule="ADMIN001",
        group="Admin",
        is_active=True,
        is_validated=True,
    )
    student = User(
        id="2024001",
        email="etudiant@test.com",
        password_hash=hash_password("test123"),
        full_name="Jean Dupont",
        first_name="Jean",
        role="student",
        matricule="2024001",
        group="L3 EA 1",
        is_active=False,
        is_validated=False,
    )
    db_session.add(admin)
    db_session.add(student)
    db_session.commit()

    # Se connecter en tant qu'admin
    login_response = client.post("/api/auth/login", data={
        "email": "admin@test.com",
        "password": "admin123"
    })
    assert login_response.status_code == 200
    token = login_response.json()["access_token"]

    # Valider l'étudiant
    response = client.post(
        "/api/admin/users/2024001/validate",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["is_validated"] is True
    assert data["is_active"] is True


def test_student_cannot_access_admin(client, db_session):
    """Test qu'un étudiant ne peut pas accéder aux endpoints admin (403)."""
    # Créer un étudiant validé en base
    student = User(
        id="2024001",
        email="etudiant@test.com",
        password_hash=hash_password("test123"),
        full_name="Jean Dupont",
        first_name="Jean",
        role="student",
        matricule="2024001",
        group="L3 EA 1",
        is_active=True,
        is_validated=True,
    )
    db_session.add(student)
    db_session.commit()

    # Se connecter en tant qu'étudiant
    login_response = client.post("/api/auth/login", data={
        "email": "etudiant@test.com",
        "password": "test123"
    })
    assert login_response.status_code == 200
    token = login_response.json()["access_token"]

    # Tenter d'accéder aux inscriptions en attente (devrait 403)
    response = client.get(
        "/api/admin/users/pending",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 403