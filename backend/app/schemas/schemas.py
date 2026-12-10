"""Pydantic v2 request and response schemas for MediCare API."""

from datetime import datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


EmergencyRegion = Literal["IN", "US", "UK", "EU", "AU"]
SeverityLevel = Literal["mild", "moderate", "severe"]


class SymptomItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    slug: str
    display_name: str
    dataset_column: str
    category: str
    is_red_flag: bool
    description: str


class SymptomListResponse(BaseModel):
    items: list[SymptomItemOut]
    total: int


class DiseaseReferenceOut(BaseModel):
    title: str
    organization: str
    url: str


class DiseaseSummaryOut(BaseModel):
    id: int
    slug: str
    name: str
    category: str
    overview: str
    common_symptoms: list[str]
    in_ml_model: bool
    last_reviewed_at: str


class DiseaseListResponse(BaseModel):
    items: list[DiseaseSummaryOut]
    categories: list[str]
    total: int


class DiseaseDetailOut(DiseaseSummaryOut):
    causes: list[str]
    risk_factors: list[str]
    when_to_seek_care: str
    references: list[DiseaseReferenceOut]


class PredictionContextIn(BaseModel):
    duration: str | None = Field(default="1-3 days", max_length=64)
    severity: SeverityLevel = "moderate"
    frequency: str | None = Field(default="Intermittent", max_length=64)
    description: str | None = Field(default=None, max_length=350)
    emergency_region: EmergencyRegion = "IN"


class PredictRequest(BaseModel):
    symptoms: list[str] = Field(..., min_length=1, max_length=25)
    context: PredictionContextIn | None = None

    @field_validator("symptoms")
    @classmethod
    def sanitize_symptoms(cls, values: list[str]) -> list[str]:
        cleaned: list[str] = []
        seen: set[str] = set()
        for raw in values:
            norm = " ".join(raw.strip().lower().replace("_", " ").replace("-", " ").split())
            if norm and norm not in seen:
                seen.add(norm)
                cleaned.append(norm)
        if not cleaned:
            raise ValueError("At least one valid non-empty symptom is required.")
        return cleaned


class EmergencyNoticeOut(BaseModel):
    triggered: bool
    region: EmergencyRegion
    emergency_number: str
    matched_red_flags: list[str]
    headline: str
    guidance: str
    disclaimer: str


class RankedConditionOut(BaseModel):
    rank: int
    disease_name: str
    disease_slug: str | None
    model_score: float
    score_label: str
    matched_symptoms: list[str]
    explanation: str


class PredictionResponseOut(BaseModel):
    session_uuid: str
    analyzed_at: datetime
    validated_symptoms: list[str]
    unsupported_symptoms: list[str]
    model_identifier: str
    model_algorithm: str
    model_version: str
    result_status: Literal["ranked", "insufficient_information", "emergency_flagged"]
    abstention_reason: str | None
    emergency_notice: EmergencyNoticeOut
    predictions: list[RankedConditionOut]
    context_usage_note: str
    limitations: list[str]
    safety_notice: str


class ModelMetricOut(BaseModel):
    algorithm_name: str
    version_tag: str
    is_active: bool
    split_type: str
    accuracy: float
    precision_macro: float
    recall_macro: float
    f1_macro: float
    precision_weighted: float
    recall_weighted: float
    f1_weighted: float
    top_3_accuracy: float | None = None
    cv_accuracy_mean: float | None = None
    cv_f1_macro_mean: float | None = None
    evaluated_at: datetime


class ClassPerformanceOut(BaseModel):
    disease: str
    precision: float
    recall: float
    f1_score: float
    support: int


class DatasetInfoOut(BaseModel):
    source_name: str
    source_license: str
    raw_row_count: int
    cleaned_row_count: int
    feature_count: int
    class_count: int
    train_split_count: int
    test_split_count: int
    split_ratio: str
    evaluation_timestamp: datetime | None
    limitations: list[str]


class ConfusionMatrixSampleOut(BaseModel):
    labels: list[str]
    matrix: list[list[int]]
    note: str


class AnalyticsResponseOut(BaseModel):
    models_trained: bool
    active_model: str | None
    dataset_info: DatasetInfoOut | None
    models: list[ModelMetricOut]
    confusion_matrix_sample: ConfusionMatrixSampleOut | None
    class_performance: list[ClassPerformanceOut]


class FeedbackCreateIn(BaseModel):
    category: str = Field(..., min_length=2, max_length=64)
    subject: str = Field(..., min_length=4, max_length=120)
    message: str = Field(..., min_length=10, max_length=2000)
    rating: int = Field(default=5, ge=1, le=5)


class FeedbackResponseOut(BaseModel):
    id: int
    status: str
    message: str


class RegisterRequest(BaseModel):
    email: EmailStr
    full_name: str = Field(..., min_length=2, max_length=80)
    password: str = Field(..., min_length=8, max_length=128)
    preferred_emergency_region: EmergencyRegion = "IN"

    @field_validator("password")
    @classmethod
    def check_password_strength(cls, v: str) -> str:
        if not any(c.isalpha() for c in v) or not any(c.isdigit() for c in v):
            raise ValueError("Password must include at least one letter and one number.")
        return v


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: str
    full_name: str
    preferred_emergency_region: EmergencyRegion
    created_at: datetime


class AuthUserWrapperOut(BaseModel):
    user: UserOut | None


class ProfileUpdateIn(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=80)
    preferred_emergency_region: EmergencyRegion | None = None


class HistoryEntryOut(BaseModel):
    session_uuid: str
    analyzed_at: datetime
    selected_symptoms: list[str]
    emergency_triggered: bool
    abstention_triggered: bool
    model_algorithm: str | None
    top_prediction: str | None
    top_score: float | None


class HistoryListResponseOut(BaseModel):
    items: list[HistoryEntryOut]


class AssistantExplainIn(BaseModel):
    question: str = Field(..., min_length=3, max_length=400)


class AssistantExplainOut(BaseModel):
    answer: str
    source_type: Literal["verified_glossary", "llm_assisted"]
    matched_topics: list[str]
    disclaimer: str
