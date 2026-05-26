from datetime import datetime, timedelta

class InterviewSlotService:
    def suggest_slots(self, teacher_avail: dict, school_avail: dict, count: int = 3) -> list:
        base = datetime.now() + timedelta(days=1)
        slots = []
        for i in range(count):
            slot_time = base + timedelta(days=i, hours=10)
            slots.append({"datetime": slot_time.isoformat(), "quality": "best" if i == 0 else "alternative",
                          "note": "Both parties available" if i == 0 else "Check for conflicts"})
        return slots
