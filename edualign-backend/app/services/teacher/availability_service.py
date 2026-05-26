from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.teacher_repository import TeacherRepository
from uuid import UUID

class AvailabilityService:
    def __init__(self, db: AsyncSession):
        self.repo = TeacherRepository(db)

    async def update_availability(self, teacher_id: UUID, slots: dict):
        await self.repo.update(teacher_id, {"availability": slots})
        return slots

    async def get_free_slots(self, teacher_id: UUID) -> list:
        t = await self.repo.get_by_id(teacher_id)
        if not t: return []
        avail = t.availability or {}
        return [day for day, free in avail.items() if free]
