"""
Password hashing with passlib bcrypt — no JWT dependency here.
Tokens are handled by app.core.token_handler.
"""
from passlib.context import CryptContext
from app.core.token_handler import (
    create_access_token, create_refresh_token, decode_token, decode_refresh_token
)

pwd_ctx = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(password: str) -> str:
    return pwd_ctx.hash(password)


def verify_password(plain: str, hashed: str) -> bool:
    return pwd_ctx.verify(plain, hashed)
