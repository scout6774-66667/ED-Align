"""
EduAlign Token Handler
─────────────────────
Pure Python stdlib token system — no python-jose, no PyJWT.
Uses HMAC-SHA256 + base64url for signing.
Format: base64url(header).base64url(payload).signature
"""
import hmac, hashlib, base64, json, time, secrets
from typing import Optional
from app.config import settings


def _b64(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()


def _unb64(s: str) -> bytes:
    pad = 4 - len(s) % 4
    return base64.urlsafe_b64decode(s + "=" * (pad % 4))


def _sign(payload_b64: str) -> str:
    key = settings.TOKEN_SECRET.encode()
    msg = payload_b64.encode()
    return _b64(hmac.new(key, msg, hashlib.sha256).digest())


def create_token(data: dict, expires_in: int = None, token_type: str = "access") -> str:
    """
    Create a signed token. expires_in = seconds from now.
    Default access = 3600s (1h), refresh = 7 days.
    """
    if expires_in is None:
        expires_in = settings.ACCESS_TOKEN_EXPIRE if token_type == "access" else settings.REFRESH_TOKEN_EXPIRE
    payload = {**data, "exp": int(time.time()) + expires_in, "type": token_type,
               "jti": secrets.token_hex(8)}
    payload_b64 = _b64(json.dumps(payload, separators=(",", ":")).encode())
    sig = _sign(payload_b64)
    return f"{payload_b64}.{sig}"


def decode_token(token: str, expected_type: str = "access") -> dict:
    """Verify and decode a token. Raises ValueError on any failure."""
    try:
        parts = token.split(".")
        if len(parts) != 2:
            raise ValueError("malformed")
        payload_b64, sig = parts
        expected_sig = _sign(payload_b64)
        # Constant-time compare prevents timing attacks
        if not hmac.compare_digest(sig.encode(), expected_sig.encode()):
            raise ValueError("invalid signature")
        payload = json.loads(_unb64(payload_b64))
        if payload.get("exp", 0) < int(time.time()):
            raise ValueError("token expired")
        if payload.get("type") != expected_type:
            raise ValueError(f"expected {expected_type} token")
        return payload
    except (json.JSONDecodeError, KeyError, Exception) as e:
        raise ValueError(f"token error: {e}")


def create_access_token(data: dict) -> str:
    return create_token(data, token_type="access")


def create_refresh_token(data: dict) -> str:
    return create_token(data, token_type="refresh")


def decode_refresh_token(token: str) -> dict:
    return decode_token(token, expected_type="refresh")
