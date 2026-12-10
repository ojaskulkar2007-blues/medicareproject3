"""Authenticated user account, history management, profile update, and deletion."""

import json
from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

from app.api.dependencies import get_required_current_user
from app.core.security import clear_session_cookie
from app.database.session import get_db
from app.models.entities import ModelVersion, PredictionResult, PredictionSession, User
from app.schemas.schemas import (
    AuthUserWrapperOut,
    HistoryEntryOut,
    HistoryListResponseOut,
    ProfileUpdateIn,
    UserOut,
)

router = APIRouter(prefix="/account")


@router.get("/history", response_model=HistoryListResponseOut)
def get_account_history(
    current_user: User = Depends(get_required_current_user),
    db: Session = Depends(get_db),
) -> HistoryListResponseOut:
    sessions = (
        db.query(PredictionSession)
        .filter(PredictionSession.user_id == current_user.id)
        .order_by(PredictionSession.created_at.desc())
        .limit(50)
        .all()
    )
    items: list[HistoryEntryOut] = []
    for s in sessions:
        top_res = (
            db.query(PredictionResult)
            .filter(PredictionResult.prediction_session_id == s.id)
            .order_by(PredictionResult.rank.asc())
            .first()
        )
        mv = (
            db.query(ModelVersion).filter(ModelVersion.id == s.model_version_id).first()
            if s.model_version_id
            else None
        )
        items.append(
            HistoryEntryOut(
                session_uuid=s.session_uuid,
                analyzed_at=s.created_at,
                selected_symptoms=json.loads(s.selected_symptoms_json),
                emergency_triggered=s.emergency_triggered,
                abstention_triggered=s.abstention_triggered,
                model_algorithm=mv.algorithm_name if mv else None,
                top_prediction=top_res.disease_name if top_res else None,
                top_score=top_res.model_score if top_res else None,
            )
        )
    return HistoryListResponseOut(items=items)


@router.delete("/history")
def clear_account_history(
    current_user: User = Depends(get_required_current_user),
    db: Session = Depends(get_db),
) -> dict:
    sessions = (
        db.query(PredictionSession)
        .filter(PredictionSession.user_id == current_user.id)
        .all()
    )
    count = len(sessions)
    for row in sessions:
        db.delete(row)
    db.commit()
    return {"deleted_count": count}


@router.patch("/profile", response_model=AuthUserWrapperOut)
def update_account_profile(
    payload: ProfileUpdateIn,
    current_user: User = Depends(get_required_current_user),
    db: Session = Depends(get_db),
) -> AuthUserWrapperOut:
    if payload.full_name is not None:
        current_user.full_name = payload.full_name.strip()
    if payload.preferred_emergency_region is not None:
        current_user.preferred_emergency_region = payload.preferred_emergency_region
    db.add(current_user)
    db.commit()
    db.refresh(current_user)
    return AuthUserWrapperOut(user=UserOut.model_validate(current_user))


@router.delete("")
def delete_account(
    response: Response,
    current_user: User = Depends(get_required_current_user),
    db: Session = Depends(get_db),
) -> dict:
    db.delete(current_user)
    db.commit()
    clear_session_cookie(response)
    return {"status": "account_deleted"}
