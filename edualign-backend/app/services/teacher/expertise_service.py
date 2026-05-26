from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.teacher_repository import TeacherRepository
from uuid import UUID

class ExpertiseService:
    def __init__(self, db: AsyncSession):
        self.repo = TeacherRepository(db)

    async def add_skills(self, teacher_id: UUID, skills: list):
        t = await self.repo.get_by_id(teacher_id)
        merged = list(set((t.skills or []) + skills))
        await self.repo.update(teacher_id, {"skills": merged})
        return merged

    async def update_subjects(self, teacher_id: UUID, subjects: list):
        await self.repo.update(teacher_id, {"subjects": subjects})
        return subjects
