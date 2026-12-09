# Container Architecture

## Current Docker Compose topology

The repository defines three services:

| Service | Image/runtime | Exposed port | Responsibility |
| --- | --- | ---: | --- |
| `db` | PostgreSQL 16 Alpine | 5432 | Relational application data |
| `backend` | Python 3.12 slim | 8000 | FastAPI, model inference, provider adapters, and RAG |
| `frontend` | Node 22 build stage + Nginx Alpine runtime | 80 | Static React application and API reverse proxy |

There is no Redis or MinIO container in the current Compose file. Provider caching is in-process, and the ChromaDB vector index is stored locally under `rag/vector_db/`.

## Request routing

The browser requests the frontend from port 80. The Nginx configuration forwards `/api/v1/` to `http://backend:8000`; other paths are served by the React single-page application.

During local frontend development, Vite provides the equivalent `/api/v1` proxy to `http://localhost:8000`.

## Data and generated state

PostgreSQL persists farm profiles and analysis/advisory records through the SQLModel engine. ChromaDB uses a local persistent directory created by the RAG ingestion script. The Compose file does not mount a dedicated volume for that directory, so rebuild/recreation of the backend container may require rebuilding the index.

## Development boundary

Compose is a local development topology, not a production deployment. It uses development credentials and does not configure authentication, TLS, production secret management, backups, rate limiting, or centralized observability.
