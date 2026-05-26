from sqlalchemy import Column, Float, DateTime, ForeignKey, JSON
from sqlalchemy import String as _Str
from sqlalchemy.sql import func
import uuid
from app.core.database import Base

class TTSScore(Base):
    __tablename__ = "tts_scores"
    score_id = Column(_Str(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    teacher_id = Column(_Str(36), ForeignKey("teacher_profiles.teacher_id"), nullable=False)
    total_score = Column(Float, default=0.0)
    expertise_score = Column(Float, default=0.0)
    teaching_quality_score = Column(Float, default=0.0)
    feedback_score = Column(Float, default=0.0)
    reliability_score = Column(Float, default=0.0)
    breakdown = Column(JSON, default=dict)
    computed_at = Column(DateTime(timezone=True), server_default=func.now())
