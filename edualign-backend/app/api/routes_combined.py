# ── DEPRECATED: routes_combined.py ───────────────────────────────
# This file is NOT included in main.py. All routes are registered
# via individual router files in app/api/*/routes.py.
# Kept as reference only. Do not import.
# ─────────────────────────────────────────────────────────────────
# ── Matching ──────────────────────────────────────────────────────
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.core.permissions import get_current_user, require_school, require_admin
from app.schemas import MatchRequest, ApplicationCreate, InterviewCreate, AllocationCreate, NotificationCreate, MessageCreate
from app.matching.recommendation.recommendation_service import RecommendationService
from app.recruitment.recruitment_service import RecruitmentService, AIShortlistService
from app.allocation.allocation_service import AllocationService, OptimizationEngine, ShortageDetectionService
from app.analytics.dashboard_analytics_service import DashboardAnalyticsService
from app.forecasting.shortage_forecasting_service import ShortageForecastingService
from app.notifications.email_service import NotificationService
from app.chat.websocket_manager import MessageService, ws_manager
from app.core.response_handler import success
from fastapi import WebSocket, WebSocketDisconnect
import logging

logger = logging.getLogger(__name__)

# ─────────────────────────────────────────────────────────────────
matching_router = APIRouter(prefix="/api/matching", tags=["AI Matching"])

@matching_router.post("/search")
async def search_teachers(body: MatchRequest, db: AsyncSession = Depends(get_db)):
    svc     = RecommendationService(db)
    filters = {
        "mode":      body.mode,
        "rural_only":body.rural_only,
        "min_tts":   body.min_tts or 0,
    }
    results = await svc.search_teachers(body.query, filters, body.limit)
    return success(results)

@matching_router.get("/recommendations")
async def recommendations(
    school_id: str = Query(...),
    subject:   str = Query(...),
    db: AsyncSession = Depends(get_db),
):
    svc  = RecommendationService(db)
    recs = await svc.get_recommendations(school_id, subject)
    return success(recs)

@matching_router.get("/ranking")
async def ranking(query: str = Query(...), db: AsyncSession = Depends(get_db)):
    svc     = RecommendationService(db)
    results = await svc.search_teachers(query, limit=20)
    return success(results)

@matching_router.get("/rural-priority")
async def rural_priority(db: AsyncSession = Depends(get_db)):
    svc = RecommendationService(db)
    return success(await svc.rural_priority())

# ─────────────────────────────────────────────────────────────────
recruitment_router = APIRouter(prefix="/api/recruitment", tags=["Recruitment"])

@recruitment_router.post("/create")
async def create_application(body: ApplicationCreate, db: AsyncSession = Depends(get_db)):
    svc    = RecruitmentService(db)
    result = await svc.create_application(body.teacher_id, body.school_id, body.subject)
    return success(result, "Application created", 201)

@recruitment_router.get("/pipeline")
async def get_pipeline(db: AsyncSession = Depends(get_db)):
    svc = RecruitmentService(db)
    return success(await svc.get_pipeline())

@recruitment_router.post("/advance")
async def advance(app_id: str, db: AsyncSession = Depends(get_db)):
    svc = RecruitmentService(db)
    return success(await svc.advance(app_id))

@recruitment_router.get("/status")
async def get_status(app_id: str, db: AsyncSession = Depends(get_db)):
    svc = RecruitmentService(db)
    app = await svc.get_pipeline()
    item = next((a for a in app if a["app_id"] == app_id), None)
    if not item:
        from fastapi import HTTPException
        raise HTTPException(404, "Application not found")
    return success(item)

@recruitment_router.post("/shortlist")
async def shortlist(school_id: str, subject: str, db: AsyncSession = Depends(get_db)):
    svc  = AIShortlistService(db)
    data = await svc.shortlist(school_id, subject)
    return success(data)

@recruitment_router.post("/interview")
async def schedule_interview(body: InterviewCreate, db: AsyncSession = Depends(get_db)):
    from app.repositories import InterviewRepository
    repo = InterviewRepository(db)
    iv   = await repo.create(body.app_id, body.scheduled_at, body.mode, body.meet_link)
    # Advance application to interview_scheduled
    svc = RecruitmentService(db)
    await svc.advance(body.app_id)
    return success({"interview_id": iv.interview_id, "status": iv.status}, "Interview scheduled", 201)

@recruitment_router.get("/interviews")
async def get_interviews(db: AsyncSession = Depends(get_db)):
    from app.repositories import InterviewRepository
    repo = InterviewRepository(db)
    ivs  = await repo.get_upcoming()
    return success([{"interview_id": i.interview_id, "app_id": i.app_id,
                     "scheduled_at": i.scheduled_at, "mode": i.mode,
                     "meet_link": i.meet_link, "status": i.status} for i in ivs])

# ─────────────────────────────────────────────────────────────────
allocation_router = APIRouter(prefix="/api/allocation", tags=["Allocation"])

@allocation_router.post("/run")
async def run_optimization(db: AsyncSession = Depends(get_db)):
    engine = OptimizationEngine()
    result = await engine.run(db)
    return success(result)

@allocation_router.get("/status")
async def allocation_status(db: AsyncSession = Depends(get_db)):
    svc = AllocationService(db)
    return success(await svc.get_status())

@allocation_router.post("/assign")
async def assign(body: AllocationCreate, db: AsyncSession = Depends(get_db)):
    svc = AllocationService(db)
    return success(await svc.allocate(body.teacher_id, body.school_id, body.hours_per_week))

@allocation_router.get("/heatmap")
async def heatmap(db: AsyncSession = Depends(get_db)):
    svc = ShortageDetectionService()
    return success(await svc.get_heatmap(db))

@allocation_router.get("/recommendations")
async def alloc_recommendations(db: AsyncSession = Depends(get_db)):
    svc = AllocationService(db)
    return success(await svc.get_recommendations())

# ─────────────────────────────────────────────────────────────────
analytics_router = APIRouter(prefix="/api/analytics", tags=["Analytics"])

@analytics_router.get("/kpis")
async def kpis(db: AsyncSession = Depends(get_db)):
    svc = DashboardAnalyticsService(db)
    return success(await svc.get_kpis())

@analytics_router.get("/hiring-velocity")
async def hiring_velocity(db: AsyncSession = Depends(get_db)):
    svc = DashboardAnalyticsService(db)
    return success(await svc.get_hiring_velocity())

@analytics_router.get("/funnel")
async def recruitment_funnel(db: AsyncSession = Depends(get_db)):
    svc = DashboardAnalyticsService(db)
    return success(await svc.get_funnel())

@analytics_router.get("/ai-insights")
async def ai_insights(db: AsyncSession = Depends(get_db)):
    svc = DashboardAnalyticsService(db)
    return success(await svc.get_ai_insights())

@analytics_router.get("/teachers")
async def teacher_analytics(db: AsyncSession = Depends(get_db)):
    from app.repositories import TeacherRepository
    repo     = TeacherRepository(db)
    teachers = await repo.get_all()
    return success([{
        "teacher_id": t.teacher_id, "name": t.name,
        "tts_score": t.tts_score, "status": t.status
    } for t in teachers])

# ─────────────────────────────────────────────────────────────────
forecasting_router = APIRouter(prefix="/api/forecast", tags=["Forecasting"])

@forecasting_router.get("/shortage")
async def forecast_shortage():
    svc = ShortageForecastingService()
    return success(await svc.predict_shortage())

@forecasting_router.get("/demand")
async def forecast_demand():
    svc = ShortageForecastingService()
    return success(await svc.predict_demand())

@forecasting_router.get("/trends")
async def forecast_trends():
    svc = ShortageForecastingService()
    return success(await svc.get_trends())

# ─────────────────────────────────────────────────────────────────
notifications_router = APIRouter(prefix="/api/notification", tags=["Notifications"])

@notifications_router.post("/send")
async def send_notification(body: NotificationCreate, db: AsyncSession = Depends(get_db)):
    svc = NotificationService(db)
    n   = await svc.send(body.user_id, body.type, body.title, body.body)
    return success({"notif_id": n.notif_id}, "Notification sent", 201)

@notifications_router.get("/history")
async def notification_history(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    svc  = NotificationService(db)
    data = await svc.get_history(current_user["sub"])
    return success(data)

@notifications_router.patch("/{notif_id}/read")
async def mark_read(notif_id: str, db: AsyncSession = Depends(get_db)):
    svc = NotificationService(db)
    await svc.mark_read(notif_id)
    return success(message="Marked as read")

# ─────────────────────────────────────────────────────────────────
chat_router = APIRouter(prefix="/api/chat", tags=["Chat"])

@chat_router.post("/send")
async def send_message(body: MessageCreate, db: AsyncSession = Depends(get_db)):
    svc = MessageService()
    msg = await svc.send(body.conversation_id, body.sender_id, body.text, body.attachment_url)
    return success(msg, "Message sent", 201)

@chat_router.get("/history")
async def chat_history(conversation_id: str, limit: int = 50):
    svc = MessageService()
    return success(await svc.get_history(conversation_id, limit))

@chat_router.get("/conversations")
async def conversations(current_user: dict = Depends(get_current_user)):
    svc = MessageService()
    return success(await svc.get_conversations(current_user["sub"]))

@chat_router.websocket("/ws/{conversation_id}")
async def websocket_endpoint(ws: WebSocket, conversation_id: str):
    await ws_manager.connect(ws, conversation_id)
    svc = MessageService()
    try:
        while True:
            data = await ws.receive_json()
            msg  = await svc.send(conversation_id, data["sender_id"], data["text"])
    except WebSocketDisconnect:
        ws_manager.disconnect(ws, conversation_id)

# ─────────────────────────────────────────────────────────────────
admin_router = APIRouter(prefix="/api/admin", tags=["Admin"])

@admin_router.get("/dashboard")
async def admin_dashboard(
    current_user: dict = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    analytics = DashboardAnalyticsService(db)
    kpis      = await analytics.get_kpis()
    insights  = await analytics.get_ai_insights()
    shortage  = ShortageDetectionService()
    heatmap   = await shortage.get_heatmap(db)
    return success({"kpis": kpis, "insights": insights, "heatmap": heatmap})

@admin_router.get("/teachers")
async def list_teachers(
    current_user: dict = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    from app.repositories import TeacherRepository
    repo     = TeacherRepository(db)
    teachers = await repo.get_all()
    return success([{
        "teacher_id": t.teacher_id, "name": t.name, "subjects": t.subjects,
        "tts_score": t.tts_score, "status": t.status, "location": t.location
    } for t in teachers])
