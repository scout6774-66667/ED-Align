import logging
logger = logging.getLogger(__name__)

class NotificationEvents:
    @staticmethod
    async def on_interview_tomorrow(teacher_id: str, interview_id: str):
        logger.info(f"EVENT notif.interview_24h teacher={teacher_id}")

    @staticmethod
    async def on_offer_sent(teacher_id: str, school_id: str):
        logger.info(f"EVENT notif.offer_sent teacher={teacher_id}")
