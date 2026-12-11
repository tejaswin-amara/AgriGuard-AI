import json
import logging
import re

from app.core.config import settings
from app.main import app, reset_rate_limiter
from fastapi.testclient import TestClient


def test_request_id_generated_when_missing(monkeypatch):
    monkeypatch.setattr(settings, "api_key", "")
    monkeypatch.setattr(settings, "rate_limit_per_minute", 0)

    with TestClient(app) as client:
        resp = client.get("/health")
        assert resp.status_code == 200
        req_id = resp.headers.get("X-Request-ID", "")
        assert re.fullmatch(r"[0-9a-f]{32}", req_id)


def test_request_id_preserves_valid_caller_header(monkeypatch):
    monkeypatch.setattr(settings, "api_key", "")
    monkeypatch.setattr(settings, "rate_limit_per_minute", 0)

    caller_id = "trace-abc_123.xyz"
    with TestClient(app) as client:
        resp = client.get("/api/v1/health", headers={"X-Request-ID": caller_id})
        assert resp.status_code == 200
        assert resp.headers.get("X-Request-ID") == caller_id


def test_request_id_sanitizes_oversized_or_unsafe_header(monkeypatch):
    monkeypatch.setattr(settings, "api_key", "")
    monkeypatch.setattr(settings, "rate_limit_per_minute", 0)

    with TestClient(app) as client:
        for bad_id in ("a" * 65, "bad value", "bad\nheader", "bad;id=1", ""):
            resp = client.get("/health", headers={"X-Request-ID": bad_id})
            assert resp.status_code == 200
            req_id = resp.headers.get("X-Request-ID", "")
            assert req_id != bad_id or bad_id == ""
            assert re.fullmatch(r"[0-9a-f]{32}", req_id)


def test_request_id_structured_json_log_omits_secrets(monkeypatch, caplog):
    monkeypatch.setattr(settings, "api_key", "super-secret-api-key")
    monkeypatch.setattr(settings, "rate_limit_per_minute", 0)

    with (
        caplog.at_level(logging.INFO, logger="agriguard.request"),
        TestClient(app) as client,
    ):
        resp = client.get(
            "/api/v1/farms",
            headers={
                "X-API-Key": "super-secret-api-key",
                "X-Request-ID": "log-check-001",
            },
        )
        assert resp.status_code == 200

    records = [r for r in caplog.records if r.name == "agriguard.request"]
    assert records, "Expected structured request log on agriguard.request"
    payload = json.loads(records[-1].message)
    assert payload["request_id"] == "log-check-001"
    assert payload["method"] == "GET"
    assert payload["path"] == "/api/v1/farms"
    assert payload["status_code"] == 200
    assert isinstance(payload["duration_ms"], (int, float))
    assert payload["duration_ms"] >= 0
    assert "super-secret-api-key" not in records[-1].message


def test_request_id_present_on_401_and_429_responses(monkeypatch):
    reset_rate_limiter()
    monkeypatch.setattr(settings, "api_key", "super-secret-api-key")
    monkeypatch.setattr(settings, "rate_limit_per_minute", 1)

    try:
        with TestClient(app) as client:
            unauth = client.get(
                "/api/v1/farms",
                headers={"X-Request-ID": "err-401-id"},
            )
            assert unauth.status_code == 401
            assert unauth.headers.get("X-Request-ID") == "err-401-id"

            first = client.get(
                "/api/v1/farms",
                headers={
                    "X-API-Key": "super-secret-api-key",
                    "X-Forwarded-For": "198.51.100.77",
                    "X-Request-ID": "ok-200-id",
                },
            )
            assert first.status_code == 200
            assert first.headers.get("X-Request-ID") == "ok-200-id"

            limited = client.get(
                "/api/v1/farms",
                headers={
                    "X-API-Key": "super-secret-api-key",
                    "X-Forwarded-For": "198.51.100.77",
                    "X-Request-ID": "err-429-id",
                },
            )
            assert limited.status_code == 429
            assert limited.headers.get("X-Request-ID") == "err-429-id"
    finally:
        reset_rate_limiter()
