from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.allocation_model import AllocationRecord
from typing import Union
from uuid import UUID

class AllocationRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(self, data: dict) -> AllocationRecord:
        rec = AllocationRecord(**data)
        self.db.add(rec)
        await self.db.flush()
        return rec

    async def get_by_teacher(self, teacher_id: UUID) -> list:
        r = await self.db.execute(select(AllocationRecord).where(AllocationRecord.teacher_id == teacher_id))
        return r.scalars().all()

    async def list_all(self) -> list:
        r = await self.db.execute(select(AllocationRecord))
        return r.scalars().all()
