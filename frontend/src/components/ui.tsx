import {
  ArrowUpRight,
  Check,
  ChevronDown,
  CircleAlert,
  CloudSun,
  Database,
  MapPin,
  Minus,
  RefreshCw,
  Sprout,
} from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import type {
  Farm,
  ForecastDay,
  FreshnessState,
  Provenance,
  RiskContext,
  RiskSignal,
} from "../types";

export function LogoMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`brand-lockup ${compact ? "brand-lockup--compact" : ""}`}>
      <div className="brand-mark" aria-hidden="true">
        <Sprout size={18} strokeWidth={2.1} />
      </div>
      {!compact && (
        <div>
          <div className="brand-name">AgriGuard</div>
          <div className="brand-caption">FIELD INTELLIGENCE</div>
        </div>
      )}
    </div>
  );
}

export function SectionEyebrow({ children }: { children: ReactNode }) {
  return <div className="section-eyebrow">{children}</div>;
}

export function StatusPill({
  children,
  tone = "neutral",
  dot = true,
}: {
  children: ReactNode;
  tone?: "good" | "warning" | "danger" | "neutral" | "ink";
  dot?: boolean;
}) {
  return (
    <span className={`status-pill status-pill--${tone}`}>
      {dot && <span className="status-dot" aria-hidden="true" />}
      {children}
    </span>
  );
}

export function DataBadge({
  provenance,
  freshness,
  compact = false,
}: {
  provenance?: Provenance;
  freshness?: FreshnessState | string;
  compact?: boolean;
}) {
  const state = freshness || provenance?.freshness;
  const tone =
    state === "fresh" ? "good" : state === "stale" ? "warning" : "neutral";
  const label =
    state === "fresh"
      ? "Fresh"
      : state === "stale"
        ? "Stale"
        : state === "cached"
          ? "Cached"
          : "Unavailable";

  return (
    <div className={`data-badge ${compact ? "data-badge--compact" : ""}`}>
      <StatusPill tone={tone}>{label}</StatusPill>
      {!compact && provenance && (
        <span className="data-badge__source">
          {provenance.provider_name} ·{" "}
          {provenance.data_quality.replaceAll("_", " ").toLowerCase()}
        </span>
      )}
    </div>
  );
}

export function PageHeading({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <SectionEyebrow>{eyebrow}</SectionEyebrow>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {actions && <div className="page-heading__actions">{actions}</div>}
    </div>
  );
}

export function Surface({
  children,
  className = "",
  accent = false,
}: {
  children: ReactNode;
  className?: string;
  accent?: boolean;
}) {
  return (
    <section
      className={`surface ${accent ? "surface--accent" : ""} ${className}`}
    >
      {children}
    </section>
  );
}

export function MetricTile({
  label,
  value,
  unit,
  helper,
  icon,
  tone = "default",
}: {
  label: string;
  value: string;
  unit?: string;
  helper?: string;
  icon?: ReactNode;
  tone?: "default" | "warm" | "cool" | "dark";
}) {
  return (
    <div className={`metric-tile metric-tile--${tone}`}>
      <div className="metric-tile__top">
        <span>{label}</span>
        {icon && <span className="metric-tile__icon">{icon}</span>}
      </div>
      <div className="metric-tile__value">
        {value}
        {unit && <small>{unit}</small>}
      </div>
      {helper && <div className="metric-tile__helper">{helper}</div>}
    </div>
  );
}

export function FarmSelect({
  farms,
  selectedFarmId,
  onChange,
  className = "",
  includeAll = false,
}: {
  farms: Farm[];
  selectedFarmId: number | null | undefined;
  onChange: (id: number | null) => void;
  className?: string;
  includeAll?: boolean;
}) {
  return (
    <label className={`farm-select ${className}`}>
      <span className="sr-only">
        {includeAll ? "Filter by farm" : "Selected farm"}
      </span>
      <MapPin size={15} aria-hidden="true" />
      <select
        value={selectedFarmId ?? ""}
        onChange={(event) =>
          onChange(event.target.value ? Number(event.target.value) : null)
        }
      >
        {includeAll && <option value="">All farms</option>}
        {farms.map((farm) => (
          <option key={farm.id} value={farm.id}>
            {farm.name} · {farm.primary_crop}
          </option>
        ))}
      </select>
      <ChevronDown size={15} aria-hidden="true" />
    </label>
  );
}

export function EmptyState({
  icon = <Sprout size={20} />,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon">{icon}</div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}

export function FieldMap({
  location,
  farmName,
  crop,
}: {
  location?: string;
  farmName?: string;
  crop?: string;
}) {
  return (
    <div
      className="field-map"
      role="img"
      aria-label={`Schematic field map for ${farmName || "selected farm"}`}
    >
      <div className="field-map__topline">
        <span className="map-label">FIELD VIEW / CONTEXT LAYER</span>
        <span className="map-coordinates">
          {location || "Location pending"}
        </span>
      </div>
      <svg
        viewBox="0 0 640 340"
        role="img"
        aria-hidden="true"
        className="field-map__svg"
      >
        <defs>
          <linearGradient id="fieldGradient" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#d9e5bf" />
            <stop offset="1" stopColor="#a9c486" />
          </linearGradient>
          <pattern
            id="fieldLines"
            width="22"
            height="22"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(18)"
          >
            <path
              d="M 0 0 L 0 22"
              stroke="#5a7955"
              strokeOpacity=".18"
              strokeWidth="2"
            />
          </pattern>
        </defs>
        <path
          d="M0 56 C114 32 176 78 269 52 C384 20 463 74 640 34 L640 0 L0 0 Z"
          fill="#f0ede1"
        />
        <path
          d="M0 302 C140 254 242 318 360 278 C466 242 546 295 640 252 L640 340 L0 340 Z"
          fill="#e8e2cf"
        />
        <path
          d="M20 292 C124 220 184 132 294 101 C392 74 506 102 613 44"
          fill="none"
          stroke="#b8a98b"
          strokeWidth="2"
          strokeDasharray="5 9"
        />
        <path
          d="M40 324 C164 226 204 172 309 138 C422 101 527 142 626 76"
          fill="none"
          stroke="#c8b99a"
          strokeWidth="1.5"
          strokeDasharray="5 9"
        />
        <path
          d="M-22 274 C84 211 151 106 267 80 C370 56 474 80 653 22 L653 204 C521 233 431 198 319 230 C185 268 140 324 -22 336 Z"
          fill="url(#fieldGradient)"
          stroke="#56724e"
          strokeWidth="3"
        />
        <path
          d="M-22 274 C84 211 151 106 267 80 C370 56 474 80 653 22 L653 204 C521 233 431 198 319 230 C185 268 140 324 -22 336 Z"
          fill="url(#fieldLines)"
        />
        <path
          d="M109 243 C161 181 194 121 274 101 C342 84 417 99 485 71"
          fill="none"
          stroke="#f0d278"
          strokeWidth="4"
          strokeOpacity=".72"
        />
        <path
          d="M171 274 C229 198 260 146 332 128 C398 111 451 124 537 89"
          fill="none"
          stroke="#f6e6ab"
          strokeWidth="4"
          strokeOpacity=".72"
        />
        <path
          d="M235 299 C293 223 318 174 379 157 C439 141 497 142 571 111"
          fill="none"
          stroke="#db8f52"
          strokeWidth="4"
          strokeOpacity=".54"
        />
        <circle
          cx="430"
          cy="126"
          r="7"
          fill="#1d463d"
          stroke="#f6f0de"
          strokeWidth="5"
        />
        <circle
          cx="430"
          cy="126"
          r="16"
          fill="none"
          stroke="#1d463d"
          strokeOpacity=".25"
          strokeWidth="1.5"
        />
        <text
          x="448"
          y="121"
          fill="#17372f"
          fontSize="12"
          fontFamily="ui-monospace, monospace"
          letterSpacing="1"
        >
          PLOT CORE
        </text>
        <text
          x="448"
          y="138"
          fill="#39584b"
          fontSize="10"
          fontFamily="ui-monospace, monospace"
        >
          {crop || "CROP LAYER"}
        </text>
      </svg>
      <div className="field-map__legend">
        <span>
          <i className="legend-swatch legend-swatch--green" />
          Illustrative vegetation layer
        </span>
        <span>
          <i className="legend-swatch legend-swatch--amber" />
          Illustrative attention layer
        </span>
        <span>
          <i className="legend-swatch legend-swatch--clay" />
          Illustrative contour
        </span>
      </div>
      <div className="field-map__disclaimer">
        Illustrative context only · not georeferenced or sensor-derived
      </div>
    </div>
  );
}

export function ForecastChart({ forecast }: { forecast: ForecastDay[] }) {
  const points = forecast
    .slice(0, 7)
    .filter((day) => day.min_temp_c != null || day.max_temp_c != null);
  if (!points.length) {
    return (
      <div className="chart-empty">
        Forecast series unavailable for this location.
      </div>
    );
  }

  const values = points.flatMap((day) =>
    [day.min_temp_c, day.max_temp_c].filter(
      (value): value is number => value != null,
    ),
  );
  const rawMax = Math.max(...values);
  const rawMin = Math.min(...values);
  const padding = Math.max((rawMax - rawMin) * 0.12, 1);
  const max = rawMax + padding;
  const min = rawMin - padding;
  const range = Math.max(max - min, 1);
  const pointFor = (value: number, index: number) =>
    `${26 + (index * 456) / Math.max(points.length - 1, 1)},${34 + ((max - value) / range) * 132}`;
  const maxLine = points
    .filter((day) => day.max_temp_c != null)
    .map((day, index) => pointFor(day.max_temp_c as number, index))
    .join(" ");
  const minLine = points
    .filter((day) => day.min_temp_c != null)
    .map((day, index) => pointFor(day.min_temp_c as number, index))
    .join(" ");
  const ticks = [0, 1, 2, 3].map((row) => max - (range * row) / 3);

  return (
    <div className="forecast-chart">
      <div className="forecast-chart__plot">
        <svg
          viewBox="0 0 510 198"
          role="img"
          aria-label="Seven day minimum and maximum temperature forecast chart"
        >
          {ticks.map((tick, row) => (
            <g key={tick}>
              <line
                x1="26"
                x2="484"
                y1={34 + row * 44}
                y2={34 + row * 44}
                className="chart-grid"
              />
              <text x="0" y={38 + row * 44} className="chart-axis-label">
                {tick.toFixed(0)}°
              </text>
            </g>
          ))}
          {maxLine && (
            <polyline points={maxLine} fill="none" className="chart-line" />
          )}
          {minLine && (
            <polyline
              points={minLine}
              fill="none"
              className="chart-line chart-line--min"
            />
          )}
          {points.flatMap((day, index) => [
            day.max_temp_c != null ? (
              <circle
                key={`${day.date}-max`}
                cx={26 + (index * 456) / Math.max(points.length - 1, 1)}
                cy={34 + ((max - day.max_temp_c) / range) * 132}
                r="4"
                className="chart-point"
              />
            ) : null,
            day.min_temp_c != null ? (
              <circle
                key={`${day.date}-min`}
                cx={26 + (index * 456) / Math.max(points.length - 1, 1)}
                cy={34 + ((max - day.min_temp_c) / range) * 132}
                r="4"
                className="chart-point chart-point--min"
              />
            ) : null,
          ])}
        </svg>
        <div className="forecast-chart__labels">
          {points.map((day) => (
            <span key={day.date}>
              {new Date(day.date).toLocaleDateString(undefined, {
                weekday: "short",
              })}
            </span>
          ))}
        </div>
      </div>
      <div className="forecast-chart__summary">
        <div>
          <div>
            <span className="chart-key chart-key--green" />
            Maximum
          </div>
          <div>
            <span className="chart-key chart-key--clay" />
            Minimum
          </div>
        </div>
        <strong>
          {points[0].min_temp_c != null && points[0].max_temp_c != null
            ? `${points[0].min_temp_c}–${points[0].max_temp_c}°`
            : "—"}
          <small>today · °C</small>
        </strong>
      </div>
      <table className="forecast-table">
        <caption className="sr-only">
          Daily minimum and maximum temperatures
        </caption>
        <thead>
          <tr>
            <th>Day</th>
            <th>Min °C</th>
            <th>Max °C</th>
          </tr>
        </thead>
        <tbody>
          {points.map((day) => (
            <tr key={day.date}>
              <th scope="row">
                {new Date(day.date).toLocaleDateString(undefined, {
                  weekday: "short",
                })}
              </th>
              <td>{day.min_temp_c ?? "—"}</td>
              <td>{day.max_temp_c ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function RiskSignalRow({ signal }: { signal: RiskSignal }) {
  const tone =
    signal.level === "low" || signal.level === "none"
      ? "good"
      : signal.level === "severe" || signal.level === "high"
        ? "danger"
        : signal.level === "insufficient_data"
          ? "neutral"
          : "warning";
  return (
    <div className="risk-row">
      <div className="risk-row__marker">
        <span className={`risk-row__dot risk-row__dot--${tone}`} />
      </div>
      <div className="risk-row__copy">
        <div className="risk-row__title">
          <strong>{signal.name}</strong>
          <StatusPill tone={tone}>
            {signal.level.replaceAll("_", " ")}
          </StatusPill>
        </div>
        <p>{signal.explanation}</p>
      </div>
    </div>
  );
}

export function RiskOverview({ risk }: { risk?: RiskContext }) {
  if (!risk)
    return (
      <div className="chart-empty">
        Risk signals are unavailable until farm context loads.
      </div>
    );
  const signals: RiskSignal[] = risk.signals?.length
    ? risk.signals
    : [
        {
          name: "Fungal pressure",
          level: risk.fungal_pressure as RiskSignal["level"],
          score: 0,
          explanation: risk.explanations?.[0] || "No explanation supplied.",
        },
        {
          name: "Water stress",
          level: risk.water_stress as RiskSignal["level"],
          score: 0,
          explanation: risk.explanations?.[1] || "No explanation supplied.",
        },
        {
          name: "Heat stress",
          level: risk.heat_stress as RiskSignal["level"],
          score: 0,
          explanation: risk.explanations?.[2] || "No explanation supplied.",
        },
      ];
  return (
    <div className="risk-list">
      {signals.map((signal, index) => (
        <RiskSignalRow key={`${signal.name}-${index}`} signal={signal} />
      ))}
    </div>
  );
}

export function QuickAction({
  to,
  icon,
  label,
  description,
}: {
  to: string;
  icon: ReactNode;
  label: string;
  description: string;
}) {
  return (
    <Link to={to} className="quick-action">
      <span className="quick-action__icon">{icon}</span>
      <span>
        <strong>{label}</strong>
        <small>{description}</small>
      </span>
      <ArrowUpRight size={16} />
    </Link>
  );
}

export function LoadingState({
  label = "Syncing field context",
}: {
  label?: string;
}) {
  return (
    <div className="loading-state" role="status">
      <RefreshCw size={16} className="spin" />
      <span>{label}</span>
    </div>
  );
}

export function Notice({
  children,
  tone = "neutral",
  role,
}: {
  children: ReactNode;
  tone?: "neutral" | "warning" | "danger" | "success";
  role?: "alert" | "status";
}) {
  return (
    <div
      className={`notice notice--${tone}`}
      role={role || (tone === "danger" ? "alert" : "status")}
    >
      {tone === "danger" ? <CircleAlert size={17} /> : <Database size={17} />}
      <div className="notice__content">{children}</div>
    </div>
  );
}

export function DataList({
  items,
}: {
  items: Array<{
    label: string;
    value: string;
    tone?: "good" | "warning" | "neutral";
  }>;
}) {
  return (
    <div className="data-list">
      {items.map((item) => (
        <div className="data-list__item" key={item.label}>
          <span>{item.label}</span>
          <span
            className={`data-list__value data-list__value--${item.tone || "neutral"}`}
          >
            {item.tone === "good" && <Check size={13} />}
            {item.tone === "warning" && <Minus size={13} />}
            {item.value}
          </span>
        </div>
      ))}
    </div>
  );
}

export function InlineLink({
  to,
  children,
}: {
  to: string;
  children: ReactNode;
}) {
  return (
    <Link to={to} className="inline-link">
      {children}
      <ArrowUpRight size={14} />
    </Link>
  );
}

export function WeatherGlyph() {
  return <CloudSun size={22} strokeWidth={1.6} />;
}
