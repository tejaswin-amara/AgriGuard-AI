import {
  Database,
  Eye,
  FileCheck2,
  FlaskConical,
  ShieldCheck,
} from "lucide-react";
import {
  PageHeading,
  SectionEyebrow,
  StatusPill,
  Surface,
} from "../components/ui";

const principles = [
  {
    number: "01",
    icon: <Database size={18} />,
    title: "Provenance travels with the reading",
    copy: "Weather, climate, environmental, and model-derived values retain a provider, quality label, and freshness state wherever the API supplies them.",
  },
  {
    number: "02",
    icon: <Eye size={18} />,
    title: "Model output is not field truth",
    copy: "Soil classification and crop-condition screening are presented as decision-support outputs. The interface does not turn a prototype into a certified diagnosis.",
  },
  {
    number: "03",
    icon: <FileCheck2 size={18} />,
    title: "Evidence stays inspectable",
    copy: "When an advisory includes citations, they remain visible in the history trail. Missing citations are shown as missing rather than replaced with invented confidence.",
  },
  {
    number: "04",
    icon: <FlaskConical size={18} />,
    title: "Synthetic data is labelled",
    copy: "The soil workflow identifies synthetic training status when returned by the service. User-provided readings are not silently represented as laboratory measurements.",
  },
];

export default function ResponsibleAI() {
  return (
    <>
      <PageHeading
        eyebrow="Governance / responsible AI"
        title="Trust is a product feature."
        description="AgriGuard is designed to make uncertainty, provenance, and appropriate use visible at the moment a decision is being considered."
        actions={<StatusPill tone="good">Transparency layer active</StatusPill>}
      />
      <Surface accent>
        <div className="surface-body" style={{ padding: 30 }}>
          <SectionEyebrow>Working principle</SectionEyebrow>
          <h2
            style={{
              maxWidth: 730,
              margin: "17px 0 12px",
              color: "#f4f6e7",
              font: "600 clamp(28px, 4vw, 47px)/1.03 var(--font-display)",
              letterSpacing: "-.05em",
            }}
          >
            Useful enough to guide the next question. Honest enough to show what
            it cannot answer.
          </h2>
          <p
            style={{
              maxWidth: 650,
              color: "#aec4ac",
              fontSize: 13,
              lineHeight: 1.7,
              margin: 0,
            }}
          >
            The platform coordinates public environmental sources and prototype
            analysis services. It supports a human decision process; it does not
            replace field scouting, laboratory testing, or professional
            agronomic advice.
          </p>
        </div>
      </Surface>
      <div className="callout-grid" style={{ marginTop: 18 }}>
        {principles.map((principle) => (
          <article className="callout" key={principle.number}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span className="callout__number">{principle.number}</span>
              <span className="quick-action__icon">{principle.icon}</span>
            </div>
            <h3>{principle.title}</h3>
            <p>{principle.copy}</p>
          </article>
        ))}
      </div>
      <div className="dashboard-grid" style={{ marginTop: 18 }}>
        <Surface>
          <div className="surface-header">
            <div>
              <h2>Data state vocabulary</h2>
              <p>
                Labels used to distinguish the kind of information on screen.
              </p>
            </div>
            <ShieldCheck size={20} color="var(--forest-700)" />
          </div>
          <div className="surface-body">
            <div className="data-list">
              <div className="data-list__item">
                <span>Fresh</span>
                <strong className="data-list__value--good">
                  Recently retrieved or observed
                </strong>
              </div>
              <div className="data-list__item">
                <span>Cached / stale</span>
                <strong className="data-list__value--warning">
                  Previously retrieved; time matters
                </strong>
              </div>
              <div className="data-list__item">
                <span>Weather model</span>
                <strong>Provider model output</strong>
              </div>
              <div className="data-list__item">
                <span>Historical climate</span>
                <strong>Baseline or retrospective context</strong>
              </div>
              <div className="data-list__item">
                <span>ML prediction</span>
                <strong>Model-derived classification</strong>
              </div>
              <div className="data-list__item">
                <span>Synthetic</span>
                <strong>Not a laboratory observation</strong>
              </div>
            </div>
          </div>
        </Surface>
        <Surface>
          <div className="surface-header">
            <div>
              <h2>Appropriate use</h2>
              <p>
                What this interface is built to support — and where to pause.
              </p>
            </div>
          </div>
          <div className="surface-body">
            <div className="stack">
              <div className="notice notice--success">
                Use the workspace to compare sources, ask better field
                questions, and keep a traceable record of generated advisories.
              </div>
              <div className="notice notice--warning">
                Pause and seek local expertise when symptoms are severe, data is
                stale or unavailable, or a treatment decision has material
                safety or financial consequences.
              </div>
              <div className="notice notice--neutral">
                The presence of a confidence score, when returned, does not mean
                the output is field-validated.
              </div>
            </div>
          </div>
        </Surface>
      </div>
    </>
  );
}
