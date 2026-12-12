# AGENTS.md — AgriGuard AI

> **Canonical agent context.** Keep this file synchronized with the implementation. Never describe planned architecture as shipped behavior.

## Project

AgriGuard AI is a local-first agricultural decision-support prototype for farm profiles, environmental context, synthetic soil analysis, crop leaf disease inference (opt-in Hugging Face or deterministic demo fallback), and evidence-grounded advisory generation.

Primary repository: `tejaswin-amara/AgriGuard-AI`

## Current implementation

### Frontend
- React 19, TypeScript 6, Vite 8, React Router 7
- Axios (with `429` rate-limit retry/feedback interceptor), Tailwind CSS 4, i18next / react-i18next
- Biome and Playwright (8 E2E regression tests)

### Backend
- Python 3.12, FastAPI, Uvicorn
- Pydantic Settings, SQLModel, Alembic, PostgreSQL 16
- Ruff and Pytest (59 backend tests)

### ML and retrieval
- XGBoost soil classifier trained on synthetic, heuristic-generated samples (`models/soil/soil_model_synthetic.json`) with deterministic numpy-only benchmark (`models/soil/evaluate.py`)
- Crop leaf disease inference (`Pillow` image validation): opt-in Hugging Face Inference (`HF_API_TOKEN`, `HF_DISEASE_MODEL_ID=wambugu71/crop_leaf_diseases_vit`, MIT, 13 classes, top-3 predictions) with clean deterministic demo fallback (`is_fallback: true`, `is_field_validated: false`) when `HF_API_TOKEN` is unset or upstream fails
- ChromaDB with sentence-transformer embeddings (`all-MiniLM-L6-v2`)
- Eight Markdown demo corpus documents (`rag/corpus/advisory_1.md`–`advisory_8.md`)
- Local deterministic advisory provider by default
- Optional IBM watsonx.ai / Granite provider (`ibm/granite-4-h-small`)

### Runtime and security tooling
- Docker Compose: PostgreSQL 16 (with healthcheck), non-root `appuser` FastAPI backend (with healthcheck and `rag_data` persistent volume at `/app/rag/vector_db`), Nginx frontend; plus `docker-compose.prod.yml` overlay (`AUTO_CREATE_TABLES=false`, `RATE_LIMIT_PER_MINUTE=60`, one-shot `migrate` service running `alembic upgrade head`)
- Nginx proxies `/api/v1/` to the backend container (`client_max_body_size 11m`) and sets HTTP security headers
- Opt-in `X-API-Key` authentication (`API_KEY` / `AGRIGUARD_API_KEY`, empty by default for local dev), configurable per-IP sliding-window rate limiting (`RATE_LIMIT_PER_MINUTE`, default `0`), `/ready` & `/api/v1/ready` readiness probes, `X-Request-ID` correlation + structured JSON request logging (`agriguard.request`), and FastAPI security headers middleware
- Zero-secret Cloudflare Workers Static Assets + `/api/*` `X-API-Key` proxy reference blueprint in `deploy/cloudflare/`
- SHA-pinned GitHub Actions (`step-security/harden-runner`), `@sha256:` pinned Docker base images, Gitleaks, Trivy, Dependabot

There is no Redis, MinIO, or pgvector service in the current Compose stack.

## Current truth and guardrails

- Do not call the project production-ready.
- Disease inference validates the image and runs opt-in Hugging Face classification only when `HF_API_TOKEN` is configured; otherwise (or on upstream timeout/error) it returns deterministic demo output (`is_fallback: true`). Neither mode is field-validated (`is_field_validated: false`).
- Soil training data and labels are synthetic and heuristic-generated.
- Soil confidence values are not calibrated for real-world agronomy.
- The RAG corpus contains eight demonstration documents; it is not a comprehensive evidence base.
- If retrieval returns no evidence, the advisory service must preserve its insufficient-evidence boundary.
- Weather and climate may use deterministic mock fallbacks when upstream providers fail. Preserve freshness/provenance metadata and never present fallback values as observations.
- Agricultural news is a curated provider, not a verified real-time outbreak feed.
- Authentication is an opt-in shared `X-API-Key` (disabled by default for local dev); multi-user accounts and RBAC are absent.
- Disease image bytes are not persisted to object storage; the route records an image key only.
- PostgreSQL is the relational store. Provider caching and sliding-window rate limiting are in-process, not Redis.
- ChromaDB vector state is generated under `rag/vector_db/` (mounted via the `rag_data` volume in Compose); rebuild it idempotently from `rag/corpus/` using `rag/ingestion/ingest.py`.
- Alembic configuration and schema-parity tests exist (`alembic upgrade head`). `AUTO_CREATE_TABLES` defaults to `true` for frictionless local dev and is set to `false` in `docker-compose.prod.yml` alongside the `migrate` service.
- Advisory history uses `/api/v1/advisories` and `/api/v1/advisories/{id}` across both frontend and backend.

## Engineering rules

1. Never present synthetic or fallback values as real-world observations.
2. Never present deterministic demo or unvalidated ML output as a field-certified diagnosis.
3. Never describe model confidence as calibrated without measurement.
4. Never generate an advisory recommendation without retrieved evidence.
5. Preserve provenance, freshness, and limitation metadata.
6. Minimize farmer data collection.
7. Prefer clear, plain-language advisory copy.
8. Update relevant documentation whenever behavior or architecture changes.
9. Prove verification claims with an actual test or check result.
10. Never commit secrets or generated large model/vector artifacts.
11. Do not add external cloud bindings or infrastructure unless explicitly required and implemented.

## Key documentation

- `README.md` — setup, features, API overview, deployment checklist, and limitations
- `TECHNICAL-ARCHITECTURE.md` — current system architecture
- `DATA_AND_MODELS.md` — data provenance and generated artifact policy
- `docs/dataset-card/` and `docs/model-card/` — dataset/model limitations
- `docs/architecture/` — container, deployment, and architecture decisions
- `docs/runbooks/` — operational procedures
- `docs/demo/DEMO.md` — prototype walkthrough
- `CONTRIBUTING.md` and `SECURITY.md` — repository contribution and security policies
