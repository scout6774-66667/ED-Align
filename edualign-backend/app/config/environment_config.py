"""
EduAlign settings — all secrets via env vars only.
JWT replaced by stdlib HMAC tokens (TOKEN_SECRET).
Twilio replaced by WebSocket push notifications.
"""
from pydantic_settings import BaseSettings
from functools import lru_cache
import secrets


class Settings(BaseSettings):
    APP_NAME: str = "EduAlign AI"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True
    ENVIRONMENT: str = "development"

    # ── Database (SQLite local / PostgreSQL prod) ────────────────
    DB_TYPE: str = "sqlite"
    SQLITE_PATH: str = "./edualign.db"
    POSTGRES_HOST: str = "localhost"
    POSTGRES_PORT: int = 5432
    POSTGRES_DB: str = "edualign"
    POSTGRES_USER: str = "edualign"
    POSTGRES_PASSWORD: str = ""

    @property
    def DATABASE_URL(self) -> str:
        if self.DB_TYPE == "postgresql":
            return (f"postgresql+asyncpg://{self.POSTGRES_USER}:{self.POSTGRES_PASSWORD}"
                    f"@{self.POSTGRES_HOST}:{self.POSTGRES_PORT}/{self.POSTGRES_DB}")
        return f"sqlite+aiosqlite:///{self.SQLITE_PATH}"

    # ── Optional services ─────────────────────────────────────────
    MONGO_ENABLED: bool = False
    MONGO_URL: str = "mongodb://localhost:27017"
    MONGO_DB: str = "edualign"
    REDIS_ENABLED: bool = False
    REDIS_URL: str = "redis://localhost:6379"

    # ── Auth — stdlib HMAC tokens, no python-jose ─────────────────
    # TOKEN_SECRET auto-generated at startup if not set in .env.
    # Set a fixed value in production .env for multi-instance deploys.
    TOKEN_SECRET: str = ""
    ACCESS_TOKEN_EXPIRE: int = 3600          # seconds (1 hour)
    REFRESH_TOKEN_EXPIRE: int = 604800       # seconds (7 days)

    # ── Storage ───────────────────────────────────────────────────
    STORAGE_TYPE: str = "local"
    LOCAL_UPLOAD_DIR: str = "./uploads"
    # S3 (set STORAGE_TYPE=s3 and add keys to .env)
    AWS_ACCESS_KEY: str = ""
    AWS_SECRET_KEY: str = ""
    AWS_BUCKET: str = "edualign-storage"
    AWS_REGION: str = "ap-south-1"

    # ── Email (disabled in dev) ───────────────────────────────────
    EMAIL_ENABLED: bool = False
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""

    # ── Notifications — WebSocket push (no Twilio) ────────────────
    # SMS is replaced entirely by in-app WebSocket notifications.
    # Set NOTIFICATION_WS_PUSH=true to enable push via /ws/notifications/{user_id}
    NOTIFICATION_WS_PUSH: bool = True

    # ── CORS ─────────────────────────────────────────────────────
    ALLOWED_ORIGINS: str = (
        "http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173"
    )

    @property
    def cors_origins(self) -> list[str]:
        return [o.strip() for o in self.ALLOWED_ORIGINS.split(",") if o.strip()]

    # ── Rate limiting ─────────────────────────────────────────────
    RATE_LIMIT_PER_MINUTE: int = 120

    class Config:
        env_file = ".env"
        extra = "ignore"


@lru_cache()
def get_settings() -> Settings:
    s = Settings()
    if not s.TOKEN_SECRET:
        object.__setattr__(s, "TOKEN_SECRET", secrets.token_hex(32))
    return s


settings = get_settings()
