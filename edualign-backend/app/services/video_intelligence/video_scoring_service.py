from motor.motor_asyncio import AsyncIOMotorDatabase

class VideoScoringService:
    def __init__(self, mongo: AsyncIOMotorDatabase):
        self.col = mongo["video_analyses"]

    def compute_score(self, speech: dict, cv: dict) -> dict:
        clarity = speech.get("clarity_score", 85)
        engagement = cv.get("engagement_score", 87)
        confidence = cv.get("confidence_score", 88)
        pacing = cv.get("pacing_score", 85)
        overall = round((clarity * 0.3 + engagement * 0.3 + confidence * 0.2 + pacing * 0.2), 2)
        return {"clarity": clarity, "engagement": engagement, "confidence": confidence,
                "pacing": pacing, "overall": overall}

    async def save(self, teacher_id: str, scores: dict, transcript: str = ""):
        doc = {"teacher_id": teacher_id, "scores": scores, "transcript": transcript}
        await self.col.insert_one(doc)
        return doc

    async def get_analysis(self, teacher_id: str) -> dict | None:
        return await self.col.find_one({"teacher_id": teacher_id}, {"_id": 0})
