from unittest.mock import MagicMock

from app.api.deps import get_session
from app.core.config import settings
from app.main import app, reset_rate_limiter
from fastapi.testclient import TestClient


def test_ready_endpoints_return_200_when_db_ok(monkeypatch):
    monkeypatch.setattr(settings, "api_key", "")
    monkeypatch.setattr(settings, "rate_limit_per_minute", 0)

    with TestClient(app) as client:
        for path in ("/ready", "/api/v1/ready"):
            resp = client.get(path)
            assert resp.status_code == 200
            body = resp.json()
            assert body["status"] == "ready"
            assert body["database"] == "ok"
            assert isinstance(body["rag_index_present"], bool)


def test_ready_returns_503_without_traceback_when_db_fails():
    broken_session = MagicMock()
    broken_session.exec.side_effect = RuntimeError(
        "postgresql://secret_user:secret_pass@db:5432/agriguard connection failed"
    )

    app.dependency_overrides[get_session] = lambda: broken_session
    try:
        with TestClient(app) as client:
            resp = client.get("/api/v1/ready")
    finally:
        app.dependency_overrides.pop(get_session, None)

    assert resp.status_code == 503
    assert resp.json() == {"status": "unavailable", "database": "error"}
    assert "secret_pass" not in resp.text
    assert "Traceback" not in resp.text


def test_ready_exempt_from_api_key_and_rate_limit(monkeypatch):
    reset_rate_limiter()
    monkeypatch.setattr(settings, "api_key", "super-secret-api-key")
    monkeypatch.setattr(settings, "rate_limit_per_minute", 1)

    try:
        with TestClient(app) as client:
            # Protected route rejects missing API key with 401
            assert client.get("/api/v1/farms").status_code == 401

            # Protected route with valid key consumes the 1/min budget, then returns 429
            ok_resp = client.get(
                "/api/v1/farms",
                headers={
                    "X-API-Key": "super-secret-api-key",
                    "X-Forwarded-For": "198.51.100.42",
                },
            )
            assert ok_resp.status_code == 200

            limited_resp = client.get(
                "/api/v1/farms",
                headers={
                    "X-API-Key": "super-secret-api-key",
                    "X-Forwarded-For": "198.51.100.42",
                },
            )
            assert limited_resp.status_code == 429

            # /ready and /api/v1/ready stay 200 without X-API-Key and while IP is rate-limited
            for path in ("/ready", "/api/v1/ready"):
                ready_resp = client.get(
                    path, headers={"X-Forwarded-For": "198.51.100.42"}
                )
                assert ready_resp.status_code == 200
                assert ready_resp.json()["status"] == "ready"
    finally:
        reset_rate_limiter()
