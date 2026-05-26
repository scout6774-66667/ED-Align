from sqlalchemy import Column, String, Integer, Boolean, DateTime, JSON, Enum as SAEnum
from sqlalchemy import String as _Str
from sqlalchemy.sql import func
import uuid, enum
from app.core.database import Base

class SchoolType(str, enum.Enum):
    school = "school"
    college = "college"
    rural = "rural"

class School(Base):
    __tablename__ = "schools"
    school_id = Column(_Str(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String(255), nullable=False)
    location = Column(String(255))
    state = Column(String(100))
    school_type = Column(SAEnum(SchoolType), default=SchoolType.school)
    is_rural = Column(Boolean, default=False)
    active_teachers = Column(Integer, default=0)
    teacher_shortage = Column(Integer, default=0)
    required_subjects = Column(JSON, default=list)
    contact_email = Column(String(255))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
