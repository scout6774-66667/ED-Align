from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.services.auth.auth_service import AuthService
from app.schemas import RegisterRequest, LoginRequest, RefreshRequest
from app.core.response_handler import success_response

router = APIRouter(prefix="/api/auth", tags=["auth"])

@router.post("/register")
async def register(data: RegisterRequest, db: AsyncSession = Depends(get_db)):
    svc = AuthService(db)
    result = await svc.register(data)
    return success_response(result, "Registered successfully")

@router.post("/login")
async def login(data: LoginRequest, db: AsyncSession = Depends(get_db)):
    svc = AuthService(db)
    token = await svc.login(data)
    return success_response(token.model_dump(), "Login successful")

@router.post("/refresh-token")
async def refresh(data: RefreshRequest, db: AsyncSession = Depends(get_db)):
    svc = AuthService(db)
    result = await svc.refresh(data.refresh_token)
    return success_response(result)

@router.post("/logout")
async def logout():
    return success_response(message="Logged out")
