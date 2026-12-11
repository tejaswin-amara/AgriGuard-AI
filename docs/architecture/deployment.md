# Deployment Architecture

## Supported deployment target

The repository provides a local/MVP prototype deployment through Docker Compose (`docker-compose.yml`), a production-hardened Compose overlay (`docker-compose.prod.yml`), and a zero-secret Cloudflare Workers Static Assets + `/api/*` `X-API-Key` proxy reference blueprint (`deploy/cloudflare/`). It does not provision a live public cloud hosting environment.

## Docker Compose

```text
Browser
   |
   v
Nginx / React :80  (/api/v1/ reverse proxy, 11m limit, security headers)
   |
   | /api/v1/
   v
FastAPI :8000  (non-root appuser, opt-in X-API-Key, RATE_LIMIT_PER_MINUTE, X-Request-ID, /ready)
   |          |
   v          v
PostgreSQL   ChromaDB persistent index
:5432        (rag_data volume at /app/rag/vector_db/)
```

The base Compose file starts three services with healthchecks: `frontend`, `backend`, and `db`. ChromaDB is persisted on the `rag_data` volume inside `backend`, not a separate container. There is no Redis or MinIO service.

## Startup

From the repository root (local dev):

```bash
cp .env.example .env
docker compose up --build -d
```

For production-like startup with `AUTO_CREATE_TABLES=false`, `RATE_LIMIT_PER_MINUTE=60`, and a one-shot `migrate` service running `alembic upgrade head` before `backend` starts:

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up --build -d
```

The application is available at `http://localhost`, the API at `http://localhost:8000`, Swagger UI at `http://localhost:8000/docs`, and readiness probes at `GET /ready` and `GET /api/v1/ready`.

To create the local 8-document advisory retrieval index (and optionally train the synthetic soil model) after the backend starts:

```bash
docker compose exec backend python /app/rag/ingestion/ingest.py
docker compose exec backend python /app/models/soil/train.py
```

The index can be rebuilt idempotently from the Markdown files in `rag/corpus/` and persists across container restarts via the `rag_data` volume.

## Deployment boundaries

1. Compose credentials are development defaults and must be replaced before any shared environment.
2. Authentication is an opt-in shared `X-API-Key` (`API_KEY` / `AGRIGUARD_API_KEY`, disabled by default for local development); multi-user accounts and RBAC are not implemented, and the browser frontend does not embed static API keys.
3. The disease route validates uploads with Pillow and records an image key, but does not persist uploaded bytes to object storage (no object store is provisioned in Compose).
4. `soil_model_synthetic.json` is a generated filesystem artifact; `rag/vector_db/` is persisted via the `rag_data` volume.
5. Weather and climate provider failures can trigger deterministic mock fallbacks; freshness metadata must remain visible.
6. The application includes per-IP in-memory rate limiting (`RATE_LIMIT_PER_MINUTE`) and `X-Request-ID` structured JSON logging, but does not provision TLS termination, managed secrets, backups, distributed Redis rate limiting, autoscaling, or centralized log aggregation.

## Production requirements

A production deployment would require multi-user authentication/RBAC (or an authenticated server-side API gateway injecting `X-API-Key`, as sketched in `deploy/cloudflare/`), hardened database credentials, secret management, TLS termination, backups and recovery testing, durable upload object storage, distributed rate limiting, centralized log aggregation, and deployment-specific health/rollback procedures.
