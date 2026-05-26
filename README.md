# EduAlign AI — Setup Guide

## Tech Stack
- **Frontend**: React 18 + Vite
- **Backend**: FastAPI (async) + SQLAlchemy + SQLite/PostgreSQL
- **Auth**: Custom HMAC-SHA256 tokens (stdlib only — no JWT library)
- **Notifications**: WebSocket push (`/ws/notifications/{user_id}`) — no Twilio/SMS
- **CI/CD**: GitHub Actions (`.github/workflows/`)

---

## Quick Start

### Backend
```bash
cd edualign-backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
uvicorn main:app --reload
# API: http://localhost:8000
# Docs: http://localhost:8000/docs
```

### Frontend
```bash
cd edualign
npm install
npm run dev
# App: http://localhost:5173
```

---

## Architecture Decisions

### Auth — No JWT Library
Tokens use pure Python `hmac` + `hashlib` + `base64`:
- `POST /api/auth/login` → returns `{ access_token, refresh_token }`
- `POST /api/auth/refresh-token` → rotates access token
- All protected routes: `Authorization: Bearer <token>`
- Config: `TOKEN_SECRET` in `.env` (auto-generated if blank)

### Notifications — WebSocket Push
No Twilio, no SMS, no external APIs:
- Connect: `ws://localhost:8000/ws/notifications/{user_id}?token=<access_token>`
- Server pushes `{"event": "notification", "data": {...}}` in real-time
- REST fallback: `GET /api/notifications/history/{user_id}`
- Frontend auto-connects on login via `AppContext`

### Database — FastAPI + SQLAlchemy REST
- Local dev: SQLite (zero config, file at `./edualign.db`)
- Production: PostgreSQL (`DB_TYPE=postgresql` in `.env`)
- All data access goes through FastAPI endpoints + async SQLAlchemy sessions
- Optional MongoDB/Redis have in-memory fallbacks (no install needed)

### CI/CD — GitHub Actions
```
.github/workflows/
  ci.yml          — runs on every push: backend tests + frontend build
  cd.yml          — deploys on version tag (v*.*.*)
  pr-checks.yml   — PR lint checks
```

---

## Notification Types
| Type | Trigger | Recipient |
|------|---------|-----------|
| `application` | Teacher applies | Teacher |
| `shortlist` | Admin shortlists | Teacher |
| `interview` | Interview scheduled | Teacher |
| `offer` | Offer extended | Teacher |
| `hire` | Hired | Teacher |
| `allocation` | Allocated to school | Teacher |
| `forecast` | Shortage alert | Admin |
| `chat` | New message | Recipient |
| `system` | System events | Any user |

---

## CI/CD Setup
Add these GitHub Secrets for CD deployment:
- `TOKEN_SECRET` — production token signing key
- `DEPLOY_HOST` — production server IP/hostname
- `DEPLOY_USER` — SSH username
- `DEPLOY_SSH_KEY` — private SSH key
- `PROD_API_URL` — production API URL (e.g. `https://api.edualign.ai`)

---

## Production Checklist
- [ ] Set `TOKEN_SECRET` to a long random hex string in `.env`
- [ ] Set `ENVIRONMENT=production` + `DEBUG=false`
- [ ] Set `DB_TYPE=postgresql` + Postgres credentials
- [ ] Set `ALLOWED_ORIGINS=https://edualign.ai` in `.env`
- [ ] Create systemd service for uvicorn (see `cd.yml`)
- [ ] Configure nginx to proxy `/api/*` → backend, serve frontend dist
