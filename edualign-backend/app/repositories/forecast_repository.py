from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.forecast_model import ForecastRecord

class ForecastRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(self, data: dict) -> ForecastRecord:
        rec = ForecastRecord(**data)
        self.db.add(rec)
        await self.db.flush()
        return rec

    async def list_latest(self, limit: int = 20) -> list:
        r = await self.db.execute(select(ForecastRecord).order_by(ForecastRecord.created_at.desc()).limit(limit))
        return r.scalars().all()
