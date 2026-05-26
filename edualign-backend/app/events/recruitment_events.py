"""
Recruitment event handlers.
All notifications delivered via WebSocket push — no Celery, no Twilio.
"""
import logging
from app.notifications.notification_service import (
    notify_shortlisted, notify_interview_scheduled,
    notify_offer_sent, notify_hired,
)

logger = logging.getLogger(__name__)


class RecruitmentEvents:
    @staticmethod
    async def on_applied(app_id: str, teacher_id: str, school_name: str, subject: str, db=None):
        from app.notifications.notification_service import notify_application_received
        await notify_application_received(teacher_id, school_name, subject, db)
        logger.info(f"EVENT recruitment.applied app_id={app_id}")

    @staticmethod
    async def on_shortlisted(app_id: str, teacher_id: str, school_name: str, db=None):
        await notify_shortlisted(teacher_id, school_name, db)
        logger.info(f"EVENT recruitment.shortlisted app_id={app_id}")

    @staticmethod
    async def on_interview_scheduled(interview_id: str, teacher_id: str,
                                      school_name: str, scheduled_at: str,
                                      mode: str = "Online", link: str = None, db=None):
        await notify_interview_scheduled(teacher_id, school_name, scheduled_at, mode, link, db)
        logger.info(f"EVENT interview.scheduled id={interview_id}")

    @staticmethod
    async def on_offer_sent(app_id: str, teacher_id: str, school_name: str, role: str = "Teacher", db=None):
        await notify_offer_sent(teacher_id, school_name, role, db)
        logger.info(f"EVENT recruitment.offer_sent app_id={app_id}")

    @staticmethod
    async def on_hired(app_id: str, teacher_id: str, school_name: str, db=None):
        await notify_hired(teacher_id, school_name, db)
        logger.info(f"EVENT recruitment.hired app_id={app_id}")
