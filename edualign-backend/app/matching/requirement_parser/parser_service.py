SUBJECT_KEYWORDS = {
    "mathematics": ["math","maths","algebra","calculus"],
    "physics": ["physics","mechanics","optics"],
    "chemistry": ["chemistry","organic","inorganic"],
    "biology": ["biology","botany","zoology"],
    "english": ["english","grammar","literature"],
}
MODE_KEYWORDS = {"online": "Online", "offline": "Offline", "hybrid": "Hybrid"}

class RequirementParserService:
    def parse(self, query: str) -> dict:
        q = query.lower()
        subject = next((s.capitalize() for s,kws in SUBJECT_KEYWORDS.items() if any(k in q for k in kws) or s in q), "")
        mode = next((m for k,m in MODE_KEYWORDS.items() if k in q), "")
        import re
        exp = re.search(r"(\d+)\+?\s*years?", q)
        return {"subject": subject, "mode": mode, "min_experience": int(exp.group(1)) if exp else 0,
                "rural_preferred": "rural" in q, "original_query": query}
