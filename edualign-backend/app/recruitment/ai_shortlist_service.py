from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.teacher_repository import TeacherRepository

class AIShortlistService:
    def __init__(self, db: AsyncSession):
        self.repo = TeacherRepository(db)

    async def shortlist(self, subject: str, top_n: int = 5) -> list:
        teachers = await self.repo.list_verified()
        filtered = [t for t in teachers if any(subject.lower() in s.lower() for s in (t.subjects or []))]
        ranked = sorted(filtered, key=lambda t: t.tts_score or 0, reverse=True)
        return [{
            "teacher_id": str(t.teacher_id), "name": t.name,
            "tts_score": t.tts_score, "reason": f"Top {subject} teacher by TTS",
            "rank": i + 1
        } for i, t in enumerate(ranked[:top_n])]
