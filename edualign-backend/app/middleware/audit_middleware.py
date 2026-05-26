import logging
from starlette.middleware.base import BaseHTTPMiddleware
from fastapi import Request
logger = logging.getLogger(__name__)

class AuditMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        if request.method in ("POST","PUT","DELETE","PATCH"):
            user = getattr(request.state, "user", {})
            logger.info(f"AUDIT | user={user.get('sub','anon')} | {request.method} {request.url.path} | {response.status_code}")
        return response
