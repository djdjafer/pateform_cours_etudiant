# Guide de déploiement — Plateforme Pédagogique IA

Ce document explique comment tester l'application localement et la déployer en production avec Docker Compose.

---

## 1. Tester l'application en local

### Backend (FastAPI)

Le backend doit tourner sur `http://localhost:8000`.

```bash
cd backend
pip install -r requirements.txt
cp .env.example .env   # adapte les valeurs si nécessaire
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

> **Note importante** : si un uvicorn tourne déjà sur le port 8000, il faut l'arrêter avant de redémarrer (sinon le correctif `email.py` ne sera pas actif). L'inscription est désormais instantanée (envoi d'email simulé en mode DEBUG sans SMTP).

### Frontend (React + Vite)

Le frontend doit tourner sur `http://localhost:5173`.

```bash
cd frontend
npm install
npm run dev
```

Le proxy Vite redirige `/api` vers `http://localhost:8000` (voir `vite.config.ts`).

### Tests E2E (Playwright)

Nécessite le backend et le frontend démarrés :

```bash
cd frontend
npx playwright test
```

---

## 2. Déployer en production (Docker Compose)

### Prérequis

- Docker et Docker Compose installés
- Un fichier `backend/.env` (voir ci-dessous)

### Étape 1 — Créer le fichier d'environnement

À la racine du backend, créez un fichier `backend/.env` à partir de `backend/.env.example` :

```bash
cd backend
cp .env.example .env
```

Puis modifiez `.env` avec vos valeurs de production :

- `SECRET_KEY` : générer une clé aléatoire (ex. `openssl rand -hex 32`)
- `SMTP_*` : vos identifiants SMTP réels pour l'envoi des emails de validation
- `ADMIN_EMAIL` : l'adresse email de l'administrateur
- `DEBUG=False`

> **Ne jamais committer ce fichier `.env`.** Il contient des secrets.

### Étape 2 — Lancer les services

```bash
# À la racine du projet
docker compose -f docker-compose.prod.yml up -d --build
```

Cela démarre :
- **PostgreSQL** (port 5432)
- **Backend FastAPI** (port 8000)
- **Frontend React servi par Nginx** (port 80)

### Étape 3 — Vérifier

- Frontend : `http://localhost/`
- API backend : `http://localhost:8000/api/qcms/`
- Docs API : `http://localhost:8000/docs`

### Étape 4 — Arrêter

```bash
docker compose -f docker-compose.prod.yml down
```

---

## 3. Fichiers ajoutés pour le déploiement

| Fichier | Rôle |
|---------|------|
| `frontend/Dockerfile` | Build de production (Vite) + Nginx pour servir le frontend |
| `frontend/nginx.conf` | Configuration Nginx : sert le frontend et proxy `/api` vers le backend |
| `docker-compose.prod.yml` | Orchestration production (PostgreSQL + Backend + Frontend) |

---

## 4. Variables d'environnement importantes

| Variable | Description | Exemple production |
|----------|-------------|---------------------|
| `DATABASE_URL` | URL de la base de données | `postgresql+psycopg2://postgres:postgres@db:5432/ia_platform` |
| `SECRET_KEY` | Clé secrète JWT (obligatoire, changer !) | `openssl rand -hex 32` |
| `SMTP_HOST` | Serveur SMTP | `smtp.example.com` |
| `SMTP_PORT` | Port SMTP | `587` |
| `SMTP_USER` | Identifiant SMTP | `votre@email.com` |
| `SMTP_PASSWORD` | Mot de passe SMTP | `votre_mot_de_passe` |
| `ADMIN_EMAIL` | Email de l'administrateur | `admin@votredomaine.com` |
| `DEBUG` | Mode debug | `False` en production |

---

## 5. Résumé

1. Créer `backend/.env` depuis `.env.example` et adapter les secrets
2. `docker compose -f docker-compose.prod.yml up -d --build`
3. Tester sur `http://localhost/`
