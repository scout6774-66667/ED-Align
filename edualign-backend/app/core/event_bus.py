import asyncio, logging
from typing import Callable, Dict, List
logger = logging.getLogger(__name__)

class EventBus:
    def __init__(self):
        self._handlers: Dict[str, List[Callable]] = {}

    def on(self, event: str):
        def decorator(fn: Callable):
            self._handlers.setdefault(event, []).append(fn)
            return fn
        return decorator

    async def emit(self, event: str, **kwargs):
        handlers = self._handlers.get(event, [])
        logger.debug(f"EVENT {event} → {len(handlers)} handlers")
        for h in handlers:
            try:
                if asyncio.iscoroutinefunction(h):
                    await h(**kwargs)
                else:
                    h(**kwargs)
            except Exception as e:
                logger.error(f"Event handler error [{event}]: {e}")

bus = EventBus()
