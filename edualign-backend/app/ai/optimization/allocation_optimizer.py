"""
EduAlign Allocation Optimizer
─────────────────────────────
Classifies every teacher into one of 7 work roles using a
multi-criteria scoring matrix, then solves the assignment
problem with a greedy constraint-based approach.

ROLES
  primary_teacher    – main class teacher for a school
  subject_specialist – deep expert deployed across schools
  backup_teacher     – on-call substitute
  rural_outreach     – dedicated to underserved zones
  ai_tutor_support   – supports AI tutor delivery
  multi_school       – shared across 2-3 institutions
  mentor             – senior teacher coaching juniors

FORMULA (per role)
  score = Σ weight_i × criterion_i  (all normalised 0-100)
"""

from dataclasses import dataclass, field
from typing import Optional
import math, logging

logger = logging.getLogger(__name__)

# ─── Data classes ────────────────────────────────────────────────
@dataclass
class TeacherInput:
    teacher_id: str
    name: str
    tts_score: float            # 0-100
    experience_years: int
    subjects: list              # e.g. ["Mathematics","Algebra"]
    skills: list
    teaching_mode: str          # Online / Offline / Hybrid
    location: str
    state: str
    is_rural_priority: bool
    weekly_availability: int    # hours available per week (default 30)
    certifications: list
    status: str                 # verified / pending / suspended

@dataclass
class SchoolInput:
    school_id: str
    name: str
    location: str
    state: str
    is_rural: bool
    teacher_shortage: int
    required_subjects: list
    active_teachers: int
    max_teachers: int = 10

@dataclass
class AssignmentResult:
    teacher_id: str
    teacher_name: str
    role: str
    role_label: str
    role_color: str
    school_ids: list
    primary_subject: str
    weekly_hours: int
    load_pct: float
    classification_score: float
    reasons: list
    constraints_met: list
    constraints_violated: list

# ─── Role definitions ────────────────────────────────────────────
ROLES = {
    "primary_teacher": {
        "label": "Primary Class Teacher",
        "color": "#6366F1",
        "icon": "🏫",
        "weights": {"tts": 0.35, "experience": 0.30, "subject_depth": 0.20, "stability": 0.10, "availability": 0.05},
        "min_tts": 75,
        "min_exp": 2,
        "preferred_mode": ["Offline", "Hybrid"],
        "max_schools": 1,
        "std_hours": 25,
        "description": "Full-time teacher assigned to one school",
    },
    "subject_specialist": {
        "label": "Subject Specialist",
        "color": "#8B5CF6",
        "icon": "🎯",
        "weights": {"tts": 0.35, "experience": 0.20, "subject_depth": 0.30, "certifications": 0.15},
        "min_tts": 85,
        "min_exp": 4,
        "preferred_mode": ["Online", "Hybrid"],
        "max_schools": 3,
        "std_hours": 20,
        "description": "Deep expert deployed across multiple institutions",
    },
    "backup_teacher": {
        "label": "Backup / Substitute",
        "color": "#F59E0B",
        "icon": "🔄",
        "weights": {"flexibility": 0.35, "inverse_availability": 0.30, "tts": 0.20, "experience": 0.15},
        "min_tts": 60,
        "min_exp": 1,
        "preferred_mode": ["Hybrid", "Offline", "Online"],
        "max_schools": 4,
        "std_hours": 15,
        "description": "On-call substitute covering shortages",
    },
    "rural_outreach": {
        "label": "Rural Outreach Teacher",
        "color": "#10B981",
        "icon": "🌾",
        "weights": {"rural_priority": 0.35, "tts": 0.25, "experience": 0.20, "availability": 0.20},
        "min_tts": 70,
        "min_exp": 1,
        "preferred_mode": ["Offline", "Hybrid"],
        "max_schools": 2,
        "std_hours": 28,
        "description": "Dedicated to underserved rural zones",
    },
    "ai_tutor_support": {
        "label": "AI Tutor Support",
        "color": "#06B6D4",
        "icon": "🤖",
        "weights": {"tts": 0.30, "tech_skills": 0.30, "availability": 0.25, "experience": 0.15},
        "min_tts": 65,
        "min_exp": 1,
        "preferred_mode": ["Online"],
        "max_schools": 6,
        "std_hours": 18,
        "description": "Supports AI-delivered lessons and tutoring systems",
    },
    "multi_school": {
        "label": "Multi-School Shared",
        "color": "#F97316",
        "icon": "🏢",
        "weights": {"availability": 0.35, "tts": 0.25, "flexibility": 0.25, "experience": 0.15},
        "min_tts": 78,
        "min_exp": 3,
        "preferred_mode": ["Hybrid"],
        "max_schools": 3,
        "std_hours": 22,
        "description": "Shared resource across 2-3 institutions",
    },
    "mentor": {
        "label": "Senior Mentor",
        "color": "#EF4444",
        "icon": "👑",
        "weights": {"experience": 0.40, "tts": 0.30, "certifications": 0.20, "subject_depth": 0.10},
        "min_tts": 88,
        "min_exp": 7,
        "preferred_mode": ["Hybrid", "Offline"],
        "max_schools": 2,
        "std_hours": 16,
        "description": "Senior teacher coaching and guiding junior staff",
    },
}

TECH_SKILLS = {"python", "computer", "coding", "ict", "digital", "technology", "web", "programming"}
DEEP_SUBJECT_CERTS = {"m.sc", "ph.d", "phd", "m.ed", "m.a", "m.com"}

# ─── Feature extractor ───────────────────────────────────────────
def _extract_features(t: TeacherInput) -> dict:
    tts_norm       = t.tts_score                                          # 0-100
    exp_norm       = min(t.experience_years / 10 * 100, 100)              # cap at 10y→100
    avail_norm     = min(t.weekly_availability / 30 * 100, 100)
    cert_norm      = min(len(t.certifications) * 20, 100)
    rural_norm     = 100.0 if t.is_rural_priority else 0.0
    flexibility    = {"Hybrid": 100, "Online": 70, "Offline": 50}.get(t.teaching_mode, 50)
    tech_norm      = 100.0 if any(s.lower() in TECH_SKILLS for s in t.skills + t.subjects) else 20.0
    depth_norm     = min(len(t.subjects) * 20 + len(t.skills) * 5, 100)
    stability      = 80.0 if t.teaching_mode in ("Offline","Hybrid") else 40.0
    cert_depth     = 100.0 if any(c.lower().startswith(tuple(DEEP_SUBJECT_CERTS)) for c in t.certifications) else 40.0
    # inverse_availability: lower availability → better fit for backup (part-time)
    inv_avail = max(0, 100 - avail_norm)
    return {
        "tts": tts_norm, "experience": exp_norm, "availability": avail_norm,
        "certifications": cert_norm, "rural_priority": rural_norm,
        "flexibility": flexibility, "tech_skills": tech_norm,
        "subject_depth": depth_norm, "stability": stability, "cert_depth": cert_depth,
        "inverse_availability": inv_avail,
    }

def _role_score(features: dict, role_key: str) -> float:
    role  = ROLES[role_key]
    w     = role["weights"]
    score = sum(features.get(k, 0) * v for k, v in w.items())
    return round(score, 2)

# ─── Classifier ──────────────────────────────────────────────────
def classify_teacher(t: TeacherInput) -> tuple[str, float, dict]:
    """
    Returns (best_role_key, best_score, all_scores).
    Applies hard constraints (min_tts, min_exp) before scoring.
    """
    if t.status != "verified":
        return "backup_teacher", 0.0, {}

    features   = _extract_features(t)
    all_scores = {}

    for role_key, role_cfg in ROLES.items():
        # Hard constraints
        if t.tts_score   < role_cfg["min_tts"]: continue
        if t.experience_years < role_cfg["min_exp"]: continue
        score = _role_score(features, role_key)
        all_scores[role_key] = score

    if not all_scores:
        all_scores["backup_teacher"] = _role_score(features, "backup_teacher")

    # Tiebreak: prefer more specialised roles over generic backup/multi_school
    ROLE_PRIORITY = ["mentor","subject_specialist","rural_outreach","primary_teacher",
                     "ai_tutor_support","multi_school","backup_teacher"]
    max_score = max(all_scores.values())
    # Any role within 5 points of best score is a tie — pick highest priority
    tied = [r for r,s in all_scores.items() if max_score - s <= 5.0]
    best = min(tied, key=lambda r: ROLE_PRIORITY.index(r) if r in ROLE_PRIORITY else 99)
    return best, all_scores[best], all_scores

# ─── Assignment builder ───────────────────────────────────────────
def _build_result(t: TeacherInput, role_key: str, score: float,
                  assigned_schools: list, reasons: list,
                  constraints_met: list, constraints_violated: list) -> AssignmentResult:
    role_cfg = ROLES[role_key]
    hours    = min(t.weekly_availability, role_cfg["std_hours"])
    load_pct = round(hours / 30 * 100, 1)
    subj     = t.subjects[0] if t.subjects else "General"
    return AssignmentResult(
        teacher_id=t.teacher_id, teacher_name=t.name,
        role=role_key, role_label=role_cfg["label"],
        role_color=role_cfg["color"],
        school_ids=assigned_schools,
        primary_subject=subj,
        weekly_hours=hours, load_pct=load_pct,
        classification_score=round(score, 2),
        reasons=reasons,
        constraints_met=constraints_met,
        constraints_violated=constraints_violated,
    )

# ─── Constraint checker ───────────────────────────────────────────
def _check_constraints(t: TeacherInput, role_key: str) -> tuple[list, list]:
    role = ROLES[role_key]
    met, violated = [], []

    if t.tts_score >= role["min_tts"]:
        met.append(f"TTS {t.tts_score} ≥ min {role['min_tts']}")
    else:
        violated.append(f"TTS {t.tts_score} < min {role['min_tts']}")

    if t.experience_years >= role["min_exp"]:
        met.append(f"Experience {t.experience_years}y ≥ min {role['min_exp']}y")
    else:
        violated.append(f"Experience {t.experience_years}y < min {role['min_exp']}y")

    if t.teaching_mode in role["preferred_mode"]:
        met.append(f"Mode '{t.teaching_mode}' preferred for this role")
    else:
        violated.append(f"Mode '{t.teaching_mode}' not preferred (want {role['preferred_mode']})")

    if t.status == "verified":
        met.append("Teacher verified ✓")
    else:
        violated.append(f"Status '{t.status}' — must be verified")

    return met, violated

# ─── School matcher ───────────────────────────────────────────────
def _match_schools(t: TeacherInput, role_key: str, schools: list[SchoolInput],
                   already_assigned: set) -> list[str]:
    role     = ROLES[role_key]
    max_s    = role["max_schools"]
    matched  = []

    def school_score(s: SchoolInput) -> float:
        sc = 0.0
        if any(sub.lower() in [r.lower() for r in s.required_subjects] for sub in t.subjects): sc += 40
        if s.is_rural and t.is_rural_priority: sc += 30
        if s.teacher_shortage > 3: sc += 20
        if s.state == t.state: sc += 10
        return sc

    candidates = [s for s in schools if s.school_id not in already_assigned and s.active_teachers < s.max_teachers]
    candidates.sort(key=school_score, reverse=True)
    for s in candidates[:max_s]:
        if s.teacher_shortage > 0:
            matched.append(s.school_id)

    return matched

def _build_reasons(t: TeacherInput, role_key: str, score: float, all_scores: dict) -> list:
    role    = ROLES[role_key]
    reasons = [f"Highest classification score: {score:.1f}"]
    if t.tts_score >= 90:  reasons.append(f"Excellent TTS score ({t.tts_score})")
    elif t.tts_score >= 80: reasons.append(f"Good TTS score ({t.tts_score})")
    if t.experience_years >= role["min_exp"] * 2:
        reasons.append(f"Strong experience: {t.experience_years} years")
    if t.is_rural_priority and role_key == "rural_outreach":
        reasons.append("Rural priority flag matches rural outreach role")
    if t.teaching_mode in role["preferred_mode"]:
        reasons.append(f"Teaching mode '{t.teaching_mode}' fits role")
    if len(t.certifications) >= 2:
        reasons.append(f"{len(t.certifications)} certifications verified")
    if t.subjects:
        reasons.append(f"Specialises in: {', '.join(t.subjects[:3])}")
    return reasons

# ─── Main optimizer ──────────────────────────────────────────────
class AllocationOptimizer:
    """
    Full optimization pipeline:
      1. Classify each teacher into best role
      2. Match to schools using greedy constraint solver
      3. Detect conflicts, overloads, unmet shortages
      4. Return structured plan
    """

    def optimize(self, teachers: list[dict], schools: list[dict]) -> dict:
        t_inputs = [self._to_teacher(t) for t in teachers]
        s_inputs = [self._to_school(s) for s in schools]
        return self._run(t_inputs, s_inputs)

    def classify_only(self, teachers: list[dict]) -> list[dict]:
        """Classify teachers without school assignment."""
        results = []
        for t_raw in teachers:
            t = self._to_teacher(t_raw)
            role_key, score, all_scores = classify_teacher(t)
            met, violated = _check_constraints(t, role_key)
            reasons = _build_reasons(t, role_key, score, all_scores)
            role_cfg = ROLES[role_key]
            results.append({
                "teacher_id":           t.teacher_id,
                "teacher_name":         t.name,
                "assigned_role":        role_key,
                "role_label":           role_cfg["label"],
                "role_color":           role_cfg["color"],
                "role_icon":            role_cfg["icon"],
                "role_description":     role_cfg["description"],
                "classification_score": round(score, 2),
                "all_role_scores":      {k: round(v,2) for k,v in all_scores.items()},
                "primary_subject":      t.subjects[0] if t.subjects else "General",
                "std_weekly_hours":     role_cfg["std_hours"],
                "max_schools":          role_cfg["max_schools"],
                "reasons":              reasons,
                "constraints_met":      met,
                "constraints_violated": violated,
            })
        return sorted(results, key=lambda x: x["classification_score"], reverse=True)

    def _run(self, teachers: list[TeacherInput], schools: list[SchoolInput]) -> dict:
        assignments   = []
        already_used  = set()         # school_ids already filled to capacity
        role_tally    = {k: 0 for k in ROLES}
        unassigned    = []

        # Sort teachers: highest TTS first
        teachers_sorted = sorted(teachers, key=lambda t: t.tts_score, reverse=True)

        for t in teachers_sorted:
            role_key, score, all_scores = classify_teacher(t)
            met, violated               = _check_constraints(t, role_key)
            reasons                     = _build_reasons(t, role_key, score, all_scores)
            school_ids                  = _match_schools(t, role_key, schools, already_used)

            if not school_ids:
                unassigned.append({"teacher_id": t.teacher_id, "name": t.name, "reason": "No matching school found"})
                continue

            result = _build_result(t, role_key, score, school_ids, reasons, met, violated)
            assignments.append(result)
            role_tally[role_key] += 1

            # Update school vacancy counters
            for sid in school_ids:
                s = next((sc for sc in schools if sc.school_id == sid), None)
                if s:
                    s.active_teachers += 1
                    s.teacher_shortage = max(0, s.teacher_shortage - 1)
                    if s.active_teachers >= s.max_teachers:
                        already_used.add(sid)

        # Coverage stats
        total_shortage  = sum(s.teacher_shortage for s in schools)
        covered_schools = len([s for s in schools if s.teacher_shortage == 0])
        opt_score       = self._compute_opt_score(assignments, total_shortage, unassigned)
        overloaded      = [a for a in assignments if a.load_pct >= 100]
        rural_covered   = len([a for a in assignments if a.role == "rural_outreach"])

        return {
            "total_teachers_processed": len(teachers_sorted),
            "total_assigned":           len(assignments),
            "total_unassigned":         len(unassigned),
            "unassigned":               unassigned,
            "optimization_score":       opt_score,
            "total_schools":            len(schools),
            "covered_schools":          covered_schools,
            "remaining_shortage":       total_shortage,
            "overloaded_count":         len(overloaded),
            "rural_teachers_deployed":  rural_covered,
            "role_distribution":        role_tally,
            "assignments": [
                {
                    "teacher_id":           a.teacher_id,
                    "teacher_name":         a.teacher_name,
                    "role":                 a.role,
                    "role_label":           a.role_label,
                    "role_color":           a.role_color,
                    "school_ids":           a.school_ids,
                    "primary_subject":      a.primary_subject,
                    "weekly_hours":         a.weekly_hours,
                    "load_pct":             a.load_pct,
                    "classification_score": a.classification_score,
                    "reasons":              a.reasons,
                    "constraints_met":      a.constraints_met,
                    "constraints_violated": a.constraints_violated,
                }
                for a in assignments
            ],
            "alerts": self._generate_alerts(overloaded, total_shortage, unassigned),
        }

    @staticmethod
    def _compute_opt_score(assignments: list, remaining_shortage: int, unassigned: list) -> float:
        if not assignments: return 0.0
        avg_score    = sum(a.classification_score for a in assignments) / len(assignments)
        shortage_pen = min(remaining_shortage * 2, 30)
        unassign_pen = min(len(unassigned) * 3, 20)
        overload_pen = sum(5 for a in assignments if a.load_pct >= 100)
        return round(max(0, avg_score - shortage_pen - unassign_pen - overload_pen), 2)

    @staticmethod
    def _generate_alerts(overloaded: list, shortage: int, unassigned: list) -> list:
        alerts = []
        for a in overloaded:
            alerts.append({"type": "overload", "severity": "warning",
                           "message": f"{a.teacher_name} is at {a.load_pct}% load — redistribute"})
        if shortage > 5:
            alerts.append({"type": "shortage", "severity": "critical",
                           "message": f"Still {shortage} teacher slots unfilled — activate AI tutors"})
        if unassigned:
            alerts.append({"type": "unassigned", "severity": "info",
                           "message": f"{len(unassigned)} teachers could not be matched to any school"})
        return alerts

    # ─── Converters ─────────────────────────────────────────────
    @staticmethod
    def _to_teacher(d: dict) -> TeacherInput:
        return TeacherInput(
            teacher_id         = str(d.get("teacher_id","")),
            name               = d.get("name",""),
            tts_score          = float(d.get("tts_score",0)),
            experience_years   = int(d.get("experience_years",0)),
            subjects           = d.get("subjects",[]),
            skills             = d.get("skills",[]),
            teaching_mode      = d.get("teaching_mode","Hybrid"),
            location           = d.get("location",""),
            state              = d.get("state",""),
            is_rural_priority  = bool(d.get("is_rural_priority",False)),
            weekly_availability= int(d.get("weekly_availability",30)),
            certifications     = d.get("certifications",[]),
            status             = d.get("status","pending"),
        )

    @staticmethod
    def _to_school(d: dict) -> SchoolInput:
        return SchoolInput(
            school_id          = str(d.get("school_id","")),
            name               = d.get("name",""),
            location           = d.get("location",""),
            state              = d.get("state",""),
            is_rural           = bool(d.get("is_rural",False)),
            teacher_shortage   = int(d.get("teacher_shortage",0)),
            required_subjects  = d.get("required_subjects",[]),
            active_teachers    = int(d.get("active_teachers",0)),
            max_teachers       = int(d.get("max_teachers",10)),
        )
