from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.models.school_model import School
from app.schemas import SchoolCreate
from app.core.response_handler import success_response
from uuid import UUID

router = APIRouter(prefix="/api/school", tags=["school"])

@router.post("/")
async def create_school(data: SchoolCreate, db: AsyncSession = Depends(get_db)):
    school = School(**data.model_dump())
    db.add(school)
    await db.flush()
    return success_response({"school_id": str(school.school_id), "name": school.name}, "School created")

@router.get("/list")
async def list_schools(db: AsyncSession = Depends(get_db)):
    r = await db.execute(select(School))
    schools = r.scalars().all()
    return success_response([{"school_id": str(s.school_id), "name": s.name, "location": s.location,
                               "state": s.state, "school_type": s.school_type.value,
                               "is_rural": s.is_rural, "teacher_shortage": s.teacher_shortage,
                               "active_teachers": s.active_teachers} for s in schools])

@router.get("/{school_id}")
async def get_school(school_id: UUID, db: AsyncSession = Depends(get_db)):
    r = await db.execute(select(School).where(School.school_id == school_id))
    school = r.scalar_one_or_none()
    if not school:
        from fastapi import HTTPException
        raise HTTPException(404, "School not found")
    return success_response({"school_id": str(school.school_id), "name": school.name,
                              "location": school.location, "state": school.state,
                              "teacher_shortage": school.teacher_shortage, "required_subjects": school.required_subjects})
