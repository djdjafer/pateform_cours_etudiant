"""Seed script to populate QCM questions in the database."""

import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database import SessionLocal, engine
from app.models.qcm import QCM
from app.database import Base

# Ensure tables exist
Base.metadata.create_all(bind=engine)

db = SessionLocal()

# Check if QCMs already exist
existing = db.query(QCM).first()
if existing:
    print("QCMs already seeded. Skipping.")
    db.close()
    sys.exit(0)

qcms = [
    QCM(
        libelle_question="Qu'est-ce que l'intelligence artificielle (IA) ?",
        proposition_a="Un ensemble de techniques permettant aux machines d'imiter l'intelligence humaine",
        proposition_b="Un langage de programmation spécifique aux robots",
        proposition_c="Un type de matériel informatique rapide",
        proposition_d="Un réseau social pour chercheurs",
        bonne_reponse="A",
        explication="L'IA désigne des systèmes capables d'accomplir des tâches requérant normalement l'intelligence humaine (raisonnement, perception, apprentissage, décision).",
        chapitre_id=1,
        niveau_difficulte="beginner",
        ordre_affichage=1,
    ),
    QCM(
        libelle_question="Lequel de ces algorithmes est utilisé pour l'apprentissage supervisé ?",
        proposition_a="K-Means",
        proposition_b="SVM (Support Vector Machine)",
        proposition_c="Apriori",
        proposition_d="DBSCAN",
        bonne_reponse="B",
        explication="Le SVM est un algorithme de classification supervisée. K-Means et DBSCAN sont des algorithmes de clustering (non supervisé).",
        chapitre_id=2,
        niveau_difficulte="beginner",
        ordre_affichage=2,
    ),
    QCM(
        libelle_question="À quoi sert la séparation en jeu d'entraînement, validation et test ?",
        proposition_a="À accélérer l'exécution du code",
        proposition_b="À évaluer la capacité de généralisation du modèle sur des données inconnues",
        proposition_c="À réduire la taille du dataset",
        proposition_d="À remplacer le prétraitement des données",
        bonne_reponse="B",
        explication="Le jeu d'entraînement sert à apprendre, le jeu de validation à régler les hyperparamètres, et le jeu de test à mesurer la performance finale sur des données jamais vues.",
        chapitre_id=2,
        niveau_difficulte="beginner",
        ordre_affichage=3,
    ),
    QCM(
        libelle_question="Qu'est-ce que le clustering K-Means ?",
        proposition_a="Un algorithme de régression linéaire",
        proposition_b="Un algorithme de regroupement non supervisé en K groupes",
        proposition_c="Un réseau de neurones convolutifs",
        proposition_d="Un algorithme de traitement du langage naturel",
        bonne_reponse="B",
        explication="K-Means est un algorithme de clustering non supervisé qui partitionne les données en K clusters en minimisant l'inertie intra-classe.",
        chapitre_id=3,
        niveau_difficulte="intermediate",
        ordre_affichage=4,
    ),
    QCM(
        libelle_question="Quelle est la principale différence entre l'apprentissage supervisé et non supervisé ?",
        proposition_a="Le supervisé utilise des données étiquetées (entrées + sorties attendues), le non supervisé non",
        proposition_b="Les deux utilisent les mêmes types de données",
        proposition_c="Le supervisé est plus lent",
        proposition_d="Il n'y a aucune différence",
        bonne_reponse="A",
        explication="En apprentissage supervisé, chaque exemple d'entrée est associé à une sortie (étiquette) connue. En non supervisé, seules les entrées sont disponibles.",
        chapitre_id=1,
        niveau_difficulte="beginner",
        ordre_affichage=5,
    ),
]

for q in qcms:
    db.add(q)

db.commit()
print(f"Seeded {len(qcms)} QCM(s).")
db.close()
