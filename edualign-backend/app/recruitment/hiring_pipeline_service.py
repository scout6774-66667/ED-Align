PIPELINE_STAGES = ["registered","shortlisted","interview_scheduled","interview_completed","selected","allocated"]

class HiringPipelineService:
    @staticmethod
    def get_next_stage(current: str) -> str | None:
        try:
            idx = PIPELINE_STAGES.index(current)
            return PIPELINE_STAGES[idx + 1] if idx < len(PIPELINE_STAGES) - 1 else None
        except ValueError:
            return None

    @staticmethod
    def get_stage_metadata(stage: str) -> dict:
        meta = {
            "registered": {"label": "Registered", "color": "#64748B", "actions": ["review", "shortlist"]},
            "shortlisted": {"label": "Shortlisted", "color": "#6366F1", "actions": ["schedule_interview"]},
            "interview_scheduled": {"label": "Interview Scheduled", "color": "#F59E0B", "actions": ["complete_interview"]},
            "interview_completed": {"label": "Interview Done", "color": "#F97316", "actions": ["select", "reject"]},
            "selected": {"label": "Selected", "color": "#10B981", "actions": ["allocate"]},
            "allocated": {"label": "Allocated", "color": "#059669", "actions": []},
        }
        return meta.get(stage, {})
