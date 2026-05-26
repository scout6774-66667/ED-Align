from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.models.feedback_model import StudentFeedback
from uuid import UUID

class FeedbackScoreService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def compute(self, teacher_id: UUID) -> float:
        r = await self.db.execute(select(func.avg(StudentFeedback.rating)).where(StudentFeedback.teacher_id == teacher_id))
        avg = r.scalar()
        return round((avg / 5.0) * 100, 2) if avg else 75.0
