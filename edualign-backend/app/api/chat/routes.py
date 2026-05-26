from fastapi import APIRouter, Depends, WebSocket, WebSocketDisconnect
from app.core.database import get_mongo
from app.chat.message_service import MessageService
from app.chat.websocket_manager import ws_manager
from app.schemas import MessageSend
from app.core.response_handler import success_response
from app.services.auth.jwt_service import get_current_user

router = APIRouter(prefix="/api/chat", tags=["chat"])

@router.post("/send")
async def send_message(data: MessageSend,
                       mongo=Depends(get_mongo),
                       user: dict = Depends(get_current_user)):
    # FIX: use authenticated user_id as sender, not receiver_id
    sender_id = user.get("user_id", "unknown")
    svc = MessageService(mongo)
    msg = await svc.send(sender_id, data.receiver_id, data.text, data.attachment_url)
    return success_response({**msg, "sent_at": str(msg["sent_at"])})

@router.get("/history/{user_a}/{user_b}")
async def get_history(user_a: str, user_b: str, limit: int = 50,
                      mongo=Depends(get_mongo)):
    svc = MessageService(mongo)
    msgs = await svc.get_history(user_a, user_b, limit)
    return success_response([{**m, "sent_at": str(m["sent_at"])} for m in msgs])

@router.websocket("/ws/{user_id}")
async def websocket_endpoint(websocket: WebSocket, user_id: str,
                              mongo=Depends(get_mongo)):
    await ws_manager.connect(user_id, websocket)
    svc = MessageService(mongo)
    try:
        while True:
            data = await websocket.receive_json()
            msg = await svc.send(user_id, data["receiver_id"], data["text"])
            await websocket.send_json({**msg, "sent_at": str(msg["sent_at"])})
    except WebSocketDisconnect:
        ws_manager.disconnect(user_id, websocket)
