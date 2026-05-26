import logging
logger = logging.getLogger(__name__)

class NotificationQueueService:
    def __init__(self, redis_client):
        self.redis = redis_client

    async def enqueue(self, notif_type: str, payload: dict):
        import json
        await self.redis.lpush(f"notif_queue:{notif_type}", json.dumps(payload))

    async def dequeue(self, notif_type: str) -> dict | None:
        import json
        val = await self.redis.rpop(f"notif_queue:{notif_type}")
        return json.loads(val) if val else None
