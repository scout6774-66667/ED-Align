from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.allocation.allocation_service import AllocationService
from app.allocation.shortage_detection_service import ShortageDetectionService
from app.allocation.rural_priority_service import RuralPriorityService
from app.allocation.redistribution_service import RedistributionService
from app.schemas import AllocationCreate
from app.core.response_handler import success_response
from uuid import UUID

router = APIRouter(prefix="/api/allocation", tags=["allocation"])

# ── Status ────────────────────────────────────────────────────────
@router.get("/status")
async def allocation_status(db: AsyncSession = Depends(get_db)):
    svc      = AllocationService(db)
    allocs   = await svc.get_all_allocations()
    overload = await svc.detect_overloaded()
    return success_response({
        "total_allocations": len(allocs),
        "overloaded_count":  len(overload),
        "allocations": [{"teacher_id": str(a.teacher_id), "weekly_hours": a.weekly_hours,
                          "load_percentage": a.load_percentage, "is_rural": a.is_rural,
                          "school_ids": a.school_ids} for a in allocs],
    })

# ── Create manual allocation ──────────────────────────────────────
@router.post("/create")
async def create_allocation(data: AllocationCreate, db: AsyncSession = Depends(get_db)):
    svc = AllocationService(db)
    rec = await svc.create_allocation(data)
    return success_response({"allocation_id": str(rec.allocation_id),
                              "load_percentage": rec.load_percentage}, "Allocation created")

# ── Full optimizer run (assign teachers to schools) ───────────────
@router.post("/optimize")
async def run_optimization(db: AsyncSession = Depends(get_db)):
    """
    Runs the full multi-criteria optimization engine:
    classifies every teacher into a role then assigns them to schools.
    """
    svc    = AllocationService(db)
    result = await svc.run_optimization()
    return success_response(result)

# ── Classify teachers into roles (no school assignment) ───────────
@router.get("/classify")
async def classify_teachers(db: AsyncSession = Depends(get_db)):
    """
    Returns role classification for every teacher with scores,
    reasons, and constraint checks. No school assignment.
    """
    svc    = AllocationService(db)
    result = await svc.classify_teachers()
    return success_response(result)

# ── Role summary ─────────────────────────────────────────────────
@router.get("/roles/summary")
async def role_summary(db: AsyncSession = Depends(get_db)):
    """
    Aggregated view: how many teachers per role, who they are.
    """
    svc    = AllocationService(db)
    result = await svc.get_role_summary()
    return success_response(result)

# ── Heatmap (shortage zones) ──────────────────────────────────────
@router.get("/heatmap")
async def shortage_heatmap():
    svc   = ShortageDetectionService()
    zones = svc.get_shortage_zones()
    return success_response(zones)

# ── Rural priority teachers ───────────────────────────────────────
@router.get("/rural-priority")
async def rural_priority(db: AsyncSession = Depends(get_db)):
    svc      = RuralPriorityService(db)
    teachers = await svc.get_rural_teachers()
    return success_response([{"teacher_id": str(t.teacher_id), "name": t.name,
                               "location": t.location, "subjects": t.subjects,
                               "tts_score": t.tts_score} for t in teachers])

# ── Redistribute overloaded teacher ──────────────────────────────
@router.post("/redistribute/{teacher_id}")
async def redistribute(teacher_id: UUID, new_hours: int, db: AsyncSession = Depends(get_db)):
    svc    = RedistributionService(db)
    result = await svc.redistribute(teacher_id, new_hours)
    return success_response(result, "Workload redistributed")
