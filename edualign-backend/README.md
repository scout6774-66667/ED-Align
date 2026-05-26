# EduAlign AI — Backend

## Quick Start (local, zero-config)

```bash
# Terminal 1 — Backend
cd edualign-backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
# API docs: http://localhost:8000/docs

# Terminal 2 — Frontend
cd edualign
npm install
npm run dev
# App: http://localhost:5173
```

No Docker, no Postgres, no Redis needed.
Uses SQLite (auto-created as `edualign.db`) + in-memory fallbacks.

---

## Architecture

```
React :5173  →  FastAPI :8000  →  SQLite (edualign.db)
                              →  In-memory MongoDB stub
                              →  In-memory Redis stub
                              →  In-memory Vector DB
```

---

## API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login → JWT |
| POST | /api/auth/refresh-token | Refresh JWT |
| GET  | /api/teacher/list | List all teachers |
| GET  | /api/teacher/profile/{id} | Teacher profile |
| PUT  | /api/teacher/profile/{id} | Update profile |
| GET  | /api/teacher/tts/{id} | TTS score |
| POST | /api/teacher/tts/{id}/recalculate | Recalculate TTS |
| POST | /api/teacher/resume/upload/{id} | Upload resume |
| GET  | /api/matching/recommendations | AI recommendations |
| POST | /api/matching/search | Semantic search |
| POST | /api/recruitment/apply | Apply for job |
| GET  | /api/recruitment/pipeline | Kanban pipeline |
| POST | /api/recruitment/advance/{id} | Advance stage |
| POST | /api/recruitment/shortlist | AI shortlist |
| POST | /api/recruitment/interview/schedule | Schedule interview |
| GET  | /api/allocation/status | Allocation status |
| POST | /api/allocation/optimize | **Run optimizer** |
| GET  | /api/allocation/classify | **Classify teachers** |
| GET  | /api/allocation/roles/summary | **Role summary** |
| GET  | /api/allocation/heatmap | Shortage heatmap |
| GET  | /api/analytics/kpis | Dashboard KPIs |
| GET  | /api/analytics/funnel | Recruitment funnel |
| GET  | /api/analytics/heatmap | Analytics heatmap |
| GET  | /api/forecast/shortage | Shortage forecast |
| GET  | /api/forecast/demand | Demand prediction |
| GET  | /api/forecast/alerts | Forecast alerts |
| POST | /api/chat/send | Send message |
| WS   | /api/chat/ws/{user_id} | WebSocket chat |
| POST | /api/notifications/send | Send notification |
| GET  | /api/admin/overview | Admin overview |

---

## Optimization Engine Roles

| Role | Min TTS | Min Exp | Description |
|------|---------|---------|-------------|
| 🏫 Primary Teacher | 75 | 2y | Full-time, one school |
| 🎯 Subject Specialist | 85 | 4y | Expert across schools |
| 🔄 Backup Teacher | 60 | 1y | On-call substitute |
| 🌾 Rural Outreach | 70 | 1y | Underserved zones |
| 🤖 AI Tutor Support | 65 | 1y | AI-delivered lessons |
| 🏢 Multi-School | 78 | 3y | Shared 2-3 schools |
| 👑 Mentor | 88 | 7y | Senior coaching staff |

## Formula
```
RoleScore = Σ(weight_i × feature_i)
Optimize: Minimize(Shortage + Overload + TravelCost)
TTS = 0.35×Expertise + 0.25×TeachingQuality + 0.20×Feedback + 0.20×Reliability
```
