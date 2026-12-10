# Data and Model Artifacts

> **Current-state reference:** 2026-12-10

This repository keeps model source, training/evaluation code, and the small advisory corpus in Git. Generated model files and vector indexes are rebuildable local state.

## Soil model

### Training data

`models/soil/train.py` generates 1,000 synthetic samples with five features:

- nitrogen (N);
- phosphorus (P);
- potassium (K);
- pH;
- moisture.

Class labels are assigned by simple heuristic rules in the training script. They are not derived from laboratory measurements, a field trial, or a validated agricultural dataset.

### Training, evaluation, and output

From the repository root, install `backend/requirements.txt` in an environment with the model dependencies, then run:

```bash
python models/soil/train.py
```

This writes the XGBoost native JSON artifact:

```text
models/soil/soil_model_synthetic.json
```

To run the deterministic numpy-only synthetic benchmark (`800` train / `200` test split, overall accuracy, per-class precision/recall/F1, confusion matrix, and `SoilInference` JSON round-trip check):

```bash
PYTHONPATH=. python models/soil/evaluate.py
```

Because the synthetic labels follow deterministic threshold rules, `synthetic_prototype_benchmark` accuracy/macro-F1 (`1.0` on `seed=42`) reflects rule fit only and **does not** represent field or laboratory accuracy.

The artifact is ignored by version control and can be regenerated from the script. Inference loads it when available; if it is absent, the service returns a deterministic demo fallback. Both paths remain synthetic/demo behavior.

## Disease inference

The active implementation is `models/disease/inference.py`.

- **Step 1 (always):** Pillow validates that the uploaded bytes can be opened as a readable JPEG, PNG, or WebP image.
- **Default local mode (`HF_API_TOKEN=""`):** Returns a deterministic demonstration class (`Leaf Blight`) and fixed confidence value (`0.85`) with zero outbound HTTP calls.
- **Opt-in Hugging Face Inference mode (`HF_API_TOKEN` set):** Sends raw image bytes over `httpx` to `https://router.huggingface.co/hf-inference/models/<HF_DISEASE_MODEL_ID>` (default `wambugu71/crop_leaf_diseases_vit`, configurable via `HF_DISEASE_MODEL_ID` and `HF_INFERENCE_TIMEOUT_S`). Returns top-3 predictions, sets `is_demo=False`, and marks `model_provenance.inference_mode="huggingface-inference"` (`field_validated=False`).
- **Fallback behavior:** On timeout, `503` model-loading responses, or malformed responses, inference falls back cleanly to the deterministic Pillow demo with `is_fallback=True` and explicit fallback provenance—never disguising fallback output as live HF inference.

Neither the local demo nor the Hugging Face research models are field-validated clinical/agronomic diagnoses.

### Verified Hugging Face upgrade candidates

| Repository ID | Architecture | Task | License | Labels / Inference Status | Notes |
| --- | --- | --- | --- | --- | --- |
| [`wambugu71/crop_leaf_diseases_vit`](https://huggingface.co/wambugu71/crop_leaf_diseases_vit) | `ViTForImageClassification` (5.5M params) | Image classification | MIT | 13 classes (Corn, Potato, Rice, Wheat + `Invalid`); `endpoints_compatible` | Default `HF_DISEASE_MODEL_ID`; fine-tuned ViT-Tiny. |
| [`linkanjarad/mobilenet_v2_1.0_224-plant-disease-identification`](https://huggingface.co/linkanjarad/mobilenet_v2_1.0_224-plant-disease-identification) | `MobileNetV2ForImageClassification` | Image classification | `other` (review card) | 38 PlantVillage classes; `hf-inference` live serverless | Verify dataset/model license terms before production use. |
| [`cvmil/dinov2-base_rice-leaf-disease-augmented_fft`](https://huggingface.co/cvmil/dinov2-base_rice-leaf-disease-augmented_fft) | `Dinov2ForImageClassification` (86.6M params) | Image classification | Apache-2.0 | Rice leaf diseases | Specialist rice-crop candidate. |
| [`JK-TK/PlantDiseaseDetection`](https://huggingface.co/JK-TK/PlantDiseaseDetection) | YOLOv11x (57M params) | Object detection | MIT | 116 classes (23,689 lab + field images) | Supports ONNX/TFLite export for self-hosted inference. |

## Advisory corpus and retrieval index

The source corpus is stored in `rag/corpus/` as Markdown (`8` prototype documents covering leaf blight, soil pH, moisture stress, cotton bollworm/moisture, rice blast/irrigation, tomato early/late blight IPM, NPK remediation, and heat/VPD stress). The ingestion script in `rag/ingestion/ingest.py` reads one chunk per Markdown file, creates embeddings with `all-MiniLM-L6-v2` (with [`Xenova/all-MiniLM-L6-v2`](https://huggingface.co/Xenova/all-MiniLM-L6-v2) [Apache-2.0] and [`beademiguelperez/sentence-transformers-multilingual-e5-small`](https://huggingface.co/beademiguelperez/sentence-transformers-multilingual-e5-small) [MIT] documented as ONNX/multilingual upgrade options), and idempotently upserts them into the ChromaDB collection `agri_advisory` using deterministic chunk IDs (`<id>_chunk1`).

Build or rebuild the index idempotently from the repository root:

```bash
python rag/ingestion/ingest.py
```

For a running Compose backend:

```bash
docker compose exec backend python /app/rag/ingestion/ingest.py
```

The derived index is stored in `rag/vector_db/`. It is not source data and should not be committed. The first ingestion may download the embedding model. Re-running ingestion after editing corpus documents safely updates existing records without duplicating chunks.

The RAG service returns an insufficient-evidence response when no corpus material is retrieved. The eight-document corpus is a prototype knowledge base, not a comprehensive or field-reviewed source of agricultural advice.

## Provider and data provenance

Farm context can include external geocoding, weather, climate, air-quality, elevation, biodiversity, and news data. Provider health and freshness metadata should be preserved when displaying or consuming these values.

Weather and climate may fall back to deterministic mock providers when upstream calls fail (`freshness` is marked `stale`, never `fresh`). Such values must not be described as live observations.

The optional IBM watsonx.ai / Granite provider is configured through environment variables. Without valid credentials, the application uses its local deterministic text-generation provider.

## Version-control policy

Commit:
- model source and training/evaluation/inference scripts;
- the small Markdown source corpus;
- schemas, model cards, dataset cards, and provenance documentation.

Do not commit:
- generated `soil_model_synthetic.json` files;
- generated `rag/vector_db/` directories;
- local datasets, credentials, or provider response caches.

Keep artifacts reproducible and their provenance explicit. Add a dedicated data/model versioning system only when real datasets or released model artifacts require one.
