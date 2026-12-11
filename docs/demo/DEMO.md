# AgriGuard AI — Demo Guide

> **Demo type:** local software prototype  
> **Important:** Current disease inference defaults to deterministic Pillow demo logic (`HF_API_TOKEN=""`) with an opt-in Hugging Face model (`wambugu71/crop_leaf_diseases_vit`, `is_field_validated: false`), soil inference is based on synthetic training data (`is_field_validated: false`), and the RAG corpus is an eight-document demo corpus (`advisory_1.md`–`advisory_8.md`).

## 1. Start the backend

### Backend dependencies

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt
```

### Seed the RAG corpus

From the repository root:

```bash
python rag/ingestion/ingest.py
```

This creates (or idempotently updates) a persistent ChromaDB collection under `rag/vector_db/` locally from the 8 Markdown documents in `rag/corpus/`.

### Generate (and optionally evaluate) the synthetic soil model

```bash
python models/soil/train.py
```

This generates `models/soil/soil_model_synthetic.json` (XGBoost native JSON format). You can optionally run the synthetic evaluation harness:

```bash
python models/soil/evaluate.py
```

### Run the API

```bash
cd backend
DATABASE_URL=sqlite:///./demo.db PYTHONPATH=. uvicorn app.main:app --reload --port 8000
```

Leave `API_KEY=""` (the default) for local browser demos so the frontend can call `/api/v1/*` without embedding static API keys in client code.

Open:

- Swagger UI: `http://localhost:8000/docs`
- OpenAPI JSON: `http://localhost:8000/api/v1/openapi.json`
- Readiness probe: `http://localhost:8000/api/v1/ready` (every response also carries an `X-Request-ID` correlation header)

## 2. Start the frontend

In another terminal:

```bash
cd frontend
npm install
npm run dev
```

Vite serves the application on its development URL and proxies `/api/v1` requests directly to `http://localhost:8000` (configured in `frontend/vite.config.ts`).

## 3. Demo path — Farm context

1. Open the application.
2. Navigate to **Farms**.
3. Create a farm using a location query and primary crop.
4. Return to the dashboard.
5. Observe the farm context assembled from location, weather, climate, environmental providers, provider health, freshness state, and risk signals.

The live provider paths include Open-Meteo, NASA POWER, and Nominatim. Optional environment/biodiversity/news providers may be unavailable without preventing the farm-context response.

## 4. Demo path — Soil health

Use the Soil Health page and enter values such as:

```text
Nitrogen:   40
Phosphorus: 15
Potassium:  20
pH:         5.0
Moisture:   25
```

The current synthetic model is designed to classify this type of input as a high-risk/suboptimal category. The exact output depends on whether `models/soil/soil_model_synthetic.json` has been generated (otherwise the deterministic fallback is used).

The response visibly carries the synthetic/prototype limitation.

## 5. Demo path — Crop disease

1. Open **Crop Disease**.
2. Select a crop label.
3. Upload a JPEG, PNG, or WebP image smaller than 10 MB.
4. Submit the analysis.

By default (`HF_API_TOKEN=""`), the disease route validates the image with Pillow and returns a deterministic demo `Leaf Blight` result (`is_fallback: true`) with a fixed demonstration confidence field (`0.85`). When `HF_API_TOKEN` is configured, it queries `wambugu71/crop_leaf_diseases_vit` via the Hugging Face Inference Router and displays a top-3 confidence breakdown in the UI, falling back cleanly to the deterministic demo if upstream fails. Neither mode is field-validated (`is_field_validated: false`).

## 6. Demo path — Grounded advisory

Advisories can be generated from:

- disease analysis;
- soil analysis;
- a general advisory query.

The RAG layer retrieves passages from the 8-document local corpus and attaches citations. When nothing is retrieved, the service returns an insufficient-evidence response rather than inventing an advisory.

IBM watsonx.ai / Granite 4 (`ibm/granite-4-h-small`) is optional. Without valid `WATSONX_API_KEY` and `WATSONX_PROJECT_ID`, the local deterministic demo provider is used.

## 7. Responsible-AI checks

The application contains a **Responsible AI** page and surfaces provenance/limitation information.

Look for:

- provenance and source attribution;
- freshness labels;
- model/demo limitation messages;
- qualitative risk explanations;
- advisory citations.

## 8. Docker Compose

The repository provides a 3-service local Compose topology (`db`, `backend`, `frontend`) with a persistent `rag_data` volume at `/app/rag/vector_db`:

```bash
cp .env.example .env
docker compose up --build -d
```

For production-like startup with `AUTO_CREATE_TABLES=false`, `RATE_LIMIT_PER_MINUTE=60`, and the one-shot `migrate` service (`alembic upgrade head`):

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up --build -d
```

Compose provisions PostgreSQL 16 (`db`), FastAPI running as non-root `appuser` (`backend`), and Nginx Alpine (`frontend`) with a built-in `/api/v1/` reverse proxy (`client_max_body_size 11m`) and HTTP security headers. There is no Redis or object-storage container in Compose.

After the stack is healthy, initialize the local RAG index (and optionally train the synthetic soil model):

```bash
docker compose exec backend python /app/rag/ingestion/ingest.py
docker compose exec backend python /app/models/soil/train.py
```

Keep `API_KEY=""` (default) in `.env` for the local browser demo at `http://localhost`. Treat Docker Compose as a local MVP demonstration stack rather than a public cloud production deployment.
