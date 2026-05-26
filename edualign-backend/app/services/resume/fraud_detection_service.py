import re
from typing import Tuple

SUSPICIOUS_PATTERNS = ["lorem ipsum","sample resume","template","xyz company","abc school"]

def check_fraud(text: str, parsed: dict) -> Tuple[float, list]:
    risk_score = 0.0
    flags = []
    text_lower = text.lower()
    for pat in SUSPICIOUS_PATTERNS:
        if pat in text_lower:
            risk_score += 20.0
            flags.append(f"Suspicious pattern: {pat}")
    skills = parsed.get("extracted_skills", [])
    if len(skills) > 30:
        risk_score += 15.0
        flags.append("Unusually high skill count")
    exp = parsed.get("experience_entries", [])
    if len(exp) > 8:
        risk_score += 10.0
        flags.append("Suspicious experience count")
    return min(risk_score, 100.0), flags
