import { useEffect, useState } from "react";
import { FlaskConical, Info } from "lucide-react";
import { farmService, soilService } from "../services/api";
import type { Farm, SoilAdviseResponse } from "../types";
import { DataBadge, FarmSelect, Notice, PageHeading, RiskOverview, SectionEyebrow, Surface } from "../components/ui";

export default function Soil() {
  const [farms, setFarms] = useState<Farm[]>([]);
  const [selectedFarmId, setSelectedFarmId] = useState<number | undefined>();
  const [nitrogen, setNitrogen] = useState(40);
  const [phosphorus, setPhosphorus] = useState(30);
  const [potassium, setPotassium] = useState(20);
  const [ph, setPh] = useState(6.5);
  const [moisture, setMoisture] = useState(25);
  const [crop, setCrop] = useState("Cotton");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SoilAdviseResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { farmService.listFarms().then((list) => { setFarms(list); if (list[0]) { setSelectedFarmId(list[0].id); setCrop(list[0].primary_crop); } }).catch(() => undefined); }, []);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault(); setIsLoading(true); setError(null);
    try { setResult(await soilService.adviseSoil({ nitrogen, phosphorus, potassium, ph, moisture, crop, farm_id: selectedFarmId })); }
    catch (err) { setError(err instanceof Error ? err.message : "Soil analysis failed."); }
    finally { setIsLoading(false); }
  }

  return <>
    <PageHeading eyebrow="Analysis / soil health" title="Read the soil, keep the caveat." description="Enter a soil reading to receive a category and grounded advisory context. This model is a decision-support prototype, not a laboratory report." actions={farms.length > 0 ? <FarmSelect farms={farms} selectedFarmId={selectedFarmId} onChange={(id) => setSelectedFarmId(id)} /> : undefined} />
    {error && <Notice tone="danger">{error}</Notice>}
    <div className="split-layout" style={{ marginTop: 20 }}>
      <Surface>
        <div className="surface-header"><div><SectionEyebrow>Field reading</SectionEyebrow><h2 style={{ marginTop: 8 }}>Nutrient and moisture inputs</h2><p>Use the units shown by your test kit or sample record.</p></div><FlaskConical size={21} color="var(--forest-700)" /></div>
        <div className="surface-body">
          <form onSubmit={handleSubmit}>
            <div className="form-grid form-grid--three">
              <div className="field"><label htmlFor="nitrogen">Nitrogen (N)</label><input id="nitrogen" type="number" min="0" max="200" value={nitrogen} onChange={(event) => setNitrogen(Number(event.target.value))} /><span className="field__hint">mg/kg · 0–200</span></div>
              <div className="field"><label htmlFor="phosphorus">Phosphorus (P)</label><input id="phosphorus" type="number" min="0" max="200" value={phosphorus} onChange={(event) => setPhosphorus(Number(event.target.value))} /><span className="field__hint">mg/kg · 0–200</span></div>
              <div className="field"><label htmlFor="potassium">Potassium (K)</label><input id="potassium" type="number" min="0" max="200" value={potassium} onChange={(event) => setPotassium(Number(event.target.value))} /><span className="field__hint">mg/kg · 0–200</span></div>
              <div className="field"><label htmlFor="ph">pH level</label><input id="ph" type="number" step="0.1" min="0" max="14" value={ph} onChange={(event) => setPh(Number(event.target.value))} /><span className="field__hint">0.0–14.0 scale</span></div>
              <div className="field"><label htmlFor="moisture">Moisture</label><input id="moisture" type="number" min="0" max="100" value={moisture} onChange={(event) => setMoisture(Number(event.target.value))} /><span className="field__hint">% by reading</span></div>
              <div className="field"><label htmlFor="soil-crop">Target crop</label><input id="soil-crop" value={crop} onChange={(event) => setCrop(event.target.value)} placeholder="e.g. Cotton" /></div>
            </div>
            <div className="notice notice--neutral" style={{ marginTop: 19 }}><Info size={16} /><span>These values are treated as user-provided readings. AgriGuard does not infer missing measurements.</span></div>
            <div className="form-actions"><button className="button button--primary" type="submit" disabled={isLoading}>{isLoading ? "Running analysis" : "Run soil analysis"}</button></div>
          </form>
        </div>
      </Surface>
      <div className="stack">
        {result ? <>
          <Surface accent><div className="surface-body"><div className="result-highlight__label">Returned category</div><h2 style={{ margin: "12px 0 6px", font: "600 32px var(--font-display)", letterSpacing: "-.04em" }}>{result.predicted_category}</h2><p style={{ margin: 0, color: "#b2c7b0", fontSize: 12, lineHeight: 1.6 }}>{result.limitation}</p><div className="result-highlight__meta"><span>{result.model_provenance.model_name}</span><span>{result.model_provenance.model_version}</span><span>{result.is_synthetic ? "Synthetic training data" : "Training data not marked synthetic"}</span></div></div></Surface>
          <Surface><div className="surface-header"><div><h2>Environmental context</h2><p>Risk signals are shown only when returned by the service.</p></div><DataBadge compact freshness={result.risk_context ? "fresh" : "unavailable"} /></div><div className="surface-body"><RiskOverview risk={result.risk_context} /></div></Surface>
          <Surface><div className="surface-header"><div><h2>Evidence and limitation</h2><p>{result.model_provenance.limitation}</p></div></div><div className="surface-body">{result.citations.length ? result.citations.map((citation) => <div className="insight-card" key={citation.document_id}><strong style={{ display: "block", margin: 0 }}>{citation.title}</strong><p>{citation.organization} · {citation.source_type || "Source"}</p></div>) : <div className="chart-empty">No citations were returned with this analysis.</div>}</div></Surface>
        </> : <Surface><div className="empty-state"><div className="empty-state__icon"><FlaskConical size={20} /></div><h3>Analysis appears here</h3><p>Run an analysis to see the returned category, model provenance, environmental context, and any available citations.</p></div></Surface>}
      </div>
    </div>
  </>;
}
