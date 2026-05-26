from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import update
from app.models.allocation_model import AllocationRecord
from uuid import UUID

class RedistributionService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def redistribute(self, teacher_id: UUID, new_hours: int):
        load = min(round((new_hours / 30) * 100, 1), 100.0)
        await self.db.execute(update(AllocationRecord).where(AllocationRecord.teacher_id == teacher_id)
                              .values(weekly_hours=new_hours, load_percentage=load))
        return {"teacher_id": str(teacher_id), "new_hours": new_hours, "new_load": load}
