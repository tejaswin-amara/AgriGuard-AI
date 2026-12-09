import uuid

import pytest
from app.core.config import Settings, settings
from app.main import app
from fastapi.testclient import TestClient

client = TestClient(app)


def test_open_access_when_api_key_is_empty(monkeypatch):
    monkeypatch.setattr(settings, "api_key", "")
    assert client.get("/health").status_code == 200
    assert client.get("/api/v1/health").status_code == 200
    assert client.get("/api/v1/farms").status_code == 200


def test_api_key_enforced_when_configured(monkeypatch):
    configured_value = uuid.uuid4().hex
    monkeypatch.setattr(settings, "api_key", configured_value)

    assert client.get("/health").status_code == 200
    assert client.get("/api/v1/health").status_code == 200

    missing = client.get("/api/v1/farms")
    assert missing.status_code == 401
    assert configured_value not in missing.text

    wrong = client.get("/api/v1/farms", headers={"X-API-Key": "invalid"})
    assert wrong.status_code == 401
    assert configured_value not in wrong.text

    allowed = client.get("/api/v1/farms", headers={"X-API-Key": configured_value})
    assert allowed.status_code == 200

    created = client.post(
        "/api/v1/farms",
        headers={"X-API-Key": configured_value},
        json={
            "name": "Secured Test Farm",
            "location_query": "Warangal, Telangana",
            "primary_crop": "Cotton",
        },
    )
    assert created.status_code == 201


def test_security_headers_present_on_api_responses(monkeypatch):
    monkeypatch.setattr(settings, "api_key", "")
    resp = client.get("/api/v1/health")
    assert resp.status_code == 200
    assert resp.headers.get("X-Content-Type-Options") == "nosniff"
    assert resp.headers.get("X-Frame-Options") == "DENY"
    assert resp.headers.get("Referrer-Policy") == "strict-origin-when-cross-origin"
    assert resp.headers.get("Cache-Control") == "no-store"


def test_cors_restriction_and_wildcard_validation():
    allowed = client.get(
        "/api/v1/health",
        headers={"Origin": "http://localhost:5173"},
    )
    assert allowed.headers.get("access-control-allow-origin") == "http://localhost:5173"

    disallowed = client.get(
        "/api/v1/health",
        headers={"Origin": "https://untrusted.example"},
    )
    assert disallowed.headers.get("access-control-allow-origin") is None

    with pytest.raises(ValueError, match="Wildcard"):
        Settings(cors_origins=["*"])

    parsed = Settings(cors_origins=" http://localhost:3000 , http://127.0.0.1:3000 ")
    assert parsed.cors_origins == ["http://localhost:3000", "http://127.0.0.1:3000"]
