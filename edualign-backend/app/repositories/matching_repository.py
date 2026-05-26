from motor.motor_asyncio import AsyncIOMotorDatabase
from datetime import datetime

class MatchingRepository:
    def __init__(self, mongo: AsyncIOMotorDatabase):
        self.col = mongo["match_cache"]

    async def cache_result(self, query: str, results: list):
        await self.col.update_one({"query": query}, {"$set": {"results": results, "cached_at": datetime.utcnow()}}, upsert=True)

    async def get_cached(self, query: str) -> list | None:
        doc = await self.col.find_one({"query": query})
        return doc["results"] if doc else None
