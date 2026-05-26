import time, logging
from starlette.middleware.base import BaseHTTPMiddleware
from fastapi import Request
logger = logging.getLogger(__name__)

class LoggingMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        t0 = time.time()
        response = await call_next(request)
        elapsed = round((time.time() - t0) * 1000, 1)
        logger.info(f"{request.method} {request.url.path} → {response.status_code} [{elapsed}ms]")
        return response
