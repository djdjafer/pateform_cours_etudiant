# ARCHITECTURE - IA Pedagogical Platform

## Architectural philosophy

**"Vibe coding" approach**: incremental implementation, one feature at a time, with validation at each step. The architecture must allow adding modules (chapters, QCM, exercises) without major restructuring each time.

**Recommended technical stack** (to be refined according to preferences):
- **Web framework**: FastAPI (Python) for the API + a lightweight frontend (React or vanilla JS), or a full-stack framework like Django/Flask with Jinja2 templates. The choice depends on team skills and interactive interface needs.
- **Data storage**: Relational database (PostgreSQL) for users, registrations, QCM, grades. File storage (images, notebooks) on disk or cloud service (MinIO, S3).
- **Python execution**: Docker containerization + temporary sandbox for secure execution of student code. Alternatives: Pyodide (Python in the browser), or an execution service with time/memory limits.
- **Document generation**: python-docx for PPT/PDF, ReportLab or weasyprint for PDF, python-pptx for presentations.

## Layered architecture

### 1. Presentation layer (Frontend)
- Responsive home page with visual identity
- Authentication pages (login, sign-up, password reset)
- Student dashboard (progress, available QCM)
- QCM interface (question, proposals, submission, result)
- **Interactive ML/DL algorithm visualizer** (k-means, SVM, neural networks) — sliders to modify parameters, real-time graphs, compliant with specifications section 11
- Admin space (list of pending registrations, validation, content management)
- Consistent navigation between all sections

### 2. Business / API layer (Backend)
- **Authentication & authorization**: JWT or session cookies. Roles: `admin`, `student`. Admin validation required before student can access content.
- **User management**: account creation, profile (first name, last name, email, matricule, group), hashed password.
- **Registration & validation**: full flow — student signs up → account pending → admin validates/refuses → email notification → access granted or denied.
- **Content management**: modules (chapters), lessons, QCM, exercises. Each module has an identifier, a title, structured content.
- **Code execution**: entry point to run student Python code in a sandbox container, return result (output, error, execution time, memory used).
- **Grading & progress**: tracking of what each student has completed, their score, their status (in progress, validated).

### 3. Data layer
- **Users table**: id, email, password_hash, role, first_name, last_name, matricule, group, registration_date, validation_date (nullable), is_active
- **Modules table**: id, title, chapter, content_summary, display_order, is_active
- **QCM table**: id, question_label, proposition_a, proposition_b, proposition_c, proposition_d, correct_answer, explanation, chapter_id
- **Results table**: id, user_id, qcm_id, score, response_date, is_correct
- **Stored files**: logo_univ.png, photo_djelloul.jpg, Jupyter notebooks (.ipynb), generated PPTs

### 4. Infrastructure layer
- **Containerization**: Docker for Python execution environments. Each student code execution runs in an isolated container with resource limits (CPU, memory, time).
- **File storage**: local server disks or MinIO/S3-compatible storage for student uploads and automatic generations.
- **SSL/HTTPS**: Let's Encrypt certificate or university-provided certificate.
- **Deployment**: possibility to deploy on personal server, university server, or platform (Heroku, Render, Railway, etc.).

## Key data flows

### Registration → Validation flow
1. Student fills out registration form → POST `/api/auth/register`
2. Account created with status `pending` → response 201
3. Admin receives notification → admin console → validates or refuses → POST `/api/admin/validate-inscription/{id}`
4. User status updated → email sent to student → they can now log in

### QCM flow
1. Student logged in → GET `/api/student/dashboard` → sees available QCM
2. Clicks on a QCM → GET `/api/qcm/{id}` → retrieves question + proposals
3. Student submits answer → POST `/api/qcm/{id}/submit` → response stored
4. System calculates score, returns detailed correction + updates student progress

### Python execution flow
1. Student writes code in a notebook or online editor → clicks "Execute"
2. Frontend sends code to backend → POST `/api/code/execute`
3. Backend launches Docker container with code → limits of 5s / 512 Mo
4. Container returns stdout/stderr + return code → frontend displays result with error highlighting

## Key architectural considerations

- **Python sandbox**: this is the most critical piece. System access, execution time, and memory must be limited. Consider Pyodide for code running entirely in the browser (no heavy dependencies, but limited libraries).
- **Admin/student separation**: URLs and permissions must be strictly separated. No "security by obscurity" — verify permissions at each endpoint.
- **Internationalization**: the site is in English, but the architecture should allow adding other languages later without total refactor.
- **Responsive**: frontend must be designed "mobile-first". QCM must be readable and answerable on smartphone.
- **PPT/PDF generation**: these must run server-side (no student-side dependencies). Generated files are made available for download.
- **Progress saving**: each important action (QCM response, registration validation) must update the database so progress is not lost on refresh or return to the site.

## Somatic schema (to be refined)

```
[Browser / Frontend]
       |
       v
[API Backend - FastAPI/Django]
       |
+------+------+------+
|          |         |
v          v         v
Auth Users Content Code Execution
|          |         |
+----------+---------+
       |
       v
[Database - PostgreSQL]
       |
       v
[File Storage - Disk/MinIO]
       |
       v
[Docker Containers - Python Execution]
```

## Implementation roadmap (MVP)

### Sprint 1: Basic structure (authentication, sign-up, admin validation)
> Start by creating the file structure, data models and basic API endpoints. This sprint builds the backbone of the product.

---

## Proposed directory structure (Python FastAPI)

```
pateform_cours_etudiant/
├── backend/                     # Backend code (FastAPI)
│   ├── main.py                  # FastAPI entry point
│   ├── app/
│   │   ├── __init__.py
│   │   ├── config.py            # Configuration (DB, JWT, env)
│   │   ├── database.py          # SQLAlchemy/PostgreSQL session
│   │   ├── models/              # SQLAlchemy models
│   │   │   ├── user.py          # User model
│   │   │   ├── qcm.py           # QCM model
│   │   │   └── result.py        # Result model
│   │   ├── schemas/             # Pydantic schemas (request/response)
│   │   │   ├── user.py          # UserCreate, UserRead, UserUpdate
│   │   │   └── auth.py          # Token, TokenData
│   │   ├── routers/             # API routers
│   │   │   ├── auth.py          # /auth/login, /auth/register
│   │   │   ├── users.py         # /users/, /users/me, /admin/users
│   │   │   └── admin.py         # /admin/validate-inscription
│   │   ├── core/
│   │   │   ├── security.py      # Password hashing, JWT creation
│   │   │   └── deps.py          # FastAPI dependencies (get_db, get_current_user, get_current_active_user)
│   │   └── utils/
│   │       └── email.py         # Email sending (registration validation)
│   └── Dockerfile               # For the backend
├── frontend/                    # Frontend code (React + TypeScript or Vanilla JS)
│   ├── index.html
│   ├── styles/
│   │   └── main.css
│   ├── api/                     # API client
│   │   └── client.ts
│   ├── components/              # Reusable components
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   ├── LoginForm.tsx
│   │   └── RegisterForm.tsx
│   ├── pages/
│   │   ├── Home.tsx             # Home page with logo/photo
│   │   ├── Login.tsx
│   │   ├── Register.tsx
│   │   ├── Dashboard.tsx        # Student
│   │   └── AdminPanel.tsx       # Admin
│   └── main.tsx
├── database/                    # Migrations and seeds
│   └── seed_data/
│       └── sample_qcm.json      # Sample QCM for tests
├── docs/
│   ├── PRD.md
│   └── ARCHITECTURE.md
├── assets/
│   ├── logo_univ.png            # University logo
│   └── photo_djelloul.jpg       # Instructor photo
└── docker-compose.yml           # Orchestration PostgreSQL + Backend + Frontend
```

---

## Data models (SQLAlchemy)

### `users` table

```python
# models/user.py
class User(Base):
    __tablename__ = "users"
    
    id: int = Column(Integer, primary_key=True, index=True)
    email: str = Column(String, unique=True, index=True, nullable=False)
    password_hash: str = Column(String, nullable=False)
    full_name: str = Column(String, nullable=False)
    first_name: str = Column(String, nullable=False)
    role: str = Column(String, default="student")  # "admin" or "student"
    group: str = Column(String, nullable=True)
    matricule: str = Column(String, unique=True, nullable=False)
    date_inscription: datetime = Column(DateTime, default=datetime.utcnow)
    date_validation: datetime = Column(DateTime, nullable=True)
    is_active: bool = Column(Boolean, default=False)  # False until validated
    is_validated: bool = Column(Boolean, default=False)
```

### `qcms` table

```python
# models/qcm.py
class QCM(Base):
    __tablename__ = "qcms"
    
    id: int = Column(Integer, primary_key=True, index=True)
    libelle_question: str = Column(Text, nullable=False)
    proposition_a: str = Column(String, nullable=False)
    proposition_b: str = Column(String, nullable=False)
    proposition_c: str = Column(String, nullable=False)
    proposition_d: str = Column(String, nullable=False)
    bonne_reponse: str = Column(String, nullable=False)  # "A", "B", "C", or "D"
    explication: str = Column(Text, nullable=True)
    chapitre_id: int = Column(Integer, nullable=True)
    niveau_difficulte: str = Column(String, default="débutant")  # débutant, intermédiaire, avancé
    ordre_affichage: int = Column(Integer, default=0)
```

### `results` table

```python
# models/result.py
class Result(Base):
    __tablename__ = "results"
    
    id: int = Column(Integer, primary_key=True, index=True)
    utilisateur_id: int = Column(Integer, ForeignKey("users.id"), nullable=False)
    qcm_id: int = Column(Integer, ForeignKey("qcms.id"), nullable=False)
    score: float = Column(Float, nullable=False)  # 1.0 for correct, 0.0 for incorrect
    date_reponse: datetime = Column(DateTime, default=datetime.utcnow)
    reponse_etudiant: str = Column(String, nullable=False)  # "A", "B", "C", or "D"
```

---

## Pydantic schemas (request/response)

```python
# schemas/user.py
class UserCreate(BaseModel):
    email: str
    first_name: str
    full_name: str
    password: str
    matricule: str
    group: str

    class Config:
        from_attributes = True


class UserRead(BaseModel):
    id: int
    email: str
    first_name: str
    full_name: str
    role: str
    is_active: bool
    is_validated: bool

    class Config:
        from_attributes = True


class UserInDBBase(UserRead):
    password_hash: str

    class Config:
        from_attributes = True
```

```python
# schemas/auth.py
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenPayload(BaseModel):
    sub: int  # user_id
    exp: int
```

---

## Sprint 1 API endpoints

| Method | Endpoint | Description | Auth required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Student sign-up (pending account creation) | ❌ |
| POST | `/api/auth/login` | Authentication → returns JWT | ❌ |
| GET | `/api/users/me` | Read connected user profile | ✅ |
| GET | `/api/admin/users/pending` | List pending registrations | ✅ (admin) |
| POST | `/api/admin/users/{id}/validate` | Validate a registration | ✅ (admin) |
| POST | `/api/admin/users/{id}/refuse` | Refuse a registration | ✅ (admin) |

---

## Complete flow example (registration)

1. **Student** visits `/register` → form → submits
2. **Backend** POST `/api/auth/register` creates user with `is_validated = False`
3. **Backend** sends email to `djdjafer@gmail.com` with validation link
4. **Admin** logs in → visits `/admin/users/pending`
5. **Admin** clicks "Validate" → POST `/api/admin/users/{id}/validate`
6. **Backend** sets `is_validated = True`, sends confirmation email to student
7. **Student** can now log in → valid JWT → access to content

---

## Sprint 1 validation checklist

- [ ] `docker-compose.yml` with PostgreSQL
- [ ] SQLAlchemy `User` model created and tested
- [ ] Schemas `UserCreate`, `UserRead`, `Token`
- [ ] Endpoint `/api/auth/register` working with password validation
- [ ] Endpoint `/api/auth/login` with JWT generation
- [ ] Endpoint `/api/users/me` with JWT dependency
- [ ] Endpoint `/api/admin/users/pending` (lists `is_validated = False` users)
- [ ] Endpoint `/api/admin/users/{id}/validate`
- [ ] Unit tests for auth endpoints (Pytest)

---

Each deliverable sprint must be tested and validated by Mr. Djafer before moving to the next.