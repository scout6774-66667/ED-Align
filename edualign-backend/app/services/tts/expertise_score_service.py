from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.teacher_repository import TeacherRepository
from uuid import UUID

class ExpertiseScoreService:
    def __init__(self, db: AsyncSession):
        self.repo = TeacherRepository(db)

    async def compute(self, teacher_id: UUID) -> float:
        t = await self.repo.get_by_id(teacher_id)
        if not t: return 0.0
        base = min(t.experience_years * 8, 40)
        cert_bonus = min(len(t.certifications or []) * 10, 30)
        skill_bonus = min(len(t.skills or []) * 3, 30)
        return min(base + cert_bonus + skill_bonus, 100.0)
