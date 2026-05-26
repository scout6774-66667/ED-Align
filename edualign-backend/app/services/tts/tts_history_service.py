from sqlalchemy.ext.asyncio import AsyncSession
from .tts_service import TTSService

class TTSHistoryService:
    def __init__(self, db: AsyncSession):
        self.svc = TTSService(db)

    async def get_trend(self, teacher_id, periods: int = 5):
        history = await self.svc.get_history(teacher_id)
        return [{"score": h.total_score, "date": str(h.computed_at)} for h in history[:periods]]
