from fastapi import WebSocket
from typing import Dict, List
import json, logging
logger = logging.getLogger(__name__)


class WebSocketManager:
    def __init__(self):
        self.active: Dict[str, List[WebSocket]] = {}

    async def connect(self, user_id: str, ws: WebSocket):
        await ws.accept()
        self.active.setdefault(user_id, []).append(ws)
        logger.info(f"WS connected: {user_id} | total sockets: {self._total()}")

    def disconnect(self, user_id: str, ws: WebSocket):
        if user_id in self.active:
            self.active[user_id] = [w for w in self.active[user_id] if w is not ws]
            if not self.active[user_id]:
                del self.active[user_id]
        logger.info(f"WS disconnected: {user_id}")

    async def send_to_user(self, user_id: str, data: dict):
        """Send to all sockets for user_id; prune dead sockets automatically."""
        dead: list[WebSocket] = []
        for ws in list(self.active.get(user_id, [])):
            try:
                await ws.send_text(json.dumps(data))
            except Exception as e:
                logger.warning(f"WS send failed for {user_id}: {e} — marking dead")
                dead.append(ws)
        # Prune dead sockets
        for ws in dead:
            self.disconnect(user_id, ws)

    async def broadcast(self, data: dict, exclude_user: str | None = None):
        """Broadcast to all connected users; prune dead sockets."""
        dead: list[tuple[str, WebSocket]] = []
        for uid, sockets in list(self.active.items()):
            if uid == exclude_user:
                continue
            for ws in list(sockets):
                try:
                    await ws.send_text(json.dumps(data))
                except Exception:
                    dead.append((uid, ws))
        for uid, ws in dead:
            self.disconnect(uid, ws)

    def get_connected_users(self) -> list[str]:
        return list(self.active.keys())

    def is_connected(self, user_id: str) -> bool:
        return user_id in self.active and len(self.active[user_id]) > 0

    def _total(self) -> int:
        return sum(len(v) for v in self.active.values())


ws_manager = WebSocketManager()
