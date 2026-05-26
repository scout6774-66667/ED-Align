from sqlalchemy import Column, String, Float, DateTime, ForeignKey, Enum as SAEnum
from sqlalchemy import String as _Str
from sqlalchemy.sql import func
import uuid, enum
from app.core.database import Base

class RecruitmentStatus(str, enum.Enum):
    registered = "registered"
    shortlisted = "shortlisted"
    interview_scheduled = "interview_scheduled"
    interview_completed = "interview_completed"
    selected = "selected"
    allocated = "allocated"
    rejected = "rejected"

class RecruitmentApplication(Base):
    __tablename__ = "recruitment_applications"
    app_id = Column(_Str(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    teacher_id = Column(_Str(36), ForeignKey("teacher_profiles.teacher_id"))
    school_id = Column(_Str(36), ForeignKey("schools.school_id"))
    subject = Column(String(100))
    status = Column(SAEnum(RecruitmentStatus), default=RecruitmentStatus.registered)
    match_score = Column(Float, default=0.0)
    applied_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
