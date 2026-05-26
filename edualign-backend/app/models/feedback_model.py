from sqlalchemy import Column, String, Float, Text, DateTime, ForeignKey, Enum as SAEnum
from sqlalchemy import String as _Str
from sqlalchemy.sql import func
import uuid, enum
from app.core.database import Base

class SentimentType(str, enum.Enum):
    positive = "positive"
    neutral = "neutral"
    negative = "negative"

class StudentFeedback(Base):
    __tablename__ = "student_feedback"
    feedback_id = Column(_Str(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    teacher_id = Column(_Str(36), ForeignKey("teacher_profiles.teacher_id"))
    student_name = Column(String(100))
    rating = Column(Float)
    comment = Column(Text)
    sentiment = Column(SAEnum(SentimentType), default=SentimentType.neutral)
    is_spam = Column(String(10), default="false")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
