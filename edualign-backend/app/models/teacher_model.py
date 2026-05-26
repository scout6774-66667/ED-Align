from sqlalchemy import Column, String, Float, Integer, Boolean, DateTime, JSON, ForeignKey, Enum as SAEnum
from sqlalchemy import String as _Str
from sqlalchemy.sql import func
import uuid, enum
from app.core.database import Base

class TeacherStatus(str, enum.Enum):
    pending = "pending"
    verified = "verified"
    suspended = "suspended"

class TeachingMode(str, enum.Enum):
    online = "Online"
    offline = "Offline"
    hybrid = "Hybrid"

class TeacherProfile(Base):
    __tablename__ = "teacher_profiles"
    teacher_id = Column(_Str(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(_Str(36), ForeignKey("users.user_id"), nullable=False)
    name = Column(String(255), nullable=False)
    subjects = Column(JSON, default=list)
    skills = Column(JSON, default=list)
    expertise_level = Column(Float, default=0.0)
    experience_years = Column(Integer, default=0)
    teaching_mode = Column(SAEnum(TeachingMode), default=TeachingMode.hybrid)
    location = Column(String(255))
    state = Column(String(100))
    salary_min = Column(Integer)
    salary_max = Column(Integer)
    tts_score = Column(Float, default=0.0)
    availability = Column(JSON, default=dict)
    is_rural_priority = Column(Boolean, default=False)
    status = Column(SAEnum(TeacherStatus), default=TeacherStatus.pending)
    resume_url = Column(String(500))
    video_url = Column(String(500))
    certifications = Column(JSON, default=list)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
