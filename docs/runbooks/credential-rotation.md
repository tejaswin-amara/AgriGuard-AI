# Runbook — Credential Rotation

## Scope

Rotate secrets used by local or future deployed AgriGuard AI instances.

## Credentials currently represented

- PostgreSQL connection string / credentials (`DATABASE_URL`, `POSTGRES_PASSWORD`)
- Optional shared API key (`API_KEY` / `AGRIGUARD_API_KEY`, disabled by default when empty)
- Optional Hugging Face Inference token (`HF_API_TOKEN`, disabled by default when empty)
- IBM watsonx.ai API key (`WATSONX_API_KEY`)
- IBM watsonx.ai project ID (`WATSONX_PROJECT_ID`)

*(No object-storage service is currently provisioned in Docker Compose.)*

## Current storage mechanism

Local configuration is loaded from `.env`, based on `.env.example`. The repository does **not** currently integrate a production secret manager.

## Procedure

1. Stop services that hold the old secret.
2. Generate a new credential in the upstream system (or generate a high-entropy random key for `API_KEY` / `AGRIGUARD_API_KEY`).
3. Update the local `.env` or deployment secret store.
4. Restart the affected service.
5. Validate:
   - `GET /api/v1/health` (unauthenticated liveness probe; verify `X-Request-ID` response header)
   - `GET /api/v1/ready` (unauthenticated DB + RAG readiness probe)
   - `GET /api/v1/providers/health` (passing `X-API-Key` when `API_KEY` is set)
   - relevant database/API operations (and `POST /api/v1/disease/analyze` if `HF_API_TOKEN` was rotated)
6. Revoke the old credential after the new credential is confirmed.
7. Run Gitleaks before committing any configuration changes.

## Never commit

Do not commit:

- `.env`
- real API keys (`API_KEY`, `AGRIGUARD_API_KEY`, `HF_API_TOKEN`, `WATSONX_API_KEY`)
- production database passwords
- credential-bearing logs
