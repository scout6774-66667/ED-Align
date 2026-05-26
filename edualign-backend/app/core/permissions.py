from fastapi import Depends, HTTPException
from app.services.auth.jwt_service import get_current_user

ROLE_HIERARCHY = {"admin": 4, "school": 3, "teacher": 2, "student": 1}

def require_role(*roles: str):
    async def checker(user: dict = Depends(get_current_user)) -> dict:
        if user["role"] not in roles and user["role"] != "admin":
            raise HTTPException(403, f"Requires one of: {roles}")
        return user
    return checker

def require_min_role(min_role: str):
    async def checker(user: dict = Depends(get_current_user)) -> dict:
        user_level = ROLE_HIERARCHY.get(user["role"], 0)
        min_level  = ROLE_HIERARCHY.get(min_role, 99)
        if user_level < min_level:
            raise HTTPException(403, f"Minimum role required: {min_role}")
        return user
    return checker
