import httpx, logging
logger = logging.getLogger(__name__)

KNOWN_INSTITUTIONS = {
    "national board of education": True,
    "university grants commission": True,
    "ncte": True,
    "cbse": True,
    "iit": True,
    "delhi university": True,
}

class InstitutionVerificationService:
    async def verify(self, institution_name: str) -> dict:
        name_lower = institution_name.lower().strip()
        for known, valid in KNOWN_INSTITUTIONS.items():
            if known in name_lower:
                return {"verified": True, "source": "internal_db", "institution": institution_name}
        return {"verified": False, "source": "not_found", "institution": institution_name}
