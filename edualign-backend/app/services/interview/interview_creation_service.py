from sqlalchemy.ext.asyncio import AsyncSession
from app.models.interview_model import Interview, InterviewStatus
from app.schemas import InterviewCreate
import uuid

class InterviewCreationService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(self, data: InterviewCreate) -> Interview:
        link = data.meeting_link or f"https://meet.edualign.ai/{uuid.uuid4().hex[:8]}"
        interview = Interview(app_id=data.app_id, teacher_id=data.teacher_id,
                              school_id=data.school_id, scheduled_at=data.scheduled_at,
                              mode=data.mode, meeting_link=link)
        self.db.add(interview)
        await self.db.flush()
        return interview
