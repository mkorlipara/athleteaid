from datetime import datetime
from enum import Enum
from typing import Literal

from pydantic import BaseModel, Field, field_validator

REQUIRED_DISCLAIMER = (
    "This is not a medical diagnosis. Seek a licensed clinician for diagnosis "
    "or urgent care if symptoms are severe or worsening."
)


class BodySide(str, Enum):
    LEFT = "left"
    RIGHT = "right"
    BOTH = "both"
    NOT_SURE = "not_sure"


class Onset(str, Enum):
    SUDDEN = "sudden"
    GRADUAL = "gradual"


class Mechanism(str, Enum):
    TWIST = "twist"
    FALL = "fall"
    IMPACT = "impact"
    OVERUSE = "overuse"
    LIFTING = "lifting"
    RUNNING = "running"
    CONTACT_SPORT = "contact_sport"
    UNKNOWN = "unknown"


class PainQuality(str, Enum):
    SHARP = "sharp"
    DULL = "dull"
    ACHING = "aching"
    BURNING = "burning"
    THROBBING = "throbbing"


class SwellingLevel(str, Enum):
    NONE = "none"
    MILD = "mild"
    MODERATE = "moderate"
    SEVERE = "severe"


class YesNo(str, Enum):
    YES = "yes"
    NO = "no"


class YesNoNA(str, Enum):
    YES = "yes"
    NO = "no"
    NOT_APPLICABLE = "not_applicable"


class SymptomIntake(BaseModel):
    selected_region: str
    sub_region: str | None = None
    selected_side: BodySide
    onset: Onset
    mechanism: Mechanism
    pain_severity: int = Field(ge=1, le=10)
    pain_quality: PainQuality
    swelling: SwellingLevel
    bruising: YesNo
    reduced_range_of_motion: YesNo
    numbness_or_tingling: YesNo
    weakness: YesNo
    able_to_bear_weight: YesNoNA
    free_text_description: str = Field(default="", max_length=5000)

    @field_validator("selected_region")
    @classmethod
    def validate_region(cls, v: str) -> str:
        allowed = {
            "neck",
            "shoulder",
            "elbow",
            "wrist_hand",
            "lower_back",
            "hip",
            "knee",
            "ankle_foot",
        }
        if v not in allowed:
            raise ValueError(f"Invalid region. Must be one of: {', '.join(sorted(allowed))}")
        return v


class LikelyStructure(BaseModel):
    name: str
    why_relevant: str


class RedFlagItem(BaseModel):
    flag: str
    present: bool
    reason: str
    recommended_action: str


class PossibleCategory(BaseModel):
    category: str
    supporting_clues: list[str]
    against_or_uncertain: list[str]
    confidence: Literal["low", "medium", "high"]


class TriageReport(BaseModel):
    disclaimer: str
    selected_region: str
    selected_side: str
    likely_structures: list[LikelyStructure]
    red_flags: list[RedFlagItem]
    possible_categories: list[PossibleCategory]
    follow_up_questions: list[str]
    conservative_care: list[str]
    seek_care_if: list[str]
    uncertainty_notes: list[str]
    retrieved_context: list[str]


class SessionCreateResponse(BaseModel):
    session_id: str
    created_at: datetime


class ImageClassifierResult(BaseModel):
    predicted_region: str | None = None
    confidence: float | None = None
    message: str


class ImageUploadResponse(BaseModel):
    filename: str
    content_type: str
    size_bytes: int
    classifier: ImageClassifierResult


class TriageRequest(BaseModel):
    session_id: str | None = None
    symptoms: SymptomIntake
    image_metadata: dict | None = None

    @field_validator("session_id", mode="before")
    @classmethod
    def empty_session_to_none(cls, v: str | None) -> str | None:
        if v is None or (isinstance(v, str) and not v.strip()):
            return None
        return v.strip() if isinstance(v, str) else v


class TriageResponse(BaseModel):
    session_id: str
    report: TriageReport
    has_urgent_red_flags: bool


class SessionDetail(BaseModel):
    session_id: str
    created_at: datetime
    selected_region: str | None
    selected_side: str | None
    symptoms: SymptomIntake | None
    image_metadata: dict | None
    report: TriageReport | None
    has_urgent_red_flags: bool


class HealthResponse(BaseModel):
    status: str
    service: str


class ReadyResponse(BaseModel):
    ready: bool
    database: str
    env: str
