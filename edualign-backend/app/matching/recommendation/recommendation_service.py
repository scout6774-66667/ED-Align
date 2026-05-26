from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.teacher_repository import TeacherRepository
from app.matching.semantic_matching.ranking_service import RankingService

class RecommendationService:
    def __init__(self, db: AsyncSession):
        self.repo = TeacherRepository(db)
        self.ranker = RankingService()

    async def get_recommendations(self, subject: str = "", mode: str = "", rural_only: bool = False, limit: int = 10) -> list:
        teachers = await self.repo.list_verified()
        if subject:
            teachers = [t for t in teachers if any(subject.lower() in s.lower() for s in (t.subjects or []))]
        if mode:
            teachers = [t for t in teachers if t.teaching_mode == mode]
        if rural_only:
            teachers = [t for t in teachers if t.is_rural_priority]
        tts_map = {str(t.teacher_id): t.tts_score for t in teachers}
        ranked = self.ranker.rank(teachers, tts_map)
        return [self.ranker.build_match_result(t, tts_map.get(str(t.teacher_id), 0)) for t in ranked[:limit]]
