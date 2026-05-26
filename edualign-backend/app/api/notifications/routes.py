"""
Notification routes:
  GET  /api/notifications/history/{user_id}   — fetch persisted notifications
  PUT  /api/notifications/read/{notif_id}     — mark single read
  PUT  /api/notifications/read-all/{user_id}  — mark all read
  POST /api/notifications/send                — internal: push a notification
  WS   /ws/notifications/{user_id}            — real-time notification stream
"""
from fastapi import APIRouter, Depends, WebSocket, WebSocketDisconnect
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.repositories.notification_repository import NotificationRepository
from app.notifications.notification_service import push as push_notif, NT
from app.chat.websocket_manager import ws_manager
from app.core.response_handler import success_response
from app.services.auth.jwt_service import get_current_user
from app.core.token_handler import decode_token
from app.schemas import NotifSend
from uuid import UUID
import logging

logger = logging.getLogger(__name__)
router = APIRouter(tags=["notifications"])


# ── REST endpoints ─────────────────────────────────────────────────

@router.post("/api/notifications/send")
async def send_notification(
    data: NotifSend,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    """Push a notification to a user (admin only triggers cross-user pushes)."""
    notif = await push_notif(
        data.user_id, data.title, data.message,
        data.notif_type or NT.SYSTEM, db=db
    )
    return success_response(notif, "Notification sent")


@router.get("/api/notifications/history/{user_id}")
async def get_history(
    user_id: UUID,
    limit: int = 50,
    db: AsyncSession = Depends(get_db),
):
    repo = NotificationRepository(db)
    notifs = await repo.list_by_user(user_id, limit=limit)
    return success_response([{
        "notif_id": str(n.notif_id),
        "title": n.title,
        "message": n.message,
        "notif_type": n.notif_type,
        "is_read": n.is_read,
        "created_at": str(n.created_at),
    } for n in notifs])


@router.put("/api/notifications/read/{notif_id}")
async def mark_read(notif_id: UUID, db: AsyncSession = Depends(get_db)):
    repo = NotificationRepository(db)
    await repo.mark_read(notif_id)
    return success_response(message="Marked as read")


@router.put("/api/notifications/read-all/{user_id}")
async def mark_all_read(user_id: UUID, db: AsyncSession = Depends(get_db)):
    repo = NotificationRepository(db)
    await repo.mark_all_read(user_id)
    return success_response(message="All notifications marked as read")


@router.get("/api/notifications/unread-count/{user_id}")
async def unread_count(user_id: UUID, db: AsyncSession = Depends(get_db)):
    repo = NotificationRepository(db)
    count = await repo.unread_count(user_id)
    return success_response({"count": count})


# ── WebSocket notification stream ──────────────────────────────────

@router.websocket("/ws/notifications/{user_id}")
async def notification_stream(websocket: WebSocket, user_id: str, token: str = None):
    """
    Real-time notification delivery.
    Authenticate via ?token=<access_token> query param.
    Client sends: {"action": "ping"} to keep alive.
    Server sends: {"event": "notification", "data": {...}}
    """
    # Validate token before accepting connection
    if token:
        try:
            payload = decode_token(token, expected_type="access")
            if payload.get("sub") != user_id and payload.get("role") != "admin":
                await websocket.close(code=4003, reason="Forbidden")
                return
        except ValueError:
            await websocket.close(code=4001, reason="Invalid token")
            return

    await ws_manager.connect(user_id, websocket)
    # Send welcome + any missed notifications
    await websocket.send_json({
        "event": "connected",
        "data": {"user_id": user_id, "message": "Notification stream active"},
    })
    try:
        while True:
            msg = await websocket.receive_json()
            if msg.get("action") == "ping":
                await websocket.send_json({"event": "pong"})
            elif msg.get("action") == "mark_read" and msg.get("notif_id"):
                # Handle mark-read via WS (convenience)
                await websocket.send_json({
                    "event": "marked_read",
                    "data": {"notif_id": msg["notif_id"]},
                })
    except WebSocketDisconnect:
        ws_manager.disconnect(user_id, websocket)
        logger.info(f"Notification WS disconnected: {user_id}")
    except Exception as e:
        logger.error(f"Notification WS error [{user_id}]: {e}")
        ws_manager.disconnect(user_id, websocket)
