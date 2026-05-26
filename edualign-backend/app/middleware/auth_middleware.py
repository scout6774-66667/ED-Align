from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse
from app.core.jwt_handler import decode_token

PUBLIC_PATHS = {"/api/auth/login", "/api/auth/register", "/docs", "/openapi.json", "/health", "/"}

class AuthMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        if request.url.path in PUBLIC_PATHS or request.url.path.startswith("/ws"):
            return await call_next(request)
        auth = request.headers.get("Authorization", "")
        if not auth.startswith("Bearer "):
            return JSONResponse({"success": False, "error": "Missing token"}, status_code=401)
        try:
            payload = decode_token(auth.split(" ", 1)[1])
            request.state.user = payload
        except ValueError:
            return JSONResponse({"success": False, "error": "Invalid token"}, status_code=401)
        return await call_next(request)
