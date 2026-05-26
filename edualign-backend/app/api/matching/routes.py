from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.matching.recommendation.recommendation_service import RecommendationService
from app.matching.requirement_parser.parser_service import RequirementParserService
from app.schemas import MatchRequest
from app.core.response_handler import success_response

router = APIRouter(prefix="/api/matching", tags=["matching"])

@router.post("/search")
async def search(data: MatchRequest, db: AsyncSession = Depends(get_db)):
    parser = RequirementParserService()
    parsed = parser.parse(data.query)
    svc = RecommendationService(db)
    results = await svc.get_recommendations(
        subject=data.subject or parsed.get("subject", ""),
        mode=data.mode or parsed.get("mode", ""),
        rural_only=data.rural_only or parsed.get("rural_preferred", False),
        limit=data.limit
    )
    # FIX: pass message positionally before meta kwarg
    return success_response(results, "Success", {"query": data.query, "parsed": parsed})

@router.get("/recommendations")
async def recommendations(subject: str = "", mode: str = "", rural_only: bool = False, limit: int = 10,
                           db: AsyncSession = Depends(get_db)):
    svc = RecommendationService(db)
    results = await svc.get_recommendations(subject=subject, mode=mode, rural_only=rural_only, limit=limit)
    return success_response(results)

@router.get("/rural-priority")
async def rural_priority(db: AsyncSession = Depends(get_db)):
    svc = RecommendationService(db)
    results = await svc.get_rural_priority()
    return success_response(results)
