from sqlalchemy import Column, String, Boolean, DateTime, ForeignKey, Enum as SAEnum
from sqlalchemy import String as _Str
from sqlalchemy.sql import func
import uuid, enum
from app.core.database import Base

class NotifType(str, enum.Enum):
    email = "email"
    sms = "sms"
    push = "push"
    whatsapp = "whatsapp"

class NotifStatus(str, enum.Enum):
    pending = "pending"
    sent = "sent"
    failed = "failed"

class Notification(Base):
    __tablename__ = "notifications"
    notif_id = Column(_Str(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(_Str(36), ForeignKey("users.user_id"))
    title = Column(String(255))
    message = Column(String(1000))
    notif_type = Column(SAEnum(NotifType), default=NotifType.push)
    status = Column(SAEnum(NotifStatus), default=NotifStatus.pending)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
