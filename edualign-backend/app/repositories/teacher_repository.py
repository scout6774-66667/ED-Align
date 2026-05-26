from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update, func
from app.models.teacher_model import TeacherProfile, TeacherStatus
from typing import Union
from uuid import UUID

class TeacherRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(self, user_id: UUID, data: dict) -> TeacherProfile:
        teacher = TeacherProfile(user_id=user_id, **data)
        self.db.add(teacher)
        await self.db.flush()
        return teacher

    async def get_by_id(self, teacher_id: UUID) -> TeacherProfile | None:
        r = await self.db.execute(select(TeacherProfile).where(TeacherProfile.teacher_id == teacher_id))
        return r.scalar_one_or_none()

    async def get_by_user_id(self, user_id: UUID) -> TeacherProfile | None:
        r = await self.db.execute(select(TeacherProfile).where(TeacherProfile.user_id == user_id))
        return r.scalar_one_or_none()

    async def list_all(self, limit: int = 50, offset: int = 0) -> list[TeacherProfile]:
        r = await self.db.execute(select(TeacherProfile).limit(limit).offset(offset))
        return r.scalars().all()

    async def list_verified(self) -> list[TeacherProfile]:
        r = await self.db.execute(select(TeacherProfile).where(TeacherProfile.status == TeacherStatus.verified))
        return r.scalars().all()

    async def update(self, teacher_id: UUID, data: dict) -> TeacherProfile:
        await self.db.execute(update(TeacherProfile).where(TeacherProfile.teacher_id == teacher_id).values(**data))
        return await self.get_by_id(teacher_id)

    async def update_tts(self, teacher_id: UUID, score: float):
        await self.db.execute(update(TeacherProfile).where(TeacherProfile.teacher_id == teacher_id).values(tts_score=score))

    async def count(self) -> int:
        r = await self.db.execute(select(func.count(TeacherProfile.teacher_id)))
        return r.scalar()
