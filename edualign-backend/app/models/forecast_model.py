from sqlalchemy import Column, String, Float, DateTime, JSON, Integer
from sqlalchemy import String as _Str
from sqlalchemy.sql import func
import uuid
from app.core.database import Base

class ForecastRecord(Base):
    __tablename__ = "forecast_records"
    forecast_id = Column(_Str(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    region = Column(String(100))
    subject = Column(String(100))
    current_count = Column(Integer, default=0)
    predicted_demand = Column(Integer, default=0)
    gap = Column(Integer, default=0)
    severity = Column(Integer, default=1)
    model_used = Column(String(50), default="LSTM")
    predictions = Column(JSON, default=list)
    forecast_for = Column(String(20))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
