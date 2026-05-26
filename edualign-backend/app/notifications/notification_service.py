"""
EduAlign Notification Service
──────────────────────────────
All notifications delivered via:
  1. WebSocket push  — real-time browser tab (primary)
  2. Persisted to DB — for notification bell / history
  3. EventBus emit   — triggers downstream side-effects

No Twilio, no SMS, no external APIs needed.
"""
import logging
from datetime import datetime, timezone
from app.chat.websocket_manager import ws_manager
from app.core.event_bus import bus

logger = logging.getLogger(__name__)

# Notification type constants
class NT:
    APPLICATION   = "application"
    SHORTLIST     = "shortlist"
    INTERVIEW     = "interview"
    OFFER         = "offer"
    HIRE          = "hire"
    ALLOCATION    = "allocation"
    SYSTEM        = "system"
    CHAT          = "chat"
    FORECAST      = "forecast"
    ALERT         = "alert"


async def push(
    user_id: str,
    title: str,
    message: str,
    notif_type: str = NT.SYSTEM,
    payload: dict = None,
    db=None,
):
    """
    Central notification dispatcher.
      - Persists to DB (if db session provided)
      - Pushes to user's WebSocket connection(s)
      - Emits to EventBus for downstream handlers
    """
    notif = {
        "type": notif_type,
        "title": title,
        "message": message,
        "payload": payload or {},
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "user_id": user_id,
    }

    # 1. Persist to DB via REST-style repo call
    if db is not None:
        try:
            from app.repositories.notification_repository import NotificationRepository
            repo = NotificationRepository(db)
            notif_row = await repo.create(user_id, title, message, notif_type)
            notif["notif_id"] = str(notif_row.notif_id)
        except Exception as e:
            logger.warning(f"DB persist failed for notification: {e}")

    # 2. WebSocket push — real-time delivery
    try:
        await ws_manager.send_to_user(user_id, {"event": "notification", "data": notif})
        logger.info(f"[NOTIF PUSH] {notif_type} → {user_id}: {title}")
    except Exception as e:
        logger.warning(f"WS push failed for {user_id}: {e}")

    # 3. Emit to EventBus
    await bus.emit(f"notification.{notif_type}", user_id=user_id, notif=notif)
    return notif


# ── Domain-specific helpers ───────────────────────────────────────

async def notify_application_received(teacher_id: str, school_name: str, subject: str, db=None):
    return await push(teacher_id, "Application Received",
                      f"Your application for {subject} at {school_name} was submitted successfully.",
                      NT.APPLICATION, {"school": school_name, "subject": subject}, db)


async def notify_shortlisted(teacher_id: str, school_name: str, db=None):
    return await push(teacher_id, "🎉 You've Been Shortlisted",
                      f"Congratulations! You've been shortlisted for a position at {school_name}.",
                      NT.SHORTLIST, {"school": school_name}, db)


async def notify_interview_scheduled(teacher_id: str, school_name: str,
                                      scheduled_at: str, mode: str, link: str = None, db=None):
    return await push(teacher_id, "Interview Scheduled",
                      f"Interview at {school_name} on {scheduled_at} ({mode})."
                      + (f" Join: {link}" if link else ""),
                      NT.INTERVIEW, {"school": school_name, "scheduled_at": scheduled_at,
                                      "mode": mode, "link": link}, db)


async def notify_offer_sent(teacher_id: str, school_name: str, role: str, db=None):
    return await push(teacher_id, "💼 Offer Received",
                      f"{school_name} has extended you an offer for {role}. Log in to accept.",
                      NT.OFFER, {"school": school_name, "role": role}, db)


async def notify_hired(teacher_id: str, school_name: str, db=None):
    return await push(teacher_id, "✅ Offer Accepted",
                      f"You are now officially placed at {school_name}. Welcome!",
                      NT.HIRE, {"school": school_name}, db)


async def notify_allocation(teacher_id: str, school_name: str, subject: str, db=None):
    return await push(teacher_id, "📚 New Allocation",
                      f"You have been allocated to teach {subject} at {school_name}.",
                      NT.ALLOCATION, {"school": school_name, "subject": subject}, db)


async def notify_forecast_alert(admin_id: str, region: str, shortage: int, db=None):
    return await push(admin_id, f"⚠️ Shortage Alert: {region}",
                      f"{region} is projected to face a shortage of {shortage} teachers in the next cycle.",
                      NT.FORECAST, {"region": region, "shortage": shortage}, db)


async def notify_chat_message(recipient_id: str, sender_name: str, preview: str, db=None):
    return await push(recipient_id, f"💬 Message from {sender_name}",
                      preview[:80], NT.CHAT, {"sender": sender_name}, db)
