import io
from unittest.mock import AsyncMock

import pytest
from app.models import Farm
from app.services.external.types import FreshnessState
from app.services.farm_context import FarmContextService
from app.services.llm import DemoProvider, GraniteProvider
from app.services.risk_engine import RiskEngine
from PIL import Image

from models.disease.inference import DiseaseInference
from models.soil.evaluate import evaluate_soil_model
from models.soil.inference import SoilInference


def _make_image_bytes(fmt: str) -> bytes:
    buf = io.BytesIO()
    Image.new("RGB", (32, 32), color=(34, 139, 34)).save(buf, format=fmt)
    return buf.getvalue()


def test_soil_inference_round_trip_and_missing_artifact_fallback(tmp_path):
    missing_path = str(tmp_path / "nonexistent_soil_model.json")
    fallback_inf = SoilInference(model_path=missing_path)
    assert fallback_inf.model is None
    fallback_res = fallback_inf.predict(40.0, 30.0, 20.0, 6.5, 25.0)
    assert fallback_res["is_synthetic"] is True
    assert "Demo fallback" in fallback_res["limitation"]

    artifact_path = str(tmp_path / "soil_model_roundtrip.json")
    report = evaluate_soil_model(n_samples=200, seed=42, artifact_path=artifact_path)
    assert report["benchmark_type"] == "synthetic_prototype_benchmark"
    assert report["is_field_validated"] is False
    assert report["round_trip_verified"] is True
    assert 0.0 <= report["overall_accuracy"] <= 1.0
    assert 0.0 <= report["macro_f1"] <= 1.0

    loaded_inf = SoilInference(model_path=artifact_path)
    assert loaded_inf.model is not None
    pred = loaded_inf.predict(80.0, 40.0, 50.0, 6.8, 40.0)
    assert pred["category"] in loaded_inf.classes
    assert pred["is_synthetic"] is True
    assert "Not field validated" in pred["limitation"]


@pytest.mark.parametrize("fmt", ["JPEG", "PNG", "WEBP"])
def test_disease_inference_valid_image_formats(fmt):
    inf = DiseaseInference()
    res = inf.predict(_make_image_bytes(fmt))
    assert res["is_demo"] is True
    assert res["version"] == "demo-mobilenet-v1"
    assert res["class"] in inf.classes
    assert "Not a real agricultural diagnosis" in res["limitation"]


@pytest.mark.parametrize(
    "bad_bytes",
    [
        b"",
        b"not-an-image-at-all",
        _make_image_bytes("JPEG")[:12],  # truncated JPEG header
    ],
)
def test_disease_inference_rejects_corrupt_or_empty_bytes(bad_bytes):
    inf = DiseaseInference()
    with pytest.raises(ValueError, match="Invalid"):
        inf.predict(bad_bytes)


def test_llm_demo_and_granite_error_fallback():
    demo = DemoProvider()
    empty_res = demo.generate(context="   ", query="blight")
    assert empty_res["provider"] == "local-demo"
    assert "Insufficient" in empty_res["recommendation"]

    granite = GraniteProvider(
        api_key="dummy-key",
        project_id="dummy-proj",
        url="https://example.invalid",
        model_id="ibm/granite-4-h-small",
    )

    class _FailingModel:
        def generate_text(self, prompt: str, params: dict) -> str:
            raise RuntimeError("secret-internal-stack-trace")

    granite._model = _FailingModel()
    fallback_res = granite.generate(context="Leaf blight evidence", query="blight")
    assert fallback_res["provider"] == "ibm-granite (error fallback)"
    assert "secret-internal-stack-trace" not in fallback_res["recommendation"]


def test_risk_engine_handles_none_inputs():
    engine = RiskEngine()
    ctx = engine.evaluate(weather=None, climate=None)
    assert ctx.fungal_pressure == "low"
    assert ctx.water_stress == "optimal"
    assert ctx.heat_stress == "none"
    assert ctx.overall_level == "low"


@pytest.mark.asyncio
async def test_farm_context_marks_mock_fallback_as_stale():
    svc = FarmContextService()
    svc.geocoding_provider.geocode = AsyncMock(
        return_value=AsyncMock(
            display_name="Warangal, Telangana",
            latitude=17.9784,
            longitude=79.5941,
            state="Telangana",
            country="India",
            provider="nominatim",
            data_quality="OBSERVED",
        )
    )
    svc.weather_provider.get_weather = AsyncMock(side_effect=RuntimeError("timeout"))
    svc.climate_provider.get_climate = AsyncMock(side_effect=RuntimeError("timeout"))
    svc.air_quality_provider.get_air_quality = AsyncMock(
        side_effect=RuntimeError("timeout")
    )
    svc.elevation_provider.get_elevation = AsyncMock(
        side_effect=RuntimeError("timeout")
    )
    svc.biodiversity_provider.get_biodiversity = AsyncMock(
        side_effect=RuntimeError("timeout")
    )
    svc.news_provider.get_news = AsyncMock(side_effect=RuntimeError("timeout"))

    farm = Farm(
        id=999,
        name="Fallback Test Farm",
        location_query="Warangal, Telangana",
        latitude=17.9784,
        longitude=79.5941,
        elevation_m=270.0,
        primary_crop="Cotton",
    )
    ctx = await svc.get_farm_context(session=None, farm=farm)
    assert ctx.freshness["weather"] == FreshnessState.STALE.value
    assert ctx.freshness["climate"] == FreshnessState.STALE.value
    assert ctx.freshness["air_quality"] == FreshnessState.UNAVAILABLE.value
