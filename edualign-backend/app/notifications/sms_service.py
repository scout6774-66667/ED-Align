"""
SMS replaced by WebSocket push notifications.
This stub exists only for backward compatibility.
Use notification_service.push() for all notifications.
"""
import logging
logger = logging.getLogger(__name__)


class SMSService:
    async def send(self, to: str, message: str) -> bool:
        """No-op — SMS replaced by WebSocket push via notification_service."""
        logger.info(f"[SMS REPLACED BY WS PUSH] Would have sent to {to}: {message[:60]}")
        return True


sms_service = SMSService()
