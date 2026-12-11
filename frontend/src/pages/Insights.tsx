import { useEffect, useState } from "react";
import { CloudSun, Mountain, Newspaper, Trees, Wind } from "lucide-react";
import { biodiversityService, environmentService, farmService, newsService, weatherService } from "../services/api";
import type { AirQualityData, BiodiversityData, ClimateData, ElevationData, Farm, NewsData, WeatherData } from "../types";
import { DataBadge, EmptyState, FarmSelect, LoadingState, PageHeading, SectionEyebrow, Surface } from "../components/ui";

type Tab = "weather" | "climate" | "environment" | "biodiversity" | "news";

export default function Insights() {
  const [farms, setFarms] = useState<Farm[]>([]);
  const [selectedFarm, setSelectedFarm] = useState<Farm | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>("weather");
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [climate, setClimate] = useState<ClimateData | null>(null);
  const [airQuality, setAirQuality] = useState<AirQualityData | null>(null);
  const [elevation, setElevation] = useState<ElevationData | null>(null);
  const [biodiversity, setBiodiversity] = useState<BiodiversityData | null>(null);
  const [news, setNews] = useState<NewsData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => { farmService.listFarms().then((list) => { setFarms(list); setSelectedFarm(list[0] || null); }).catch(() => undefined); }, []);
  useEffect(() => { if (!selectedFarm) return; setIsLoading(true); const { latitude: lat, longitude: lon } = selectedFarm; Promise.all([weatherService.getWeather(lat, lon).catch(() => null), weatherService.getClimate(lat, lon).catch(() => null), environmentService.getAirQuality(lat, lon).catch(() => null), environmentService.getElevation(lat, lon).catch(() => null), biodiversityService.getBiodiversity(lat, lon).catch(() => null), newsService.getAgriculturalNews(selectedFarm.primary_crop).catch(() => null)]).then(([w, c, aq, el, bio, nw]) => { setWeather(w); setClimate(c); setAirQuality(aq); setElevation(el); setBiodiversity(bio); setNews(nw); }).finally(() => setIsLoading(false)); }, [selectedFarm]);

  const tabs: Array<{ key: Tab; label: string }> = [{ key: "weather", label: "Weather" }, { key: "climate", label: "Climate" }, { key: "environment", label: "Air + terrain" }, { key: "biodiversity", label: "Biodiversity" }, { key: "news", label: "Field news" }];
  function selectFarm(id: number) { setSelectedFarm(farms.find((farm) => farm.id === id) || null); }

  return <>
    <PageHeading eyebrow="Workspace / environmental context" title="Look around the plot." description="A provider-aware view of weather, climate, terrain, living systems, and agricultural news around the selected farm." actions={farms.length > 0 ? <FarmSelect farms={farms} selectedFarmId={selectedFarm?.id} onChange={selectFarm} /> : undefined} />
    {farms.length === 0 ? <Surface><EmptyState icon={<CloudSun size={20} />} title="Add a farm to explore context" description="Environmental insights are anchored to a registered plot so each source has a geographic frame." /></Surface> : isLoading ? <LoadingState label="Fetching environmental sources" /> : <>
      <div className="tabs" role="tablist" aria-label="Environmental insight categories">{tabs.map((tab) => <button key={tab.key} className={`tab ${activeTab === tab.key ? "active" : ""}`} type="button" role="tab" aria-selected={activeTab === tab.key} onClick={() => setActiveTab(tab.key)}>{tab.label}</button>)}</div>
      <Surface>
        <div className="surface-header"><div><SectionEyebrow>{selectedFarm?.name}</SectionEyebrow><h2 style={{ marginTop: 8 }}>{tabs.find((tab) => tab.key === activeTab)?.label}</h2><p>Values retain their provider and freshness state instead of presenting a synthetic composite score.</p></div>{activeTab === "weather" && weather && <DataBadge provenance={weather.provenance} />}</div>
        <div className="surface-body">
          {activeTab === "weather" && <div className="insight-grid">{[["Temperature", weather?.temperature_c != null ? `${weather.temperature_c}°C` : "Unavailable", "Ambient temperature"], ["Humidity", weather?.humidity_pct != null ? `${weather.humidity_pct}%` : "Unavailable", "Relative humidity"], ["Rainfall", weather?.rainfall_mm != null ? `${weather.rainfall_mm} mm` : "Unavailable", "Current precipitation"], ["Soil moisture", weather?.soil_moisture_m3m3 != null ? `${weather.soil_moisture_m3m3} m³/m³` : "Unavailable", "Upper soil layer"], ["Wind", weather?.wind_speed_kmh != null ? `${weather.wind_speed_kmh} km/h` : "Unavailable", "Surface wind"], ["ET₀", weather?.et0_mm != null ? `${weather.et0_mm} mm` : "Unavailable", "Reference evapotranspiration"]].map(([label, value, helper]) => <div className="insight-card" key={label}><span className="insight-card__label">{label}</span><strong>{value}</strong><p>{helper}</p></div>)}</div>}
          {activeTab === "climate" && <div className="insight-grid">{[["Period", climate?.period_label || "Unavailable", "Historical climate window"], ["30-day precipitation", climate?.total_precipitation_mm != null ? `${climate.total_precipitation_mm} mm` : "Unavailable", "Cumulative total"], ["7-day precipitation", climate?.rainfall_7d_mm != null ? `${climate.rainfall_7d_mm} mm` : "Unavailable", "Recent rainfall"], ["Dry spell", climate?.dry_spell_days != null ? `${climate.dry_spell_days} days` : "Unavailable", "Consecutive dry days"], ["GDD cumulative", climate?.gdd_cumulative != null ? `${climate.gdd_cumulative}` : "Unavailable", "Growing degree days"], ["ET₀ cumulative", climate?.et0_cumulative != null ? `${climate.et0_cumulative} mm` : "Unavailable", "Cumulative reference ET₀"]].map(([label, value, helper]) => <div className="insight-card" key={label}><span className="insight-card__label">{label}</span><strong>{value}</strong><p>{helper}</p></div>)}</div>}
          {activeTab === "environment" && <div className="insight-grid"><div className="insight-card"><span className="insight-card__label"><Wind size={13} /> Air quality</span><strong>{airQuality?.aqi_estimate ?? "Unavailable"}</strong><p>{airQuality?.pm25 != null ? `PM2.5 · ${airQuality.pm25} µg/m³` : "No sensor reading returned."}</p>{airQuality && <DataBadge provenance={airQuality.provenance} compact />}</div><div className="insight-card"><span className="insight-card__label"><Mountain size={13} /> Elevation</span><strong>{elevation ? `${elevation.elevation_m} m` : "Unavailable"}</strong><p>Terrain elevation above sea level.</p>{elevation && <DataBadge provenance={elevation.provenance} compact />}</div></div>}
          {activeTab === "biodiversity" && (biodiversity ? <><div className="insight-card" style={{ marginBottom: 14 }}><span className="insight-card__label"><Trees size={13} /> Recorded observations</span><strong>{biodiversity.total_observations}</strong><p>Returned for the selected geographic context.</p><DataBadge provenance={biodiversity.provenance} compact /></div><div className="table-wrap"><table className="data-table"><thead><tr><th>Species</th><th>Category</th><th>Observations</th><th>Last observed</th></tr></thead><tbody>{biodiversity.observations.map((observation) => <tr key={`${observation.species_name}-${observation.category}`}><td>{observation.common_name || observation.species_name}</td><td>{observation.category}</td><td>{observation.observation_count}</td><td>{observation.last_observed_at || "Not supplied"}</td></tr>)}</tbody></table></div></> : <div className="chart-empty">Biodiversity data is unavailable for this location.</div>)}
          {activeTab === "news" && (news?.articles.length ? <div className="stack">{news.articles.map((article) => <a href={article.url} target="_blank" rel="noreferrer" className="insight-card" key={article.url}><span className="insight-card__label"><Newspaper size={13} /> {article.source} · {article.category}</span><strong>{article.title}</strong><p>{article.summary || "Open the source for the full article."}</p></a>)}</div> : <div className="chart-empty">No agricultural news was returned for this crop context.</div>)}
        </div>
      </Surface>
    </>}
  </>;
}
