from motor.motor_asyncio import AsyncIOMotorDatabase
from app.repositories.chat_repository import ChatRepository
from .websocket_manager import ws_manager

class MessageService:
    def __init__(self, mongo: AsyncIOMotorDatabase):
        self.repo = ChatRepository(mongo)

    async def send(self, sender_id: str, receiver_id: str, text: str, attachment_url: str = None) -> dict:
        msg = await self.repo.save(sender_id, receiver_id, text, attachment_url)
        await ws_manager.send_to_user(receiver_id, {"type": "new_message", "message": {**msg, "sent_at": str(msg["sent_at"])}})
        return msg

    async def get_history(self, user_a: str, user_b: str, limit: int = 50) -> list:
        return await self.repo.get_history(user_a, user_b, limit)
