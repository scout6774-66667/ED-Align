"""
Allocation event handlers.
No Celery — notifications via WS push.
"""
import logging
logger = logging.getLogger(__name__)


class AllocationEvents:
    @staticmethod
    async def on_allocated(teacher_id: str, school_name: str, subject: str, db=None):
        from app.notifications.notification_service import notify_allocation
        await notify_allocation(teacher_id, school_name, subject, db)
        logger.info(f"EVENT allocation.created teacher={teacher_id}")

    @staticmethod
    async def on_redistribution(teacher_id: str, from_school: str, to_school: str, db=None):
        from app.notifications.notification_service import push, NT
        await push(teacher_id, "📋 Allocation Updated",
                   f"You have been reassigned from {from_school} to {to_school}.",
                   NT.ALLOCATION, {"from": from_school, "to": to_school}, db)
        logger.info(f"EVENT allocation.redistribution teacher={teacher_id}")
