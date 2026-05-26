from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update
from app.models.user_model import User
from app.core.security import hash_password
from typing import Union
from uuid import UUID

class UserRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(self, email: str, password: str, role: str) -> User:
        user = User(email=email, password_hash=hash_password(password), role=role)
        self.db.add(user)
        await self.db.flush()
        return user

    async def get_by_email(self, email: str) -> User | None:
        r = await self.db.execute(select(User).where(User.email == email))
        return r.scalar_one_or_none()

    async def get_by_id(self, user_id: UUID) -> User | None:
        r = await self.db.execute(select(User).where(User.user_id == user_id))
        return r.scalar_one_or_none()

    async def verify(self, user_id: UUID):
        await self.db.execute(update(User).where(User.user_id == user_id).values(is_verified=True))
