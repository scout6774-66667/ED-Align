from sqlalchemy import Column, String, DateTime, JSON, ForeignKey
from sqlalchemy import String as _Str
from sqlalchemy.sql import func
import uuid
from app.core.database import Base

class AuditLog(Base):
    __tablename__ = "audit_logs"
    log_id = Column(_Str(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(_Str(36), ForeignKey("users.user_id"), nullable=True)
    action = Column(String(100), nullable=False)
    resource = Column(String(100))
    resource_id = Column(String(100))
    ip_address = Column(String(50))
    extra_data = Column(JSON, default=dict)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
