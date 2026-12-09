# AGENTS.md — AgriGuard AI

> **Canonical agent context.** Keep this file synchronized with the implementation. Never describe planned architecture as shipped behavior.

## Project

AgriGuard AI is a local-first agricultural decision-support prototype for farm profiles, environmental context, synthetic soil analysis, deterministic disease demonstration, and evidence-grounded advisory generation.

Primary repository: `tejaswin-amara/AgriGuard-AI`

## Current implementation

### Frontend
- React 19, TypeScript 6, Vite 8, React Router 7
- Axios, Tailwind CSS 4, i18next / react-i18next
- Biome and Playwright

### Backend
- Python 3.12, FastAPI, Uvicorn
- Pydantic Settings, SQLModel, PostgreSQL 16
- Ruff and Pytest

### ML and retrieval
- XGBoost soil classifier trained on synthetic, heuristic-generated samples
- Deterministic disease demo inference; no trained weights are loaded
- ChromaDB with sentence-transformer embeddings
- Three Markdown demo corpus documents
- Local deterministic advisory provider by default
- Optional IBM watsonx.ai / Granite provider

### Runtime and security tooling
- Docker Compose: PostgreSQL, FastAPI backend, Nginx frontend
- Nginx proxies `/api/v1/` to the backend container
- GitHub Actions, Gitleaks, Trivy, Dependabot

There is no Redis, MinIO, or pgvector service in the current Compose stack.

## Current truth and guardrails

- Do not call the project production-ready.
- Disease inference validates the image but returns deterministic demo output; it does not run a trained classifier.
- Soil training data and labels are synthetic and heuristic-generated.
- Soil confidence values are not calibrated for real-world agronomy.
- The RAG corpus contains three demonstration documents; it is not a comprehensive evidence base.
- If retrieval returns no evidence, the advisory service must preserve its insufficient-evidence boundary.
- Weather and climate may use deterministic mock fallbacks when upstream providers fail. Preserve freshness/provenance metadata and never present fallback values as observations.
- Agricultural news is a curated provider, not a verified real-time outbreak feed.
- Authentication and authorization are absent.
- Disease image bytes are not persisted to object storage; the route records an image key only.
- PostgreSQL is the relational store. Provider caching is in-process, not Redis.
- ChromaDB vector state is generated under `rag/vector_db/`; rebuild it from `rag/corpus/` using `rag/ingestion/ingest.py`.
- Alembic configuration exists, but application startup currently calls SQLModel `create_all`.
- Advisory history has a known path mismatch: frontend calls `/advisories`; backend list/detail handlers currently mount at `/advisorys`. Do not assume those UI requests work.

## Engineering rules

1. Never present synthetic or fallback values as real-world observations.
2. Never present deterministic demo output as a validated prediction or diagnosis.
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

- `README.md` — setup, features, API overview, and limitations
- `TECHNICAL-ARCHITECTURE.md` — current system architecture
- `DATA_AND_MODELS.md` — data provenance and generated artifact policy
- `docs/dataset-card/` and `docs/model-card/` — dataset/model limitations
- `docs/architecture/` — container, deployment, and architecture decisions
- `docs/runbooks/` — operational procedures
- `docs/demo/DEMO.md` — prototype walkthrough
- `CONTRIBUTING.md` and `SECURITY.md` — repository contribution and security policies
