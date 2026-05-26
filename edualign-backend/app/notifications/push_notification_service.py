import logging
logger = logging.getLogger(__name__)

class PushNotificationService:
    async def send(self, user_id: str, title: str, body: str, data: dict = None) -> bool:
        logger.info(f"Push to {user_id}: {title} — {body}")
        return True
