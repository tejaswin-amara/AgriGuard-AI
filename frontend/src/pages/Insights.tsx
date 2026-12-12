import { CloudSun, Mountain, Newspaper, Trees, Wind } from "lucide-react";
import { useEffect, useState } from "react";
import {
  DataBadge,
  EmptyState,
  FarmSelect,
  LoadingState,
  Notice,
  PageHeading,
  SectionEyebrow,
  Surface,
} from "../components/ui";
import {
  biodiversityService,
  environmentService,
  farmService,
  newsService,
  weatherService,
} from "../services/api";
import type {
  AirQualityData,
  BiodiversityData,
  ClimateData,
  ElevationData,
  Farm,
  NewsData,
  WeatherData,
} from "../types";

type Tab = "weather" | "climate" | "environment" | "biodiversity" | "news";

export default function Insights() {
  const [farms, setFarms] = useState<Farm[] | null>(null);
  const [selectedFarm, setSelectedFarm] = useState<Farm | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>("weather");
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [climate, setClimate] = useState<ClimateData | null>(null);
  const [airQuality, setAirQuality] = useState<AirQualityData | null>(null);
  const [elevation, setElevation] = useState<ElevationData | null>(null);
  const [biodiversity, setBiodiversity] = useState<BiodiversityData | null>(
    null,
  );
  const [news, setNews] = useState<NewsData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [farmError, setFarmError] = useState<string | null>(null);
  const [sourceFailures, setSourceFailures] = useState<string[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    farmService
      .listFarms({ signal: controller.signal })
      .then((list) => {
        setFarms(list);
        setSelectedFarm(list[0] || null);
      })
      .catch((err) => {
        if (!controller.signal.aborted)
          setFarmError(
            err instanceof Error ? err.message : "Unable to load farm plots.",
          );
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!selectedFarm) return;
    const controller = new AbortController();
    setIsLoading(true);
    setSourceFailures([]);
    const requests = [
      [
        "weather",
        weatherService.getWeather(
          selectedFarm.latitude,
          selectedFarm.longitude,
          { signal: controller.signal },
        ),
      ],
      [
        "climate",
        weatherService.getClimate(
          selectedFarm.latitude,
          selectedFarm.longitude,
          { signal: controller.signal },
        ),
      ],
      [
        "air quality",
        environmentService.getAirQuality(
          selectedFarm.latitude,
          selectedFarm.longitude,
          { signal: controller.signal },
        ),
      ],
      [
        "elevation",
        environmentService.getElevation(
          selectedFarm.latitude,
          selectedFarm.longitude,
          { signal: controller.signal },
        ),
      ],
      [
        "biodiversity",
        biodiversityService.getBiodiversity(
          selectedFarm.latitude,
          selectedFarm.longitude,
          { signal: controller.signal },
        ),
      ],
      [
        "field news",
        newsService.getAgriculturalNews(selectedFarm.primary_crop, {
          signal: controller.signal,
        }),
      ],
    ] as const;
    Promise.allSettled(requests.map(([, promise]) => promise))
      .then((results) => {
        if (controller.signal.aborted) return;
        const failures = results.flatMap((result, index) =>
          result.status === "rejected" ? [requests[index][0]] : [],
        );
        setSourceFailures(failures);
        const values = results.map((result) =>
          result.status === "fulfilled" ? result.value : null,
        );
        setWeather(values[0] as WeatherData | null);
        setClimate(values[1] as ClimateData | null);
        setAirQuality(values[2] as AirQualityData | null);
        setElevation(values[3] as ElevationData | null);
        setBiodiversity(values[4] as BiodiversityData | null);
        setNews(values[5] as NewsData | null);
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [selectedFarm]);

  const tabs: Array<{ key: Tab; label: string }> = [
    { key: "weather", label: "Weather" },
    { key: "climate", label: "Climate" },
    { key: "environment", label: "Air + terrain" },
    { key: "biodiversity", label: "Biodiversity" },
    { key: "news", label: "Field news" },
  ];
  function selectFarm(id: number | null) {
    setSelectedFarm(
      id == null ? null : farms?.find((farm) => farm.id === id) || null,
    );
  }
  function handleTabKey(
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const next =
      event.key === "ArrowRight"
        ? (index + 1) % tabs.length
        : (index - 1 + tabs.length) % tabs.length;
    setActiveTab(tabs[next].key);
    document.getElementById(`insight-tab-${tabs[next].key}`)?.focus();
  }

  return (
    <>
      <PageHeading
        eyebrow="Workspace / environmental context"
        title="Look around the plot."
        description="A provider-aware view of weather, climate, terrain, living systems, and agricultural news around the selected farm."
        actions={
          farms && farms.length > 0 ? (
            <FarmSelect
              farms={farms}
              selectedFarmId={selectedFarm?.id}
              onChange={selectFarm}
            />
          ) : undefined
        }
      />
      {farmError && <Notice tone="danger">{farmError}</Notice>}
      {farms === null ? (
        <LoadingState label="Loading farm plots" />
      ) : farms.length === 0 ? (
        <Surface>
          <EmptyState
            icon={<CloudSun size={20} />}
            title="Add a farm to explore context"
            description="Environmental insights are anchored to a registered plot so each source has a geographic frame."
          />
        </Surface>
      ) : isLoading ? (
        <LoadingState label="Fetching environmental sources" />
      ) : (
        <>
          {sourceFailures.length > 0 && (
            <Notice tone="warning">
              Some sources are unavailable: {sourceFailures.join(", ")}. Other
              returned data remains available.
            </Notice>
          )}
          <div
            className="tabs"
            role="tablist"
            aria-label="Environmental insight categories"
          >
            {tabs.map((tab, index) => (
              <button
                key={tab.key}
                id={`insight-tab-${tab.key}`}
                className={`tab ${activeTab === tab.key ? "active" : ""}`}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.key}
                aria-controls={`insight-panel-${tab.key}`}
                tabIndex={activeTab === tab.key ? 0 : -1}
                onKeyDown={(event) => handleTabKey(event, index)}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <Surface>
            <div
              id={`insight-panel-${activeTab}`}
              role="tabpanel"
              aria-labelledby={`insight-tab-${activeTab}`}
              className="surface-panel"
            >
              <div className="surface-header">
                <div>
                  <SectionEyebrow>{selectedFarm?.name}</SectionEyebrow>
                  <h2 style={{ marginTop: 8 }}>
                    {tabs.find((tab) => tab.key === activeTab)?.label}
                  </h2>
                  <p>
                    Values retain their provider and freshness state instead of
                    presenting a synthetic composite score.
                  </p>
                </div>
                {activeTab === "weather" && weather && (
                  <DataBadge provenance={weather.provenance} />
                )}
              </div>
              <div className="surface-body">
                {activeTab === "weather" && (
                  <div className="insight-grid">
                    {[
                      [
                        "Temperature",
                        weather?.temperature_c != null
                          ? `${weather.temperature_c}°C`
                          : "Unavailable",
                        "Ambient temperature",
                      ],
                      [
                        "Humidity",
                        weather?.humidity_pct != null
                          ? `${weather.humidity_pct}%`
                          : "Unavailable",
                        "Relative humidity",
                      ],
                      [
                        "Rainfall",
                        weather?.rainfall_mm != null
                          ? `${weather.rainfall_mm} mm`
                          : "Unavailable",
                        "Current precipitation",
                      ],
                      [
                        "Soil moisture",
                        weather?.soil_moisture_m3m3 != null
                          ? `${weather.soil_moisture_m3m3} m³/m³`
                          : "Unavailable",
                        "Upper soil layer",
                      ],
                      [
                        "Wind",
                        weather?.wind_speed_kmh != null
                          ? `${weather.wind_speed_kmh} km/h`
                          : "Unavailable",
                        "Surface wind",
                      ],
                      [
                        "ET₀",
                        weather?.et0_mm != null
                          ? `${weather.et0_mm} mm`
                          : "Unavailable",
                        "Reference evapotranspiration",
                      ],
                    ].map(([label, value, helper]) => (
                      <div className="insight-card" key={label}>
                        <span className="insight-card__label">{label}</span>
                        <strong>{value}</strong>
                        <p>{helper}</p>
                      </div>
                    ))}
                  </div>
                )}
                {activeTab === "climate" && (
                  <div className="insight-grid">
                    {[
                      [
                        "Period",
                        climate?.period_label || "Unavailable",
                        "Historical climate window",
                      ],
                      [
                        "30-day precipitation",
                        climate?.total_precipitation_mm != null
                          ? `${climate.total_precipitation_mm} mm`
                          : "Unavailable",
                        "Cumulative total",
                      ],
                      [
                        "7-day precipitation",
                        climate?.rainfall_7d_mm != null
                          ? `${climate.rainfall_7d_mm} mm`
                          : "Unavailable",
                        "Recent rainfall",
                      ],
                      [
                        "Dry spell",
                        climate?.dry_spell_days != null
                          ? `${climate.dry_spell_days} days`
                          : "Unavailable",
                        "Consecutive dry days",
                      ],
                      [
                        "GDD cumulative",
                        climate?.gdd_cumulative != null
                          ? `${climate.gdd_cumulative}`
                          : "Unavailable",
                        "Growing degree days",
                      ],
                      [
                        "ET₀ cumulative",
                        climate?.et0_cumulative != null
                          ? `${climate.et0_cumulative} mm`
                          : "Unavailable",
                        "Cumulative reference ET₀",
                      ],
                    ].map(([label, value, helper]) => (
                      <div className="insight-card" key={label}>
                        <span className="insight-card__label">{label}</span>
                        <strong>{value}</strong>
                        <p>{helper}</p>
                      </div>
                    ))}
                  </div>
                )}
                {activeTab === "environment" && (
                  <div className="insight-grid">
                    <div className="insight-card">
                      <span className="insight-card__label">
                        <Wind size={13} /> Air quality
                      </span>
                      <strong>
                        {airQuality?.aqi_estimate ?? "Unavailable"}
                      </strong>
                      <p>
                        {airQuality?.pm25 != null
                          ? `PM2.5 · ${airQuality.pm25} µg/m³`
                          : "No sensor reading returned."}
                      </p>
                      {airQuality && (
                        <DataBadge provenance={airQuality.provenance} compact />
                      )}
                    </div>
                    <div className="insight-card">
                      <span className="insight-card__label">
                        <Mountain size={13} /> Elevation
                      </span>
                      <strong>
                        {elevation
                          ? `${elevation.elevation_m} m`
                          : "Unavailable"}
                      </strong>
                      <p>Terrain elevation above sea level.</p>
                      {elevation && (
                        <DataBadge provenance={elevation.provenance} compact />
                      )}
                    </div>
                  </div>
                )}
                {activeTab === "biodiversity" &&
                  (biodiversity ? (
                    <>
                      <div
                        className="insight-card"
                        style={{ marginBottom: 14 }}
                      >
                        <span className="insight-card__label">
                          <Trees size={13} /> Recorded observations
                        </span>
                        <strong>{biodiversity.total_observations}</strong>
                        <p>Returned for the selected geographic context.</p>
                        <DataBadge
                          provenance={biodiversity.provenance}
                          compact
                        />
                      </div>
                      <div className="table-wrap">
                        <table className="data-table">
                          <thead>
                            <tr>
                              <th>Species</th>
                              <th>Category</th>
                              <th>Observations</th>
                              <th>Last observed</th>
                            </tr>
                          </thead>
                          <tbody>
                            {biodiversity.observations.map((observation) => (
                              <tr
                                key={`${observation.species_name}-${observation.category}`}
                              >
                                <td>
                                  {observation.common_name ||
                                    observation.species_name}
                                </td>
                                <td>{observation.category}</td>
                                <td>{observation.observation_count}</td>
                                <td>
                                  {observation.last_observed_at ||
                                    "Not supplied"}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </>
                  ) : (
                    <div className="chart-empty">
                      Biodiversity data is unavailable for this location.
                    </div>
                  ))}
                {activeTab === "news" &&
                  (news?.articles.length ? (
                    <div className="stack">
                      {news.articles.map((article) => (
                        <a
                          href={article.url}
                          target="_blank"
                          rel="noreferrer"
                          className="insight-card"
                          key={article.url}
                        >
                          <span className="insight-card__label">
                            <Newspaper size={13} /> {article.source} ·{" "}
                            {article.category}
                          </span>
                          <strong>{article.title}</strong>
                          <p>
                            {article.summary ||
                              "Open the source for the full article."}
                          </p>
                        </a>
                      ))}
                    </div>
                  ) : (
                    <div className="chart-empty">
                      No agricultural news was returned for this crop context.
                    </div>
                  ))}
              </div>
            </div>
          </Surface>
        </>
      )}
    </>
  );
}
