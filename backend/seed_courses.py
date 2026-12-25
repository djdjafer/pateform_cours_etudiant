"""Seed script to populate course modules in the database."""

import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database import SessionLocal, engine
from app.models.course import Course
from app.database import Base

# Ensure tables exist
Base.metadata.create_all(bind=engine)

db = SessionLocal()

# Check if courses already exist
existing = db.query(Course).first()
if existing:
    print("Courses already seeded. Skipping.")
    db.close()
    sys.exit(0)

# Determine paths to available course PDFs (relative to project root)
project_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
pdf_candidates = [
    os.path.join(project_root, "Applied_AI_Course_Handout.pdf"),
    os.path.join(project_root, "contenu_pedagogique", "COURS_AI_Complet.pdf"),
]

course_file = None
for path in pdf_candidates:
    if os.path.exists(path):
        course_file = path
        break

courses = [
    Course(
        title="Elements of Applied Artificial Intelligence — Module 1",
        chapter="Chapter 1: Introduction to AI",
        content_summary=(
            "Introduction to artificial intelligence: history, definitions, "
            "main domains (machine learning, deep learning, computer vision, NLP), "
            "and ethical considerations."
        ),
        file_path=course_file,
        display_order=1,
        is_active=True,
    ),
    Course(
        title="Supervised Learning",
        chapter="Chapter 2: Supervised Learning",
        content_summary=(
            "Supervised learning algorithms: linear regression, logistic regression, "
            "decision trees, random forests, SVM, k-nearest neighbors. "
            "Training, validation, and test sets."
        ),
        file_path=course_file,
        display_order=2,
        is_active=True,
    ),
    Course(
        title="Unsupervised Learning",
        chapter="Chapter 3: Unsupervised Learning",
        content_summary=(
            "Unsupervised learning algorithms: k-means clustering, hierarchical "
            "clustering, PCA, dimensionality reduction, association rules."
        ),
        file_path=course_file,
        display_order=3,
        is_active=True,
    ),
]

for c in courses:
    db.add(c)

db.commit()
print(f"Seeded {len(courses)} course(s). File: {course_file or 'none found'}")
db.close()
