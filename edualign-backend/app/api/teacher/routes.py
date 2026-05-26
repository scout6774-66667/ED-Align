from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db, get_mongo
from app.services.auth.jwt_service import get_current_user, require_teacher
from app.services.teacher.profile_service import TeacherProfileService
from app.services.teacher.expertise_service import ExpertiseService
from app.services.teacher.teacher_validation_service import TeacherValidationService
from app.services.resume.resume_parser_service import ResumeParserService
from app.services.tts.tts_service import TTSService
from app.schemas import TeacherProfileUpdate
from app.core.response_handler import success_response, paginated_response
from uuid import UUID

router = APIRouter(prefix="/api/teacher", tags=["teacher"])

@router.get("/profile/{teacher_id}")
async def get_profile(teacher_id: UUID, db: AsyncSession = Depends(get_db)):
    svc = TeacherProfileService(db)
    t = await svc.get_profile(teacher_id)
    return success_response({"teacher_id": str(t.teacher_id), "name": t.name, "subjects": t.subjects,
                              "skills": t.skills, "tts_score": t.tts_score, "status": t.status.value,
                              "location": t.location, "teaching_mode": t.teaching_mode,
                              "experience_years": t.experience_years, "is_rural_priority": t.is_rural_priority})

@router.put("/profile/{teacher_id}")
async def update_profile(teacher_id: UUID, data: TeacherProfileUpdate,
                         db: AsyncSession = Depends(get_db), user=Depends(require_teacher)):
    svc = TeacherProfileService(db)
    t = await svc.update_profile(teacher_id, data)
    return success_response({"teacher_id": str(t.teacher_id)}, "Profile updated")

@router.get("/list")
async def list_teachers(verified_only: bool = False, limit: int = 50, offset: int = 0,
                        db: AsyncSession = Depends(get_db)):
    svc = TeacherProfileService(db)
    teachers = await svc.list_teachers(limit=limit, offset=offset, verified_only=verified_only)
    return paginated_response([{"teacher_id": str(t.teacher_id), "name": t.name, "subjects": t.subjects,
                                 "tts_score": t.tts_score, "status": t.status.value, "location": t.location,
                                 "teaching_mode": t.teaching_mode, "skills": t.skills,
                                 "experience_years": t.experience_years, "is_rural_priority": t.is_rural_priority,
                                 "match": round(t.tts_score or 0, 1)} for t in teachers],
                               total=len(teachers), page=offset // limit + 1, size=limit)

@router.post("/skills/{teacher_id}")
async def add_skills(teacher_id: UUID, skills: list[str], db: AsyncSession = Depends(get_db),
                     user=Depends(require_teacher)):
    svc = ExpertiseService(db)
    merged = await svc.add_skills(teacher_id, skills)
    return success_response({"skills": merged})

@router.get("/tts/{teacher_id}")
async def get_tts(teacher_id: UUID, db: AsyncSession = Depends(get_db)):
    svc = TTSService(db)
    score = await svc.get_score(teacher_id)
    if not score:
        result = await svc.recalculate(teacher_id)
        return success_response(result)
    return success_response({"total_score": score.total_score, "expertise": score.expertise_score,
                              "teaching_quality": score.teaching_quality_score,
                              "feedback": score.feedback_score, "reliability": score.reliability_score,
                              "breakdown": score.breakdown, "computed_at": str(score.computed_at)})

@router.post("/tts/{teacher_id}/recalculate")
async def recalculate_tts(teacher_id: UUID, db: AsyncSession = Depends(get_db)):
    svc = TTSService(db)
    result = await svc.recalculate(teacher_id)
    return success_response(result, "TTS recalculated")

@router.get("/tts/{teacher_id}/history")
async def tts_history(teacher_id: UUID, db: AsyncSession = Depends(get_db)):
    svc = TTSService(db)
    history = await svc.get_history(teacher_id)
    return success_response([{"score": h.total_score, "date": str(h.computed_at)} for h in history])

# Allowed resume types
_RESUME_EXTS    = {".pdf", ".doc", ".docx", ".txt"}
_RESUME_MIMES   = {"application/pdf", "application/msword",
                   "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                   "text/plain"}
_MAX_UPLOAD_MB  = 5

@router.post("/resume/upload/{teacher_id}")
async def upload_resume(teacher_id: UUID, file: UploadFile = File(...),
                        mongo=Depends(get_mongo), db: AsyncSession = Depends(get_db)):
    # ── Validate extension ────────────────────────────────────────
    import os
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in _RESUME_EXTS:
        raise HTTPException(status_code=415, detail=f"File type {ext!r} not allowed. Use PDF, DOC, DOCX, or TXT.")
    # ── Validate MIME ─────────────────────────────────────────────
    if file.content_type and file.content_type.split(";")[0].strip() not in _RESUME_MIMES:
        raise HTTPException(status_code=415, detail="Invalid content type for resume upload.")
    # ── Read with size cap ────────────────────────────────────────
    content = await file.read(_MAX_UPLOAD_MB * 1024 * 1024 + 1)
    if len(content) > _MAX_UPLOAD_MB * 1024 * 1024:
        raise HTTPException(status_code=413, detail=f"File too large. Maximum size is {_MAX_UPLOAD_MB} MB.")
    text = content.decode("utf-8", errors="ignore")
    svc = ResumeParserService(mongo)
    parsed = await svc.parse_text(text)
    await svc.save_analysis(str(teacher_id), parsed, file.filename)
    return success_response(parsed, "Resume parsed")

@router.get("/availability/{teacher_id}")
async def get_availability(teacher_id: UUID, db: AsyncSession = Depends(get_db)):
    svc = TeacherProfileService(db)
    avail = await svc.get_availability(teacher_id)
    return success_response(avail)

@router.put("/validate/{teacher_id}/verify")
async def verify_teacher(teacher_id: UUID, db: AsyncSession = Depends(get_db)):
    svc = TeacherValidationService(db)
    await svc.verify_teacher(teacher_id)
    return success_response(message="Teacher verified")

@router.put("/validate/{teacher_id}/suspend")
async def suspend_teacher(teacher_id: UUID, db: AsyncSession = Depends(get_db)):
    svc = TeacherValidationService(db)
    await svc.suspend_teacher(teacher_id)
    return success_response(message="Teacher suspended")
