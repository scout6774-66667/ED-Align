from sqlalchemy import Column, String, DateTime, ForeignKey, Enum as SAEnum
from sqlalchemy import String as _Str
from sqlalchemy.sql import func
import uuid, enum
from app.core.database import Base

class InterviewStatus(str, enum.Enum):
    pending = "pending"
    confirmed = "confirmed"
    completed = "completed"
    cancelled = "cancelled"

class Interview(Base):
    __tablename__ = "interviews"
    interview_id = Column(_Str(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    app_id = Column(_Str(36), ForeignKey("recruitment_applications.app_id"))
    teacher_id = Column(_Str(36), ForeignKey("teacher_profiles.teacher_id"))
    school_id = Column(_Str(36), ForeignKey("schools.school_id"))
    scheduled_at = Column(DateTime(timezone=True))
    mode = Column(String(20), default="Online")
    meeting_link = Column(String(500))
    status = Column(SAEnum(InterviewStatus), default=InterviewStatus.pending)
    notes = Column(String(1000))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
