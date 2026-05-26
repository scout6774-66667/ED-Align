from app.chat.websocket_manager import ws_manager

async def push_pipeline_update(user_id: str, app_id: str, new_status: str):
    await ws_manager.send_to_user(user_id, {"type": "pipeline_update",
                                              "data": {"app_id": app_id, "status": new_status}})
