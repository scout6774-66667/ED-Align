from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.repositories.allocation_repository import AllocationRepository
from app.repositories.teacher_repository import TeacherRepository
from app.models.school_model import School
from app.schemas import AllocationCreate
from app.ai.optimization.allocation_optimizer import AllocationOptimizer
from uuid import UUID

class AllocationService:
    def __init__(self, db: AsyncSession):
        self.db   = db
        self.repo = AllocationRepository(db)
        self.teacher_repo = TeacherRepository(db)
        self.optimizer    = AllocationOptimizer()

    async def create_allocation(self, data: AllocationCreate):
        load = min(round((data.weekly_hours / 30) * 100, 1), 100.0)
        rec  = {"teacher_id": data.teacher_id,
                "school_ids": [str(s) for s in data.school_ids],
                "weekly_hours": data.weekly_hours, "load_percentage": load,
                "is_backup": data.is_backup, "is_rural": data.is_rural}
        return await self.repo.create(rec)

    async def get_teacher_allocation(self, teacher_id: UUID):
        return await self.repo.get_by_teacher(teacher_id)

    async def get_all_allocations(self):
        return await self.repo.list_all()

    async def detect_overloaded(self, threshold: float = 90.0) -> list:
        return [a for a in await self.repo.list_all() if a.load_percentage >= threshold]

    # ── Full optimizer run ────────────────────────────────────────
    async def run_optimization(self) -> dict:
        teachers = await self.teacher_repo.list_all()
        r        = await self.db.execute(select(School))
        schools  = r.scalars().all()

        t_dicts = [{"teacher_id": str(t.teacher_id), "name": t.name,
                    "tts_score": t.tts_score or 0, "experience_years": t.experience_years or 0,
                    "subjects": t.subjects or [], "skills": t.skills or [],
                    "teaching_mode": t.teaching_mode.value if hasattr(t.teaching_mode,"value") else str(t.teaching_mode),
                    "location": t.location or "", "state": t.state or "",
                    "is_rural_priority": t.is_rural_priority,
                    "weekly_availability": 30,
                    "certifications": t.certifications or [],
                    "status": t.status.value if hasattr(t.status,"value") else str(t.status)}
                   for t in teachers]

        s_dicts = [{"school_id": str(s.school_id), "name": s.name,
                    "location": s.location or "", "state": s.state or "",
                    "is_rural": s.is_rural, "teacher_shortage": s.teacher_shortage or 0,
                    "required_subjects": s.required_subjects or [],
                    "active_teachers": s.active_teachers or 0, "max_teachers": 10}
                   for s in schools]

        return self.optimizer.optimize(t_dicts, s_dicts)

    # ── Classify only (no school matching) ───────────────────────
    async def classify_teachers(self) -> list:
        teachers = await self.teacher_repo.list_all()
        t_dicts  = [{"teacher_id": str(t.teacher_id), "name": t.name,
                     "tts_score": t.tts_score or 0, "experience_years": t.experience_years or 0,
                     "subjects": t.subjects or [], "skills": t.skills or [],
                     "teaching_mode": t.teaching_mode.value if hasattr(t.teaching_mode,"value") else str(t.teaching_mode),
                     "location": t.location or "", "state": t.state or "",
                     "is_rural_priority": t.is_rural_priority,
                     "weekly_availability": 30,
                     "certifications": t.certifications or [],
                     "status": t.status.value if hasattr(t.status,"value") else str(t.status)}
                    for t in teachers]
        return self.optimizer.classify_only(t_dicts)

    # ── Role summary ──────────────────────────────────────────────
    async def get_role_summary(self) -> dict:
        classified = await self.classify_teachers()
        summary    = {}
        for item in classified:
            role  = item["assigned_role"]
            label = item["role_label"]
            color = item["role_color"]
            icon  = item["role_icon"]
            if role not in summary:
                summary[role] = {"role": role, "label": label, "color": color,
                                 "icon": icon, "count": 0, "teachers": []}
            summary[role]["count"] += 1
            summary[role]["teachers"].append({"teacher_id": item["teacher_id"],
                                               "name": item["teacher_name"],
                                               "score": item["classification_score"],
                                               "subject": item["primary_subject"]})
        return {"roles": list(summary.values()), "total_classified": len(classified)}
