"""Optional authentication routes with Argon2 hashing and HTTPOnly session cookies."""

from datetime import datetime, timezone
from fastapi import APIRouter, Cookie, Depends, HTTPException, Request, Response, status
from sqlalchemy.orm import Session

from app.api.dependencies import get_optional_current_user
from app.core.security import (
    SESSION_COOKIE_NAME,
    clear_session_cookie,
    generate_session_token,
    hash_password,
    hash_session_token,
    limiter,
    session_expiry_utc,
    set_session_cookie,
    verify_password,
)
from app.database.session import get_db
from app.models.entities import User, UserSession
from app.schemas.schemas import AuthUserWrapperOut, LoginRequest, RegisterRequest, UserOut

router = APIRouter(prefix="/auth")


@router.post("/register", response_model=AuthUserWrapperOut, status_code=status.HTTP_201_CREATED)
@limiter.limit("10/minute")
def register_user(
    request: Request,
    response: Response,
    payload: RegisterRequest,
    db: Session = Depends(get_db),
) -> AuthUserWrapperOut:
    normalized_email = payload.email.strip().lower()
    existing = db.query(User).filter(User.email == normalized_email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email address already exists.",
        )

    user = User(
        email=normalized_email,
        full_name=payload.full_name.strip(),
        password_hash=hash_password(payload.password),
        preferred_emergency_region=payload.preferred_emergency_region,
    )
    db.add(user)
    db.flush()

    raw_token = generate_session_token()
    db.add(
        UserSession(
            user_id=user.id,
            token_hash=hash_session_token(raw_token),
            expires_at=session_expiry_utc(),
        )
    )
    db.commit()
    db.refresh(user)
    set_session_cookie(response, raw_token)
    return AuthUserWrapperOut(user=UserOut.model_validate(user))


@router.post("/login", response_model=AuthUserWrapperOut)
@limiter.limit("15/minute")
def login_user(
    request: Request,
    response: Response,
    payload: LoginRequest,
    db: Session = Depends(get_db),
) -> AuthUserWrapperOut:
    normalized_email = payload.email.strip().lower()
    user = db.query(User).filter(User.email == normalized_email, User.is_active.is_(True)).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email address or password.",
        )

    raw_token = generate_session_token()
    db.add(
        UserSession(
            user_id=user.id,
            token_hash=hash_session_token(raw_token),
            expires_at=session_expiry_utc(),
        )
    )
    db.commit()
    set_session_cookie(response, raw_token)
    return AuthUserWrapperOut(user=UserOut.model_validate(user))


@router.post("/logout")
def logout_user(
    response: Response,
    session_token: str | None = Cookie(default=None, alias=SESSION_COOKIE_NAME),
    db: Session = Depends(get_db),
) -> dict:
    if session_token:
        token_hash = hash_session_token(session_token)
        session_row = db.query(UserSession).filter(UserSession.token_hash == token_hash).first()
        if session_row and session_row.revoked_at is None:
            session_row.revoked_at = datetime.now(timezone.utc)
            db.commit()
    clear_session_cookie(response)
    return {"status": "signed_out"}


@router.get("/me", response_model=AuthUserWrapperOut)
def get_me(current_user: User | None = Depends(get_optional_current_user)) -> AuthUserWrapperOut:
    return AuthUserWrapperOut(user=UserOut.model_validate(current_user) if current_user else None)
