from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.interview_model import Interview, InterviewStatus
from datetime import datetime, timedelta, timezone
from .email_service import EmailService

class ReminderService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.email = EmailService()

    async def send_upcoming_interview_reminders(self):
        now = datetime.now(timezone.utc)
        window_end = now + timedelta(hours=25)
        r = await self.db.execute(select(Interview).where(
            Interview.status == InterviewStatus.confirmed,
            Interview.scheduled_at.between(now, window_end)
        ))
        interviews = r.scalars().all()
        for iv in interviews:
            await self.email.send_interview_reminder("teacher@example.com", "Teacher", iv.scheduled_at, iv.meeting_link or "")
        return len(interviews)
