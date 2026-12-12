import { ImagePlus, Leaf, ShieldAlert } from "lucide-react";
import { useEffect, useState } from "react";
import {
  DataBadge,
  FarmSelect,
  Notice,
  PageHeading,
  RiskOverview,
  SectionEyebrow,
  StatusPill,
  Surface,
} from "../components/ui";
import { diseaseService, farmService } from "../services/api";
import type { DiseaseAnalyzeResponse, Farm } from "../types";

function toneForResult(result: DiseaseAnalyzeResponse) {
  return result.is_fallback || result.is_demo ? "warning" : "good";
}

export default function Disease() {
  const [farms, setFarms] = useState<Farm[]>([]);
  const [selectedFarmId, setSelectedFarmId] = useState<number | undefined>();
  const [crop, setCrop] = useState("Tomato");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<DiseaseAnalyzeResponse | null>(null);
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
  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl],
  );
  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setResult(null);
    setError(null);
  }
  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!selectedFile) {
      setError("Choose a JPEG, PNG, or WebP image before analysing.");
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      setResult(
        await diseaseService.analyzeDisease(selectedFile, crop, selectedFarmId),
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Crop image analysis failed.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <PageHeading
        eyebrow="Analysis / crop condition"
        title="Look closer at the leaf."
        description="Upload a crop image for model-assisted screening. Every result carries its inference mode and field-validation limitation."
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
      {error && <Notice tone="danger">{error}</Notice>}
      <div className="split-layout" style={{ marginTop: 20 }}>
        <Surface>
          <div className="surface-header">
            <div>
              <SectionEyebrow>Image screening</SectionEyebrow>
              <h2 style={{ marginTop: 8 }}>Upload a crop image</h2>
              <p>
                Use a clear, well-lit photo of the leaf surface. This screen
                does not replace agronomic inspection.
              </p>
            </div>
            <ShieldAlert size={21} color="var(--clay-500)" />
          </div>
          <div className="surface-body">
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="disease-crop">Crop</label>
                  <input
                    id="disease-crop"
                    value={crop}
                    onChange={(event) => setCrop(event.target.value)}
                    required
                    placeholder="e.g. Tomato"
                  />
                </div>
                {farms.length > 0 && (
                  <div className="field">
                    <label>Farm context</label>
                    <FarmSelect
                      farms={farms}
                      selectedFarmId={selectedFarmId}
                      onChange={(id) => setSelectedFarmId(id ?? undefined)}
                    />
                  </div>
                )}
              </div>
              <div className="upload-zone" style={{ marginTop: 18 }}>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  aria-label="Upload crop image"
                />
                {previewUrl ? (
                  <div className="upload-zone__inner">
                    <img
                      className="upload-preview"
                      src={previewUrl}
                      alt="Selected crop leaf preview"
                    />
                    <span className="upload-file">{selectedFile?.name}</span>
                    <small>Choose another image to replace</small>
                  </div>
                ) : (
                  <div className="upload-zone__inner">
                    <span className="upload-zone__icon">
                      <ImagePlus size={22} />
                    </span>
                    <strong>Drop a leaf image here</strong>
                    <p>JPEG, PNG, or WebP · up to the service upload limit</p>
                    <span className="button button--soft">Browse images</span>
                  </div>
                )}
              </div>
              <div className="file-input-note">
                Images are sent to the existing disease analysis endpoint. No
                new image data is stored by this interface.
              </div>
              <div className="form-actions">
                <button
                  className="button button--primary"
                  type="submit"
                  disabled={isLoading || !selectedFile}
                >
                  <Leaf size={15} />
                  {isLoading ? "Running screening" : "Analyse crop image"}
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
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 10,
                      alignItems: "start",
                    }}
                  >
                    <div>
                      <div className="result-highlight__label">
                        Returned class
                      </div>
                      <h2
                        style={{
                          margin: "12px 0 6px",
                          font: "600 30px var(--font-display)",
                          letterSpacing: "-.04em",
                        }}
                      >
                        {result.predicted_class}
                      </h2>
                      <p>{result.limitation}</p>
                    </div>
                    <StatusPill tone={toneForResult(result)}>
                      {result.is_fallback || result.is_demo
                        ? "Demo / fallback"
                        : "Model response"}
                    </StatusPill>
                  </div>
                  <div className="result-highlight__meta">
                    <span>{result.model_provenance.model_name}</span>
                    <span>{result.model_version}</span>
                    <span>
                      {result.model_provenance.field_validated
                        ? "Field validated"
                        : "Not field validated"}
                    </span>
                  </div>
                </div>
              </Surface>
              <Surface>
                <div className="surface-header">
                  <div>
                    <h2>Environmental context</h2>
                    <p>
                      {result.weather_summary ||
                        "No weather summary returned with this image."}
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
                    <h2>Model note</h2>
                    <p>
                      Confidence is displayed only if the service returns it.
                    </p>
                  </div>
                </div>
                <div className="surface-body">
                  {result.confidence != null && (
                    <div className="insight-card">
                      <span className="insight-card__label">
                        Returned confidence
                      </span>
                      <strong>{(result.confidence * 100).toFixed(1)}%</strong>
                      <p>
                        Interpret alongside the model limitation and field
                        evidence.
                      </p>
                    </div>
                  )}
                  {result.top_predictions?.length ? (
                    <div className="data-list" style={{ marginTop: 14 }}>
                      {result.top_predictions.map((prediction) => (
                        <div className="data-list__item" key={prediction.label}>
                          <span>{prediction.label}</span>
                          <strong>
                            {(prediction.score * 100).toFixed(1)}%
                          </strong>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="chart-empty">
                      No ranked alternatives returned.
                    </div>
                  )}
                </div>
              </Surface>
            </>
          ) : (
            <Surface>
              <div className="empty-state">
                <div className="empty-state__icon">
                  <Leaf size={20} />
                </div>
                <h3>Your result stays here</h3>
                <p>
                  Upload a crop image to see the returned class, model
                  provenance, environmental context, and limitations.
                </p>
              </div>
            </Surface>
          )}
        </div>
      </div>
    </>
  );
}
