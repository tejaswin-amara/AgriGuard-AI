import { useCallback, useEffect, useState } from "react";
import { MapPin, Plus, Search } from "lucide-react";
import { farmService, locationService } from "../services/api";
import type { Farm, GeocodedLocation } from "../types";
import { EmptyState, PageHeading, SectionEyebrow, StatusPill, Surface } from "../components/ui";

const crops = ["Cotton", "Rice / Paddy", "Maize / Corn", "Tomato", "Wheat", "Sugarcane", "General Crop"];

export default function FarmSetup() {
  const [farms, setFarms] = useState<Farm[]>([]);
  const [name, setName] = useState("");
  const [locationQuery, setLocationQuery] = useState("");
  const [crop, setCrop] = useState("Cotton");
  const [plotId, setPlotId] = useState("");
  const [geocoded, setGeocoded] = useState<GeocodedLocation | null>(null);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const loadFarms = useCallback(async () => {
    try { setFarms(await farmService.listFarms()); } catch (err) { setMessage({ type: "error", text: err instanceof Error ? err.message : "Unable to load registered farms." }); }
  }, []);
  useEffect(() => { void loadFarms(); }, [loadFarms]);

  async function handleGeocode() {
    if (!locationQuery.trim()) return;
    setIsGeocoding(true); setMessage(null);
    try { setGeocoded(await locationService.geocode(locationQuery)); }
    catch (err) { setMessage({ type: "error", text: err instanceof Error ? err.message : "Location could not be resolved." }); }
    finally { setIsGeocoding(false); }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault(); setIsSubmitting(true); setMessage(null);
    try {
      const farm = await farmService.createFarm({ name, location_query: locationQuery, primary_crop: crop, plot_identifier: plotId || undefined });
      setMessage({ type: "success", text: `${farm.name} is now part of your workspace.` });
      setName(""); setLocationQuery(""); setPlotId(""); setGeocoded(null); await loadFarms();
    } catch (err) { setMessage({ type: "error", text: err instanceof Error ? err.message : "Farm could not be created." }); }
    finally { setIsSubmitting(false); }
  }

  return <>
    <PageHeading eyebrow="Workspace / farm plots" title="Give the field a name." description="Register a location once. AgriGuard uses it as the geographic anchor for environmental context and traceable advisories." actions={<StatusPill tone="good">{farms.length} registered {farms.length === 1 ? "plot" : "plots"}</StatusPill>} />
    <div className="split-layout">
      <Surface>
        <div className="surface-header"><div><SectionEyebrow>New plot</SectionEyebrow><h2 style={{ marginTop: 8 }}>Create a farm record</h2><p>Start with a human-readable location. Coordinates are resolved through the existing geocoding service.</p></div></div>
        <div className="surface-body">
          {message && <div className={`notice notice--${message.type === "success" ? "success" : "danger"}`} style={{ marginBottom: 18 }}>{message.text}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="field"><label htmlFor="farm-name">Farm name</label><input id="farm-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. North cotton block" required /></div>
              <div className="field"><label htmlFor="crop">Primary crop</label><select id="crop" value={crop} onChange={(event) => setCrop(event.target.value)}>{crops.map((item) => <option key={item}>{item}</option>)}</select></div>
              <div className="field field--full"><label htmlFor="location">Location / village / district</label><div style={{ display: "flex", gap: 8 }}><input id="location" style={{ flex: 1 }} value={locationQuery} onChange={(event) => setLocationQuery(event.target.value)} placeholder="e.g. Nizamabad, Telangana, India" required /><button className="button button--secondary" type="button" onClick={handleGeocode} disabled={isGeocoding || !locationQuery.trim()}><Search size={15} />{isGeocoding ? "Resolving" : "Resolve"}</button></div><span className="field__hint">Use the smallest place name that reliably identifies the plot.</span></div>
              {geocoded && <div className="field field--full"><div className="resolved-location"><strong>{geocoded.display_name}</strong><small>{geocoded.latitude.toFixed(5)}° lat · {geocoded.longitude.toFixed(5)}° lon {geocoded.state ? `· ${geocoded.state}` : ""}</small></div></div>}
              <div className="field field--full"><label htmlFor="plot-id">Plot / survey identifier <span style={{ color: "var(--ink-500)" }}>optional</span></label><input id="plot-id" value={plotId} onChange={(event) => setPlotId(event.target.value)} placeholder="e.g. Plot 14-B" /></div>
            </div>
            <div className="form-actions"><button className="button button--primary" type="submit" disabled={isSubmitting}><Plus size={15} />{isSubmitting ? "Saving plot" : "Save farm plot"}</button></div>
          </form>
        </div>
      </Surface>
      <Surface>
        <div className="surface-header"><div><SectionEyebrow>Registered context</SectionEyebrow><h2 style={{ marginTop: 8 }}>Your farm plots</h2><p>These records become selectable context across the workspace.</p></div></div>
        <div className="surface-body">{farms.length === 0 ? <EmptyState icon={<MapPin size={20} />} title="No plots yet" description="Your first registered plot will appear here." /> : <div className="stack">{farms.map((farm) => <div key={farm.id} className="insight-card"><div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}><div><strong style={{ margin: 0, fontSize: 15 }}>{farm.name}</strong><p style={{ marginTop: 5 }}>{farm.location_query}</p></div><StatusPill tone="good">Active</StatusPill></div><div className="data-list" style={{ marginTop: 15 }}><div className="data-list__item"><span>Primary crop</span><strong>{farm.primary_crop}</strong></div><div className="data-list__item"><span>Coordinates</span><strong>{farm.latitude.toFixed(3)}°, {farm.longitude.toFixed(3)}°</strong></div><div className="data-list__item"><span>Plot identifier</span><strong>{farm.plot_identifier || "Not provided"}</strong></div></div></div>)}</div>}</div>
      </Surface>
    </div>
  </>;
}
