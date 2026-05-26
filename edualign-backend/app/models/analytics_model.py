from sqlalchemy import Column, String, Float, DateTime, JSON
from sqlalchemy import String as _Str
from sqlalchemy.sql import func
import uuid
from app.core.database import Base

class AnalyticsEvent(Base):
    __tablename__ = "analytics_events"
    event_id = Column(_Str(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    event_type = Column(String(100), nullable=False, index=True)
    entity_type = Column(String(50))
    entity_id = Column(String(100))
    value = Column(Float)
    event_metadata = Column(JSON, default=dict)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
