from sqlalchemy import Column, String, Float, DateTime, ForeignKey, JSON
from sqlalchemy import String as _Str
from sqlalchemy.sql import func
import uuid
from app.core.database import Base

class ResumeAnalysis(Base):
    __tablename__ = "resume_analyses"
    resume_id = Column(_Str(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    teacher_id = Column(_Str(36), ForeignKey("teacher_profiles.teacher_id"))
    file_url = Column(String(500))
    extracted_skills = Column(JSON, default=list)
    extracted_experience = Column(JSON, default=list)
    authenticity_score = Column(Float, default=0.0)
    fraud_risk_score = Column(Float, default=0.0)
    skill_match_score = Column(Float, default=0.0)
    raw_text = Column(String(10000))
    parsed_data = Column(JSON, default=dict)
    status = Column(String(20), default="pending")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
