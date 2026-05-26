import hashlib, logging
logger = logging.getLogger(__name__)

class CertFraudDetectionService:
    def __init__(self, mongo):
        self.col = mongo["cert_hashes"]

    async def check_duplicate(self, file_bytes: bytes, teacher_id: str) -> dict:
        file_hash = hashlib.sha256(file_bytes).hexdigest()
        existing = await self.col.find_one({"hash": file_hash})
        if existing and existing["teacher_id"] != teacher_id:
            return {"is_duplicate": True, "hash": file_hash, "original_owner": existing["teacher_id"]}
        await self.col.update_one({"hash": file_hash}, {"$set": {"hash": file_hash, "teacher_id": teacher_id}}, upsert=True)
        return {"is_duplicate": False, "hash": file_hash}

    def compute_authenticity_score(self, ocr_text: str, parsed: dict) -> float:
        score = 100.0
        if not parsed.get("registration_no"): score -= 20
        if not parsed.get("issue_year"): score -= 15
        if len(ocr_text) < 50: score -= 30
        return max(score, 0.0)
