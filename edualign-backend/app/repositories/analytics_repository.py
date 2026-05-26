from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.models.analytics_model import AnalyticsEvent

class AnalyticsRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def log_event(self, event_type: str, entity_type: str = None, entity_id: str = None, value: float = None, metadata: dict = None):
        event = AnalyticsEvent(event_type=event_type, entity_type=entity_type, entity_id=entity_id, value=value, event_event_metadata=metadata or {} or {})
        self.db.add(event)
        await self.db.flush()

    async def count_by_type(self, event_type: str) -> int:
        r = await self.db.execute(select(func.count(AnalyticsEvent.event_id)).where(AnalyticsEvent.event_type == event_type))
        return r.scalar() or 0
