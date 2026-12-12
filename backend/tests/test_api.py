"""Backend API integration and security tests using FastAPI TestClient & isolated temp SQLite DB."""

import os
from pathlib import Path
import tempfile
import pytest
from fastapi.testclient import TestClient

# Configure isolated test database before importing app modules
_TEST_DB = Path(tempfile.gettempdir()) / "medicare_pytest.db"
os.environ["MEDICARE_DATABASE_URL"] = f"sqlite:///{_TEST_DB.as_posix()}"
os.environ["MEDICARE_SECRET_KEY"] = "test-secret-key-for-pytest-only-change-in-prod"

from app.core.config import get_settings

get_settings.cache_clear()

from app.database.session import Base, engine
from app.main import app


@pytest.fixture(scope="module", autouse=True)
def setup_test_db():
    if _TEST_DB.exists():
        _TEST_DB.unlink()
    Base.metadata.create_all(bind=engine)
    yield
    engine.dispose()
    if _TEST_DB.exists():
        _TEST_DB.unlink()


def test_health_and_catalog_endpoints():
    with TestClient(app) as client:
        health = client.get("/api/health")
        assert health.status_code == 200
        body = health.json()
        assert body["status"] == "ok"
        assert body["symptom_count"] >= 20
        assert body["disease_count"] >= 10

        symptoms = client.get("/api/symptoms?category=Respiratory")
        assert symptoms.status_code == 200
        assert symptoms.json()["total"] >= 3

        diseases = client.get("/api/diseases?q=asthma")
        assert diseases.status_code == 200
        assert any(d["slug"] == "asthma" for d in diseases.json()["items"])

        detail = client.get("/api/diseases/asthma")
        assert detail.status_code == 200
        assert len(detail.json()["references"]) >= 1


def test_analytics_honest_state_or_trained_state():
    with TestClient(app) as client:
        res = client.get("/api/analytics")
        assert res.status_code == 200
        data = res.json()
        assert "models_trained" in data
        if not data["models_trained"]:
            assert data["models"] == []


def test_feedback_validation_and_persistence():
    with TestClient(app) as client:
        bad = client.post("/api/feedback", json={"category": "Bug", "subject": "Hi", "message": "short"})
        assert bad.status_code == 422

        ok = client.post(
            "/api/feedback",
            json={
                "category": "General Feedback",
                "subject": "Clear clinical disclaimer",
                "message": "The emergency screening banner is easy to understand.",
                "rating": 5,
            },
        )
        assert ok.status_code == 201
        assert ok.json()["status"] == "recorded"


def test_auth_session_lifecycle_and_authorization():
    with TestClient(app) as client:
        # Unauthenticated history must be rejected
        unauth = client.get("/api/account/history")
        assert unauth.status_code == 401

        reg = client.post(
            "/api/auth/register",
            json={
                "email": "tester@example.com",
                "full_name": "Test Clinician",
                "password": "Password123",
                "preferred_emergency_region": "IN",
            },
        )
        assert reg.status_code == 201
        assert reg.json()["user"]["email"] == "tester@example.com"

        me = client.get("/api/auth/me")
        assert me.status_code == 200
        assert me.json()["user"]["full_name"] == "Test Clinician"

        hist = client.get("/api/account/history")
        assert hist.status_code == 200
        assert hist.json()["items"] == []

        patch = client.patch("/api/account/profile", json={"full_name": "Updated Name"})
        assert patch.status_code == 200
        assert patch.json()["user"]["full_name"] == "Updated Name"

        logout = client.post("/api/auth/logout")
        assert logout.status_code == 200

        # Cookie cleared/revoked must deny history access
        after_logout = client.get("/api/account/history")
        assert after_logout.status_code == 401

        # Login again and delete account cleanly
        login = client.post(
            "/api/auth/login",
            json={"email": "tester@example.com", "password": "Password123"},
        )
        assert login.status_code == 200

        deleted = client.delete("/api/account")
        assert deleted.status_code == 200
        assert client.get("/api/auth/me").json()["user"] is None


def test_predict_validation_and_real_ml_inference():
    with TestClient(app) as client:
        empty = client.post("/api/predict", json={"symptoms": []})
        assert empty.status_code == 422

        # Unsupported features should return honest insufficient_information abstention
        unsupported = client.post("/api/predict", json={"symptoms": ["arbitrary_fake_symptom_xyz"]})
        assert unsupported.status_code == 200
        u_body = unsupported.json()
        assert u_body["result_status"] == "insufficient_information"
        assert u_body["predictions"] == []
        assert "arbitrary fake symptom xyz" in u_body["unsupported_symptoms"]

        # Single symptom triggers abstention warning even when ranked
        single = client.post("/api/predict", json={"symptoms": ["headache"]})
        assert single.status_code == 200
        assert single.json()["abstention_reason"] is not None

        # Multi-symptom valid query returns up to 5 ranked predictions
        ranked = client.post(
            "/api/predict",
            json={
                "symptoms": ["headache", "nausea", "dizziness"],
                "context": {"duration": "1-3 days", "severity": "moderate", "emergency_region": "IN"},
            },
        )
        assert ranked.status_code == 200
        r_body = ranked.json()
        assert r_body["result_status"] == "ranked"
        assert 1 <= len(r_body["predictions"]) <= 5
        assert r_body["model_algorithm"] == "Bernoulli Naive Bayes"
        assert all("Uncalibrated" in p["score_label"] for p in r_body["predictions"])

        # Independent emergency red-flag trigger regardless of ML output
        red = client.post(
            "/api/predict",
            json={
                "symptoms": ["sharp chest pain", "shortness of breath"],
                "context": {"severity": "severe", "emergency_region": "IN"},
            },
        )
        assert red.status_code == 200
        red_body = red.json()
        assert red_body["result_status"] == "emergency_flagged"
        assert red_body["emergency_notice"]["triggered"] is True
        assert "112" in red_body["emergency_notice"]["emergency_number"]


def test_authenticated_prediction_history_and_clear():
    with TestClient(app) as client:
        client.post(
            "/api/auth/register",
            json={
                "email": "historyuser@example.com",
                "full_name": "History Tester",
                "password": "Password123",
                "preferred_emergency_region": "IN",
            },
        )
        pred = client.post("/api/predict", json={"symptoms": ["cough", "fever", "sore throat"]})
        assert pred.status_code == 200

        hist = client.get("/api/account/history")
        assert hist.status_code == 200
        assert len(hist.json()["items"]) == 1
        assert "cough" in hist.json()["items"][0]["selected_symptoms"]

        cleared = client.delete("/api/account/history")
        assert cleared.status_code == 200
        assert cleared.json()["deleted_count"] == 1
        assert client.get("/api/account/history").json()["items"] == []

        client.delete("/api/account")


def test_educational_assistant_safety():
    with TestClient(app) as client:
        red = client.post(
            "/api/assistant/explain",
            json={"question": "I have sharp chest pain and shortness of breath"},
        )
        assert red.status_code == 200
        assert "112" in red.json()["answer"]

        glossary = client.post(
            "/api/assistant/explain",
            json={"question": "What does uncalibrated model score mean?"},
        )
        assert glossary.status_code == 200
        assert glossary.json()["source_type"] == "verified_glossary"


def test_openapi_docs_enabled_in_dev_and_disabled_in_production(monkeypatch):
    from app.main import create_app

    # 1. Local development default: /docs, /redoc, /openapi.json enabled
    monkeypatch.setenv("MEDICARE_ENV", "development")
    monkeypatch.delenv("MEDICARE_ENABLE_DOCS", raising=False)
    get_settings.cache_clear()
    dev_app = create_app()
    with TestClient(dev_app) as dev_client:
        assert dev_client.get("/docs").status_code == 200
        assert dev_client.get("/redoc").status_code == 200
        assert dev_client.get("/openapi.json").status_code == 200
        assert dev_client.get("/api/health").status_code == 200

    # 2. Production: /docs, /redoc, /openapi.json disabled while all API routes keep working
    monkeypatch.setenv("MEDICARE_ENV", "production")
    monkeypatch.setenv("MEDICARE_COOKIE_SECURE", "true")
    monkeypatch.setenv("MEDICARE_SECRET_KEY", "a" * 64)
    get_settings.cache_clear()
    prod_app = create_app()
    with TestClient(prod_app) as prod_client:
        assert prod_client.get("/docs").status_code == 404
        assert prod_client.get("/redoc").status_code == 404
        assert prod_client.get("/openapi.json").status_code == 404

        health = prod_client.get("/api/health")
        assert health.status_code == 200
        assert health.json()["status"] == "ok"
        assert prod_client.get("/api/symptoms").status_code == 200
        assert prod_client.get("/api/diseases").status_code == 200
        assert prod_client.get("/api/analytics").status_code == 200
        pred = prod_client.post("/api/predict", json={"symptoms": ["headache", "nausea"]})
        assert pred.status_code == 200

    # 3. Staging / explicit docs override disabled
    monkeypatch.setenv("MEDICARE_ENV", "staging")
    monkeypatch.delenv("MEDICARE_ENABLE_DOCS", raising=False)
    get_settings.cache_clear()
    staging_app = create_app()
    with TestClient(staging_app) as staging_client:
        assert staging_client.get("/docs").status_code == 404
        assert staging_client.get("/openapi.json").status_code == 404
        assert staging_client.get("/api/health").status_code == 200

    # Restore cache cleanly after monkeypatch tears down
    monkeypatch.undo()
    get_settings.cache_clear()


def test_admin_dashboard_renders_cleanly_in_dev_and_prod(monkeypatch):
    from app.main import create_app

    # Development: /admin serves HTML with docs_enabled=true and all four sections
    monkeypatch.setenv("MEDICARE_ENV", "development")
    monkeypatch.delenv("MEDICARE_ENABLE_DOCS", raising=False)
    get_settings.cache_clear()
    dev_app = create_app()
    with TestClient(dev_app) as client:
        res = client.get("/admin")
        assert res.status_code == 200
        assert "text/html" in res.headers["content-type"]
        html = res.text
        for expected in (
            "MediCare",
            "Backend Dashboard",
            "Backend Server",
            "AI Model",
            "Health Check",
            "Disease Prediction",
            "Analytics",
            "API Documentation",
            '"docs_enabled": true',
        ):
            assert expected in html
        # Confirm /admin stays excluded from REST OpenAPI schema
        schema = client.get("/openapi.json").json()
        assert "/admin" not in schema["paths"]

    # Production: /admin still works cleanly and flags docs_enabled=false
    monkeypatch.setenv("MEDICARE_ENV", "production")
    monkeypatch.setenv("MEDICARE_SECRET_KEY", "b" * 64)
    monkeypatch.setenv("MEDICARE_COOKIE_SECURE", "true")
    get_settings.cache_clear()
    prod_app = create_app()
    with TestClient(prod_app) as prod_client:
        res = prod_client.get("/admin")
        assert res.status_code == 200
        assert '"docs_enabled": false' in res.text
        assert prod_client.get("/docs").status_code == 404

    monkeypatch.undo()
    get_settings.cache_clear()
