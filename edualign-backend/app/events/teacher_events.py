"""
Teacher event handlers.
Background tasks run directly as async coroutines — no Celery.
"""
import logging
logger = logging.getLogger(__name__)


class TeacherEvents:
    @staticmethod
    async def on_profile_created(teacher_id: str, resume_url: str = None):
        logger.info(f"EVENT teacher.created id={teacher_id}")
        # Resume parsing runs inline as a FastAPI background task
        # See: api/teacher/routes.py upload_resume

    @staticmethod
    async def on_resume_uploaded(teacher_id: str, filename: str):
        logger.info(f"EVENT teacher.resume_uploaded id={teacher_id} file={filename}")

    @staticmethod
    async def on_tts_updated(teacher_id: str, tts_score: float):
        logger.info(f"EVENT teacher.tts_updated id={teacher_id} tts={tts_score}")

    @staticmethod
    async def on_verified(teacher_id: str):
        logger.info(f"EVENT teacher.verified id={teacher_id}")
        from app.notifications.notification_service import push, NT
        await push(teacher_id, "✅ Profile Verified",
                   "Your teacher profile has been verified. You are now eligible for matching.",
                   NT.SYSTEM)
