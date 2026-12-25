"""Seed script for Playwright e2e tests: creates an admin user and QCMs.

Idempotent: safe to run before every test session.
"""

import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database import SessionLocal, engine
from app.models.user import User
from app.models.qcm import QCM
from app.database import Base
from app.core.security import hash_password


def main() -> None:
    # Ensure all tables exist
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()

    # Seed QCM questions (idempotent: skips if QCMs already exist)
    if not db.query(QCM).first():
        qcms = [
            QCM(
                libelle_question="Qu'est-ce que l'intelligence artificielle (IA) ?",
                proposition_a="Un ensemble de techniques permettant aux machines d'imiter l'intelligence humaine",
                proposition_b="Un langage de programmation spécifique aux robots",
                proposition_c="Un type de mat\u00e9riel informatique rapide",
                proposition_d="Un r\u00e9seau social pour chercheurs",
                bonne_reponse="A",
                explication="L'IA d\u00e9signe des syst\u00e8mes capables d'accomplir des t\u00e2ches requ\u00e9rant normalement l'intelligence humaine.",
                chapitre_id=1,
                niveau_difficulte="beginner",
                ordre_affichage=1,
            ),
            QCM(
                libelle_question="Lequel de ces algorithmes est utilis\u00e9 pour l'apprentissage supervis\u00e9 ?",
                proposition_a="K-Means",
                proposition_b="SVM (Support Vector Machine)",
                proposition_c="Apriori",
                proposition_d="DBSCAN",
                bonne_reponse="B",
                explication="Le SVM est un algorithme de classification supervis\u00e9.",
                chapitre_id=2,
                niveau_difficulte="beginner",
                ordre_affichage=2,
            ),
            QCM(
                libelle_question="Qu'est-ce que le clustering K-Means ?",
                proposition_a="Un algorithme de r\u00e9gression lin\u00e9aire",
                proposition_b="Un algorithme de regroupement non supervis\u00e9 en K groupes",
                proposition_c="Un r\u00e9seau de neurones convolutifs",
                proposition_d="Un algorithme de traitement du langage naturel",
                bonne_reponse="B",
                explication="K-Means est un algorithme de clustering non supervis\u00e9.",
                chapitre_id=3,
                niveau_difficulte="intermediate",
                ordre_affichage=3,
            ),
        ]
        for q in qcms:
            db.add(q)
        db.commit()
        print(f"Seeded {len(qcms)} QCM(s).")
    else:
        print("QCMs already seeded. Skipping.")

    admin_email = "admin@e2e.test"
    existing = db.query(User).filter(User.email == admin_email).first()
    if not existing:
        admin = User(
            id="ADMINE2E",
            email=admin_email,
            password_hash=hash_password("admin123"),
            full_name="Djelloul Djafer",
            first_name="Djelloul",
            role="admin",
            matricule="ADMINE2E",
            group="Admin",
            is_active=True,
            is_validated=True,
        )
        db.add(admin)
        db.commit()
        print("Admin e2e user created (admin@e2e.test / admin123).")
    else:
        print("Admin e2e user already exists.")

    db.close()
    print("E2E seed done.")


if __name__ == "__main__":
    main()
