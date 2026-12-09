# Data and Model Artifacts

> **Current-state reference:** 2026-12-09

This repository keeps model source, training code, and the small advisory corpus in Git. Generated model files and vector indexes are rebuildable local state.

## Soil model

### Training data

`models/soil/train.py` generates 1,000 synthetic samples with five features:

- nitrogen (N);
- phosphorus (P);
- potassium (K);
- pH;
- moisture.

Class labels are assigned by simple heuristic rules in the training script. They are not derived from laboratory measurements, a field trial, or a validated agricultural dataset.

### Training and output

From the repository root, install `backend/requirements.txt` in an environment with the model dependencies, then run:

```bash
python models/soil/train.py
```

This writes the XGBoost native JSON artifact:

```text
models/soil/soil_model_synthetic.json
```

The artifact is ignored by version control and can be regenerated from the script. Inference loads it when available; if it is absent, the service returns a deterministic demo fallback. Both paths remain synthetic/demo behavior.

## Disease inference

The active implementation is `models/disease/inference.py`.

- It validates that the uploaded bytes can be opened as an image.
- It does not load trained weights or execute a trained classifier.
- It returns a deterministic demonstration class and fixed confidence value.
- The result is explicitly marked as demo output and is not a field diagnosis.

Do not infer that dataset names or model architecture references in provenance metadata mean a trained checkpoint is active.

## Advisory corpus and retrieval index

The source corpus is stored in `rag/corpus/` as Markdown. It currently contains three demonstration documents. The ingestion script in `rag/ingestion/ingest.py` reads one chunk per Markdown file, creates embeddings with `all-MiniLM-L6-v2`, and upserts them into the ChromaDB collection `agri_advisory`.

Build or rebuild the index from the repository root:

```bash
python rag/ingestion/ingest.py
```

For a running Compose backend:

```bash
docker compose exec backend python /app/rag/ingestion/ingest.py
```

The derived index is stored in `rag/vector_db/`. It is not source data and should not be committed. The first ingestion may download the embedding model. Re-run ingestion after editing corpus documents.

The RAG service returns an insufficient-evidence response when no corpus material is retrieved. The three-document corpus is a prototype knowledge base, not a comprehensive or field-reviewed source of agricultural advice.

## Provider and data provenance

Farm context can include external geocoding, weather, climate, air-quality, elevation, biodiversity, and news data. Provider health and freshness metadata should be preserved when displaying or consuming these values.

Weather and climate may fall back to deterministic mock providers when upstream calls fail. Such values must not be described as live observations.

The optional IBM watsonx.ai / Granite provider is configured through environment variables. Without valid credentials, the application uses its local deterministic text-generation provider.

## Version-control policy

Commit:
- model source and training/inference scripts;
- the small Markdown source corpus;
- schemas, model cards, dataset cards, and provenance documentation.

Do not commit:
- generated `soil_model_synthetic.json` files;
- generated `rag/vector_db/` directories;
- local datasets, credentials, or provider response caches.

Keep artifacts reproducible and their provenance explicit. Add a dedicated data/model versioning system only when real datasets or released model artifacts require one.
