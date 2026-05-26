"""
Compatibility shim — delegates to token_handler (no python-jose).
"""
from app.core.token_handler import (
    create_access_token,
    create_refresh_token,
    decode_token,
    decode_refresh_token,
)

__all__ = ["create_access_token", "create_refresh_token", "decode_token", "decode_refresh_token"]
