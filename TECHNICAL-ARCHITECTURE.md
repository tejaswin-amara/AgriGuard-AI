# AgriGuard AI — Technical Architecture

> **Status:** Current implementation reference  
> **Last reconciled:** 2026-12-10  
> **Scope:** `main` branch (`v2.2.0`)

This document describes the implementation currently present in the repository. It distinguishes working software paths from demo behavior, generated state, and production gaps.

## 1. System overview

AgriGuard AI is a local-first agricultural decision-support prototype with four layers:

1. **Frontend:** React 19, TypeScript 6, Vite 8, React Router 7, Tailwind CSS 4, Axios, and i18next.
2. **API:** Python 3.12, FastAPI, Uvicorn, Pydantic Settings, SQLModel, and Alembic.
3. **Agricultural logic:** farm-context orchestration, heuristic risk signals, synthetic-data soil inference, deterministic disease demonstration, and retrieval-grounded advisory generation.
4. **Persistence and runtime:** PostgreSQL 16, a local ChromaDB index, Docker Compose, and Nginx.

There is no Redis, MinIO, or pgvector service in the current Compose stack.

## 2. Request flow

The browser calls the API through the relative `/api/v1` prefix. During development, Vite proxies that prefix to `localhost:8000`; in the container stack, Nginx proxies it to the `backend` service (`client_max_body_size 11m`).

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

The API client is defined in `frontend/src/services/api.ts` and uses `/api/v1` as its base URL. It does not attach a static API key in browser code.

## 4. Backend and persistence

- `backend/app/main.py` creates the FastAPI application, configures CORS (rejecting wildcard `*` when `allow_credentials=True`), attaches HTTP security headers middleware, applies router-level opt-in `X-API-Key` verification to `/api/v1/*` routes (excluding `/health` and `/api/v1/health`), mounts routers, and initializes SQLModel tables during application lifespan.
- `backend/app/db/session.py` normalizes PostgreSQL URLs to the psycopg 3 dialect and creates the SQLModel engine.
- PostgreSQL is the relational store. Compose currently provisions PostgreSQL 16.
- Alembic migrations (`backend/alembic/`) are verified for schema parity against `SQLModel.metadata` in automated tests (`alembic upgrade head`), while container startup currently calls `SQLModel.metadata.create_all` during lifespan.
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

Weather and climate use deterministic mock fallbacks when upstream retrieval fails (`freshness` is marked `stale`, never `fresh`). These fallback values are not observations. Consumers should inspect freshness and provider metadata before interpreting results.

The risk engine emits qualitative indicators such as fungal pressure, water stress, heat stress, and an overall risk level. These are heuristic signals, not calibrated probabilities.

## 6. Soil inference

`models/soil/train.py` generates 1,000 synthetic samples over nitrogen, phosphorus, potassium, pH, and moisture. Target labels are assigned using explicit heuristic rules, then an XGBoost classifier is trained.

Running the trainer writes `models/soil/soil_model_synthetic.json`. The artifact is generated locally and is not committed. `models/soil/evaluate.py` runs a deterministic numpy-only synthetic benchmark (`synthetic_prototype_benchmark`, `is_field_validated: false`) with an 800/200 split and a `SoilInference` JSON round-trip check. `models/soil/inference.py` loads the artifact when present; otherwise it returns a deterministic demo fallback.

The model is synthetic-data trained and not validated against laboratory soil measurements or field outcomes. Its confidence values must not be represented as calibrated real-world probabilities.

## 7. Disease demonstration

`models/disease/inference.py` opens and validates the uploaded image with Pillow (`with Image.open(...)`) but does not load trained weights or perform learned image classification. It returns a deterministic `Leaf Blight` demo result with a fixed confidence value.

The disease output is not a crop diagnosis. The API validates supported MIME types (`JPEG`, `PNG`, `WebP`) and enforces a 10 MB streaming upload limit. It records an image key in the analysis row, but the current route does not persist image bytes to an object store.

## 8. Retrieval-augmented advisory generation

The source corpus is in `rag/corpus/` and currently contains eight Markdown demonstration documents (`advisory_1.md`–`advisory_8.md`). The ingestion script (`rag/ingestion/ingest.py`):

1. reads Markdown and simple front matter in sorted filename order;
2. treats each file as one document chunk;
3. creates sentence-transformer embeddings using `all-MiniLM-L6-v2`;
4. idempotently upserts documents into a persistent ChromaDB collection named `agri_advisory`.

Build or rebuild the index with:

```bash
python rag/ingestion/ingest.py
```

When using Docker Compose, run it inside the backend container:

```bash
docker compose exec backend python /app/rag/ingestion/ingest.py
```

The index is derived state and can be rebuilt from the corpus. `docker-compose.yml` mounts the named `rag_data` volume at `/app/rag/vector_db` so the ChromaDB index persists across container recreations.

If no evidence is retrieved (or the collection is empty), the RAG service returns an insufficient-evidence response rather than inventing citations or recommendations.

## 9. Text-generation providers

The local deterministic provider is the default. When both `WATSONX_API_KEY` and `WATSONX_PROJECT_ID` are configured, the service can initialize IBM watsonx.ai / Granite using the configured model ID (default: `ibm/granite-4-h-small`).

Initialization or generation failures fall back to the local provider without leaking internal tracebacks. A provider label and limitation are returned with the advisory. The local provider is a demo synthesizer, not a general-purpose LLM.

## 10. Container topology

Docker Compose defines three services using `@sha256:` digest-pinned Dockerfiles:

| Service | Runtime | Port | Responsibility |
| --- | --- | ---: | --- |
| `db` | PostgreSQL 16 Alpine (with `pg_isready` healthcheck) | 5432 | Relational persistence |
| `backend` | Python 3.12 slim, non-root `appuser` (with `/api/v1/health` healthcheck) | 8000 | FastAPI, model, provider, and RAG services |
| `frontend` | Node 22 build + Nginx Alpine runtime | 80 | Static React app, security headers, and `/api/v1/` reverse proxy |

The backend image includes the `backend/`, `models/`, and `rag/` source trees. The frontend Nginx configuration forwards `/api/v1/` to `http://backend:8000`.

Compose credentials are development defaults and must not be reused for production.

## 11. API surface

The API prefix is `/api/v1`. FastAPI generates the OpenAPI schema at `/api/v1/openapi.json` and Swagger UI at `/docs`.

The main route groups cover health/readiness (`/health`, `/api/v1/health`, `/ready`, `/api/v1/ready`), farms, location, weather, climate, environment, providers, news, biodiversity, disease, soil, advisory generation (`/api/v1/advisory/generate`), and advisory history (`/api/v1/advisories` and `/api/v1/advisories/{id}`).

## 12. Security, verification, and production boundaries

Current safeguards include:

- opt-in `X-API-Key` authentication (`API_KEY` / `AGRIGUARD_API_KEY`, constant-time `hmac.compare_digest` verification) on `/api/v1/*` routes (disabled by default for local dev);
- HTTP security response headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Cache-Control: no-store` on `/api/v1/*`) in FastAPI and Nginx;
- explicit CORS allowlist with wildcard `*` rejection when `allow_credentials=True`;
- non-root backend container (`appuser`), `@sha256:` base image pins, and SHA-pinned GitHub Actions with `step-security/harden-runner`;
- image MIME/10 MB streaming checks, Gitleaks, Trivy, and automated test gates (`54` backend `pytest` tests + `12` Playwright E2E tests).

The following are not implemented or not production-ready:

- multi-user authentication, sessions, or role-based authorization;
- durable object storage for uploaded disease images;
- shared/distributed caching (e.g., Redis) or persistent vector-store hosting;
- production secrets management, TLS termination, automated backups, and rate limiting;
- centralized production observability and deployment infrastructure;
- field-validated disease and soil models;
- a comprehensive, reviewed agricultural knowledge corpus.

Do not describe this repository as production-ready or as a validated agronomic decision system.

## 13. Related documentation

- [README](README.md)
- [Agent instructions](AGENTS.md)
- [Data and model artifact policy](DATA_AND_MODELS.md)
- [Security policy](SECURITY.md)
- [Dataset card](docs/dataset-card/DATASET_CARD.md)
- [Disease model card](docs/model-card/DISEASE_MODEL_CARD.md)
- [Soil model card](docs/model-card/SOIL_MODEL_CARD.md)
- [Demo guide](docs/demo/DEMO.md)
- [Container architecture](docs/architecture/container.md)
- [Deployment notes](docs/architecture/deployment.md)
- [Runbooks](docs/runbooks/)
