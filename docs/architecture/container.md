# Container Architecture

## Current Docker Compose topology

The repository defines three services with container healthchecks and `@sha256:` digest-pinned base images:

| Service | Image/runtime | Exposed port | Responsibility |
| --- | --- | ---: | --- |
| `db` | PostgreSQL 16 Alpine | 5432 | Relational application data (`db_data` volume) |
| `backend` | Python 3.12 slim (non-root `appuser`) | 8000 | FastAPI, model inference, provider adapters, opt-in `X-API-Key` auth, security headers, and RAG |
| `frontend` | Node 22 build stage + Nginx Alpine runtime | 80 | Static React application, `/api/v1/` reverse proxy (`11m` body limit), and HTTP security headers |

There is no Redis or MinIO container in the current Compose file. Provider caching is in-process, and the ChromaDB vector index is stored locally under `rag/vector_db/`.

## Request routing & security headers

The browser requests the frontend from port 80. The Nginx configuration forwards `/api/v1/` to `http://backend:8000` (with `client_max_body_size 11m` to accommodate 10 MB leaf uploads plus multipart framing); other paths are served by the React single-page application. Both Nginx and FastAPI emit baseline HTTP security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Cache-Control: no-store` on `/api/v1/*`).

During local frontend development, Vite provides the equivalent `/api/v1` proxy to `http://localhost:8000`.

## Data and generated state

PostgreSQL persists farm profiles and analysis/advisory records through the SQLModel engine. ChromaDB uses a local persistent directory created by the RAG ingestion script (`rag/ingestion/ingest.py`), and `models/soil/train.py` writes `models/soil/soil_model_synthetic.json`. The Compose file does not mount dedicated volumes for those generated artifacts, so container recreation may require re-running ingestion/training.

## Development boundary

Compose is a local development and MVP demo topology, not a public cloud production deployment. It uses development credentials and leaves `API_KEY=""` by default (opt-in shared `X-API-Key` is supported for `/api/v1/*`, while multi-user accounts and RBAC are not implemented). Production hosting still requires TLS termination, managed secrets, durable object storage, backups, rate limiting, and centralized observability.
