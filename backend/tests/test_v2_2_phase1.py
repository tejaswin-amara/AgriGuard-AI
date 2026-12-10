import io
from unittest.mock import MagicMock, patch

import httpx
import pytest
from app.core.config import settings
from app.main import app, lifespan, reset_rate_limiter
from fastapi.testclient import TestClient
from PIL import Image

from models.disease.inference import DiseaseInference

client = TestClient(app)


def _make_jpeg_bytes() -> bytes:
    buf = io.BytesIO()
    Image.new("RGB", (16, 16), color=(34, 139, 34)).save(buf, format="JPEG")
    return buf.getvalue()


def test_hf_token_empty_uses_deterministic_demo_without_http():
    inf = DiseaseInference()
    with patch("models.disease.inference.httpx.post") as mock_post:
        res = inf.predict(_make_jpeg_bytes(), hf_api_token="")
    mock_post.assert_not_called()
    assert res["is_demo"] is True
    assert res["is_fallback"] is False
    assert res["provider"] == "local-demo"
    assert res["class"] == "Leaf Blight"
    assert res["top_predictions"] == []


def test_hf_inference_success_path_and_route(monkeypatch):
    monkeypatch.setattr(settings, "hf_api_token", "hf_test_secret_token")
    monkeypatch.setattr(
        settings, "hf_disease_model_id", "wambugu71/crop_leaf_diseases_vit"
    )
    monkeypatch.setattr(settings, "rate_limit_per_minute", 0)
    monkeypatch.setattr(settings, "api_key", "")

    mock_response = MagicMock()
    mock_response.status_code = 200
    mock_response.json.return_value = [
        {"label": "Corn___Common_Rust", "score": 0.91234},
        {"label": "Corn___Gray_Leaf_Spot", "score": 0.0612},
        {"label": "Corn___Healthy", "score": 0.0211},
        {"label": "Invalid", "score": 0.005},
    ]

    with patch(
        "models.disease.inference.httpx.post", return_value=mock_response
    ) as mock_post:
        resp = client.post(
            "/api/v1/disease/analyze",
            data={"crop": "Corn"},
            files={"file": ("leaf.jpg", _make_jpeg_bytes(), "image/jpeg")},
        )

    assert resp.status_code == 201
    mock_post.assert_called_once()
    call_kwargs = mock_post.call_args.kwargs
    assert (
        mock_post.call_args.args[0]
        == "https://router.huggingface.co/hf-inference/models/wambugu71/crop_leaf_diseases_vit"
    )
    assert call_kwargs["headers"]["Authorization"] == "Bearer hf_test_secret_token"

    data = resp.json()
    assert data["predicted_class"] == "Corn___Common_Rust"
    assert data["confidence"] == 0.9123
    assert data["model_version"] == "wambugu71/crop_leaf_diseases_vit"
    assert data["is_demo"] is False
    assert data["is_fallback"] is False
    assert len(data["top_predictions"]) == 3
    assert data["model_provenance"]["inference_mode"] == "huggingface-inference"
    assert data["model_provenance"]["field_validated"] is False
    assert "Not a field-validated" in data["limitation"]


@pytest.mark.parametrize(
    "scenario",
    ["timeout", "503", "malformed_json"],
)
def test_hf_inference_errors_fall_back_gracefully_without_leaks(scenario, monkeypatch):
    secret_token = "hf_super_secret_do_not_leak"
    monkeypatch.setattr(settings, "hf_api_token", secret_token)
    monkeypatch.setattr(settings, "rate_limit_per_minute", 0)
    monkeypatch.setattr(settings, "api_key", "")

    if scenario == "timeout":
        patcher = patch(
            "models.disease.inference.httpx.post",
            side_effect=httpx.ReadTimeout(f"timeout with {secret_token}"),
        )
    elif scenario == "503":
        resp_503 = MagicMock()
        resp_503.status_code = 503
        resp_503.json.return_value = {"error": "Model is loading"}
        patcher = patch("models.disease.inference.httpx.post", return_value=resp_503)
    else:
        resp_bad = MagicMock()
        resp_bad.status_code = 200
        resp_bad.json.return_value = {"unexpected": "object"}
        patcher = patch("models.disease.inference.httpx.post", return_value=resp_bad)

    with patcher:
        resp = client.post(
            "/api/v1/disease/analyze",
            data={"crop": "Rice"},
            files={"file": ("leaf.jpg", _make_jpeg_bytes(), "image/jpeg")},
        )

    assert resp.status_code == 201
    data = resp.json()
    assert data["predicted_class"] == "Leaf Blight"
    assert data["is_demo"] is True
    assert data["is_fallback"] is True
    assert data["model_provenance"]["inference_mode"] == "demo-fallback"
    assert "fallback" in data["limitation"].lower()
    assert secret_token not in resp.text


def test_rate_limiter_disabled_by_default_and_enforced_when_configured(monkeypatch):
    reset_rate_limiter()
    monkeypatch.setattr(settings, "api_key", "")

    # Disabled (0) allows > 3 requests without 429
    monkeypatch.setattr(settings, "rate_limit_per_minute", 0)
    for _ in range(4):
        assert client.get("/api/v1/farms").status_code == 200

    # Enabled (2/min) enforces 429 + Retry-After on /api/v1/*, exempting /health
    reset_rate_limiter()
    monkeypatch.setattr(settings, "rate_limit_per_minute", 2)

    r1 = client.get("/api/v1/farms", headers={"X-Forwarded-For": "203.0.113.10"})
    assert r1.status_code == 200
    assert r1.headers.get("X-RateLimit-Limit") == "2"
    assert r1.headers.get("X-RateLimit-Remaining") == "1"

    r2 = client.get("/api/v1/farms", headers={"X-Forwarded-For": "203.0.113.10"})
    assert r2.status_code == 200
    assert r2.headers.get("X-RateLimit-Remaining") == "0"

    r3 = client.get("/api/v1/farms", headers={"X-Forwarded-For": "203.0.113.10"})
    assert r3.status_code == 429
    assert int(r3.headers["Retry-After"]) >= 1
    assert r3.headers.get("X-RateLimit-Remaining") == "0"
    assert r3.headers.get("X-Content-Type-Options") == "nosniff"

    # Health endpoints remain exempt even when client IP is rate-limited
    assert (
        client.get("/health", headers={"X-Forwarded-For": "203.0.113.10"}).status_code
        == 200
    )
    assert (
        client.get(
            "/api/v1/health", headers={"X-Forwarded-For": "203.0.113.10"}
        ).status_code
        == 200
    )
    reset_rate_limiter()


@pytest.mark.anyio
async def test_auto_create_tables_toggle_in_lifespan(monkeypatch):
    monkeypatch.setattr(settings, "auto_create_tables", False)
    with patch("app.main.create_db_and_tables") as mock_create:
        async with lifespan(app):
            pass
    mock_create.assert_not_called()

    monkeypatch.setattr(settings, "auto_create_tables", True)
    with patch("app.main.create_db_and_tables") as mock_create:
        async with lifespan(app):
            pass
    mock_create.assert_called_once()
