from sqlalchemy import Column, String, Integer, Float, DateTime, ForeignKey, JSON, Boolean
from sqlalchemy import String as _Str
from sqlalchemy.sql import func
import uuid
from app.core.database import Base

class AllocationRecord(Base):
    __tablename__ = "allocations"
    allocation_id = Column(_Str(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    teacher_id = Column(_Str(36), ForeignKey("teacher_profiles.teacher_id"))
    school_ids = Column(JSON, default=list)
    weekly_hours = Column(Integer, default=0)
    load_percentage = Column(Float, default=0.0)
    is_backup = Column(Boolean, default=False)
    is_rural = Column(Boolean, default=False)
    effective_from = Column(DateTime(timezone=True))
    effective_to = Column(DateTime(timezone=True))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
