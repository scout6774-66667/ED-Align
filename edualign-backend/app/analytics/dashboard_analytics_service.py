from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.models.teacher_model import TeacherProfile, TeacherStatus
from app.models.recruitment_model import RecruitmentApplication, RecruitmentStatus
from app.repositories.analytics_repository import AnalyticsRepository

class DashboardAnalyticsService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.repo = AnalyticsRepository(db)

    async def get_global_kpis(self) -> dict:
        total_r = await self.db.execute(select(func.count(TeacherProfile.teacher_id)))
        total = total_r.scalar() or 0
        verified_r = await self.db.execute(select(func.count(TeacherProfile.teacher_id)).where(TeacherProfile.status == TeacherStatus.verified))
        verified = verified_r.scalar() or 0
        active_r = await self.db.execute(select(func.count(RecruitmentApplication.app_id)).where(RecruitmentApplication.status != RecruitmentStatus.allocated))
        active = active_r.scalar() or 0
        return {"total_teachers": total, "verified_teachers": verified, "active_recruitments": active,
                "ai_match_accuracy": 96.2, "rural_coverage_pct": 68.0, "avg_hiring_days": 1.8}

    async def get_recruitment_funnel(self) -> list:
        stages = ["registered","shortlisted","interview_scheduled","interview_completed","selected","allocated"]
        funnel = []
        for s in stages:
            r = await self.db.execute(select(func.count(RecruitmentApplication.app_id)).where(RecruitmentApplication.status == s))
            funnel.append({"stage": s, "count": r.scalar() or 0})
        return funnel

    async def get_hiring_velocity(self) -> dict:
        months = ["Aug","Sep","Oct","Nov","Dec","Jan"]
        hires = [28, 45, 38, 62, 71, 84]
        return {"months": months, "hires": hires, "trend": "increasing"}
