import {
  CloudSun,
  Code2,
  Database,
  MapPinned,
  Network,
  ShieldCheck,
} from "lucide-react";
import {
  PageHeading,
  SectionEyebrow,
  StatusPill,
  Surface,
} from "../components/ui";

const providers = [
  [
    "Open-Meteo",
    "Weather, ET₀, VPD, soil temperature and moisture",
    "Core",
    "30 min cache",
  ],
  [
    "NASA POWER",
    "Historical agroclimate and rainfall context",
    "Core",
    "24 hour cache",
  ],
  ["Nominatim / OSM", "Forward and reverse geocoding", "Core", "7 day cache"],
  [
    "OpenAQ",
    "Air quality observations when available",
    "Optional",
    "1 hour cache",
  ],
  ["Open Topo Data", "Terrain elevation context", "Optional", "7 day cache"],
  ["GBIF", "Biodiversity observations", "Optional", "24 hour cache"],
];

export default function About() {
  return (
    <>
      <PageHeading
        eyebrow="Governance / platform notes"
        title="A field-intelligence layer, not a black box."
        description="AgriGuard brings location context, public environmental data, prototype analysis services, and grounded advisory records into one calm operating surface."
        actions={<StatusPill tone="neutral">Open architecture</StatusPill>}
      />
      <div className="dashboard-grid">
        <Surface accent>
          <div className="surface-body" style={{ padding: 27 }}>
            <SectionEyebrow>What it is</SectionEyebrow>
            <h2
              style={{
                color: "#f4f6e7",
                margin: "16px 0 10px",
                font: "600 34px var(--font-display)",
                letterSpacing: "-.045em",
              }}
            >
              The useful middle layer between raw data and field work.
            </h2>
            <p
              style={{
                color: "#aec4ac",
                fontSize: 12,
                lineHeight: 1.7,
                margin: 0,
              }}
            >
              The frontend keeps a farmer or analyst oriented around one
              selected plot, while each backend response remains responsible for
              its own source, freshness, and limitation metadata.
            </p>
          </div>
        </Surface>
        <Surface>
          <div className="surface-header">
            <div>
              <h2>System shape</h2>
              <p>
                Current project architecture, kept intentionally close to the
                existing stack.
              </p>
            </div>
          </div>
          <div className="surface-body">
            <div className="stack">
              <div className="quick-action">
                <span className="quick-action__icon">
                  <Code2 size={16} />
                </span>
                <span>
                  <strong>React + TypeScript</strong>
                  <small>Vite frontend with route-level workspaces</small>
                </span>
              </div>
              <div className="quick-action">
                <span className="quick-action__icon">
                  <Database size={16} />
                </span>
                <span>
                  <strong>FastAPI + PostgreSQL</strong>
                  <small>
                    Existing /api/v1 contract and persisted farm/advisory
                    records
                  </small>
                </span>
              </div>
              <div className="quick-action">
                <span className="quick-action__icon">
                  <Network size={16} />
                </span>
                <span>
                  <strong>Provider registry</strong>
                  <small>
                    External sources with caching, fallback, and health checks
                  </small>
                </span>
              </div>
            </div>
          </div>
        </Surface>
      </div>
      <Surface>
        <div className="surface-header">
          <div>
            <SectionEyebrow>Integration catalogue</SectionEyebrow>
            <h2 style={{ marginTop: 8 }}>What feeds the field context</h2>
            <p>
              Capabilities and cache posture are shown as documented by the
              current backend implementation.
            </p>
          </div>
          <CloudSun size={21} color="var(--forest-700)" />
        </div>
        <div className="surface-body">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Provider</th>
                  <th>Capability</th>
                  <th>Role</th>
                  <th>Cache posture</th>
                </tr>
              </thead>
              <tbody>
                {providers.map(([provider, capability, role, cache]) => (
                  <tr key={provider}>
                    <td>{provider}</td>
                    <td>{capability}</td>
                    <td>
                      <StatusPill tone={role === "Core" ? "good" : "neutral"}>
                        {role}
                      </StatusPill>
                    </td>
                    <td>{cache}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Surface>
      <div className="callout-grid" style={{ marginTop: 18 }}>
        <article className="callout">
          <MapPinned size={19} color="var(--forest-700)" />
          <h3>Location is the frame</h3>
          <p>
            Farm setup resolves the human location query into coordinates so
            weather, climate, and environmental sources stay anchored to a real
            place.
          </p>
        </article>
        <article className="callout">
          <ShieldCheck size={19} color="var(--forest-700)" />
          <h3>Limitations stay attached</h3>
          <p>
            Soil and crop-condition outputs carry model provenance,
            field-validation state, and the limitations returned by the backend
            service.
          </p>
        </article>
      </div>
    </>
  );
}
