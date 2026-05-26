from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.exceptions import RequestValidationError
from fastapi import HTTPException
from contextlib import asynccontextmanager
import os, logging

from app.core.database import (connect_mongo, close_mongo, connect_redis,
                                close_redis, connect_qdrant, Base, engine)
from app.core.exception_handler import (http_exception_handler,
                                         validation_exception_handler,
                                         generic_exception_handler)
from app.core.logging_manager import setup_logging
from app.core.response_handler import success_response
from app.config import settings

from app.api.auth.routes        import router as auth_router
from app.api.teacher.routes     import router as teacher_router
from app.api.school.routes      import router as school_router
from app.api.recruitment.routes import router as recruitment_router
from app.api.matching.routes    import router as matching_router
from app.api.analytics.routes   import router as analytics_router
from app.api.forecasting.routes import router as forecast_router
from app.api.allocation.routes  import router as allocation_router
from app.api.notifications.routes import router as notif_router
from app.api.chat.routes        import router as chat_router
from app.api.admin.routes       import router as admin_router

setup_logging()
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("EduAlign AI starting...")
    # Create tables (SQLite auto-creates file)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    await connect_mongo()
    await connect_redis()
    await connect_qdrant()
    # Ensure upload dir exists
    os.makedirs(settings.LOCAL_UPLOAD_DIR, exist_ok=True)
    logger.info(f"DB: {settings.DATABASE_URL}")
    logger.info("All services ready. Docs at http://localhost:8000/docs")
    yield
    await close_mongo()
    await close_redis()
    logger.info("EduAlign AI stopped.")

app = FastAPI(
    title="EduAlign AI",
    version="1.0.0",
    description="AI-powered Teacher Recruitment & Faculty Allocation Platform",
    lifespan=lifespan,
)

# ── CORS ─────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,   # Set ALLOWED_ORIGINS in .env
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Rate limiting ─────────────────────────────────────────────────
from app.middleware.rate_limit_middleware import RateLimitMiddleware
from app.core.database import get_redis
app.add_middleware(RateLimitMiddleware, redis_client=get_redis())

# ── Exception handlers ────────────────────────────────────────────
app.add_exception_handler(HTTPException, http_exception_handler)
app.add_exception_handler(RequestValidationError, validation_exception_handler)
app.add_exception_handler(Exception, generic_exception_handler)

# ── Serve uploaded files ──────────────────────────────────────────
os.makedirs(settings.LOCAL_UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.LOCAL_UPLOAD_DIR), name="uploads")

# ── Routers ───────────────────────────────────────────────────────
for r in [auth_router, teacher_router, school_router, recruitment_router,
          matching_router, analytics_router, forecast_router,
          allocation_router, notif_router, chat_router, admin_router]:
    app.include_router(r)

# ── Health ────────────────────────────────────────────────────────
@app.get("/")
async def root():
    return success_response({
        "name": "EduAlign AI API", "version": "1.0.0", "status": "running",
        "docs": "/docs", "db": settings.DB_TYPE,
    })

@app.get("/health")
async def health():
    return success_response({"status": "healthy", "db": settings.DB_TYPE,
                              "mongo": settings.MONGO_ENABLED, "redis": settings.REDIS_ENABLED})
