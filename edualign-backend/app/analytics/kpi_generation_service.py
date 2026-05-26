class KPIGenerationService:
    @staticmethod
    def compute_match_accuracy(total: int, successful: int) -> float:
        return round(successful / max(total, 1) * 100, 2)

    @staticmethod
    def compute_retention_rate(allocated: int, still_active: int) -> float:
        return round(still_active / max(allocated, 1) * 100, 2)

    @staticmethod
    def compute_avg_hire_time(applications: list) -> float:
        if not applications: return 0.0
        total_days = sum((a.get("hired_at", 0) - a.get("applied_at", 0)) for a in applications)
        return round(total_days / len(applications), 2)
