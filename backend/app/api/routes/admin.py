"""Beginner-friendly dark-mode backend dashboard served at GET /admin."""

import json
from pathlib import Path
from fastapi import APIRouter
from fastapi.responses import HTMLResponse

from app.core.config import get_settings

router = APIRouter()

_TEMPLATE_PATH = Path(__file__).resolve().parents[2] / "templates" / "admin_dashboard.html"
_DEFAULT_CONFIG_MARKER = (
    '<script id="admin-config" type="application/json">'
    '{"docs_enabled": true, "app_url": "http://localhost:5173", "environment": "development"}'
    "</script>"
)


def _safe_app_url(origins: list[str]) -> str:
    for origin in origins:
        cleaned = origin.strip()
        if cleaned.startswith("http://") or cleaned.startswith("https://"):
            return cleaned
    return "http://localhost:5173"


@router.get("/admin", response_class=HTMLResponse, include_in_schema=False)
def get_admin_dashboard() -> HTMLResponse:
    """Serve the simple dark-mode MediCare Backend Dashboard."""
    settings = get_settings()
    html_content = _TEMPLATE_PATH.read_text(encoding="utf-8")

    runtime_config = {
        "docs_enabled": settings.docs_enabled,
        "app_url": _safe_app_url(settings.cors_origin_list),
        "environment": "production" if settings.is_production else "development",
    }
    safe_json = json.dumps(runtime_config).replace("</", "<\\/")
    replacement = f'<script id="admin-config" type="application/json">{safe_json}</script>'

    rendered = html_content.replace(_DEFAULT_CONFIG_MARKER, replacement, 1)
    return HTMLResponse(content=rendered)
