"""Main FastAPI application entry point for MediCare."""

from contextlib import asynccontextmanager
import logging
from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware

from app.api.routes import account, admin, auth, public
from app.core.config import get_settings
from app.core.logging_config import SafeRequestLoggingMiddleware, configure_logging
from app.core.security import limiter
from app.database.session import Base, SessionLocal, engine
from app.services.knowledge_base import seed_initial_catalog, sync_symptoms_from_columns
from app.services.ml_inference import model_registry

logger = configure_logging()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    # Ensure schema tables exist for local dev & test runs; Alembic manages migrations cleanly too.
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_initial_catalog(db)
        if model_registry.ensure_loaded() and model_registry.feature_columns:
            sync_symptoms_from_columns(db, model_registry.feature_columns)
    finally:
        db.close()
    yield


def create_app() -> FastAPI:
    settings = get_settings()

    if settings.is_production:
        if (
            settings.medicare_secret_key == "change-this-to-a-long-random-hex-secret-in-production"
            or len(settings.medicare_secret_key) < 32
        ):
            logger.warning(
                "Production mode detected with a placeholder or short MEDICARE_SECRET_KEY; set a strong 64-char random secret."
            )
        if not settings.medicare_cookie_secure:
            logger.warning(
                "Production mode detected with MEDICARE_COOKIE_SECURE=false; enable true behind HTTPS."
            )

    docs_url = "/docs" if settings.docs_enabled else None
    redoc_url = "/redoc" if settings.docs_enabled else None
    openapi_url = "/openapi.json" if settings.docs_enabled else None

    app = FastAPI(
        title=settings.medicare_app_name,
        version="1.0.0",
        description=(
            "Educational healthcare awareness & machine learning symptom analysis REST API. "
            "Not a medical diagnostic device."
        ),
        docs_url=docs_url,
        redoc_url=redoc_url,
        openapi_url=openapi_url,
        lifespan=lifespan,
    )

    app.state.limiter = limiter

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Content-Type", "Authorization"],
    )
    app.add_middleware(SlowAPIMiddleware)
    app.add_middleware(SafeRequestLoggingMiddleware)

    @app.exception_handler(RateLimitExceeded)
    async def rate_limit_handler(_request: Request, _exc: RateLimitExceeded) -> JSONResponse:
        return JSONResponse(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            content={"detail": "Too many requests. Please pause briefly and try again."},
        )

    @app.exception_handler(RequestValidationError)
    async def validation_error_handler(
        _request: Request, exc: RequestValidationError
    ) -> JSONResponse:
        errors = [
            f"{'.'.join(str(p) for p in err.get('loc', []))}: {err.get('msg')}"
            for err in exc.errors()
        ]
        return JSONResponse(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            content={"detail": "Validation failed", "errors": errors},
        )

    @app.exception_handler(Exception)
    async def unhandled_exception_handler(_request: Request, exc: Exception) -> JSONResponse:
        logging.getLogger("medicare.error").error("Unhandled server exception: %s", type(exc).__name__)
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"detail": "An unexpected internal error occurred."},
        )

    app.include_router(admin.router)
    app.include_router(public.router, prefix="/api", tags=["Public"])
    app.include_router(auth.router, prefix="/api", tags=["Authentication"])
    app.include_router(account.router, prefix="/api", tags=["Account"])

    return app


app = create_app()
