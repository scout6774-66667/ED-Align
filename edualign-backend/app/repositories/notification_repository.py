from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update, func
from app.models.notification_model import Notification
from uuid import UUID


class NotificationRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(self, user_id: str, title: str, message: str, notif_type: str = "system") -> Notification:
        n = Notification(user_id=str(user_id), title=title, message=message, notif_type=notif_type)
        self.db.add(n)
        await self.db.flush()
        return n

    async def list_by_user(self, user_id: UUID, limit: int = 50) -> list[Notification]:
        r = await self.db.execute(
            select(Notification)
            .where(Notification.user_id == str(user_id))
            .order_by(Notification.created_at.desc())
            .limit(limit)
        )
        return list(r.scalars().all())

    async def mark_read(self, notif_id: UUID):
        await self.db.execute(
            update(Notification)
            .where(Notification.notif_id == str(notif_id))
            .values(is_read=True)
        )

    async def mark_all_read(self, user_id: UUID):
        await self.db.execute(
            update(Notification)
            .where(Notification.user_id == str(user_id), Notification.is_read == False)
            .values(is_read=True)
        )

    async def unread_count(self, user_id: UUID) -> int:
        r = await self.db.execute(
            select(func.count()).where(
                Notification.user_id == str(user_id),
                Notification.is_read == False,
            )
        )
        return r.scalar_one()
