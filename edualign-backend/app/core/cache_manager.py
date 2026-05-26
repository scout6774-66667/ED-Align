import json, logging
logger = logging.getLogger(__name__)

class CacheManager:
    def __init__(self, redis_client):
        self.redis = redis_client

    async def get(self, key: str):
        raw = await self.redis.get(key)
        if raw:
            try: return json.loads(raw)
            except: return raw
        return None

    async def set(self, key: str, value, ttl: int = 300):
        await self.redis.set(key, json.dumps(value, default=str), ex=ttl)

    async def delete(self, key: str):
        await self.redis.delete(key)

    async def get_or_set(self, key: str, factory, ttl: int = 300):
        cached = await self.get(key)
        if cached is not None:
            return cached
        value = await factory() if callable(factory) else factory
        await self.set(key, value, ttl)
        return value
