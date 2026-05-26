from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.tts_model import TTSScore
from app.models.teacher_model import TeacherProfile
from app.repositories.teacher_repository import TeacherRepository
from uuid import UUID
import logging

logger = logging.getLogger(__name__)

TTS_WEIGHTS = {"expertise": 0.35, "teaching_quality": 0.25, "feedback": 0.20, "reliability": 0.20}

class TTSService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.repo = TeacherRepository(db)

    def compute(self, expertise: float, teaching_quality: float, feedback: float, reliability: float) -> dict:
        total = (TTS_WEIGHTS["expertise"] * expertise +
                 TTS_WEIGHTS["teaching_quality"] * teaching_quality +
                 TTS_WEIGHTS["feedback"] * feedback +
                 TTS_WEIGHTS["reliability"] * reliability)
        return {"total": round(total, 2), "expertise": expertise, "teaching_quality": teaching_quality,
                "feedback": feedback, "reliability": reliability}

    async def recalculate(self, teacher_id: UUID) -> dict:
        teacher = await self.repo.get_by_id(teacher_id)
        if not teacher:
            raise ValueError("Teacher not found")
        expertise = teacher.expertise_level or 85.0
        teaching_quality = 88.0
        feedback = 87.0
        reliability = 90.0
        result = self.compute(expertise, teaching_quality, feedback, reliability)
        score_rec = TTSScore(teacher_id=teacher_id, total_score=result["total"],
                             expertise_score=result["expertise"], teaching_quality_score=result["teaching_quality"],
                             feedback_score=result["feedback"], reliability_score=result["reliability"],
                             breakdown=result)
        self.db.add(score_rec)
        await self.repo.update_tts(teacher_id, result["total"])
        return result

    async def get_score(self, teacher_id: UUID) -> TTSScore | None:
        r = await self.db.execute(select(TTSScore).where(TTSScore.teacher_id == teacher_id).order_by(TTSScore.computed_at.desc()).limit(1))
        return r.scalar_one_or_none()

    async def get_history(self, teacher_id: UUID) -> list:
        r = await self.db.execute(select(TTSScore).where(TTSScore.teacher_id == teacher_id).order_by(TTSScore.computed_at.desc()).limit(10))
        return r.scalars().all()
