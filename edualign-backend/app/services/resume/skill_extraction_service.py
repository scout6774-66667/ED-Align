import re
from typing import List

SUBJECT_MAP = {
    "math": ["algebra","calculus","statistics","geometry","trigonometry"],
    "physics": ["mechanics","optics","thermodynamics","electromagnetism","waves"],
    "chemistry": ["organic","inorganic","physical chemistry","lab techniques"],
    "biology": ["botany","zoology","genetics","ecology","microbiology"],
    "english": ["grammar","literature","comprehension","writing","ESL"],
    "history": ["ancient","medieval","modern","world history"],
    "computer": ["python","java","algorithms","data structures","web development"],
}

def extract_skills(text: str) -> List[str]:
    text_lower = text.lower()
    found = []
    for subject, skills in SUBJECT_MAP.items():
        if subject in text_lower:
            found.extend([s for s in skills if s in text_lower] or [subject])
    return list(set(found))

def extract_experience_years(text: str) -> int:
    patterns = [r"(\d+)\s*years?\s*of\s*(teaching|experience)", r"experience[:\s]+(\d+)\s*years?"]
    for p in patterns:
        m = re.search(p, text, re.IGNORECASE)
        if m: return int(m.group(1))
    return 0

def detect_experience_gaps(entries: list) -> bool:
    if len(entries) < 2: return False
    sorted_entries = sorted(entries, key=lambda x: int(x.get("from", 0)))
    for i in range(len(sorted_entries) - 1):
        end = sorted_entries[i].get("to", "0")
        start_next = int(sorted_entries[i+1].get("from", 0))
        if end.lower() != "present" and start_next - int(end) > 2:
            return True
    return False
