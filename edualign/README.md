# EduAlign AI — Frontend

**Stack:** React 18 · Vite 5 · Pure CSS (no UI library)

## Quick Start

```bash
cd edualign
npm install
npm run dev        # → http://localhost:5173
```

Demo login: any email + any password (auto-logs in with mock data).

## Backend

Expects FastAPI at `http://localhost:8000`.  
All API calls fall back to local mock data (DB) if backend is offline — the app is fully functional without it.

Start backend (from project root):
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

## Environment

Copy `.env.example` → `.env.local` and set:
```
VITE_API_URL=http://localhost:8000
```

## Structure

```
src/
  assets/global.css       ← single CSS file, all tokens via CSS vars
  utils/
    colors.js             ← C.* color tokens + semantic maps
    db.js                 ← mock data (teachers, applications, heatmap…)
  services/
    api.js                ← all backend API calls (graceful fallback)
    index.js              ← AI/analytics/notif mock services
  context/AppContext.jsx  ← global state + live data fetching
  components/
    common/               ← Card, Badge, Btn, Av, ProgressBar, Toast…
    dashboard/            ← Hero, KPIGrid, AIRecsPanel, charts
    teacher/              ← TTS Engine (circular meter) + AI Match
    recruitment/          ← Pipeline pills, scheduler, timeline tracker
    allocation/           ← Heatmap, load balancer, rural priority
    analytics/            ← KPIs, funnel, forecast, alerts
    chat/                 ← Real-time chat with WS typing indicator
  pages/                  ← thin page wrappers (pull from context)
  routes/AppRouter.jsx    ← client-side routing by page key
```

## Key Design Decisions

- **No router library** — single `page` string in context drives rendering (fast, zero deps)
- **CSS vars everywhere** — entire dark theme via 20 vars in `:root`; swap to light by overriding vars
- **Backend-optional** — every API call has a `try/catch` with DB fallback; prototype runs offline
- **Vite proxy** — `/api/*` and `/ws/*` proxied to backend in dev; eliminates CORS completely
