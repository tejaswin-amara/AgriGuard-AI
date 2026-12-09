<div align="center">

# AgriGuard AI

### Context-aware agricultural decision support

**One workspace for farm context, environmental signals, soil inputs and evidence-grounded advisory workflows.**

<p>
  <a href="https://github.com/tejaswin-amara/AgriGuard-AI/actions/workflows/ci.yml">
    <img src="https://img.shields.io/github/actions/workflow/status/tejaswin-amara/AgriGuard-AI/ci.yml?branch=main&label=CI&logo=githubactions" alt="CI status">
  </a>
  <a href="https://github.com/tejaswin-amara/AgriGuard-AI/actions/workflows/docker-build.yml">
    <img src="https://img.shields.io/github/actions/workflow/status/tejaswin-amara/AgriGuard-AI/docker-build.yml?branch=main&label=Docker%20build&logo=docker" alt="Docker build status">
  </a>
  <img src="https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white" alt="Python 3.12">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=20232A" alt="React 19">
  <img src="https://img.shields.io/badge/FastAPI-0.165%2B-009688?logo=fastapi&logoColor=white" alt="FastAPI">
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white" alt="TypeScript 6">
  <a href="LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="MIT License">
  </a>
</p>

[Quick start](#quick-start) · [Architecture](#architecture) · [API](#api-surface) · [Responsible use](#prototype-boundaries)

</div>

> [!WARNING]
> **Prototype only — not a field-validated agricultural product.** The disease workflow returns a fixed demonstration result, the soil classifier is trained on synthetic heuristic data, and the advisory knowledge base contains three sample documents. Outputs are not diagnoses, calibrated risk probabilities, fertilizer prescriptions or treatment instructions.

## What AgriGuard does

AgriGuard AI is a full-stack prototype for bringing farm-specific context into a single decision-support interface. A user creates a farm, enriches it with environmental information, explores soil and crop-image workflows, and can request an advisory that is grounded in retrieved reference material.

The project emphasizes **traceability over false certainty**. Provider attribution, data freshness, model provenance, explanatory risk signals and advisory citations are represented in the application so that users can see where an output came from—and what it cannot establish.

### The workflow

| 1 · Capture | 2 · Enrich | 3 · Review |
|---|---|---|
| Farm location, crop, soil readings and a leaf image | Weather, historical climate, environmental context and external-provider status | Soil and image workflows, qualitative risk signals, retrieved citations and advisory history |

### Application pages

| Route | Workspace |
|---|---|
| <code>/</code> | Farm intelligence dashboard |
| <code>/farm</code> | Farm setup and location |
| <code>/soil</code> | Soil-input analysis |
| <code>/disease</code> | Crop leaf-image demonstration |
| <code>/insights</code> | Environmental and risk insights |
| <code>/history</code> | Saved advisory history |
| <code>/responsible-ai</code> | Model, data and responsible-use disclosures |
| <code>/about</code> | Project information |

## Capabilities

| Area | What is implemented |
|---|---|
| **Farm context** | Create and retrieve farm records, resolve locations, and assemble farm-specific context. |
| **Environmental signals** | Collect weather, forecast, historical climate, air-quality, elevation and biodiversity information through provider adapters. |
| **Soil workflow** | Accept nitrogen, phosphorus, potassium, pH and moisture inputs and run the prototype XGBoost classification path. |
| **Crop-image workflow** | Validate JPEG, PNG or WebP uploads and exercise the disease-analysis API and interface. |
| **Qualitative risk** | Explain fungal-pressure, water-stress and heat-stress indicators from available weather and climate context. |
| **Grounded advisory** | Retrieve passages from the local ChromaDB corpus, attach citations and use a local or optional IBM Granite text provider. |
| **Traceability** | Surface provider health, provenance, freshness, model mode and known limitations alongside supported outputs. |

## Architecture

The frontend talks to a versioned FastAPI API. The API coordinates farm and provider services, persistence, the soil and disease workflows, the risk engine, and the retrieval-backed advisory layer.

~~~mermaid
flowchart TD
    USER["Farmer / evaluator"] --> UI["React 19 + TypeScript"]
    UI -->|"/api/v1"| API["FastAPI · Python 3.12"]

    API --> FARM["Farm & location context"]
    API --> ENV["Weather, climate & environment"]
    API --> SOIL["Soil analysis"]
    API --> DISEASE["Crop-image workflow"]
    API --> RISK["Qualitative risk engine"]
    API --> RAG["Advisory service"]
    API --> DB[("PostgreSQL")]

    FARM --> GEO["Nominatim / OpenStreetMap"]
    ENV --> PROVIDERS["Open-Meteo · NASA POWER<br/>OpenAQ · Open Topo Data · GBIF"]

    SOIL --> XGB["XGBoost<br/>synthetic training data"]
    DISEASE --> DEMO["Deterministic demo inference"]

    RAG --> CHROMA[("ChromaDB")]
    RAG --> EMB["Sentence Transformers<br/>all-MiniLM-L6-v2"]
    RAG --> LLM["Local deterministic provider<br/>or IBM watsonx.ai / Granite"]
~~~

### External context providers

| Provider | Data used by the application |
|---|---|
| [Open-Meteo](https://open-meteo.com/) | Current weather and forecast context |
| [NASA POWER](https://power.larc.nasa.gov/) | Historical climate context |
| [Nominatim](https://nominatim.org/) | Location search and geocoding |
| [OpenAQ](https://openaq.org/) | Air-quality observations |
| [Open Topo Data](https://www.opentopodata.org/) | Elevation |
| [GBIF](https://www.gbif.org/) | Biodiversity observations |
| Built-in curated news provider | Static demonstration articles; this is not a live news aggregation feed |

Provider adapters include health and freshness metadata. Some provider failures can result in mock weather or climate values marked as stale; do not treat every returned value as a live observation.

### Technology

| Layer | Technologies |
|---|---|
| Frontend | React 19, TypeScript 6, Vite 8, React Router 7, Tailwind CSS 4, Axios, i18next |
| API | Python 3.12, FastAPI, Uvicorn, Pydantic Settings |
| Persistence | PostgreSQL 16, SQLModel, psycopg |
| Soil workflow | XGBoost, NumPy |
| Image validation | Pillow |
| Retrieval | ChromaDB, Sentence Transformers |
| Text generation | Local deterministic provider; optional IBM watsonx.ai / Granite |
| Quality and security | Pytest, Ruff, Biome, Playwright, Gitleaks, Trivy |
| Runtime | Docker, Docker Compose, Nginx, GitHub Actions |

## Quick start

### Option A — Run the complete stack with Docker

**Prerequisites:** Docker Engine and the Docker Compose plugin.

~~~bash
git clone https://github.com/tejaswin-amara/AgriGuard-AI.git
cd AgriGuard-AI

cp .env.example .env
docker compose up --build -d
~~~

To initialize the local retrieval corpus and generate the optional soil-model artifact, run these commands inside the backend container:

~~~bash
docker compose exec backend python /app/rag/ingestion/ingest.py
docker compose exec backend python /app/models/soil/train.py
~~~

The ingestion step indexes the three Markdown examples in <code>rag/corpus/</code>. The training step creates <code>models/soil/soil_model_synthetic.json</code>. These generated files live in the backend container filesystem; rerun the commands after recreating the container unless you add persistent mounts.

Open the application:

| Service | URL |
|---|---|
| Web application | [http://localhost](http://localhost) |
| FastAPI Swagger UI | [http://localhost:8000/docs](http://localhost:8000/docs) |
| OpenAPI schema | [http://localhost:8000/api/v1/openapi.json](http://localhost:8000/api/v1/openapi.json) |
| Health endpoint | [http://localhost:8000/api/v1/health](http://localhost:8000/api/v1/health) |

The Docker frontend uses Nginx to forward <code>/api/v1/</code> requests to the backend service.

### Option B — Run frontend and backend separately

**Prerequisites:** Python 3.12 and Node.js 22 or later.

First, prepare the backend environment and local demo data from the repository root:

~~~bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt

python rag/ingestion/ingest.py
python models/soil/train.py
~~~

Start the API:

~~~bash
cd backend
DATABASE_URL=sqlite:///./dev.db PYTHONPATH=. uvicorn app.main:app --reload --port 8000
~~~

In a second terminal, start the frontend:

~~~bash
cd frontend
npm ci
npm run dev
~~~

Vite serves the UI on its development URL (normally <code>http://localhost:5173</code>) and proxies <code>/api/v1</code> to <code>http://localhost:8000</code>.

For a Windows PowerShell backend session, set the environment variables before starting Uvicorn:

~~~powershell
$env:DATABASE_URL = "sqlite:///./dev.db"
$env:PYTHONPATH = "."
python -m uvicorn app.main:app --reload --port 8000
~~~

## Configuration

Copy <code>.env.example</code> to <code>.env</code> for Docker Compose. The Compose file supplies the local PostgreSQL connection to the backend.

| Variable | Purpose |
|---|---|
| <code>DATABASE_URL</code> | SQLModel database connection. Compose overrides this with its internal PostgreSQL service address. |
| <code>WATSONX_API_KEY</code> | Optional IBM watsonx.ai API key. |
| <code>WATSONX_PROJECT_ID</code> | Optional IBM watsonx.ai project ID. |
| <code>WATSONX_URL</code> | watsonx.ai service endpoint; defaults to the US South endpoint in the example configuration. |
| <code>GRANITE_MODEL_ID</code> | Optional Granite model identifier; the application has a default model ID. |

IBM Granite is selected only when both <code>WATSONX_API_KEY</code> and <code>WATSONX_PROJECT_ID</code> are configured. Without them—or if the provider cannot initialize or generate—the application falls back to its local deterministic provider.

Keep credentials in an untracked local <code>.env</code> file or a secret manager. Never commit API keys, database passwords or access tokens.

## API surface

All application endpoints are mounted under <code>/api/v1</code>.

| Resource | Endpoint family |
|---|---|
| Health | <code>/health</code> |
| Farms and context | <code>/farms</code>, <code>/farms/{farm_id}/context</code> |
| Location | <code>/location/*</code> |
| Weather and climate | <code>/weather</code>, <code>/climate</code> |
| Environment | <code>/environment/*</code>, <code>/biodiversity</code> |
| Provider status and news | <code>/providers/*</code>, <code>/news</code> |
| Soil and disease | <code>/soil/advise</code>, <code>/disease/analyze</code> |
| Advisory and history | <code>/advisory/generate</code>, <code>/advisories</code> |

Use Swagger UI at <code>http://localhost:8000/docs</code> for request schemas, response models and interactive API exploration.

## Quality checks

The GitHub Actions workflows run backend checks, frontend checks, repository security scans, and Docker build/image scanning.

### Backend

~~~bash
cd backend
ruff check .
ruff format --check .
DATABASE_URL=sqlite:///./test.db PYTHONPATH=. pytest tests/ -v
~~~

### Frontend

~~~bash
cd frontend
npm ci
npx biome ci .
npm run build
npx playwright install --with-deps chromium
npx playwright test
~~~

### Pre-commit hooks

~~~bash
pip install pre-commit
pre-commit install
pre-commit run --all-files
~~~

The frontend build runs TypeScript project compilation followed by the Vite production build. Playwright E2E tests target Chromium.

## Prototype boundaries

The implementation deliberately distinguishes executable software workflows from validated agricultural intelligence.

| Component | Current implementation | Interpretation |
|---|---|---|
| **Disease inference** | Validates the uploaded image, then returns a fixed <code>Leaf Blight</code> result with a fixed <code>0.85</code> demonstration confidence value. No trained weights are loaded. | Not image-based diagnosis; the confidence field is not a calibrated probability. |
| **Soil classifier** | XGBoost is trained on 1,000 synthetic samples generated with heuristic labels. The artifact is generated locally as <code>soil_model_synthetic.json</code>. | Not laboratory-grounded or field-validated. Model probabilities are not agronomic certainty. |
| **Missing soil artifact** | The inference path returns a deterministic fallback category when the generated model file is absent. | The fallback is not a model prediction. |
| **RAG knowledge base** | Three local Markdown documents are embedded and stored in ChromaDB; advisory retrieval requests up to three passages. | A small demonstration corpus, not a comprehensive or independently validated agronomy library. |
| **Text generation** | Local deterministic provider by default; optional IBM Granite integration. | Generated text remains subject to evidence quality and human review. |
| **Risk indicators** | Rule-based thresholds derive fungal-pressure, water-stress and heat-stress levels. | Qualitative signals, not calibrated risk probabilities or yield forecasts. |
| **News** | A small curated list is returned by a built-in provider. | Static demonstration content, not a live news feed. |
| **External data** | Provider adapters can use live sources and may fall back to marked stale/mock weather or climate data. | Check each result's provenance and freshness before interpreting it. |

### Deployment and security status

Docker Compose is the repository's local deployment path. The repository does **not** currently include a Cloudflare Workers/Pages configuration or a Render Blueprint/service definition. No hosted production environment is described by this project README.

The application is also not production-hardened: authentication and authorization, rate limiting, production secret management, backup/recovery operations and centralized observability are not implemented. A production deployment would require those controls, persistent storage for generated retrieval/model artifacts, managed database operations, TLS and a verified frontend/API routing setup.

**Do not use AgriGuard AI as the sole basis for fertilizer, pesticide, fungicide, crop-treatment or other farm-management decisions.** Verify measurements and seek qualified local agronomic or agricultural-extension advice.

## Repository map

~~~text
AgriGuard-AI/
├── backend/
│   ├── app/
│   │   ├── api/routes/          # Versioned FastAPI endpoints
│   │   ├── core/                # Settings and application configuration
│   │   ├── db/                  # SQLModel engine and sessions
│   │   ├── models/              # Database entities
│   │   ├── schemas/             # API contracts
│   │   └── services/
│   │       └── external/        # Provider adapters, cache and registry
│   ├── alembic/                 # Migration scaffolding
│   └── tests/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── types/
│   └── tests/e2e/
├── models/
│   ├── disease/                 # Image inference demonstration
│   └── soil/                    # Synthetic soil training and inference
├── rag/
│   ├── corpus/                  # Three sample advisory documents
│   ├── ingestion/               # ChromaDB ingestion
│   └── retrieval/               # Semantic retrieval
├── docs/
│   ├── architecture/
│   ├── dataset-card/
│   ├── demo/
│   ├── model-card/
│   └── runbooks/
├── .github/workflows/           # CI and Docker build/scan
├── docker-compose.yml
├── .env.example
└── README.md
~~~

## Documentation

| Guide | What it covers |
|---|---|
| [Dataset card](docs/dataset-card/DATASET_CARD.md) | Current demo and synthetic data boundaries |
| [Disease model card](docs/model-card/DISEASE_MODEL_CARD.md) | Disease workflow purpose, fixed demo output and limitations |
| [External-provider ADR](docs/architecture/adr/0001-external-provider-architecture.md) | Provider adapter design |
| [Farm-context ADR](docs/architecture/adr/0002-farm-context-orchestration.md) | Farm context orchestration |
| [Risk and provenance ADR](docs/architecture/adr/0003-risk-engine-and-data-provenance.md) | Qualitative risk and data provenance decisions |
| [Security policy](SECURITY.md) | Vulnerability reporting and current security gaps |
| [Contributing guide](CONTRIBUTING.md) | Development workflow and pull-request expectations |
| [Changelog](CHANGELOG.md) | Recorded project changes |

## Contributing

Contributions are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md), keep implementation claims aligned with source code, and include tests and documentation updates when behavior changes.

Use the [issue tracker](https://github.com/tejaswin-amara/AgriGuard-AI/issues) for bugs and feature proposals.

## License

Released under the [MIT License](LICENSE).

---

<div align="center">

**AgriGuard AI** · Context first. Evidence visible. Limitations explicit.

[Back to top](#agriguard-ai)

</div>
