from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.teacher_repository import TeacherRepository
from app.models.teacher_model import TeacherStatus
from uuid import UUID

class TeacherValidationService:
    def __init__(self, db: AsyncSession):
        self.repo = TeacherRepository(db)

    async def verify_teacher(self, teacher_id: UUID):
        await self.repo.update(teacher_id, {"status": TeacherStatus.verified})

    async def suspend_teacher(self, teacher_id: UUID):
        await self.repo.update(teacher_id, {"status": TeacherStatus.suspended})

    async def is_verified(self, teacher_id: UUID) -> bool:
        t = await self.repo.get_by_id(teacher_id)
        return bool(t and t.status == TeacherStatus.verified)
