# Deployment Architecture

## Supported deployment target

The repository currently provides a local/prototype deployment through Docker Compose. It does not include a production hosting configuration.

## Docker Compose

```text
Browser
   |
   v
Nginx / React :80
   |
   | /api/v1/
   v
FastAPI :8000
   |          |
   v          v
PostgreSQL   ChromaDB local index
:5432        (generated under rag/vector_db/)
```

The Compose file starts three services: `frontend`, `backend`, and `db`. ChromaDB is a local backend filesystem artifact, not a separate container. There is no Redis or MinIO service.

## Startup

From the repository root:

```bash
cp .env.example .env
docker compose up --build
```

The application is available at `http://localhost`, the API at `http://localhost:8000`, and Swagger UI at `http://localhost:8000/docs`.

To create the local advisory retrieval index after the backend starts:

```bash
docker compose exec backend python /app/rag/ingestion/ingest.py
```

The index can be rebuilt from the Markdown files in `rag/corpus/`. The Compose file does not mount a dedicated persistent volume for the generated vector directory.

## Deployment boundaries

1. Compose credentials are development defaults and must be replaced before any shared environment.
2. Authentication and authorization are not implemented.
3. The disease route validates uploads and records an image key, but does not persist uploaded bytes to object storage.
4. The local advisory index is generated state and may need re-ingestion after container recreation.
5. Weather and climate provider failures can trigger deterministic mock fallbacks; freshness metadata must remain visible.
6. The application does not configure production TLS, managed secrets, backups, rate limiting, autoscaling, or centralized observability.

## Production requirements

A production deployment would require an authenticated API boundary, hardened database credentials, secret management, TLS termination, backups and recovery testing, durable upload storage, a defined vector-index lifecycle, rate limiting, observability, migration orchestration, and deployment-specific health/rollback procedures.
