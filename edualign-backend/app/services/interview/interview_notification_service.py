import logging
logger = logging.getLogger(__name__)

class InterviewNotificationService:
    async def send_confirmation(self, teacher_email: str, school_name: str, scheduled_at, meeting_link: str):
        logger.info(f"Sending interview confirmation to {teacher_email} for {school_name} at {scheduled_at}")

    async def send_reminder(self, teacher_email: str, hours_before: int = 24):
        logger.info(f"Sending {hours_before}h reminder to {teacher_email}")
