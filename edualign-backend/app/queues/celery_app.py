"""
Background task runner.
Locally uses simple async functions (no Celery/Redis broker needed).
In production: pip install celery[redis] and uncomment Celery setup.
"""
import logging, asyncio
logger = logging.getLogger(__name__)

# ── Local task runner (no broker) ────────────────────────────────
def _run(coro):
    try:
        loop = asyncio.get_event_loop()
        if loop.is_running():
            loop.create_task(coro)
        else:
            loop.run_until_complete(coro)
    except RuntimeError:
        asyncio.run(coro)

async def _process_resume(teacher_id: str, file_url: str):
    logger.info(f"[TASK] process_resume teacher={teacher_id}")

async def _index_embedding(teacher_id: str):
    logger.info(f"[TASK] index_embedding teacher={teacher_id}")

async def _shortlist_notif(app_id: str, teacher_id: str):
    logger.info(f"[TASK] shortlist_notification app={app_id}")

async def _interview_reminder(interview_id: str, email: str, at: str):
    logger.info(f"[TASK] interview_reminder email={email} at={at}")

async def _ai_tutor(region: str, severity: int):
    logger.info(f"[TASK] ai_tutor region={region} sev={severity}")

async def _tts_recalc(teacher_id: str):
    logger.info(f"[TASK] tts_recalculate teacher={teacher_id}")

async def _analytics_agg():
    logger.info("[TASK] analytics_aggregation")

# Public API — matches Celery .delay() signature
class _Task:
    def __init__(self, fn): self._fn = fn
    def delay(self, *args, **kwargs): _run(self._fn(*args, **kwargs))

process_resume            = _Task(_process_resume)
index_teacher_embedding   = _Task(_index_embedding)
send_shortlist_notification = _Task(_shortlist_notif)
send_interview_reminder   = _Task(_interview_reminder)
activate_ai_tutor         = _Task(_ai_tutor)
run_tts_recalculation     = _Task(_tts_recalc)
run_analytics_aggregation = _Task(_analytics_agg)

# ── Production Celery (uncomment when deploying with Redis) ──────
# from celery import Celery
# from app.config import settings
# celery = Celery("edualign", broker=settings.CELERY_BROKER, backend=settings.CELERY_BACKEND)
