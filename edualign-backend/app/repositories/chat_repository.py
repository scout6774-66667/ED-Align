from motor.motor_asyncio import AsyncIOMotorDatabase
from datetime import datetime
from bson import ObjectId

class ChatRepository:
    def __init__(self, mongo: AsyncIOMotorDatabase):
        self.col = mongo["messages"]

    async def save(self, sender_id: str, receiver_id: str, text: str, attachment_url: str = None) -> dict:
        msg = {"sender_id": sender_id, "receiver_id": receiver_id, "text": text,
               "attachment_url": attachment_url, "sent_at": datetime.utcnow(), "read": False}
        r = await self.col.insert_one(msg)
        msg["message_id"] = str(r.inserted_id)
        return msg

    async def get_history(self, user_a: str, user_b: str, limit: int = 50) -> list:
        cursor = self.col.find({"$or": [{"sender_id": user_a, "receiver_id": user_b}, {"sender_id": user_b, "receiver_id": user_a}]}).sort("sent_at", -1).limit(limit)
        return [{"message_id": str(d["_id"]), **{k: v for k, v in d.items() if k != "_id"}} async for d in cursor]
