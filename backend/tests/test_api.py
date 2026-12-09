import os

os.environ["DATABASE_URL"] = "sqlite:///./test_agriguard.db"

import io

from app.core.config import settings
from app.db.session import create_db_and_tables
from app.main import app
from fastapi.testclient import TestClient
from PIL import Image

# Generate a small valid 1x1 black JPEG for testing
img = Image.new("RGB", (1, 1), color="black")
img_byte_arr = io.BytesIO()
img.save(img_byte_arr, format="JPEG")
valid_jpeg_bytes = img_byte_arr.getvalue()

create_db_and_tables()
client = TestClient(app)


def test_health_check_returns_ok():
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json()["status"] in ("healthy", "degraded", "ok")


def test_disease_route():
    response = client.post(
        "/api/v1/disease/analyze",
        data={"crop": "tomato"},
        files={"file": ("leaf.jpg", valid_jpeg_bytes, "image/jpeg")},
    )
    assert response.status_code == 201
    data = response.json()
    assert "predicted_class" in data
    assert data["is_demo"] is True
    assert "model_provenance" in data


def test_disease_route_rejects_oversized_upload():
    oversized = b"x" * (10 * 1024 * 1024 + 1)
    response = client.post(
        "/api/v1/disease/analyze",
        data={"crop": "tomato"},
        files={"file": ("large.jpg", oversized, "image/jpeg")},
    )
    assert response.status_code == 413
    assert "10MB" in response.json()["detail"]


def test_disease_route_rejects_unsupported_mime_type():
    response = client.post(
        "/api/v1/disease/analyze",
        data={"crop": "tomato"},
        files={"file": ("notes.txt", b"not an image", "text/plain")},
    )
    assert response.status_code == 400
    assert "Invalid image format" in response.json()["detail"]


def test_disease_route_accepts_chunked_upload_under_10mb():
    # > 1 MB (exceeds single UPLOAD_CHUNK_BYTES read) and < 10 MB limit
    padded_jpeg = valid_jpeg_bytes + (b"\x00" * (1500 * 1024))
    response = client.post(
        "/api/v1/disease/analyze",
        data={"crop": "tomato"},
        files={"file": ("chunked.jpg", padded_jpeg, "image/jpeg")},
    )
    assert response.status_code == 201
    assert "predicted_class" in response.json()


def test_soil_route():
    response = client.post(
        "/api/v1/soil/advise",
        json={
            "nitrogen": 40,
            "phosphorus": 30,
            "potassium": 20,
            "ph": 6.5,
            "moisture": 25,
        },
    )
    assert response.status_code == 201
    data = response.json()
    assert "predicted_category" in data
    assert data["is_synthetic"] is True
    assert "model_provenance" in data


def test_advisory_route():
    response = client.post(
        "/api/v1/advisory/generate",
        json={"source_reading_type": "soil", "source_reading_id": 1},
    )
    assert response.status_code == 201
    data = response.json()
    assert "recommendation" in data
    assert "citations" in data


def test_advisory_history_list_filter_and_detail():
    farm_a = client.post(
        "/api/v1/farms",
        json={
            "name": "Advisory Farm A",
            "location_query": "Warangal, Telangana",
            "primary_crop": "Cotton",
        },
    ).json()
    farm_b = client.post(
        "/api/v1/farms",
        json={
            "name": "Advisory Farm B",
            "location_query": "Nizamabad, Telangana",
            "primary_crop": "Tomato",
        },
    ).json()

    soil_res = client.post(
        "/api/v1/soil/advise",
        json={
            "nitrogen": 45,
            "phosphorus": 32,
            "potassium": 24,
            "ph": 6.4,
            "moisture": 28,
            "crop": "Cotton",
            "farm_id": farm_a["id"],
        },
    )
    assert soil_res.status_code == 201
    soil_id = soil_res.json()["id"]

    disease_res = client.post(
        "/api/v1/disease/analyze",
        data={"crop": "Tomato", "farm_id": str(farm_b["id"])},
        files={"file": ("leaf.jpg", valid_jpeg_bytes, "image/jpeg")},
    )
    assert disease_res.status_code == 201
    disease_id = disease_res.json()["id"]

    adv_a = client.post(
        "/api/v1/advisory/generate",
        json={
            "source_reading_type": "soil",
            "source_reading_id": soil_id,
            "farm_id": farm_a["id"],
        },
    )
    assert adv_a.status_code == 201
    adv_a_id = adv_a.json()["id"]

    adv_b = client.post(
        "/api/v1/advisory/generate",
        json={
            "source_reading_type": "disease",
            "source_reading_id": disease_id,
            "farm_id": farm_b["id"],
        },
    )
    assert adv_b.status_code == 201
    adv_b_id = adv_b.json()["id"]

    list_all = client.get("/api/v1/advisories")
    assert list_all.status_code == 200
    all_ids = {item["id"] for item in list_all.json()}
    assert {adv_a_id, adv_b_id}.issubset(all_ids)

    filtered_a = client.get(f"/api/v1/advisories?farm_id={farm_a['id']}")
    assert filtered_a.status_code == 200
    items_a = filtered_a.json()
    assert len(items_a) >= 1
    assert all(item["farm_id"] == farm_a["id"] for item in items_a)
    assert any(
        item["id"] == adv_a_id
        and item["source_type"] == "soil"
        and item["source_id"] == soil_id
        for item in items_a
    )

    detail = client.get(f"/api/v1/advisories/{adv_b_id}")
    assert detail.status_code == 200
    assert detail.json()["id"] == adv_b_id
    assert detail.json()["source_type"] == "disease"

    missing = client.get("/api/v1/advisories/999999")
    assert missing.status_code == 404


def test_invalid_farm_id_returns_404():
    d_resp = client.post(
        "/api/v1/disease/analyze",
        data={"crop": "tomato", "farm_id": "999999"},
        files={"file": ("leaf.jpg", valid_jpeg_bytes, "image/jpeg")},
    )
    assert d_resp.status_code == 404

    s_resp = client.post(
        "/api/v1/soil/advise",
        json={
            "nitrogen": 40,
            "phosphorus": 30,
            "potassium": 20,
            "ph": 6.5,
            "moisture": 25,
            "farm_id": 999999,
        },
    )
    assert s_resp.status_code == 404

    a_resp = client.post(
        "/api/v1/advisory/generate",
        json={"source_reading_type": "general", "farm_id": 999999},
    )
    assert a_resp.status_code == 404


def test_granite_default_model_id_is_granite_4():
    assert settings.granite_model_id == "ibm/granite-4-h-small"


def test_farm_and_context_routes():
    # 1. Create farm
    create_resp = client.post(
        "/api/v1/farms",
        json={
            "name": "Nizamabad Cotton Farm",
            "location_query": "Nizamabad, Telangana",
            "primary_crop": "Cotton",
        },
    )
    assert create_resp.status_code == 201
    farm = create_resp.json()
    assert farm["name"] == "Nizamabad Cotton Farm"
    farm_id = farm["id"]

    # 2. Get farm
    get_resp = client.get(f"/api/v1/farms/{farm_id}")
    assert get_resp.status_code == 200

    # 3. Get farm context
    ctx_resp = client.get(f"/api/v1/farms/{farm_id}/context")
    assert ctx_resp.status_code == 200
    ctx_data = ctx_resp.json()
    assert "weather" in ctx_data
    assert "climate" in ctx_data
    assert "risk_context" in ctx_data


def test_providers_route():
    resp = client.get("/api/v1/providers")
    assert resp.status_code == 200
    providers = resp.json()
    assert len(providers) >= 3


def test_news_route():
    resp = client.get("/api/v1/news")
    assert resp.status_code == 200
    news = resp.json()
    assert "articles" in news


def test_cors_headers_restricted():
    # Allowed origin returns CORS headers
    resp_allowed = client.options(
        "/api/v1/health",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert (
        resp_allowed.headers.get("access-control-allow-origin")
        == "http://localhost:5173"
    )

    # Disallowed origin does NOT return CORS header
    resp_disallowed = client.options(
        "/api/v1/health",
        headers={
            "Origin": "http://malicious-domain.com",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert (
        resp_disallowed.headers.get("access-control-allow-origin")
        != "http://malicious-domain.com"
    )


def test_soil_and_advisory_handle_null_weather(monkeypatch):
    from types import SimpleNamespace

    from app.schemas import RiskContextSchema
    from app.services import farm_context as fc_mod

    create_resp = client.post(
        "/api/v1/farms",
        json={
            "name": "Null Weather Farm",
            "location_query": "Nizamabad, Telangana",
            "primary_crop": "Cotton",
        },
    )
    assert create_resp.status_code == 201
    farm_id = create_resp.json()["id"]

    async def _fake_ctx(session, farm):
        return SimpleNamespace(weather=None, risk_context=RiskContextSchema())

    monkeypatch.setattr(fc_mod.farm_context_service, "get_farm_context", _fake_ctx)

    s_resp = client.post(
        "/api/v1/soil/advise",
        json={
            "nitrogen": 40,
            "phosphorus": 30,
            "potassium": 20,
            "ph": 6.5,
            "moisture": 25,
            "farm_id": farm_id,
        },
    )
    assert s_resp.status_code == 201
    assert s_resp.json()["weather_summary"] is None

    a_resp = client.post(
        "/api/v1/advisory/generate",
        json={"source_reading_type": "general", "farm_id": farm_id},
    )
    assert a_resp.status_code == 201
