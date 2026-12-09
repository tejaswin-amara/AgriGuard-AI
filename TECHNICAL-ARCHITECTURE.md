# AgriGuard AI — Technical Architecture

> **Status:** Current implementation reference  
> **Last reconciled:** 2026-12-09  
> **Scope:** `main` branch

This document describes the implementation currently present in the repository. It distinguishes working software paths from demo behavior, generated state, and production gaps.

## 1. System overview

AgriGuard AI is a local-first agricultural decision-support prototype with four layers:

1. **Frontend:** React 19, TypeScript 6, Vite 8, React Router 7, Tailwind CSS 4, Axios, and i18next.
2. **API:** Python 3.12, FastAPI, Uvicorn, Pydantic Settings, and SQLModel.
3. **Agricultural logic:** farm-context orchestration, heuristic risk signals, synthetic-data soil inference, deterministic disease demonstration, and retrieval-grounded advisory generation.
4. **Persistence and runtime:** PostgreSQL 16, a local ChromaDB index, Docker Compose, and Nginx.

There is no Redis, MinIO, or pgvector service in the current Compose stack.

## 2. Request flow

The browser calls the API through the relative `/api/v1` prefix. During development, Vite proxies that prefix to `localhost:8000`; in the container stack, Nginx proxies it to the `backend` service.

The FastAPI application mounts routers from `backend/app/api/routes/`. It coordinates persistence, provider calls, soil and disease services, and the RAG service. PostgreSQL stores farm profiles and analysis/advisory records. ChromaDB is a local, rebuildable retrieval index under `rag/vector_db/`.

## 3. Frontend

The route tree in `frontend/src/App.tsx` exposes:

| Path | Page |
| --- | --- |
| `/` | Dashboard |
| `/farm` | Farm setup |
| `/soil` | Soil analysis |
| `/disease` | Disease demonstration |
| `/insights` | Insights |
| `/history` | Advisory history |
| `/responsible-ai` | Responsible AI |
| `/about` | About |

The API client is defined in `frontend/src/services/api.ts` and uses `/api/v1` as its base URL.

## 4. Backend and persistence

- `backend/app/main.py` creates the FastAPI application, configures CORS, mounts routers, and initializes SQLModel tables during application lifespan.
- `backend/app/db/session.py` normalizes PostgreSQL URLs to the psycopg 3 dialect and creates the SQLModel engine.
- PostgreSQL is the relational store. Compose currently provisions PostgreSQL 16.
- Alembic configuration exists, but application startup currently calls `SQLModel.metadata.create_all`; do not describe migrations as the active startup mechanism.
- Provider caching is process-local. It is not a shared Redis cache.

## 5. Farm and environmental context

`FarmContextService` coordinates external context providers concurrently and returns provider status and freshness metadata.

Current provider integrations include:

- Nominatim for geocoding;
- Open-Meteo for weather;
- NASA POWER for historical climate;
- OpenAQ for air quality;
- OpenTopoData for elevation;
- GBIF for biodiversity;
- a curated agriculture-news provider.

Weather and climate use deterministic mock fallbacks when upstream retrieval fails. These fallback values are not observations. Consumers should inspect freshness and provider metadata before interpreting results.

The risk engine emits qualitative indicators such as fungal pressure, water stress, heat stress, and an overall risk level. These are heuristic signals, not calibrated probabilities.

## 6. Soil inference

`models/soil/train.py` generates 1,000 synthetic samples over nitrogen, phosphorus, potassium, pH, and moisture. Target labels are assigned using explicit heuristic rules, then an XGBoost classifier is trained.

Running the trainer writes `models/soil/soil_model_synthetic.json`. The artifact is generated locally and is not committed. `models/soil/inference.py` loads that artifact when present; otherwise it returns a deterministic demo fallback.

The model is synthetic-data trained and not validated against laboratory soil measurements or field outcomes. Its confidence values must not be represented as calibrated real-world probabilities.

## 7. Disease demonstration

`models/disease/inference.py` opens and validates the uploaded image but does not load trained weights or perform learned image classification. It returns a deterministic `Leaf Blight` demo result with a fixed confidence value.

The MobileNet-style model history or dataset provenance metadata must not be mistaken for an active trained inference path. The disease output is not a crop diagnosis.

The API validates supported MIME types and enforces a 10 MB streaming upload limit. It records an image key in the analysis row, but the current route does not persist image bytes to an object store.

## 8. Retrieval-augmented advisory generation

The source corpus is in `rag/corpus/` and currently contains three Markdown demonstration documents. The ingestion script:

1. reads Markdown and simple front matter;
2. treats each file as one document chunk;
3. creates sentence-transformer embeddings using `all-MiniLM-L6-v2`;
4. upserts documents into a persistent ChromaDB collection named `agri_advisory`.

Build the index with:

```bash
python rag/ingestion/ingest.py
```

When using Docker Compose, run it inside the backend container:

```bash
docker compose exec backend python /app/rag/ingestion/ingest.py
```

The index is derived state and can be rebuilt from the corpus. The Compose file does not mount a dedicated persistent volume for `rag/vector_db/`; rebuilding the backend container may require re-ingestion.

If no evidence is retrieved, the RAG service returns an insufficient-evidence response rather than inventing citations or recommendations.

## 9. Text-generation providers

The local deterministic provider is the default. When both `WATSONX_API_KEY` and `WATSONX_PROJECT_ID` are configured, the service can initialize IBM watsonx.ai / Granite using the configured model ID (default: `ibm/granite-4-h-small`).

Initialization or generation failures fall back to the local provider. A provider label and limitation are returned with the advisory. The local provider is a demo synthesizer, not a general-purpose LLM.

## 10. Container topology

Docker Compose currently defines three services:

| Service | Runtime | Port | Responsibility |
| --- | --- | ---: | --- |
| `db` | PostgreSQL 16 Alpine | 5432 | Relational persistence |
| `backend` | Python 3.12 slim | 8000 | FastAPI, model, provider, and RAG services |
| `frontend` | Node 22 build + Nginx Alpine runtime | 80 | Static React app and API reverse proxy |

The backend image includes the `backend/`, `models/`, and `rag/` source trees. The frontend Nginx configuration forwards `/api/v1/` to `http://backend:8000`.

Compose credentials are development defaults and must not be reused for production.

## 11. API surface

The API prefix is `/api/v1`. FastAPI generates the OpenAPI schema at `/api/v1/openapi.json` and Swagger UI at `/docs`.

The main route groups cover health, farms, location, weather, climate, environment, providers, news, biodiversity, disease, soil, and advisory generation.

**Known route mismatch:** the advisory-history frontend calls `/advisories`, while the current backend list/detail handlers are mounted at `/advisorys` (the `/advisory` router prefix plus the `s` path suffix). Reconcile this before relying on advisory-history list/detail behavior. Advisory generation uses `/advisory/generate`.

## 12. Security and production boundaries

Current safeguards include request schema validation, image MIME/size checks, configured CORS, Gitleaks and Trivy workflow steps, and explicit model/advisory limitation metadata.

The following are not implemented or not production-ready:

- authentication and authorization;
- durable object storage for uploaded disease images;
- shared/distributed caching;
- production secrets management, TLS, backups, and rate limiting;
- centralized production observability and deployment infrastructure;
- field-validated disease and soil models;
- a comprehensive, reviewed agricultural knowledge corpus.

Do not describe this repository as production-ready or as a validated agronomic decision system.

## 13. Related documentation

- [README](README.md)
- [Agent instructions](AGENTS.md)
- [Data and model artifact policy](DATA_AND_MODELS.md)
- [Dataset card](docs/dataset-card/DATASET_CARD.md)
- [Disease model card](docs/model-card/DISEASE_MODEL_CARD.md)
- [Soil model card](docs/model-card/SOIL_MODEL_CARD.md)
- [Demo guide](docs/demo/DEMO.md)
- [Container architecture](docs/architecture/container.md)
- [Deployment notes](docs/architecture/deployment.md)
- [Runbooks](docs/runbooks/)
