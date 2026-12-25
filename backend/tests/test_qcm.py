"""Tests unitaires pour les endpoints QCM."""

from app.models.qcm import QCM
from app.models.user import User
from app.core.security import hash_password


def test_list_qcms(client, db_session):
    """Test la liste des QCM disponibles."""
    # Créer un utilisateur validé en base pour s'authentifier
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

    # Créer quelques QCM en base
    qcm1 = QCM(
        libelle_question="Qu'est-ce que l'IA ?",
        proposition_a="Intelligence Artificielle",
        proposition_b="Algorithmique Intuitive",
        proposition_c="Analyse Informatique",
        proposition_d="Architecture Internet",
        bonne_reponse="A",
        explication="L'IA signifie Intelligence Artificielle.",
        niveau_difficulte="beginner",
        ordre_affichage=1,
    )
    qcm2 = QCM(
        libelle_question="Quel algorithme pour la classification supervisée ?",
        proposition_a="K-Means",
        proposition_b="SVM",
        proposition_c="Apriori",
        proposition_d="DBSCAN",
        bonne_reponse="B",
        explication="SVM est un algorithme de classification supervisée.",
        niveau_difficulte="intermediate",
        ordre_affichage=2,
    )
    db_session.add(qcm1)
    db_session.add(qcm2)
    db_session.commit()

    response = client.get(
        "/api/qcms/",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 2
    assert data[0]["libelle_question"] == "Qu'est-ce que l'IA ?"
    assert data[1]["libelle_question"] == "Quel algorithme pour la classification supervisée ?"


def test_create_qcm_admin(client, db_session):
    """Test qu'un admin peut créer un QCM."""
    from app.models.user import User
    from app.core.security import hash_password

    # Créer un admin en base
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
    db_session.add(admin)
    db_session.commit()

    # Se connecter en tant qu'admin
    login_response = client.post("/api/auth/login", data={
        "email": "admin@test.com",
        "password": "admin123"
    })
    assert login_response.status_code == 200
    token = login_response.json()["access_token"]

    # Créer un QCM
    response = client.post(
        "/api/qcms/",
        json={
            "libelle_question": "Question test ?",
            "proposition_a": "A",
            "proposition_b": "B",
            "proposition_c": "C",
            "proposition_d": "D",
            "bonne_reponse": "B",
            "explication": "Explication test",
            "niveau_difficulte": "beginner",
            "ordre_affichage": 1,
        },
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 201
    data = response.json()
    assert data["libelle_question"] == "Question test ?"
    assert data["bonne_reponse"] == "B"


def test_student_cannot_create_qcm(client, db_session):
    """Test qu'un étudiant ne peut pas créer un QCM (403)."""
    from app.models.user import User
    from app.core.security import hash_password

    # Créer un étudiant en base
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

    # Tenter de créer un QCM (devrait 403)
    response = client.post(
        "/api/qcms/",
        json={
            "libelle_question": "Question test ?",
            "proposition_a": "A",
            "proposition_b": "B",
            "proposition_c": "C",
            "proposition_d": "D",
            "bonne_reponse": "B",
        },
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 403


def test_submit_qcm_correct(client, db_session):
    """Test la soumission d'une réponse correcte à un QCM."""
    from app.models.user import User
    from app.core.security import hash_password

    # Créer un étudiant et un QCM en base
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
    qcm = QCM(
        libelle_question="Question test ?",
        proposition_a="A",
        proposition_b="B",
        proposition_c="C",
        proposition_d="D",
        bonne_reponse="B",
        explication="La réponse B est correcte.",
        niveau_difficulte="beginner",
        ordre_affichage=1,
    )
    db_session.add(student)
    db_session.add(qcm)
    db_session.commit()
    qcm_id = qcm.id

    # Se connecter en tant qu'étudiant
    login_response = client.post("/api/auth/login", data={
        "email": "etudiant@test.com",
        "password": "test123"
    })
    assert login_response.status_code == 200
    token = login_response.json()["access_token"]

    # Soumettre une réponse correcte
    response = client.post(
        f"/api/qcms/{qcm_id}/submit",
        json={"qcm_id": qcm_id, "reponse_etudiant": "B"},
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["est_correct"] is True
    assert data["score"] == 1.0
    assert data["reponse_etudiant"] == "B"


def test_submit_qcm_incorrect(client, db_session):
    """Test la soumission d'une réponse incorrecte à un QCM."""
    from app.models.user import User
    from app.core.security import hash_password

    # Créer un étudiant et un QCM en base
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
    qcm = QCM(
        libelle_question="Question test ?",
        proposition_a="A",
        proposition_b="B",
        proposition_c="C",
        proposition_d="D",
        bonne_reponse="B",
        explication="La réponse B est correcte.",
        niveau_difficulte="beginner",
        ordre_affichage=1,
    )
    db_session.add(student)
    db_session.add(qcm)
    db_session.commit()
    qcm_id = qcm.id

    # Se connecter en tant qu'étudiant
    login_response = client.post("/api/auth/login", data={
        "email": "etudiant@test.com",
        "password": "test123"
    })
    assert login_response.status_code == 200
    token = login_response.json()["access_token"]

    # Soumettre une réponse incorrecte
    response = client.post(
        f"/api/qcms/{qcm_id}/submit",
        json={"qcm_id": qcm_id, "reponse_etudiant": "A"},
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["est_correct"] is False
    assert data["score"] == 0.0
    assert data["reponse_etudiant"] == "A"
    assert data["bonne_reponse"] == "B"


def test_submit_qcm_twice_refused(client, db_session):
    """Test qu'un étudiant ne peut pas répondre deux fois au même QCM (409)."""
    from app.models.user import User
    from app.core.security import hash_password

    # Créer un étudiant et un QCM en base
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
    qcm = QCM(
        libelle_question="Question test ?",
        proposition_a="A",
        proposition_b="B",
        proposition_c="C",
        proposition_d="D",
        bonne_reponse="B",
        explication="La réponse B est correcte.",
        niveau_difficulte="beginner",
        ordre_affichage=1,
    )
    db_session.add(student)
    db_session.add(qcm)
    db_session.commit()
    qcm_id = qcm.id

    # Se connecter en tant qu'étudiant
    login_response = client.post("/api/auth/login", data={
        "email": "etudiant@test.com",
        "password": "test123"
    })
    assert login_response.status_code == 200
    token = login_response.json()["access_token"]

    # Première soumission (doit réussir)
    response1 = client.post(
        f"/api/qcms/{qcm_id}/submit",
        json={"qcm_id": qcm_id, "reponse_etudiant": "B"},
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response1.status_code == 200

    # Deuxième soumission (doit être refusée avec 409)
    response2 = client.post(
        f"/api/qcms/{qcm_id}/submit",
        json={"qcm_id": qcm_id, "reponse_etudiant": "A"},
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response2.status_code == 409
    assert response2.json()["detail"] == "Ce QCM a déjà été répondu"

    # Vérifier qu'il n'y a qu'un seul résultat en base
    from app.models.result import Result
    results = db_session.query(Result).filter(
        Result.utilisateur_id == "2024001",
        Result.qcm_id == qcm_id,
    ).all()
    assert len(results) == 1


def test_list_my_results(client, db_session):
    """Test que l'étudiant peut lister ses propres résultats QCM."""
    from app.models.user import User
    from app.core.security import hash_password

    # Créer un étudiant et un QCM en base
    student = User(
        id="2024002",
        email="marie@test.com",
        password_hash=hash_password("test123"),
        full_name="Marie Curie",
        first_name="Marie",
        role="student",
        matricule="2024002",
        group="L3 EA 1",
        is_active=True,
        is_validated=True,
    )
    qcm = QCM(
        libelle_question="Qu'est-ce que l'IA ?",
        proposition_a="Intelligence Artificielle",
        proposition_b="Algorithmique Intuitive",
        proposition_c="Analyse Informatique",
        proposition_d="Architecture Internet",
        bonne_reponse="A",
        explication="L'IA signifie Intelligence Artificielle.",
        niveau_difficulte="beginner",
        ordre_affichage=1,
    )
    db_session.add(student)
    db_session.add(qcm)
    db_session.commit()
    qcm_id = qcm.id

    # Se connecter en tant qu'étudiant
    login_response = client.post("/api/auth/login", data={
        "email": "marie@test.com",
        "password": "test123"
    })
    assert login_response.status_code == 200
    token = login_response.json()["access_token"]

    # Soumettre une réponse correcte
    submit_response = client.post(
        f"/api/qcms/{qcm_id}/submit",
        json={"qcm_id": qcm_id, "reponse_etudiant": "A"},
        headers={"Authorization": f"Bearer {token}"}
    )
    assert submit_response.status_code == 200

    # Lister les résultats de l'étudiant
    response = client.get(
        "/api/users/me/results",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 1
    assert data[0]["libelle_question"] == "Qu'est-ce que l'IA ?"
    assert data[0]["score"] == 1.0
    assert data[0]["est_correct"] is True
    assert data[0]["reponse_etudiant"] == "A"