import { FlaskConical, Info } from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import {
  DataBadge,
  FarmSelect,
  Notice,
  PageHeading,
  RiskOverview,
  SectionEyebrow,
  Surface,
} from "../components/ui";
import { farmService, soilService } from "../services/api";
import type { Farm, SoilAdviseResponse } from "../types";

type SoilField = "nitrogen" | "phosphorus" | "potassium" | "ph" | "moisture";
const ranges: Record<SoilField, [number, number]> = {
  nitrogen: [0, 200],
  phosphorus: [0, 200],
  potassium: [0, 200],
  ph: [0, 14],
  moisture: [0, 100],
};

export default function Soil() {
  const [farms, setFarms] = useState<Farm[]>([]);
  const [selectedFarmId, setSelectedFarmId] = useState<number | undefined>();
  const [values, setValues] = useState<Record<SoilField, string>>({
    nitrogen: "",
    phosphorus: "",
    potassium: "",
    ph: "",
    moisture: "",
  });
  const [crop, setCrop] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SoilAdviseResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    farmService
      .listFarms()
      .then((list) => {
        setFarms(list);
        if (list[0]) {
          setSelectedFarmId(list[0].id);
          setCrop(list[0].primary_crop);
        }
      })
      .catch(() => undefined);
  }, []);

  function updateValue(field: SoilField, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setError(null);
  }
  function validate() {
    for (const field of Object.keys(ranges) as SoilField[]) {
      const value = Number(values[field]);
      if (values[field].trim() === "" || !Number.isFinite(value))
        return `${field} is required and must be a number.`;
      const [min, max] = ranges[field];
      if (value < min || value > max)
        return `${field} must be between ${min} and ${max}.`;
    }
    if (!crop.trim()) return "Target crop is required.";
    return null;
  }
  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      setResult(
        await soilService.adviseSoil({
          nitrogen: Number(values.nitrogen),
          phosphorus: Number(values.phosphorus),
          potassium: Number(values.potassium),
          ph: Number(values.ph),
          moisture: Number(values.moisture),
          crop: crop.trim(),
          farm_id: selectedFarmId,
        }),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Soil analysis failed.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <PageHeading
        eyebrow="Analysis / soil health"
        title="Read the soil, keep the caveat."
        description="Enter a soil reading to receive a category and grounded advisory context. This model is a decision-support prototype, not a laboratory report."
        actions={
          farms.length > 0 ? (
            <FarmSelect
              farms={farms}
              selectedFarmId={selectedFarmId}
              onChange={(id) => setSelectedFarmId(id ?? undefined)}
            />
          ) : undefined
        }
      />
      {error && (
        <Notice tone="danger" role="alert">
          {error}
        </Notice>
      )}
      <div className="split-layout" style={{ marginTop: 20 }}>
        <Surface>
          <div className="surface-header">
            <div>
              <SectionEyebrow>Field reading</SectionEyebrow>
              <h2 style={{ marginTop: 8 }}>Nutrient and moisture inputs</h2>
              <p>
                Use the units shown by your test kit or sample record. Blank
                fields are intentional until you enter a reading.
              </p>
            </div>
            <FlaskConical size={21} color="var(--forest-700)" />
          </div>
          <div className="surface-body">
            <form onSubmit={handleSubmit} noValidate>
              <div className="form-grid form-grid--three">
                {(Object.keys(ranges) as SoilField[]).map((field) => {
                  const label =
                    field === "ph"
                      ? "pH level"
                      : `${field[0].toUpperCase()}${field.slice(1)} (${field === "nitrogen" ? "N" : field === "phosphorus" ? "P" : field === "potassium" ? "K" : ""})`;
                  const unit =
                    field === "ph"
                      ? "0.0–14.0 scale"
                      : field === "moisture"
                        ? "% by reading"
                        : "mg/kg · 0–200";
                  return (
                    <div className="field" key={field}>
                      <label htmlFor={field}>{label}</label>
                      <input
                        id={field}
                        type="number"
                        step={field === "ph" ? "0.1" : "any"}
                        min={ranges[field][0]}
                        max={ranges[field][1]}
                        value={values[field]}
                        onChange={(event) =>
                          updateValue(field, event.target.value)
                        }
                        aria-invalid={Boolean(error)}
                        aria-describedby={`${field}-hint`}
                        required
                      />
                      <span id={`${field}-hint`} className="field__hint">
                        {unit}
                      </span>
                    </div>
                  );
                })}
                <div className="field">
                  <label htmlFor="soil-crop">Target crop</label>
                  <input
                    id="soil-crop"
                    value={crop}
                    onChange={(event) => setCrop(event.target.value)}
                    placeholder="e.g. Cotton"
                    required
                  />
                </div>
              </div>
              <div className="notice notice--neutral" style={{ marginTop: 19 }}>
                <Info size={16} />
                <span>
                  These values are treated as user-provided readings. AgriGuard
                  does not infer missing measurements.
                </span>
              </div>
              <div className="form-actions">
                <button
                  className="button button--primary"
                  type="submit"
                  disabled={isLoading}
                >
                  {isLoading ? "Running analysis" : "Run soil analysis"}
                </button>
              </div>
            </form>
          </div>
        </Surface>
        <div className="stack">
          {result ? (
            <>
              <Surface accent>
                <div className="surface-body">
                  <div className="result-highlight__label">
                    Returned category
                  </div>
                  <h2
                    style={{
                      margin: "12px 0 6px",
                      font: "600 32px var(--font-display)",
                      letterSpacing: "-.04em",
                    }}
                  >
                    {result.predicted_category}
                  </h2>
                  <p
                    style={{
                      margin: 0,
                      color: "#b2c7b0",
                      fontSize: 12,
                      lineHeight: 1.6,
                    }}
                  >
                    {result.limitation}
                  </p>
                  <div className="result-highlight__meta">
                    <span>{result.model_provenance.model_name}</span>
                    <span>{result.model_provenance.model_version}</span>
                    <span>
                      {result.is_synthetic
                        ? "Synthetic training data"
                        : "Training data not marked synthetic"}
                    </span>
                  </div>
                </div>
              </Surface>
              <Surface>
                <div className="surface-header">
                  <div>
                    <h2>Environmental context</h2>
                    <p>
                      Risk signals are shown only when returned by the service.
                    </p>
                  </div>
                  <DataBadge compact freshness="unavailable" />
                </div>
                <div className="surface-body">
                  <RiskOverview risk={result.risk_context} />
                </div>
              </Surface>
              <Surface>
                <div className="surface-header">
                  <div>
                    <h2>Evidence and limitation</h2>
                    <p>{result.model_provenance.limitation}</p>
                  </div>
                </div>
                <div className="surface-body">
                  {result.citations.length ? (
                    result.citations.map((citation) => (
                      <div className="insight-card" key={citation.document_id}>
                        <strong style={{ display: "block", margin: 0 }}>
                          {citation.title}
                        </strong>
                        <p>
                          {citation.organization} ·{" "}
                          {citation.source_type || "Source"}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="chart-empty">
                      No citations were returned with this analysis.
                    </div>
                  )}
                </div>
              </Surface>
            </>
          ) : (
            <Surface>
              <div className="empty-state">
                <div className="empty-state__icon">
                  <FlaskConical size={20} />
                </div>
                <h3>Analysis appears here</h3>
                <p>
                  Enter all five measurements and run an analysis to see the
                  returned category, model provenance, environmental context,
                  and citations.
                </p>
              </div>
            </Surface>
          )}
        </div>
      </div>
    </>
  );
}
