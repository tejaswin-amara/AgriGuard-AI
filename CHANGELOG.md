# Changelog

All notable changes to this project are documented here. Commit messages follow Conventional Commits.

## [2.2.0] - 2026-12-11

Delivered across v2.2.0 Phases 1–3 (PRs `#111`, `#112`, and Phase 3 PR).

### Added
- Opt-in Hugging Face crop-disease inference (`HF_API_TOKEN`, `HF_DISEASE_MODEL_ID=wambugu71/crop_leaf_diseases_vit`, `HF_INFERENCE_TIMEOUT_S`) with top-3 confidence breakdown in `Disease.tsx` and clean deterministic fallback (`is_fallback: true`).
- Per-IP sliding-window API rate limiting (`RATE_LIMIT_PER_MINUTE`, default `0` / disabled) on `/api/v1/*` returning `429` + `Retry-After` and user-friendly frontend Axios interceptor handling.
- Database & RAG readiness probes (`GET /ready`, `GET /api/v1/ready`) exempt from `X-API-Key` auth and rate limiting.
- `AUTO_CREATE_TABLES` lifespan toggle and `docker-compose.prod.yml` overlay with a one-shot `alembic upgrade head` migration service.
- Persistent `rag_data` Docker Compose volume at `/app/rag/vector_db` and non-root `appuser` directory ownership in `backend/Dockerfile`.
- Zero-secret Cloudflare Workers Static Assets + `/api/*` `X-API-Key` proxy reference blueprint in `deploy/cloudflare/`.
- Outermost `X-Request-ID` correlation middleware (sanitized ASCII `[A-Za-z0-9._-]` up to 64 chars or UUID4 hex) and structured JSON request logging (`agriguard.request`) across all responses including `401`/`429`/`503`.
- Reconciled all primary and secondary documentation, architecture docs, model cards, and credential-rotation runbook with `v2.2.0`.
- Expanded automated test suite to `59` backend `pytest` tests and `12` Playwright E2E tests.

## [2.1.0] - 2026-12-10

Delivered across Phases 1–4 and final documentation sync (PRs `#99`, `#102`, `#103`, `#105`, `#106`, `#107`, `#108`, `#109`).

### Added
- Opt-in shared `X-API-Key` authentication (`API_KEY` / `AGRIGUARD_API_KEY`, verified via `hmac.compare_digest`) on `/api/v1/*` routes (excluding `/health` and `/api/v1/health`), disabled by default (`API_KEY=""`) for local development.
- HTTP security response headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Cache-Control: no-store` on `/api/v1/*`) across FastAPI and Nginx.
- Expanded local RAG advisory corpus from 3 to 8 idempotent Markdown demo documents (`rag/corpus/advisory_1.md`–`advisory_8.md`).
- Synthetic soil evaluation harness (`models/soil/evaluate.py`, explicitly marked `synthetic_prototype_benchmark`, `is_field_validated: false`).
- Expanded automated test coverage to 44 backend `pytest` tests (including Alembic schema parity, auth/header security, RAG grounding, and external providers) and 10 Playwright E2E tests.
- MVP Deployment & Fresh-Boot Runbook and Local MVP vs. Public Production readiness checklist in `README.md`.

### Changed
- Upgraded soil model serialization from pickle to XGBoost native JSON (`models/soil/soil_model_synthetic.json`).
- Updated IBM watsonx.ai default model to Granite 4 (`ibm/granite-4-h-small`).
- Upgraded frontend/backend stack to Tailwind CSS v4, Biome v2, and `psycopg` (psycopg3); configured Nginx `/api/v1/` reverse proxy (`client_max_body_size 11m`) and Vite dev `/api/v1` proxy.
- Hardened backend container to run as non-root `appuser` with Docker Compose healthchecks, digest-pinned Docker base images (`@sha256:`), and SHA-pinned GitHub Actions workflows.
- Reconciled all primary/secondary documentation, model/dataset cards, runbooks, and UI copy with the v2.1.0 implementation.

### Removed
- Pruned dead code and unused PyTorch/MinIO prototype scaffolding from active runtime paths and Compose topology.

### Verification
- All 4 GitHub Actions CI checks (`backend-test`, `frontend-test`, `security-scan`, `build-and-scan`) passing on `main`.

## [Unreleased] — Documentation Reconciliation — 2026-09-30

### Changed

- Rebuilt the repository README around the current implementation.
- Reconciled the technical architecture with the code currently present on `main`.
- Updated dataset and model cards to distinguish demo/synthetic behavior from field-validated ML.
- Documented the actual disease inference path and its deterministic demo output.
- Documented the current synthetic XGBoost soil pipeline and generated artifact.
- Updated architecture ADRs, context, data-flow, deployment, and threat-model documentation.
- Rebuilt the demo guide and all operational runbooks.
- Updated security documentation to reflect stored farm coordinates and the absence of authentication/rate limiting.
- Updated agent documentation so `AGENTS.md` is a current-state source rather than a planned-state summary.
- Updated the frontend README to remove the unused Vite starter template and describe the actual application.
- Updated the completion report to reflect the latest inspected CI state.
- Separated historical hardening claims from current implementation behavior where the current source and historical notes differ.

### Historical verification note (2026-09-29)

The inspected `main` CI run on 2026-09-29 had successful backend, security, and Docker jobs, while the frontend job failed at the Biome step with 29 reported errors (resolved in `2.1.0`).

## [2.0.0] - 2026-09-26 — Production Hardening & Repository Fixes

This section is preserved as historical project history. Its listed changes describe work recorded at the time; for current behavior, prefer the implementation and the current-state documents above.

### Fixed

- Advisory history API contract changes were recorded.
- Geocoding, external-provider, RAG, CORS, ML-confidence, frontend-type, and import-cleanup hardening work was recorded.
- Database migration scaffolding and integration/E2E testing were recorded.

### Added

- Alembic migration framework.
- Database integration tests.
- Expanded Playwright journeys.
- RAG grounding and security tests.

## [1.0.0] - Initial Prototype

### Added

- Initial 1M1B project scoping and architecture documentation.
- FastAPI backend scaffold.
- SQLModel data layer.
- React/Vite frontend.
- Initial ML/RAG prototype.
- Docker Compose development environment.
