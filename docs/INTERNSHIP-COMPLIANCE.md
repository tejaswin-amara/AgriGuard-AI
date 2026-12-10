# Project Alignment Matrix — 1M1B / AI-for-Sustainability Context

> **Important:** This is a repository self-assessment reconciled on 2026-12-10 (`v2.1.0`), not an official certification or statement of the program's current rules.

## Repository evidence

| Area | Current repository evidence | Assessment |
|---|---|---|
| Sustainability problem | Agricultural crop/soil decision support is the stated project domain | Implemented project framing |
| AI component | Deterministic Pillow leaf-image validation demo, XGBoost synthetic soil classifier (`soil_model_synthetic.json` + `evaluate.py`), ChromaDB + sentence-transformers retrieval (8 docs), optional IBM Granite 4 (`ibm/granite-4-h-small`) generation | Implemented (prototype) |
| End-to-end prototype | React/Vite frontend (Tailwind v4), FastAPI API, PostgreSQL/SQLModel persistence, ML paths, RAG, and 3-service Docker Compose (`db`, `backend`, `frontend` with Nginx `/api/v1/` proxy `11m`) | Implemented for local/Docker MVP |
| Responsible AI | Provenance, freshness, limitation fields, qualitative risk signals, and explicit demo/synthetic labeling (`is_field_validated: false`) | Implemented in code/UI |
| Transparency | Results expose limitation/model-provenance information and RAG citations | Implemented |
| Privacy | Application minimizes explicit user fields, but farm coordinates are currently stored because they are part of the location/context flow | Partial; production privacy controls are not implemented |
| Dataset realism | Disease inference is deterministic demo logic (no trained weights); soil training data is synthetic | Prototype only |
| Knowledge grounding | Eight local Markdown demo documents (`advisory_1.md`–`advisory_8.md`) are retrieved through ChromaDB with an insufficient-evidence boundary | Implemented as demo functionality |
| Security & production readiness | Opt-in shared `X-API-Key` auth (`API_KEY` / `AGRIGUARD_API_KEY`), FastAPI/Nginx security headers, non-root `appuser` backend container, SHA/digest-pinned CI/Docker; no multi-user RBAC, rate limiting, secret manager, or cloud TLS deployment | Hardened for local MVP; not public-production ready |
| Verification | All 4 GitHub Actions CI jobs pass (`backend-test`: 44 `pytest` tests; `frontend-test`: Biome + Vite build + 10 Playwright E2E tests; `security-scan`; `build-and-scan`) | All-green on `main` |

## Current prototype boundaries

The repository should be presented as a working technical prototype. Its ML outputs and demo advisory corpus are not evidence of field performance.

The project should not claim:

- field-validated crop-disease accuracy;
- laboratory-validated soil classification;
- production-grade agronomic prescriptions;
- multi-user authentication, RBAC, or production privacy guarantees.

## Related evidence

- [README](../README.md)
- [Dataset Card](dataset-card/DATASET_CARD.md)
- [Disease Model Card](model-card/DISEASE_MODEL_CARD.md)
- [Soil Model Card](model-card/SOIL_MODEL_CARD.md)
- [Responsible AI page](https://github.com/tejaswin-amara/AgriGuard-AI/blob/main/frontend/src/pages/ResponsibleAI.tsx)
