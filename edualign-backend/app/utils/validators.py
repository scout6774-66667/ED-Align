import re

def validate_email(email: str) -> bool:
    return bool(re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", email))

def validate_phone(phone: str) -> bool:
    return bool(re.match(r"^[6-9]\d{9}$", phone.replace("+91","").replace(" ","")))

def validate_tts_score(score: float) -> bool:
    return 0.0 <= score <= 100.0

def sanitize_text(text: str) -> str:
    return text.strip()[:10000]
