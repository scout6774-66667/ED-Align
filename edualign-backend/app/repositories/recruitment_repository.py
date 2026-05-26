from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update
from app.models.recruitment_model import RecruitmentApplication, RecruitmentStatus
from typing import Union
from uuid import UUID

PIPELINE_ORDER = ["registered","shortlisted","interview_scheduled","interview_completed","selected","allocated"]

class RecruitmentRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(self, teacher_id: UUID, school_id: UUID, subject: str, match_score: float = 0.0) -> RecruitmentApplication:
        app = RecruitmentApplication(teacher_id=teacher_id, school_id=school_id, subject=subject, match_score=match_score)
        self.db.add(app)
        await self.db.flush()
        return app

    async def get_by_id(self, app_id: UUID) -> RecruitmentApplication | None:
        r = await self.db.execute(select(RecruitmentApplication).where(RecruitmentApplication.app_id == app_id))
        return r.scalar_one_or_none()

    async def list_by_teacher(self, teacher_id: UUID) -> list:
        r = await self.db.execute(select(RecruitmentApplication).where(RecruitmentApplication.teacher_id == teacher_id))
        return r.scalars().all()

    async def list_by_status(self, status: str) -> list:
        r = await self.db.execute(select(RecruitmentApplication).where(RecruitmentApplication.status == status))
        return r.scalars().all()

    async def list_all(self, limit: int = 100) -> list:
        r = await self.db.execute(select(RecruitmentApplication).limit(limit))
        return r.scalars().all()

    async def advance(self, app_id: UUID) -> RecruitmentApplication:
        app = await self.get_by_id(app_id)
        if app:
            idx = PIPELINE_ORDER.index(app.status.value) if hasattr(app.status, 'value') else PIPELINE_ORDER.index(str(app.status))
            if idx < len(PIPELINE_ORDER) - 1:
                new_status = PIPELINE_ORDER[idx + 1]
                await self.db.execute(update(RecruitmentApplication).where(RecruitmentApplication.app_id == app_id).values(status=new_status))
        return await self.get_by_id(app_id)
