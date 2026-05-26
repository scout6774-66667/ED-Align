from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.analytics.dashboard_analytics_service import DashboardAnalyticsService
from app.analytics.heatmap_service import HeatmapService
from app.core.response_handler import success_response

router = APIRouter(prefix="/api/analytics", tags=["analytics"])

@router.get("/kpis")
async def get_kpis(db: AsyncSession = Depends(get_db)):
    svc = DashboardAnalyticsService(db)
    kpis = await svc.get_global_kpis()
    return success_response(kpis)

@router.get("/funnel")
async def get_funnel(db: AsyncSession = Depends(get_db)):
    svc = DashboardAnalyticsService(db)
    funnel = await svc.get_recruitment_funnel()
    return success_response(funnel)

@router.get("/hiring-velocity")
async def hiring_velocity(db: AsyncSession = Depends(get_db)):
    svc = DashboardAnalyticsService(db)
    data = await svc.get_hiring_velocity()
    return success_response(data)

@router.get("/heatmap")
async def heatmap():
    svc = HeatmapService()
    data = svc.get_heatmap_data()
    return success_response(data)

@router.get("/teachers")
async def teacher_analytics(db: AsyncSession = Depends(get_db)):
    from sqlalchemy import select, func
    from app.models.teacher_model import TeacherProfile, TeacherStatus
    r_total = await db.execute(select(func.count(TeacherProfile.teacher_id)))
    r_verified = await db.execute(select(func.count(TeacherProfile.teacher_id)).where(TeacherProfile.status == TeacherStatus.verified))
    r_rural = await db.execute(select(func.count(TeacherProfile.teacher_id)).where(TeacherProfile.is_rural_priority == True))
    return success_response({"total": r_total.scalar(), "verified": r_verified.scalar(), "rural_priority": r_rural.scalar()})
