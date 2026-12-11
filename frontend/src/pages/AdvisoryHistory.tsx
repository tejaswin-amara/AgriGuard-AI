import { useCallback, useEffect, useState } from "react";
import { ClipboardClock } from "lucide-react";
import { advisoryService, farmService } from "../services/api";
import type { AdvisoryDetailResponse, Farm } from "../types";
import { EmptyState, FarmSelect, LoadingState, PageHeading, StatusPill, Surface } from "../components/ui";

export default function AdvisoryHistory() {
  const [advisories, setAdvisories] = useState<AdvisoryDetailResponse[]>([]);
  const [farms, setFarms] = useState<Farm[]>([]);
  const [selectedFarmId, setSelectedFarmId] = useState<number | undefined>();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(async () => { setIsLoading(true); setError(null); try { setAdvisories(await advisoryService.listAdvisories(selectedFarmId)); } catch (err) { setError(err instanceof Error ? err.message : "Unable to load advisory history."); } finally { setIsLoading(false); } }, [selectedFarmId]);
  useEffect(() => { farmService.listFarms().then(setFarms).catch(() => undefined); }, []);
  useEffect(() => { void load(); }, [load]);

  return <>
    <PageHeading eyebrow="Analysis / advisory log" title="Keep the reasoning trail." description="A readable record of generated advisories, their source, and the evidence or limitation that travelled with them." actions={farms.length > 0 ? <FarmSelect farms={farms} selectedFarmId={selectedFarmId} onChange={(id) => setSelectedFarmId(id)} /> : undefined} />
    {error && <div className="notice notice--danger" role="alert">{error}</div>}
    <Surface><div className="surface-header"><div><h2>Advisory history</h2><p>{selectedFarmId ? "Filtered to the selected farm plot." : "Across all registered plots."}</p></div><StatusPill tone="neutral">{advisories.length} records</StatusPill></div><div className="surface-body">{isLoading ? <LoadingState label="Loading advisory log" /> : advisories.length === 0 ? <EmptyState icon={<ClipboardClock size={20} />} title="No advisories recorded" description="Run a soil or crop-condition analysis first. Generated recommendations with available citations will appear here." /> : <div className="timeline">{advisories.map((advisory) => <article className="timeline-item" key={advisory.id}><div className="timeline-item__dot"><ClipboardClock size={10} /></div><div><div className="timeline-item__date">{new Date(advisory.created_at).toLocaleString()}</div><h3>{advisory.source_type} advisory <span style={{ color: "var(--ink-500)", fontWeight: 400 }}>#{advisory.id}</span></h3><p className="timeline-item__copy">{advisory.recommendation}</p><div className="timeline-item__meta"><span>Provider · {advisory.provider}</span><span>Model · {advisory.model_version}</span>{advisory.farm_id && <span>Farm · {advisory.farm_id}</span>}</div><div style={{ marginTop: 12 }}>{advisory.citations.length ? <details><summary style={{ color: "var(--forest-700)", cursor: "pointer", fontSize: 11, fontWeight: 700 }}>Show {advisory.citations.length} evidence citation{advisory.citations.length === 1 ? "" : "s"}</summary><div className="stack" style={{ marginTop: 9 }}>{advisory.citations.map((citation) => <div className="insight-card" key={citation.document_id}><strong style={{ display: "block", margin: 0 }}>{citation.title}</strong><p>{citation.organization} · {citation.source_type || "Source"}</p></div>)}</div></details> : <span className="field__hint">No citations returned with this advisory.</span>}</div><div className="notice notice--neutral" style={{ marginTop: 12 }}><span><strong>Limitation:</strong> {advisory.limitations}</span></div></div></article>)}</div>}</div></Surface>
  </>;
}
