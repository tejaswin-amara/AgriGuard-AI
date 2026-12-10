# Runbook — Database and State Restore

## Scope

Recover local prototype state after data loss or environment recreation.

## PostgreSQL

The Docker Compose database uses the `db_data` named volume.

Inspect volumes:

```bash
docker volume ls
```

Create a logical backup:

```bash
docker compose exec db pg_dump -U agriguard agriguard > agriguard.sql
```

Restore into a running local database:

```bash
cat agriguard.sql | docker compose exec -T db psql -U agriguard agriguard
```

## ChromaDB RAG state

The vector database is derived state built from the 8 Markdown files in `rag/corpus/`. It can be recreated idempotently:

```bash
python rag/ingestion/ingest.py
```

Or inside Docker Compose:

```bash
docker compose exec backend python /app/rag/ingestion/ingest.py
```

Do not treat the generated `rag/vector_db/` directory as the source of truth.

## Soil model artifact

Regenerate the local synthetic XGBoost native JSON model artifact (`models/soil/soil_model_synthetic.json`):

```bash
python models/soil/train.py
```

## Uploaded leaf images (object storage)

No object-storage service is currently provisioned in Docker Compose. Uploaded leaf images are validated in memory and are not persisted to disk or object storage. A production deployment would require durable object storage (for example S3 or R2) with an explicit backup and retention strategy.

## Database schema

The repository contains Alembic configuration, an initial revision, and a CI schema-parity check, while the current application startup path (`lifespan`) still creates SQLModel tables directly for local convenience. Before relying on Alembic as the sole production restore mechanism, verify `alembic upgrade head` against the target database.

## After restore

Validate:

```bash
GET /api/v1/health
GET /api/v1/providers/health
```

(Include `X-API-Key` for `/api/v1/providers/health` if `API_KEY` is configured.) Then run the backend test suite.
