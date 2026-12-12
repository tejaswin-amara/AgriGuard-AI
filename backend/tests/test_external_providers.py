import time
from datetime import UTC, datetime

import pytest
from app.models import Farm
from app.services.external.cache import FreshnessState, ProviderCache, provider_cache
from app.services.external.providers.mock_providers import (
    MockGeocodingProvider,
    MockWeatherProvider,
)
from app.services.external.types import (
    ClimateData,
    GeocodedLocation,
    Provenance,
    WeatherData,
)
from app.services.farm_context import FarmContextService
from app.services.risk_engine import RiskEngine


@pytest.mark.anyio
async def test_mock_weather_provider():
    provider = MockWeatherProvider()
    data = await provider.get_weather(18.67, 78.09)
    assert data.temperature_c == 28.5
    assert data.humidity_pct == 82.0
    assert len(data.forecast) == 2
    assert data.provenance.provider == "mock_weather"


@pytest.mark.anyio
async def test_mock_geocoding_provider():
    provider = MockGeocodingProvider()
    loc = await provider.geocode("Nizamabad")
    assert loc.latitude == 18.67
    assert loc.longitude == 78.09
    assert loc.country == "India"


@pytest.mark.anyio
async def test_cache_deduplication_and_stale_fallback():
    cache = ProviderCache()
    call_count = 0

    async def _fetch():
        nonlocal call_count
        call_count += 1
        return "result_value"

    key = cache.make_key("test", lat=10, lon=20)

    # First fetch
    val1, fresh1 = await cache.get_or_fetch(key, _fetch, "weather")
    assert val1 == "result_value"
    assert fresh1 == FreshnessState.FRESH
    assert call_count == 1

    # Second fetch should hit cache
    val2, fresh2 = await cache.get_or_fetch(key, _fetch, "weather")
    assert val2 == "result_value"
    assert fresh2 == FreshnessState.CACHED
    assert call_count == 1  # No extra call


@pytest.mark.anyio
async def test_cache_stale_fallback_when_fetch_fails():
    cache = ProviderCache()
    key = cache.make_key("stale_test", lat=17.9, lon=79.5)

    async def _ok_fetch():
        return "cached_weather"

    val, freshness = await cache.get_or_fetch(key, _ok_fetch, "weather")
    assert val == "cached_weather"
    assert freshness == FreshnessState.FRESH

    # Age entry past TTL (1800s) but within 4x stale window
    entry = cache._cache[key]
    entry.created_at = time.time() - (entry.ttl_seconds + 60)

    async def _failing_fetch():
        raise RuntimeError("upstream timeout")

    stale_val, stale_freshness = await cache.get_or_fetch(
        key, _failing_fetch, "weather"
    )
    assert stale_val == "cached_weather"
    assert stale_freshness == FreshnessState.STALE


@pytest.mark.anyio
async def test_farm_context_partial_provider_failure(monkeypatch):
    service = FarmContextService()
    monkeypatch.setattr(provider_cache, "_cache", {})

    async def _fake_geocode(query: str) -> GeocodedLocation:
        return GeocodedLocation(
            name="Warangal",
            display_name="Warangal, Telangana, India",
            latitude=17.9784,
            longitude=79.5941,
            country="India",
            state="Telangana",
            provenance=Provenance(
                provider="mock_geocoding",
                provider_name="Mock Geocoding",
                capability="geocoding",
            ),
        )

    async def _failing_provider(*args, **kwargs):
        raise RuntimeError("provider offline")

    service.geocoding_provider.geocode = _fake_geocode
    service.weather_provider.get_weather = _failing_provider
    service.climate_provider.get_climate = _failing_provider
    service.air_quality_provider.get_air_quality = _failing_provider
    service.elevation_provider.get_elevation = _failing_provider
    service.biodiversity_provider.get_biodiversity = _failing_provider
    service.news_provider.get_news = _failing_provider

    farm = Farm(
        id=42,
        name="Partial Failure Farm",
        location_query="Warangal, Telangana",
        latitude=17.9784,
        longitude=79.5941,
        elevation_m=270.0,
        primary_crop="Maize",
        created_at=datetime.now(UTC),
        updated_at=datetime.now(UTC),
    )

    ctx = await service.get_farm_context(session=None, farm=farm)
    assert ctx.weather is not None
    assert ctx.climate is not None
    assert ctx.freshness["weather"] == FreshnessState.STALE.value
    assert ctx.freshness["climate"] == FreshnessState.STALE.value
    assert ctx.air_quality is None
    assert ctx.elevation is None
    assert ctx.biodiversity is None
    assert ctx.news is None
    assert ctx.freshness["air_quality"] == FreshnessState.UNAVAILABLE.value
    assert ctx.freshness["news"] == FreshnessState.UNAVAILABLE.value


def test_risk_engine_fungal_pressure():
    engine = RiskEngine()
    prov = Provenance(provider="test", provider_name="test", capability="weather")
    weather = WeatherData(
        temperature_c=25.0,
        humidity_pct=85.0,
        rainfall_mm=10.0,
        soil_moisture_m3m3=0.35,
        forecast=[],
        provenance=prov,
    )

    risk_ctx = engine.evaluate(weather=weather)
    assert risk_ctx.fungal_pressure == "elevated"
    assert risk_ctx.overall_level in ("elevated", "moderate")
    assert len(risk_ctx.explanations) >= 2


def test_risk_engine_water_stress():
    engine = RiskEngine()
    prov = Provenance(provider="test", provider_name="test", capability="climate")
    climate = ClimateData(
        rainfall_7d_mm=0.0,
        dry_spell_days=10,
        provenance=prov,
    )

    risk_ctx = engine.evaluate(climate=climate)
    assert risk_ctx.water_stress in ("moderate", "severe")
