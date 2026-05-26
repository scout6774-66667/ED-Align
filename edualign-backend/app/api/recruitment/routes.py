from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.recruitment.recruitment_service import RecruitmentService
from app.recruitment.ai_shortlist_service import AIShortlistService
from app.services.interview.interview_creation_service import InterviewCreationService
from app.services.interview.interview_slot_service import InterviewSlotService
from app.schemas import ApplicationCreate, InterviewCreate
from app.core.response_handler import success_response
from uuid import UUID

router = APIRouter(prefix="/api/recruitment", tags=["recruitment"])

@router.post("/apply")
async def apply(data: ApplicationCreate, db: AsyncSession = Depends(get_db)):
    svc = RecruitmentService(db)
    app = await svc.create_application(data)
    return success_response({"app_id": str(app.app_id), "status": app.status.value}, "Application submitted")

@router.get("/status/{app_id}")
async def get_status(app_id: UUID, db: AsyncSession = Depends(get_db)):
    svc = RecruitmentService(db)
    app = await svc.get_status(app_id)
    return success_response({"app_id": str(app.app_id), "status": app.status.value,
                              "match_score": app.match_score, "applied_at": str(app.applied_at)})

@router.post("/advance/{app_id}")
async def advance(app_id: UUID, db: AsyncSession = Depends(get_db)):
    svc = RecruitmentService(db)
    app = await svc.advance_stage(app_id)
    return success_response({"app_id": str(app.app_id), "status": app.status.value}, "Stage advanced")

@router.get("/pipeline")
async def get_pipeline(db: AsyncSession = Depends(get_db)):
    svc = RecruitmentService(db)
    pipeline = await svc.get_pipeline()
    return success_response({stage: [{"app_id": str(a.app_id), "teacher_id": str(a.teacher_id),
                                       "subject": a.subject, "match_score": a.match_score} for a in apps]
                              for stage, apps in pipeline.items()})

@router.post("/shortlist")
async def ai_shortlist(subject: str, top_n: int = 5, db: AsyncSession = Depends(get_db)):
    svc = AIShortlistService(db)
    results = await svc.shortlist(subject, top_n)
    return success_response(results)

@router.post("/interview/schedule")
async def schedule_interview(data: InterviewCreate, db: AsyncSession = Depends(get_db)):
    # If UUID fields present, use full service; else return lightweight confirmation
    if data.teacher_id and data.school_id and data.scheduled_at:
        svc = InterviewCreationService(db)
        iv = await svc.create(data)
        return success_response({"interview_id": str(iv.interview_id), "meeting_link": iv.meeting_link,
                                  "scheduled_at": str(iv.scheduled_at), "status": iv.status.value})
    # Free-text manual form path — confirm without DB write
    return success_response({
        "interview_id": None,
        "teacher": data.teacher,
        "institution": data.institution,
        "subject": data.subject,
        "scheduled_at": data.datetime,
        "mode": data.mode,
        "status": "scheduled",
    })

@router.get("/interview/slots")
async def suggest_slots():
    svc = InterviewSlotService()
    slots = svc.suggest_slots({}, {})
    return success_response(slots)
