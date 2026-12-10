"""Security utilities: Argon2 password hashing, HMAC session tokens, rate limiter."""

import hashlib
import hmac
import secrets
from datetime import datetime, timedelta, timezone
from fastapi import Response
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
from slowapi import Limiter
from slowapi.util import get_remote_address

from app.core.config import get_settings

SESSION_COOKIE_NAME = "medicare_session"

_ph = PasswordHasher()
limiter = Limiter(key_func=get_remote_address)


def hash_password(password: str) -> str:
    """Hash a plaintext password using Argon2id."""
    return _ph.hash(password)


def verify_password(password: str, password_hash: str) -> bool:
    """Verify a password against its stored Argon2id hash."""
    try:
        return _ph.verify(password_hash, password)
    except VerifyMismatchError:
        return False
    except Exception:
        return False


def generate_session_token() -> str:
    """Generate a high-entropy opaque session token."""
    return secrets.token_urlsafe(32)


def hash_session_token(raw_token: str) -> str:
    """Compute keyed HMAC-SHA256 digest of a session token for database storage."""
    secret = get_settings().medicare_secret_key.encode("utf-8")
    return hmac.new(secret, raw_token.encode("utf-8"), hashlib.sha256).hexdigest()


def session_expiry_utc() -> datetime:
    ttl = get_settings().medicare_session_ttl_hours
    return datetime.now(timezone.utc) + timedelta(hours=ttl)


def set_session_cookie(response: Response, raw_token: str) -> None:
    settings = get_settings()
    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=raw_token,
        httponly=True,
        samesite="lax",
        secure=settings.medicare_cookie_secure,
        max_age=settings.medicare_session_ttl_hours * 3600,
        path="/",
    )


def clear_session_cookie(response: Response) -> None:
    response.delete_cookie(
        key=SESSION_COOKIE_NAME,
        httponly=True,
        samesite="lax",
        path="/",
    )
