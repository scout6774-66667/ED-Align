from app.chat.websocket_manager import ws_manager

async def push_kpi_update(kpi: dict):
    await ws_manager.broadcast({"type": "kpi_update", "data": kpi})

async def push_heatmap_update(zone: dict):
    await ws_manager.broadcast({"type": "heatmap_update", "data": zone})
