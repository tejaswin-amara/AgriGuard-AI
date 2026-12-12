import {
  Droplets,
  Gauge,
  Leaf,
  RefreshCw,
  Thermometer,
  Wind,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  DataBadge,
  DataList,
  EmptyState,
  FarmSelect,
  FieldMap,
  ForecastChart,
  InlineLink,
  LoadingState,
  MetricTile,
  Notice,
  PageHeading,
  QuickAction,
  RiskOverview,
  SectionEyebrow,
  StatusPill,
  Surface,
  WeatherGlyph,
} from "../components/ui";
import { farmService } from "../services/api";
import type { Farm, FarmContextResponse } from "../types";

function displayValue(value: number | undefined, unit: string, digits = 1) {
  return value == null || !Number.isFinite(value)
    ? "—"
    : `${value.toFixed(digits)}${unit}`;
}

function formatCoordinate(
  value: number | undefined,
  positive: string,
  negative: string,
) {
  if (value == null || !Number.isFinite(value)) return "—";
  return `${Math.abs(value).toFixed(3)}° ${value >= 0 ? positive : negative}`;
}

function riskTone(level?: string): "good" | "warning" | "danger" | "neutral" {
  if (!level) return "neutral";
  if (["low", "none"].includes(level.toLowerCase())) return "good";
  if (["severe", "high"].includes(level.toLowerCase())) return "danger";
  if (level.toLowerCase() === "insufficient_data") return "neutral";
  return "warning";
}

export default function Dashboard() {
  const [farms, setFarms] = useState<Farm[] | null>(null);
  const [selectedFarmId, setSelectedFarmId] = useState<number | null>(null);
  const [context, setContext] = useState<FarmContextResponse | null>(null);
  const [contextRetry, setContextRetry] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [farmError, setFarmError] = useState<string | null>(null);
  const [contextError, setContextError] = useState<string | null>(null);

  const loadFarms = useCallback(async (signal?: AbortSignal) => {
    setFarmError(null);
    try {
      const list = await farmService.listFarms({ signal });
      setFarms(list);
      setSelectedFarmId((current) =>
        current && list.some((farm) => farm.id === current)
          ? current
          : (list[0]?.id ?? null),
      );
    } catch (err) {
      if (!signal?.aborted)
        setFarmError(
          err instanceof Error ? err.message : "Unable to load farm plots.",
        );
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadFarms(controller.signal);
    return () => controller.abort();
  }, [loadFarms]);

  useEffect(() => {
    const retryAttempt = contextRetry;
    if (!selectedFarmId) {
      setContext(null);
      setContextError(null);
      return;
    }
    const controller = new AbortController();
    setIsLoading(true);
    setContext(null);
    setContextError(retryAttempt >= 0 ? null : "Unable to load field context.");
    farmService
      .getFarmContext(selectedFarmId, { signal: controller.signal })
      .then(setContext)
      .catch((err) => {
        if (!controller.signal.aborted)
          setContextError(
            err instanceof Error
              ? err.message
              : "Unable to load field context.",
          );
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [selectedFarmId, contextRetry]);

  const selectedFarm = farms?.find((farm) => farm.id === selectedFarmId);

  return (
    <>
      <PageHeading
        eyebrow="Field intelligence / live workspace"
        title="See the field before you step into it."
        description="A single operating view for environmental conditions, risk signals, and the evidence behind each advisory."
        actions={
          farms && farms.length > 0 ? (
            <FarmSelect
              farms={farms}
              selectedFarmId={selectedFarmId}
              onChange={setSelectedFarmId}
            />
          ) : undefined
        }
      />

      {farmError && (
        <Notice tone="danger">
          <div>{farmError}</div>
          <button
            className="button button--secondary notice__action"
            type="button"
            onClick={() => void loadFarms()}
          >
            <RefreshCw size={14} />
            Retry
          </button>
        </Notice>
      )}
      {contextError && (
        <Notice tone="danger">
          <div>
            Field context could not be loaded for{" "}
            {selectedFarm?.name || "this farm"}.<br />
            <small>{contextError}</small>
          </div>
          <button
            className="button button--secondary notice__action"
            type="button"
            onClick={() => setContextRetry((count) => count + 1)}
          >
            <RefreshCw size={14} />
            Retry
          </button>
        </Notice>
      )}
      {isLoading && (
        <div style={{ marginTop: 20 }}>
          <LoadingState label="Loading field context" />
        </div>
      )}

      {!isLoading && !farmError && farms?.length === 0 && (
        <Surface>
          <EmptyState
            icon={<Leaf size={21} />}
            title="Start with one farm plot"
            description="Register a location and primary crop to unlock weather, climate, soil, and crop-condition context."
            action={
              <Link className="button button--primary" to="/farm">
                Register a farm plot
              </Link>
            }
          />
        </Surface>
      )}

      {!isLoading && !contextError && context && (
        <>
          <div className="dashboard-hero">
            <section className="hero-copy">
              <div className="hero-copy__top">
                <SectionEyebrow>Selected plot / daily readout</SectionEyebrow>
                <h2>{context.farm.name}</h2>
                <p>
                  Conditions are translated into a calm, traceable starting
                  point for your next field decision — not a substitute for
                  field inspection.
                </p>
              </div>
              <div className="hero-copy__footer">
                <div className="hero-location">
                  <WeatherGlyph />
                  <div>
                    <strong>{context.location.display_name}</strong>
                    <small>
                      {context.farm.primary_crop} ·{" "}
                      {context.farm.plot_identifier ||
                        "Plot identifier not provided"}
                    </small>
                  </div>
                </div>
                <div className="hero-note">
                  {formatCoordinate(context.farm.latitude, "N", "S")}
                  <br />
                  {formatCoordinate(context.farm.longitude, "E", "W")}
                </div>
              </div>
            </section>
            <div className="dashboard-side">
              <FieldMap
                location={context.location.name}
                farmName={context.farm.name}
                crop={context.farm.primary_crop}
              />
            </div>
          </div>

          <div className="metric-grid">
            <MetricTile
              label="Temperature"
              value={displayValue(context.weather?.temperature_c, "°")}
              helper="Ambient / 2 m"
              icon={<Thermometer size={16} />}
              tone="warm"
            />
            <MetricTile
              label="Humidity"
              value={displayValue(context.weather?.humidity_pct, "%", 0)}
              helper="Relative humidity"
              icon={<Droplets size={16} />}
              tone="cool"
            />
            <MetricTile
              label="Wind"
              value={displayValue(context.weather?.wind_speed_kmh, " km/h")}
              helper="Surface wind"
              icon={<Wind size={16} />}
            />
            <MetricTile
              label="Soil moisture"
              value={displayValue(context.weather?.soil_moisture_m3m3, "", 3)}
              helper="Upper soil layer"
              icon={<Gauge size={16} />}
            />
            <MetricTile
              label="Reference ET₀"
              value={displayValue(context.weather?.et0_mm, " mm")}
              helper="Evaporative demand"
              icon={<Leaf size={16} />}
              tone="dark"
            />
          </div>
          <div className="provenance-strip">
            <div>
              <strong>Data posture</strong> ·{" "}
              {context.risk_context?.overall_level ||
                "Contextual signals available"}
            </div>
            <span>
              Sources and freshness stay attached to the reading ·{" "}
              {context.location.provenance.provider_name}
            </span>
          </div>
          <div className="dashboard-grid">
            <Surface>
              <div className="surface-header">
                <div>
                  <h2>Seven-day thermal outlook</h2>
                  <p>
                    Forecast values are shown only when returned by the weather
                    provider.
                  </p>
                </div>
                <DataBadge provenance={context.weather?.provenance} />
              </div>
              <div className="surface-body">
                <ForecastChart forecast={context.weather?.forecast || []} />
              </div>
            </Surface>
            <Surface>
              <div className="surface-header">
                <div>
                  <h2>Risk watch</h2>
                  <p>Qualitative signals, with the driver beside the label.</p>
                </div>
                <StatusPill
                  tone={riskTone(context.risk_context?.overall_level)}
                >
                  {context.risk_context?.overall_level || "Unavailable"}
                </StatusPill>
              </div>
              <div className="surface-body">
                <RiskOverview risk={context.risk_context} />
              </div>
            </Surface>
          </div>
          <div className="dashboard-grid dashboard-grid--bottom">
            <Surface>
              <div className="surface-header">
                <div>
                  <h2>Move from signal to action</h2>
                  <p>
                    Shortcuts to the two analyses that need the most human
                    context.
                  </p>
                </div>
              </div>
              <div className="surface-body">
                <QuickAction
                  to="/soil"
                  icon={<Gauge size={16} />}
                  label="Review soil health"
                  description="Enter N–P–K, pH, and moisture readings"
                />
                <QuickAction
                  to="/disease"
                  icon={<Leaf size={16} />}
                  label="Check crop condition"
                  description="Upload a leaf image for model-assisted screening"
                />
                <QuickAction
                  to="/insights"
                  icon={<WeatherGlyph />}
                  label="Open environmental insights"
                  description="Explore weather, climate, and surrounding context"
                />
              </div>
            </Surface>
            <Surface>
              <div className="surface-header">
                <div>
                  <h2>Source health</h2>
                  <p>Provider availability for this workspace.</p>
                </div>
                <InlineLink to="/responsible-ai">How we label data</InlineLink>
              </div>
              <div className="surface-body">
                <DataList
                  items={context.provider_status.map((provider) => ({
                    label: provider.name,
                    value: provider.status,
                    tone:
                      provider.status === "healthy"
                        ? "good"
                        : provider.status === "degraded"
                          ? "warning"
                          : "neutral",
                  }))}
                />
              </div>
            </Surface>
          </div>
        </>
      )}
    </>
  );
}
