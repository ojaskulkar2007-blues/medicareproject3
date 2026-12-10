"""Public API routes: health, symptoms, diseases, models, analytics, predict, feedback, insights."""

import json
import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlalchemy.orm import Session

from app.api.dependencies import get_optional_current_user
from app.core.security import limiter
from app.database.session import get_db
from app.models.entities import (
    DiseaseCatalog,
    Feedback,
    ModelMetric,
    ModelVersion,
    PredictionResult,
    PredictionSession,
    SymptomCatalog,
    User,
)
from app.schemas.schemas import (
    AnalyticsResponseOut,
    AssistantExplainIn,
    AssistantExplainOut,
    ClassPerformanceOut,
    ConfusionMatrixSampleOut,
    DatasetInfoOut,
    DiseaseDetailOut,
    DiseaseListResponse,
    DiseaseSummaryOut,
    FeedbackCreateIn,
    FeedbackResponseOut,
    ModelMetricOut,
    PredictionResponseOut,
    PredictRequest,
    RankedConditionOut,
    SymptomItemOut,
    SymptomListResponse,
)
from app.services.assistant import explain_educational_query
from app.services.emergency import evaluate_red_flags
from app.services.knowledge_base import HEALTH_INSIGHTS_DATA, slugify
from app.services.ml_inference import ModelNotTrainedError, model_registry

router = APIRouter()


@router.get("/health")
def get_health(db: Session = Depends(get_db)) -> dict:
    symptom_count = db.query(SymptomCatalog).count()
    disease_count = db.query(DiseaseCatalog).count()
    manifest = model_registry.active_manifest
    return {
        "status": "ok",
        "database": "connected",
        "ml_ready": model_registry.is_ready,
        "active_model": manifest.get("algorithm_name") if manifest else None,
        "symptom_count": symptom_count,
        "disease_count": disease_count,
    }


@router.get("/symptoms", response_model=SymptomListResponse)
def list_symptoms(
    category: str | None = Query(default=None),
    q: str | None = Query(default=None, max_length=100),
    db: Session = Depends(get_db),
) -> SymptomListResponse:
    query = db.query(SymptomCatalog)
    if category and category != "All":
        query = query.filter(SymptomCatalog.category == category)
    if q and q.strip():
        needle = f"%{q.strip().lower()}%"
        query = query.filter(SymptomCatalog.dataset_column.ilike(needle))
    rows = query.order_by(SymptomCatalog.display_name.asc()).all()
    items = [SymptomItemOut.model_validate(r) for r in rows]
    return SymptomListResponse(items=items, total=len(items))


def _serialize_disease_summary(row: DiseaseCatalog) -> DiseaseSummaryOut:
    return DiseaseSummaryOut(
        id=row.id,
        slug=row.slug,
        name=row.name,
        category=row.category,
        overview=row.overview,
        common_symptoms=json.loads(row.common_symptoms_json),
        in_ml_model=row.in_ml_model,
        last_reviewed_at=row.last_reviewed_at,
    )


@router.get("/diseases", response_model=DiseaseListResponse)
def list_diseases(
    category: str | None = Query(default=None),
    q: str | None = Query(default=None, max_length=100),
    letter: str | None = Query(default=None, max_length=3),
    db: Session = Depends(get_db),
) -> DiseaseListResponse:
    all_rows = db.query(DiseaseCatalog).order_by(DiseaseCatalog.name.asc()).all()
    categories = sorted({r.category for r in all_rows})
    filtered = all_rows
    if category and category != "All":
        filtered = [r for r in filtered if r.category == category]
    if letter and letter != "All" and len(letter) == 1:
        filtered = [r for r in filtered if r.name.upper().startswith(letter.upper())]
    if q and q.strip():
        needle = q.strip().lower()
        filtered = [
            r
            for r in filtered
            if needle in r.name.lower()
            or needle in r.overview.lower()
            or needle in r.common_symptoms_json.lower()
        ]
    items = [_serialize_disease_summary(r) for r in filtered]
    return DiseaseListResponse(items=items, categories=categories, total=len(items))


@router.get("/diseases/{slug}", response_model=DiseaseDetailOut)
def get_disease_detail(slug: str, db: Session = Depends(get_db)) -> DiseaseDetailOut:
    row = db.query(DiseaseCatalog).filter(DiseaseCatalog.slug == slug).first()
    if not row:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Requested condition was not found in the Disease Knowledge Library.",
        )
    return DiseaseDetailOut(
        id=row.id,
        slug=row.slug,
        name=row.name,
        category=row.category,
        overview=row.overview,
        common_symptoms=json.loads(row.common_symptoms_json),
        causes=json.loads(row.causes_json),
        risk_factors=json.loads(row.risk_factors_json),
        when_to_seek_care=row.when_to_seek_care,
        references=json.loads(row.references_json),
        last_reviewed_at=row.last_reviewed_at,
        in_ml_model=row.in_ml_model,
    )


@router.get("/models")
def list_models(db: Session = Depends(get_db)) -> dict:
    versions = db.query(ModelVersion).order_by(ModelVersion.trained_at.desc()).all()
    report = model_registry.get_analytics_report()
    if not versions and report:
        return {
            "active_model": report.get("active_model"),
            "models": report.get("models", []),
        }
    return {
        "active_model": next((v.algorithm_name for v in versions if v.is_active), None),
        "models": [
            {
                "version_tag": v.version_tag,
                "algorithm_name": v.algorithm_name,
                "is_active": v.is_active,
                "dataset_version": v.dataset_version,
                "feature_count": v.feature_count,
                "class_count": v.class_count,
                "trained_at": v.trained_at,
            }
            for v in versions
        ],
    }


@router.get("/analytics", response_model=AnalyticsResponseOut)
def get_analytics(db: Session = Depends(get_db)) -> AnalyticsResponseOut:
    report = model_registry.get_analytics_report()
    if not report:
        # Check DB metrics fallback if report JSON absent
        db_versions = db.query(ModelVersion).all()
        if not db_versions:
            return AnalyticsResponseOut(
                models_trained=False,
                active_model=None,
                dataset_info=None,
                models=[],
                confusion_matrix_sample=None,
                class_performance=[],
            )

    ds_raw = report.get("dataset_info") if report else None
    dataset_info = DatasetInfoOut(**ds_raw) if ds_raw else None
    models = [ModelMetricOut(**m) for m in report.get("models", [])] if report else []
    cm_raw = report.get("confusion_matrix_sample") if report else None
    cm = ConfusionMatrixSampleOut(**cm_raw) if cm_raw else None
    cls_rows = [ClassPerformanceOut(**c) for c in report.get("class_performance", [])] if report else []

    return AnalyticsResponseOut(
        models_trained=len(models) > 0,
        active_model=report.get("active_model") if report else None,
        dataset_info=dataset_info,
        models=models,
        confusion_matrix_sample=cm,
        class_performance=cls_rows,
    )


@router.post("/predict", response_model=PredictionResponseOut)
@limiter.limit("30/minute")
def predict_conditions(
    request: Request,
    payload: PredictRequest,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_current_user),
) -> PredictionResponseOut:
    ctx = payload.context
    region = ctx.emergency_region if ctx else "IN"
    severity = ctx.severity if ctx else "moderate"
    free_text = ctx.description if ctx else None

    # 1. Independent Emergency Screening FIRST (decoupled from ML inference)
    emergency_notice = evaluate_red_flags(
        symptoms=payload.symptoms,
        free_text=free_text,
        severity=severity,
        region=region,
    )

    # 2. Real ML Prediction
    try:
        ml_out = model_registry.predict(payload.symptoms, top_k=5)
    except ModelNotTrainedError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc

    # Match library slugs where available
    library_slugs = {
        row.name.lower(): row.slug
        for row in db.query(DiseaseCatalog).all()
    }
    library_by_slug = {
        row.slug: row.slug
        for row in db.query(DiseaseCatalog).all()
    }

    ranked_conditions: list[RankedConditionOut] = []
    for pred in ml_out["predictions"]:
        name_lower = pred["disease_name"].lower()
        cand_slug = slugify(pred["disease_name"])
        matched_slug = library_slugs.get(name_lower) or library_by_slug.get(cand_slug)
        ranked_conditions.append(
            RankedConditionOut(
                rank=pred["rank"],
                disease_name=pred["disease_name"],
                disease_slug=matched_slug,
                model_score=pred["model_score"],
                score_label=pred["score_label"],
                matched_symptoms=pred["matched_symptoms"],
                explanation=pred["explanation"],
            )
        )

    result_status = "ranked"
    if emergency_notice.triggered:
        result_status = "emergency_flagged"
    elif ml_out["abstention_triggered"]:
        result_status = "insufficient_information"

    session_uuid = str(uuid.uuid4())
    analyzed_at = datetime.now(timezone.utc)

    # Persist session cleanly (without storing raw free-text notes if anonymous; minimal metadata only)
    active_model_row = (
        db.query(ModelVersion)
        .filter(ModelVersion.version_tag == ml_out["model_version"])
        .first()
    )
    session_row = PredictionSession(
        session_uuid=session_uuid,
        user_id=current_user.id if current_user else None,
        model_version_id=active_model_row.id if active_model_row else None,
        selected_symptoms_json=json.dumps(ml_out["validated_symptoms"]),
        context_metadata_json=json.dumps(
            {
                "duration": ctx.duration if ctx else "1-3 days",
                "severity": severity,
                "frequency": ctx.frequency if ctx else "Intermittent",
                "emergency_region": region,
            }
        ),
        emergency_triggered=emergency_notice.triggered,
        abstention_triggered=ml_out["abstention_triggered"],
        created_at=analyzed_at,
    )
    db.add(session_row)
    db.flush()

    for cond in ranked_conditions:
        db.add(
            PredictionResult(
                prediction_session_id=session_row.id,
                rank=cond.rank,
                disease_name=cond.disease_name,
                disease_slug=cond.disease_slug,
                model_score=cond.model_score,
                matched_symptoms_json=json.dumps(cond.matched_symptoms),
                explanation=cond.explanation,
            )
        )
    db.commit()

    return PredictionResponseOut(
        session_uuid=session_uuid,
        analyzed_at=analyzed_at,
        validated_symptoms=ml_out["validated_symptoms"],
        unsupported_symptoms=ml_out["unsupported_symptoms"],
        model_identifier=ml_out["model_identifier"],
        model_algorithm=ml_out["model_algorithm"],
        model_version=ml_out["model_version"],
        result_status=result_status,
        abstention_reason=ml_out["abstention_reason"],
        emergency_notice=emergency_notice,
        predictions=ranked_conditions,
        context_usage_note=(
            "Only validated clinical symptom features feed the ML classifier vector. "
            "Duration, severity, and emergency region are used for independent safety screening "
            "and summary organization."
        ),
        limitations=[
            "Classifier outputs are uncalibrated similarity scores, not verified medical probabilities.",
            "Training data comes from public symptom-disease records and reflects dataset class biases.",
            "Lab tests, vital signs, physical exams, and patient history are not evaluated here.",
        ],
        safety_notice=(
            "Educational prototype only. This output is not a medical diagnosis and must not "
            "replace evaluation by a licensed clinician."
        ),
    )


@router.post("/feedback", response_model=FeedbackResponseOut, status_code=status.HTTP_201_CREATED)
@limiter.limit("10/minute")
def submit_feedback(
    request: Request,
    payload: FeedbackCreateIn,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_current_user),
) -> FeedbackResponseOut:
    row = Feedback(
        user_id=current_user.id if current_user else None,
        category=payload.category.strip(),
        subject=payload.subject.strip(),
        message=payload.message.strip(),
        rating=payload.rating,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return FeedbackResponseOut(
        id=row.id,
        status="recorded",
        message="Thank you — your feedback has been saved for product review.",
    )


@router.get("/insights")
def get_health_insights() -> dict:
    return HEALTH_INSIGHTS_DATA


@router.post("/assistant/explain", response_model=AssistantExplainOut)
@limiter.limit("20/minute")
def assistant_explain(request: Request, payload: AssistantExplainIn) -> AssistantExplainOut:
    return explain_educational_query(payload.question)
