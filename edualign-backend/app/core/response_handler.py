from typing import Any, Optional

def success_response(data: Any = None, message: str = "Success", meta: dict = None) -> dict:
    r = {"success": True, "message": message, "data": data}
    if meta:
        r["meta"] = meta
    return r

def error_response(error: str, details: Any = None, code: int = 400) -> dict:
    r = {"success": False, "error": error}
    if details:
        r["details"] = details
    return r

def paginated_response(data: list, total: int, page: int, size: int) -> dict:
    return success_response(data=data, meta={"total": total, "page": page, "size": size, "pages": -(-total // size)})
