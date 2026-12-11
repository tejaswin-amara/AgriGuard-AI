# Container Architecture

## Current Docker Compose topology

The repository defines three core services with container healthchecks and `@sha256:` digest-pinned base images (plus a one-shot `migrate` service in `docker-compose.prod.yml`):

| Service | Image/runtime | Exposed port | Responsibility |
| --- | --- | ---: | --- |
| `db` | PostgreSQL 16 Alpine | 5432 | Relational application data (`db_data` volume) |
| `backend` | Python 3.12 slim (non-root `appuser`) | 8000 | FastAPI, model inference, provider adapters, opt-in `X-API-Key` auth, per-IP rate limiting, `X-Request-ID` structured JSON logging, `/ready` probes, security headers, and RAG (`rag_data` volume at `/app/rag/vector_db`) |
| `frontend` | Node 22 build stage + Nginx Alpine runtime | 80 | Static React application, `/api/v1/` reverse proxy (`11m` body limit), and HTTP security headers |

There is no Redis or MinIO container in the current Compose file. Provider caching and sliding-window rate limiting are in-process, and the ChromaDB vector index is persisted in the `rag_data` volume at `/app/rag/vector_db/`.

## Request routing & security headers

The browser requests the frontend from port 80. The Nginx configuration forwards `/api/v1/` to `http://backend:8000` (with `client_max_body_size 11m` to accommodate 10 MB leaf uploads plus multipart framing); other paths are served by the React single-page application. Both Nginx and FastAPI emit baseline HTTP security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Cache-Control: no-store` on `/api/v1/*`), and FastAPI attaches a sanitized `X-Request-ID` header to every response.

During local frontend development, Vite provides the equivalent `/api/v1` proxy to `http://localhost:8000`.

## Data and generated state

PostgreSQL persists farm profiles and analysis/advisory records through the SQLModel engine. ChromaDB uses the persistent `rag_data` volume at `/app/rag/vector_db/` created by the RAG ingestion script (`rag/ingestion/ingest.py`), and `models/soil/train.py` writes `models/soil/soil_model_synthetic.json`.

## Development boundary

Compose is a local development and MVP demo topology, not a public cloud production deployment. It uses development credentials and leaves `API_KEY=""` and `RATE_LIMIT_PER_MINUTE=0` by default (use `docker-compose.prod.yml` for `AUTO_CREATE_TABLES=false`, `RATE_LIMIT_PER_MINUTE=60`, and the one-shot `alembic upgrade head` `migrate` service; multi-user accounts and RBAC are not implemented). A zero-secret Cloudflare Workers Static Assets + `/api/*` `X-API-Key` proxy reference blueprint is provided in `deploy/cloudflare/`, while live production hosting still requires TLS termination, managed secrets, durable object storage, backups, distributed rate limiting, and centralized log aggregation.
