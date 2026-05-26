from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import update, select
from app.models.certificate_model import Certificate, CertStatus
from uuid import UUID

class VerificationStatusService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def set_verified(self, cert_id: UUID):
        await self.db.execute(update(Certificate).where(Certificate.cert_id == cert_id).values(status=CertStatus.verified))

    async def set_suspicious(self, cert_id: UUID):
        await self.db.execute(update(Certificate).where(Certificate.cert_id == cert_id).values(status=CertStatus.suspicious))

    async def get_history(self, teacher_id: UUID) -> list:
        r = await self.db.execute(select(Certificate).where(Certificate.teacher_id == teacher_id))
        return r.scalars().all()
