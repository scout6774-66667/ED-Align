from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException
from app.repositories.teacher_repository import TeacherRepository
from app.schemas import TeacherProfileUpdate
from uuid import UUID

class TeacherProfileService:
    def __init__(self, db: AsyncSession):
        self.repo = TeacherRepository(db)

    async def get_profile(self, teacher_id: UUID):
        t = await self.repo.get_by_id(teacher_id)
        if not t: raise HTTPException(404, "Teacher not found")
        return t

    async def update_profile(self, teacher_id: UUID, data: TeacherProfileUpdate):
        updates = {k:v for k,v in data.model_dump().items() if v is not None}
        return await self.repo.update(teacher_id, updates)

    async def list_teachers(self, limit=50, offset=0, verified_only=False):
        if verified_only: return await self.repo.list_verified()
        return await self.repo.list_all(limit=limit, offset=offset)

    async def get_availability(self, teacher_id: UUID):
        t = await self.repo.get_by_id(teacher_id)
        return t.availability if t else {}
