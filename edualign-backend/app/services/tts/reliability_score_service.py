from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.models.recruitment_model import RecruitmentApplication, RecruitmentStatus
from uuid import UUID

class ReliabilityScoreService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def compute(self, teacher_id: UUID) -> float:
        total_r = await self.db.execute(select(func.count()).where(RecruitmentApplication.teacher_id == teacher_id))
        total = total_r.scalar() or 1
        completed_r = await self.db.execute(select(func.count()).where(
            RecruitmentApplication.teacher_id == teacher_id,
            RecruitmentApplication.status.in_([RecruitmentStatus.selected, RecruitmentStatus.allocated])
        ))
        completed = completed_r.scalar() or 0
        return round((completed / total) * 100, 2)
