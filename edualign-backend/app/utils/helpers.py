from datetime import datetime
from uuid import UUID

def to_str_id(uid) -> str:
    return str(uid) if isinstance(uid, UUID) else uid

def safe_float(val, default: float = 0.0) -> float:
    try:
        return float(val)
    except (TypeError, ValueError):
        return default

def now_iso() -> str:
    return datetime.utcnow().isoformat() + "Z"

def paginate(items: list, page: int = 1, size: int = 20) -> dict:
    start = (page - 1) * size
    return {"data": items[start:start+size], "total": len(items),
            "page": page, "size": size, "pages": -(-len(items) // size)}
