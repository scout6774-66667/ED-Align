from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.teacher_repository import TeacherRepository

class RuralPriorityService:
    def __init__(self, db: AsyncSession):
        self.repo = TeacherRepository(db)

    async def get_rural_teachers(self) -> list:
        teachers = await self.repo.list_verified()
        return [t for t in teachers if t.is_rural_priority]

    def compute_incentive(self, zone_severity: int) -> dict:
        base = 3000
        bonus = zone_severity * 1000
        return {"monthly_allowance": base + bonus, "severity": zone_severity,
                "description": f"Rural allowance for severity-{zone_severity} zone"}
