from sqlalchemy import Column, String, Boolean, DateTime, ForeignKey, Enum as SAEnum
from sqlalchemy import String as _Str
from sqlalchemy.sql import func
import uuid, enum
from app.core.database import Base

class CertStatus(str, enum.Enum):
    pending = "pending"
    verified = "verified"
    rejected = "rejected"
    suspicious = "suspicious"

class Certificate(Base):
    __tablename__ = "certificates"
    cert_id = Column(_Str(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    teacher_id = Column(_Str(36), ForeignKey("teacher_profiles.teacher_id"))
    cert_name = Column(String(255))
    institution = Column(String(255))
    issue_year = Column(String(10))
    registration_no = Column(String(100))
    file_url = Column(String(500))
    status = Column(SAEnum(CertStatus), default=CertStatus.pending)
    authenticity_score = Column(String(10))
    blockchain_hash = Column(String(256))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
