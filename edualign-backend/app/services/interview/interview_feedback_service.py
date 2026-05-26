from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import update
from app.models.interview_model import Interview, InterviewStatus
from uuid import UUID

class InterviewFeedbackService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def mark_completed(self, interview_id: UUID, notes: str = ""):
        await self.db.execute(update(Interview).where(Interview.interview_id == interview_id)
                              .values(status=InterviewStatus.completed, notes=notes))

    async def mark_cancelled(self, interview_id: UUID):
        await self.db.execute(update(Interview).where(Interview.interview_id == interview_id)
                              .values(status=InterviewStatus.cancelled))
