"""Privacy-preserving structured logging middleware (no PHI/symptom bodies logged)."""

import logging
import time
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response


def configure_logging() -> logging.Logger:
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
    )
    return logging.getLogger("medicare.api")


class SafeRequestLoggingMiddleware(BaseHTTPMiddleware):
    """Log HTTP method, path, status, and duration without logging payloads or cookies."""

    def __init__(self, app) -> None:
        super().__init__(app)
        self.logger = logging.getLogger("medicare.http")

    async def dispatch(self, request: Request, call_next) -> Response:
        start = time.perf_counter()
        response = await call_next(request)
        elapsed_ms = (time.perf_counter() - start) * 1000.0
        self.logger.info(
            "%s %s -> %s (%.1fms)",
            request.method,
            request.url.path,
            response.status_code,
            elapsed_ms,
        )
        return response
