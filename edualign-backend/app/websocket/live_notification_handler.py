from app.chat.websocket_manager import ws_manager
import logging
logger = logging.getLogger(__name__)

async def push_notification(user_id: str, notif: dict):
    await ws_manager.send_to_user(user_id, {"type": "notification", "data": notif})

async def push_global_alert(alert: dict):
    await ws_manager.broadcast({"type": "global_alert", "data": alert})
