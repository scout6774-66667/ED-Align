class RankingService:
    @staticmethod
    def rank(teachers: list, tts_map: dict) -> list:
        def score(t):
            tts = tts_map.get(str(t.teacher_id), t.tts_score or 70)
            return round(0.5 * tts + 0.2 * 80 + 0.15 * 80 + 0.15 * 80, 2)
        return sorted(teachers, key=score, reverse=True)

    @staticmethod
    def build_match_result(teacher, match_score: float) -> dict:
        reasons = [
            f"{teacher.subjects[0] if teacher.subjects else 'subject'} specialization",
            f"TTS score: {teacher.tts_score}",
            f"{teacher.teaching_mode} mode",
            f"{teacher.experience_years} years experience",
        ]
        if teacher.is_rural_priority:
            reasons.append("Rural priority match")
        return {"teacher_id": str(teacher.teacher_id), "name": teacher.name,
                "subject": teacher.subjects[0] if teacher.subjects else "",
                "tts_score": teacher.tts_score, "match_score": match_score,
                "location": teacher.location, "mode": teacher.teaching_mode,
                "skills": teacher.skills or [], "reasons": reasons}
