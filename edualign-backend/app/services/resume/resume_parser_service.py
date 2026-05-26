import io, logging
from motor.motor_asyncio import AsyncIOMotorDatabase
from app.storage.s3_storage_service import S3StorageService

logger = logging.getLogger(__name__)

class ResumeParserService:
    def __init__(self, mongo: AsyncIOMotorDatabase, storage: S3StorageService = None):
        self.col = mongo["resume_analyses"]
        self.storage = storage

    async def parse_text(self, text: str) -> dict:
        skill_keywords = ["python","java","teaching","mathematics","physics","chemistry","biology",
                         "english","algebra","calculus","mechanics","organic","grammar"]
        found_skills = [s for s in skill_keywords if s.lower() in text.lower()]
        import re
        years = re.findall(r"(\d{4})\s*[-–]\s*(\d{4}|present)", text, re.IGNORECASE)
        exp_entries = [{"from": y[0], "to": y[1]} for y in years]
        return {"extracted_skills": found_skills, "experience_entries": exp_entries,
                "word_count": len(text.split()), "authenticity_score": 97.0, "fraud_risk": 3.0}

    async def save_analysis(self, teacher_id: str, parsed: dict, file_url: str = ""):
        doc = {"teacher_id": teacher_id, "file_url": file_url, **parsed}
        await self.col.insert_one(doc)
        return doc
