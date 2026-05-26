# Auth
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Any
from uuid import UUID
from datetime import datetime
from enum import Enum

# ── Auth ──────────────────────────────────────────────
class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)
    role: str = Field(default="teacher")
    name: str

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user_id: str
    role: str

class RefreshRequest(BaseModel):
    refresh_token: str

# ── Teacher ───────────────────────────────────────────
class TeacherProfileCreate(BaseModel):
    name: str
    subjects: List[str] = []
    skills: List[str] = []
    experience_years: int = 0
    teaching_mode: str = "Hybrid"
    location: str = ""
    state: str = ""
    salary_min: Optional[int] = None
    salary_max: Optional[int] = None
    is_rural_priority: bool = False

class TeacherProfileUpdate(BaseModel):
    name: Optional[str] = None
    subjects: Optional[List[str]] = None
    skills: Optional[List[str]] = None
    experience_years: Optional[int] = None
    teaching_mode: Optional[str] = None
    location: Optional[str] = None
    state: Optional[str] = None
    salary_min: Optional[int] = None
    salary_max: Optional[int] = None
    is_rural_priority: Optional[bool] = None
    availability: Optional[dict] = None

class TeacherOut(BaseModel):
    teacher_id: UUID
    name: str
    subjects: List[str]
    skills: List[str]
    experience_years: int
    teaching_mode: str
    location: str
    state: str
    tts_score: float
    status: str
    is_rural_priority: bool
    model_config = {"from_attributes": True}

# ── School ────────────────────────────────────────────
class SchoolCreate(BaseModel):
    name: str
    location: str
    state: str
    school_type: str = "school"
    is_rural: bool = False
    required_subjects: List[str] = []
    contact_email: Optional[EmailStr] = None

class SchoolOut(BaseModel):
    school_id: UUID
    name: str
    location: str
    state: str
    school_type: str
    is_rural: bool
    active_teachers: int
    teacher_shortage: int
    required_subjects: List[str]
    model_config = {"from_attributes": True}

# ── Recruitment ───────────────────────────────────────
class ApplicationCreate(BaseModel):
    teacher_id: UUID
    school_id: UUID
    subject: str

class ApplicationOut(BaseModel):
    app_id: UUID
    teacher_id: UUID
    school_id: UUID
    subject: str
    status: str
    match_score: float
    applied_at: datetime
    model_config = {"from_attributes": True}

# ── Matching ──────────────────────────────────────────
class MatchRequest(BaseModel):
    query: str
    mode: Optional[str] = None
    subject: Optional[str] = None
    min_tts: float = 0
    rural_only: bool = False
    limit: int = 10

class MatchResult(BaseModel):
    teacher_id: str
    name: str
    subject: str
    tts_score: float
    match_score: float
    location: str
    mode: str
    skills: List[str]
    reasons: List[str]

# ── TTS ───────────────────────────────────────────────
class TTSOut(BaseModel):
    teacher_id: str
    total_score: float
    expertise_score: float
    teaching_quality_score: float
    feedback_score: float
    reliability_score: float
    breakdown: dict
    computed_at: datetime
    model_config = {"from_attributes": True}

# ── Interview ─────────────────────────────────────────
class InterviewCreate(BaseModel):
    # UUID-based (used when scheduling from pipeline with known IDs)
    app_id: Optional[UUID] = None
    teacher_id: Optional[UUID] = None
    school_id: Optional[UUID] = None
    scheduled_at: Optional[datetime] = None
    # Free-text fields (used when scheduling via manual form)
    teacher: Optional[str] = None
    institution: Optional[str] = None
    subject: Optional[str] = None
    datetime: Optional[str] = None
    mode: str = "Online"
    meeting_link: Optional[str] = None

class InterviewOut(BaseModel):
    interview_id: UUID
    teacher_id: UUID
    school_id: UUID
    scheduled_at: datetime
    mode: str
    meeting_link: Optional[str]
    status: str
    model_config = {"from_attributes": True}

# ── Allocation ────────────────────────────────────────
class AllocationCreate(BaseModel):
    teacher_id: UUID
    school_ids: List[str]
    weekly_hours: int
    is_backup: bool = False
    is_rural: bool = False

class AllocationOut(BaseModel):
    allocation_id: UUID
    teacher_id: UUID
    school_ids: List[str]
    weekly_hours: int
    load_percentage: float
    is_rural: bool
    model_config = {"from_attributes": True}

# ── Chat ──────────────────────────────────────────────
class MessageSend(BaseModel):
    receiver_id: str
    text: str
    attachment_url: Optional[str] = None

class MessageOut(BaseModel):
    message_id: str
    sender_id: str
    receiver_id: str
    text: str
    sent_at: datetime

# ── Notification ──────────────────────────────────────
class NotifSend(BaseModel):
    user_id: UUID
    title: str
    message: str
    notif_type: str = "push"

# ── Feedback ──────────────────────────────────────────
class FeedbackCreate(BaseModel):
    teacher_id: UUID
    student_name: str
    rating: float = Field(ge=1, le=5)
    comment: Optional[str] = None

class FeedbackOut(BaseModel):
    feedback_id: UUID
    teacher_id: UUID
    student_name: str
    rating: float
    comment: Optional[str]
    sentiment: str
    model_config = {"from_attributes": True}
