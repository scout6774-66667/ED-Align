from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException
from app.repositories.recruitment_repository import RecruitmentRepository
from app.schemas import ApplicationCreate
from uuid import UUID

class RecruitmentService:
    def __init__(self, db: AsyncSession):
        self.repo = RecruitmentRepository(db)

    async def create_application(self, data: ApplicationCreate, match_score: float = 0.0):
        return await self.repo.create(data.teacher_id, data.school_id, data.subject, match_score)

    async def get_status(self, app_id: UUID):
        app = await self.repo.get_by_id(app_id)
        if not app: raise HTTPException(404, "Application not found")
        return app

    async def advance_stage(self, app_id: UUID):
        return await self.repo.advance(app_id)

    async def get_pipeline(self) -> dict:
        all_apps = await self.repo.list_all()
        pipeline = {}
        for app in all_apps:
            status = app.status.value if hasattr(app.status, "value") else str(app.status)
            pipeline.setdefault(status, []).append(app)
        return pipeline

    async def ai_shortlist(self, school_id: UUID, threshold: float = 80.0) -> list:
        apps = await self.repo.list_all()
        school_apps = [a for a in apps if str(a.school_id) == str(school_id)]
        return [a for a in school_apps if a.match_score >= threshold]
