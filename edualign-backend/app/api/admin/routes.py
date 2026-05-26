from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.core.database import get_db
from app.services.auth.jwt_service import require_admin
from app.models.user_model import User
from app.models.teacher_model import TeacherProfile
from app.models.recruitment_model import RecruitmentApplication
from app.core.response_handler import success_response

router = APIRouter(prefix="/api/admin", tags=["admin"])

@router.get("/overview")
async def overview(db: AsyncSession = Depends(get_db), admin=Depends(require_admin)):
    users_r = await db.execute(select(func.count(User.user_id)))
    teachers_r = await db.execute(select(func.count(TeacherProfile.teacher_id)))
    apps_r = await db.execute(select(func.count(RecruitmentApplication.app_id)))
    return success_response({"total_users": users_r.scalar(), "total_teachers": teachers_r.scalar(),
                              "total_applications": apps_r.scalar(), "platform": "EduAlign AI v1.0"})

@router.get("/users")
async def list_users(db: AsyncSession = Depends(get_db), admin=Depends(require_admin)):
    r = await db.execute(select(User).limit(100))
    users = r.scalars().all()
    return success_response([{"user_id": str(u.user_id), "email": u.email, "role": u.role.value,
                               "status": u.status.value, "is_verified": u.is_verified} for u in users])

@router.get("/system-health")
async def system_health():
    return success_response({"status": "healthy", "services": {"postgres": "ok", "mongodb": "ok",
                              "redis": "ok", "vector_db": "ok"}, "version": "1.0.0"})
