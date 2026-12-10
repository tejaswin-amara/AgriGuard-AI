# Deployment Architecture

## Supported deployment target

The repository currently provides a local/MVP prototype deployment through Docker Compose. It does not include a public cloud production hosting configuration.

## Docker Compose

```text
Browser
   |
   v
Nginx / React :80  (/api/v1/ reverse proxy, 11m limit, security headers)
   |
   | /api/v1/
   v
FastAPI :8000  (non-root appuser, opt-in X-API-Key, security headers)
   |          |
   v          v
PostgreSQL   ChromaDB local index
:5432        (generated under rag/vector_db/)
```

The Compose file starts three services with healthchecks: `frontend`, `backend`, and `db`. ChromaDB is a local backend filesystem artifact, not a separate container. There is no Redis or MinIO service.

## Startup

From the repository root:

```bash
cp .env.example .env
docker compose up --build -d
```

The application is available at `http://localhost`, the API at `http://localhost:8000`, and Swagger UI at `http://localhost:8000/docs`.

To create the local 8-document advisory retrieval index (and optionally train the synthetic soil model) after the backend starts:

```bash
docker compose exec backend python /app/rag/ingestion/ingest.py
docker compose exec backend python /app/models/soil/train.py
```

The index can be rebuilt idempotently from the Markdown files in `rag/corpus/`. The Compose file does not mount a dedicated persistent volume for the generated vector directory or soil JSON artifact.

## Deployment boundaries

1. Compose credentials are development defaults and must be replaced before any shared environment.
2. Authentication is an opt-in shared `X-API-Key` (`API_KEY` / `AGRIGUARD_API_KEY`, disabled by default for local development); multi-user accounts and RBAC are not implemented, and the browser frontend does not embed static API keys.
3. The disease route validates uploads with Pillow and records an image key, but does not persist uploaded bytes to object storage (no object store is provisioned in Compose).
4. The local advisory index and synthetic soil JSON artifact are generated state and may need re-initialization after container recreation.
5. Weather and climate provider failures can trigger deterministic mock fallbacks; freshness metadata must remain visible.
6. The application does not configure production TLS, managed secrets, backups, rate limiting, autoscaling, or centralized observability.

## Production requirements

A production deployment would require multi-user authentication/RBAC (or an authenticated server-side API gateway injecting `X-API-Key`), hardened database credentials, secret management, TLS termination, backups and recovery testing, durable upload object storage, a defined vector-index lifecycle, rate limiting, observability, pre-deploy `alembic upgrade head` migration orchestration, and deployment-specific health/rollback procedures.
