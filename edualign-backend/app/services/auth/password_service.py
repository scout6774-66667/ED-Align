import secrets, string
from app.core.security import hash_password, verify_password

def generate_otp(length: int = 6) -> str:
    return ''.join(secrets.choice(string.digits) for _ in range(length))

def generate_temp_password(length: int = 12) -> str:
    chars = string.ascii_letters + string.digits + "!@#$"
    return ''.join(secrets.choice(chars) for _ in range(length))

def validate_password_strength(password: str) -> bool:
    return (len(password) >= 8 and any(c.isupper() for c in password)
            and any(c.isdigit() for c in password))
