from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException, status
from app.repositories.user_repository import UserRepository
from app.repositories.teacher_repository import TeacherRepository
from app.core.security import verify_password
from app.core.jwt_handler import create_access_token, create_refresh_token, decode_refresh_token
from app.schemas import RegisterRequest, LoginRequest, TokenResponse

class AuthService:
    def __init__(self, db: AsyncSession):
        self.repo = UserRepository(db)
        self.teacher_repo = TeacherRepository(db)

    async def register(self, data: RegisterRequest) -> dict:
        existing = await self.repo.get_by_email(data.email)
        if existing:
            raise HTTPException(status_code=400, detail="Email already registered")
        user = await self.repo.create(data.email, data.password, data.role)
        if data.role == "teacher":
            await self.teacher_repo.create(user.user_id, {"name": data.name, "subjects": [], "skills": []})
        token_data = {"sub": str(user.user_id), "role": data.role}
        return {"user_id": str(user.user_id), "role": data.role,
                "access_token": create_access_token(token_data),
                "refresh_token": create_refresh_token(token_data), "token_type": "bearer"}

    async def login(self, data: LoginRequest) -> TokenResponse:
        user = await self.repo.get_by_email(data.email)
        if not user or not verify_password(data.password, user.password_hash):
            raise HTTPException(status_code=401, detail="Invalid credentials")
        if user.status.value == "suspended":
            raise HTTPException(status_code=403, detail="Account suspended")
        token_data = {"sub": str(user.user_id), "role": user.role.value}
        return TokenResponse(access_token=create_access_token(token_data),
                             refresh_token=create_refresh_token(token_data),
                             user_id=str(user.user_id), role=user.role.value)

    async def refresh(self, refresh_token: str) -> dict:
        try:
            payload = decode_refresh_token(refresh_token)
        except ValueError as e:
            raise HTTPException(status_code=401, detail=str(e))
        token_data = {"sub": payload["sub"], "role": payload["role"]}
        return {"access_token": create_access_token(token_data), "token_type": "bearer"}
