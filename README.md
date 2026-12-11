<p align="center">
  <img src="docs/assets/README-hero.svg" alt="AgriGuard AI — an animated field-intelligence landscape" width="100%">
</p>

<p align="center">
  <a href="https://github.com/tejaswin-amara/AgriGuard-AI/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/tejaswin-amara/AgriGuard-AI/ci.yml?branch=main&label=CI&logo=githubactions&logoColor=white" alt="CI workflow status"></a>
  <a href="https://github.com/tejaswin-amara/AgriGuard-AI/actions/workflows/docker-build.yml"><img src="https://img.shields.io/github/actions/workflow/status/tejaswin-amara/AgriGuard-AI/docker-build.yml?branch=main&label=Docker%20build&logo=docker&logoColor=white" alt="Docker workflow status"></a>
  <img src="https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white" alt="Python 3.12">
  <img src="https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white" alt="React 19">
  <img src="https://img.shields.io/badge/FastAPI-API-009688?logo=fastapi&logoColor=white" alt="FastAPI">
  <img src="https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL 16">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/tejaswin-amara/AgriGuard-AI?color=8ebf72" alt="Repository license"></a>
</p>

<p align="center">
  <strong>Understand the field. Connect the signals. Explore better-informed decisions.</strong><br>
  A local-first agricultural decision-support prototype built with React, FastAPI, PostgreSQL and retrieval-augmented generation.
</p>

<p align="center">
  <a href="#why-agriguard">Overview</a> ·
  <a href="#what-is-implemented">Capabilities</a> ·
  <a href="#get-started">Quick start</a> ·
  <a href="#how-it-fits-together">Architecture</a> ·
  <a href="#honest-limitations">Limitations</a> ·
  <a href="#documentation">Docs</a>
</p>

> [!WARNING]
> **AgriGuard AI is a prototype, not an agronomic diagnostic or treatment system.** The soil model is trained on synthetic, rule-labelled data; the leaf-image path returns deterministic demo output rather than a trained classifier; and the advisory retriever uses an eight-document demonstration corpus. Results are not field-validated. Do not use them as the sole basis for fertilizer, pesticide, irrigation or other farm-management decisions.

## Why AgriGuard?

Farm decisions are shaped by more than a single measurement. AgriGuard brings farm profiles, environmental context, demonstration analysis and evidence-grounded advisory generation into one workspace so the relationships between inputs and outputs are easier to inspect.

The project is designed to make **context, provenance and limitations visible**—not to present an experimental model output as a verified field recommendation.

### A visual note

<table>
  <tr>
    <td width="50%">
      <a href="https://unsplash.com/photos/an-aerial-view-of-a-farm-with-a-tractor-in-the-middle-of-it-vSrRmn4bnZE">
        <img src="https://images.unsplash.com/photo-1639937969825-3cc703dd75fd?auto=format&fit=crop&w=1200&q=85" alt="Aerial view of cultivated green farmland" width="100%">
      </a>
      <sub><strong>Field patterns</strong> · Photo by Árpád Czapp on <a href="https://unsplash.com/photos/an-aerial-view-of-a-farm-with-a-tractor-in-the-middle-of-it-vSrRmn4bnZE">Unsplash</a>.</sub>
    </td>
    <td width="50%">
      <a href="https://unsplash.com/photos/a-young-green-seedling-growing-from-dark-soil-4KnaYSLHnAI">
        <img src="https://images.unsplash.com/photo-1767457108672-79c6dd48a165?auto=format&fit=crop&w=1200&q=85" alt="Young green seedling emerging from dark soil" width="100%">
      </a>
      <sub><strong>Growth starts below the surface</strong> · Photo by Pranav Gavali on <a href="https://unsplash.com/photos/a-young-green-seedling-growing-from-dark-soil-4KnaYSLHnAI">Unsplash</a>.</sub>
    </td>
  </tr>
</table>

<sub>These are illustrative agricultural photographs, not screenshots or evidence of AgriGuard model performance.</sub>

## What is implemented?

| Capability | What the repository currently does | Important boundary |
| --- | --- | --- |
| **Farm workspace** | Creates and stores farm profiles, crop and plot details, and resolved location data. | Geocoding has a deterministic fallback when the upstream service is unavailable. |
| **Environmental context** | Collects weather, historical climate, air quality, elevation and biodiversity context through provider adapters. | Provider availability and freshness vary; weather and climate can fall back to mock values. |
| **Soil analysis** | Accepts N, P, K, pH and moisture values and runs an XGBoost classifier when its generated model artifact exists. | Training uses 1,000 synthetic samples with heuristic labels. It is not laboratory- or field-validated. |
| **Leaf-image demonstration** | Validates JPEG, PNG or WebP uploads and records a demonstration analysis. | Active inference returns a fixed demo result; no trained disease weights are loaded. |
| **Advisory generation** | Retrieves passages from the local Markdown corpus, attaches citations and passes context to a local or optional IBM provider. | The corpus has eight demonstration documents. Retrieval is not a substitute for expert review. |
| **Responsible AI / insights** | Provides UI surfaces for insights, advisory history (`/api/v1/advisories`), project details and responsible-AI context. | Prototype governance surfaces; does not replace formal agronomic or regulatory review. |

## How it fits together

<p align="center">
  <img src="docs/assets/README-workflow.svg" alt="Animated AgriGuard workflow: farm profile, field context, demonstration analysis, and grounded advisory" width="100%">
</p>

The main request path is:

1. **Describe a farm** — create a farm profile with a location and primary crop.
2. **Gather context** — resolve location and request external environmental data.
3. **Explore analysis** — submit soil values or a leaf image through the demonstration endpoints.
4. **Generate an advisory** — retrieve relevant passages from the local corpus, combine them with available context, and return citations and limitations.

### Architecture

```mermaid
flowchart TB
    Browser["React 19 + TypeScript UI"]
    Edge["Vite proxy / Nginx reverse proxy"]
    API["FastAPI · /api/v1"]
    DB[("PostgreSQL 16")]
    Providers["External context providers"]
    Soil["Synthetic-data XGBoost"]
    Leaf["Deterministic leaf-image demo"]
    RAG["ChromaDB retrieval"]
    Corpus["8 Markdown demo documents"]
    LLM["Local deterministic provider<br/>Optional IBM watsonx.ai / Granite"]

    Browser --> Edge --> API
    API <--> DB
    API <--> Providers
    API --> Soil
    API --> Leaf
    API --> RAG
    Corpus --> RAG
    RAG --> LLM
    Providers --> LLM
```

**Runtime boundaries:** PostgreSQL stores relational application data. ChromaDB stores a rebuildable local retrieval index. The Compose stack contains three services—PostgreSQL, FastAPI and an Nginx-served frontend. There is no Redis, MinIO or pgvector service in the current deployment.

## Technology

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, TypeScript 6, Vite 8, React Router 7, Tailwind CSS 4, Axios, i18next |
| **Backend** | Python 3.12, FastAPI, Uvicorn, Pydantic Settings, SQLModel |
| **Persistence** | PostgreSQL 16; local persistent ChromaDB index |
| **ML / retrieval** | XGBoost, NumPy, Pillow, sentence-transformers, ChromaDB |
| **External context** | Nominatim, Open-Meteo, NASA POWER, OpenAQ, OpenTopoData, GBIF and an agriculture-news provider |
| **Quality / runtime** | Docker Compose, Nginx, Ruff, Biome, Pytest, Playwright, GitHub Actions, Gitleaks, Trivy |

## Get started

### Requirements

- Git
- Docker Engine
- Docker Compose plugin

### Run the complete application

```bash
git clone https://github.com/tejaswin-amara/AgriGuard-AI.git
cd AgriGuard-AI

cp .env.example .env
docker compose up --build
```

When the services are ready, open:

| Service | Address |
| --- | --- |
| **Web application** | [http://localhost](http://localhost) |
| **Swagger UI** | [http://localhost:8000/docs](http://localhost:8000/docs) |
| **OpenAPI schema** | [http://localhost:8000/api/v1/openapi.json](http://localhost:8000/api/v1/openapi.json) |
| **Health endpoint** | [http://localhost:8000/api/v1/health](http://localhost:8000/api/v1/health) |
| **PostgreSQL** | `localhost:5432` |

The Compose database credentials are development defaults. Change them and use an appropriate secret-management process before exposing the stack to other users.

### Build the local advisory index

The ChromaDB index is derived from the eight Markdown documents in `rag/corpus/`; it is generated locally rather than committed as a binary artifact.

```bash
docker compose exec backend python /app/rag/ingestion/ingest.py
```

The first ingestion may download the `all-MiniLM-L6-v2` embedding model. Re-run ingestion when the corpus changes.

### Optional IBM watsonx.ai / Granite provider

The deterministic local provider works without cloud credentials. To enable the IBM provider, configure the following values in the root `.env` file and restart the backend:

```dotenv
WATSONX_API_KEY=
WATSONX_PROJECT_ID=
WATSONX_URL=https://us-south.ml.cloud.ibm.com
GRANITE_MODEL_ID=ibm/granite-4-h-small
```

Never commit real credentials. Provider initialization or generation failures may fall back to the local deterministic provider.

## Local development

Docker can run PostgreSQL while the API and frontend run directly on your machine.

### 1. Start the database

```bash
cp .env.example .env
docker compose up -d db
```

### 2. Start the API

From the repository root:

```bash
python -m venv .venv
# Activate .venv, then:
python -m pip install -r backend/requirements.txt
python -m uvicorn app.main:app --app-dir backend --reload --port 8000
```

### 3. Start the frontend

In another terminal:

```bash
cd frontend
npm ci
npm run dev
```

Vite serves the frontend at [http://localhost:5173](http://localhost:5173) and proxies `/api/v1` requests to the local FastAPI server on port `8000`.

## API surface

The API prefix is `/api/v1`. Swagger UI at `/docs` is the live, authoritative API reference.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/v1/health` | Application and provider health |
| `GET` | `/api/v1/ready` | Database connectivity and RAG index readiness (`/ready` also exposed) |
| `GET`, `POST` | `/api/v1/farms` | List and create farm profiles |
| `GET` | `/api/v1/advisories`, `/api/v1/advisories/{id}` | List and inspect advisory history |
| `GET` | `/api/v1/farms/{farm_id}` | Retrieve a farm |
| `GET` | `/api/v1/farms/{farm_id}/context` | Aggregate farm context |
| `POST` | `/api/v1/location/geocode` | Resolve a location query |
| `GET` | `/api/v1/weather`, `/api/v1/climate` | Weather and historical climate |
| `GET` | `/api/v1/environment/air-quality`, `/api/v1/environment/elevation` | Environmental observations |
| `POST` | `/api/v1/soil/advise` | Soil-category demonstration inference |
| `POST` | `/api/v1/disease/analyze` | Validate image and return demo inference |
| `POST` | `/api/v1/advisory/generate` | Generate a retrieval-grounded advisory |
| `GET` | `/api/v1/providers/health` | Provider health details |
| `GET` | `/api/v1/news`, `/api/v1/biodiversity` | Agriculture news and biodiversity context |

## Models, data and provenance

| Component | Current implementation | What the output does *not* mean |
| --- | --- | --- |
| **Soil model** | XGBoost trained on 1,000 synthetic samples; inputs are nitrogen, phosphorus, potassium, pH and moisture. | Not a validated soil test, fertilizer prescription or calibrated field probability. |
| **Disease model** | Pillow validates image readability; active inference returns a deterministic `Leaf Blight` demo label with a fixed confidence value. | Not image classification, disease diagnosis or treatment guidance. |
| **Advisory retrieval** | Eight Markdown documents, one chunk per document, ChromaDB and `all-MiniLM-L6-v2` embeddings. | Not a comprehensive or peer-reviewed agricultural evidence base. |
| **Text generation** | Local deterministic provider by default; optional IBM watsonx.ai / Granite. | Provider output still requires human and domain review. |
| **Environmental context** | External provider responses with status/freshness metadata and some deterministic fallback values. | A fallback value is not a live observation. |

Generated artifacts are intentionally reproducible and excluded from Git:

- Soil model: `python models/soil/train.py` writes `models/soil/soil_model_synthetic.json`; `PYTHONPATH=. python models/soil/evaluate.py` runs the synthetic benchmark.
- Retrieval index: `python rag/ingestion/ingest.py` writes `rag/vector_db/`.

Read [DATA_AND_MODELS.md](DATA_AND_MODELS.md) before interpreting model outputs or adding datasets.

## Honest limitations

This repository is a development prototype. The following constraints matter:

- **No field validation:** soil training labels are heuristic labels over synthetic data. No representative lab/field benchmark or calibration is provided.
- **Unvalidated disease inference:** uploaded images are validated and default to deterministic demo output (`HF_API_TOKEN=`); setting `HF_API_TOKEN` enables opt-in Hugging Face inference (`wambugu71/crop_leaf_diseases_vit`), which is not field-validated (`is_field_validated: false`).
- **Small advisory corpus:** the retrieval layer currently indexes eight Markdown demo documents.
- **Variable provider freshness:** upstream services can time out or fail; selected providers use mock fallbacks. Check provider and freshness metadata.
- **Opt-in API key only (no user RBAC):** set `API_KEY` (sent via `X-API-Key`) to protect `/api/v1/*` routes; it defaults to empty for local development and does not provide multi-user accounts or role-based authorization.
- **No durable image object storage:** the disease route records an image key, but does not persist uploaded image bytes to object storage.
- **Prototype deployment only:** production TLS, secret rotation, backups, distributed rate limiting, and centralized log aggregation are not configured.

These limitations are part of the current implementation, not optional caveats. Do not present the project as production-ready or its outputs as validated agronomic advice.

## Repository map

```text
.
├── backend/                  # FastAPI routes, services, providers, models and tests
├── frontend/                 # React app, pages, API client, tests and Nginx config
├── models/
│   ├── disease/              # Image-validation demo inference
│   └── soil/                 # Synthetic soil training and inference
├── rag/
│   ├── corpus/               # Eight Markdown advisory demo documents
│   ├── ingestion/            # ChromaDB index builder
│   └── retrieval/             # Advisory retrieval
├── docs/
│   ├── assets/               # README illustrations
│   ├── architecture/         # Architecture decisions and diagrams
│   ├── dataset-card/         # Dataset documentation
│   ├── demo/                 # Demonstration walkthrough
│   ├── model-card/           # Model limitations and provenance
│   └── runbooks/             # Operational procedures
├── deploy/cloudflare/        # Workers Static Assets + /api/* X-API-Key proxy blueprint
├── docker-compose.yml
├── docker-compose.prod.yml   # Production overlay (Alembic gate + rate limiting)
├── DATA_AND_MODELS.md
├── TECHNICAL-ARCHITECTURE.md
└── README.md
```

## Deployment & MVP Checklist

### Fresh-boot runbook (Docker Compose)

1. **Configure environment and start the stack:**
   ```bash
   cp .env.example .env
   docker compose up --build -d
   ```
2. **Apply Alembic migrations** (optional — container lifespan runs `SQLModel.metadata.create_all`, while Alembic schema parity is verified in CI):
   ```bash
   docker compose exec backend alembic upgrade head
   ```
3. **Seed the local ChromaDB advisory index** (8 Markdown docs in `rag/corpus/`, idempotent `upsert`):
   ```bash
   docker compose exec backend python /app/rag/ingestion/ingest.py
   ```
4. **Generate and benchmark the synthetic soil model** (optional; inference uses a deterministic demo fallback if absent):
   ```bash
   docker compose exec backend python /app/models/soil/train.py
   docker compose exec backend env PYTHONPATH=/app python /app/models/soil/evaluate.py
   ```
5. **Verify health endpoints** (unauthenticated even when `API_KEY` is set):
   ```bash
   curl -fsS http://localhost:8000/health
   curl -fsS http://localhost:8000/api/v1/health
   curl -fsS http://localhost:8000/api/v1/ready
   ```

6. **Production migration gate (`AUTO_CREATE_TABLES=false`):** Set `AUTO_CREATE_TABLES=false` in exposed deployments and run `alembic upgrade head` before starting `uvicorn` (or use `docker compose -f docker-compose.yml -f docker-compose.prod.yml up --build -d`):
   ```bash
   alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port 8000
   ```

> **Optional cloud & security toggles:**
> - **`API_KEY` & `RATE_LIMIT_PER_MINUTE`:** Leave `API_KEY=` empty and `RATE_LIMIT_PER_MINUTE=0` for local/Docker SPA usage (`frontend/src/services/api.ts` does not embed static secrets). In exposed deployments, set `API_KEY` (sent via `X-API-Key` from server-to-server callers or an authenticated proxy) and `RATE_LIMIT_PER_MINUTE=60` (sliding-window `429` + `Retry-After` on `/api/v1/*`, exempting `/health` and `/api/v1/health`).
> - **`HF_API_TOKEN` & `HF_DISEASE_MODEL_ID`:** Leave `HF_API_TOKEN=` empty for the deterministic local Pillow demo. Set `HF_API_TOKEN` to enable opt-in crop-disease classification via `https://router.huggingface.co/hf-inference/models/<HF_DISEASE_MODEL_ID>` (default `wambugu71/crop_leaf_diseases_vit`, MIT; falls back cleanly to demo mode on timeout/`503`).

### Cloud MVP deployment blueprint (reference)

For a lightweight Cloud MVP deployment without committing cloud secrets:

- **Database:** Managed PostgreSQL (e.g., Supabase Postgres) initialized with `AUTO_CREATE_TABLES=false` and `alembic upgrade head`.
- **Backend:** FastAPI container (`backend/Dockerfile`, non-root `appuser`) hosted on a container runtime with `API_KEY`, `RATE_LIMIT_PER_MINUTE=60`, and optional `HF_API_TOKEN` / `WATSONX_*` injected via secrets.
- **Frontend & API Proxy:** Reference blueprint in `deploy/cloudflare/` (`wrangler.jsonc`, `worker.ts`, `README.md`) deploying the Vite SPA on **Cloudflare Workers Static Assets** (`not_found_handling: "single-page-application"`, `run_worker_first: ["/api/*"]`) while injecting `X-API-Key` server-side.

### MVP vs. Production checklist

| Area | Works today (Local / Docker MVP) | Required for public cloud production |
| --- | --- | --- |
| **Core API & DB** | FastAPI `/api/v1/*`, PostgreSQL 16, Alembic schema parity, Docker Compose healthchecks | Managed PostgreSQL with automated backups, non-default credentials, and startup migration gate |
| **Security & Containers** | Opt-in `X-API-Key` (`hmac.compare_digest`), configurable per-IP rate limiting (`RATE_LIMIT_PER_MINUTE`), `X-Request-ID` structured JSON logging, `AUTO_CREATE_TABLES` toggle, FastAPI + Nginx security headers, strict CORS, non-root `appuser` | TLS termination, multi-user auth/RBAC, Redis-backed distributed rate limiting, secret manager (e.g., Vault/Infisical) |
| **ML & RAG** | Synthetic XGBoost soil model + `evaluate.py` benchmark, opt-in HF ViT / demo leaf inference, 8-doc ChromaDB RAG on persistent `rag_data` volume | Field-validated disease/soil weights, external managed vector service, peer-reviewed corpus |
| **Storage & Ops** | In-process provider cache, image metadata key recorded in DB | Durable object storage for uploaded images, Redis shared cache, centralized logs/metrics |
| **Quality Gates** | `59` backend `pytest` tests, `12` Playwright E2E tests, Ruff, Biome, Gitleaks, Trivy | Staging soak tests, SLO alerting, and incident runbook drills |

## Quality checks

Run from the repository root unless noted.

### Backend

```bash
ruff check .
ruff format --check .

cd backend
DATABASE_URL=sqlite:///./test.db PYTHONPATH=. python -m pytest tests/ -v
```

### Frontend

```bash
cd frontend
npm ci
npx biome ci .
npm run build
npx playwright install chromium
npx playwright test
```

The frontend package does not define an `npm test` script; Playwright is invoked directly. GitHub Actions is the source of truth for the latest CI and container-scan status.

## Documentation

- [Technical architecture](TECHNICAL-ARCHITECTURE.md)
- [Data and model artifact policy](DATA_AND_MODELS.md)
- [Agent instructions](AGENTS.md)
- [Demo walkthrough](docs/demo/DEMO.md)
- [Dataset card](docs/dataset-card/DATASET_CARD.md)
- [Disease model card](docs/model-card/DISEASE_MODEL_CARD.md)
- [Soil model card](docs/model-card/SOIL_MODEL_CARD.md)
- [Architecture decisions](docs/architecture/)
- [Container topology](docs/architecture/container.md)
- [Deployment notes](docs/architecture/deployment.md)
- [Operational runbooks](docs/runbooks/)
- [Contributing](CONTRIBUTING.md)
- [Security policy](SECURITY.md)
- [License](LICENSE)

<details>
  <summary><strong>README authoring, design and Markdown references</strong></summary>

  These references informed the information hierarchy, audience-first structure, visual treatment, diagrams, badges and Markdown quality checks.

  **README authoring skills**
  - [README Optimization](https://github.com/samber/developer-relations-skills/tree/main/readme-optimization)
  - [GitHub Create README](https://github.com/github/awesome-copilot/tree/main/skills/create-readme)
  - [README Blueprint Generator](https://github.com/github/awesome-copilot/tree/main/skills/readme-blueprint-generator)
  - [Crafting Effective READMEs](https://github.com/softaworks/agent-toolkit/tree/main/skills/crafting-effective-readmes)
  - [GitHub README Authoring](https://github.com/yunusemrejr/pocketharness/tree/main/skills/github-readme-authoring)

  **Visual design and presentation**
  - [Awesome README](https://github.com/matiassingers/awesome-readme)
  - [Best README Template](https://github.com/othneildrew/Best-README-Template)
  - [Shields.io](https://shields.io/)
  - [Simple Icons](https://github.com/simple-icons/simple-icons)
  - [Mermaid](https://github.com/mermaid-js/mermaid)
  - [Carbon](https://carbon.now.sh/)

  **Markdown quality and specification**
  - [Markdownlint](https://github.com/DavidAnson/markdownlint)
  - [Markdown Cheatsheet](https://github.com/adam-p/markdown-here/wiki/Markdown-Cheatsheet)
  - [GitHub Flavored Markdown](https://github.github.com/gfm/)

</details>

---

<p align="center">
  <sub>Built as an engineering prototype. Explore the code, inspect the provenance, question the outputs.</sub><br>
  <a href="https://github.com/tejaswin-amara/AgriGuard-AI">AgriGuard AI on GitHub</a>
</p>
