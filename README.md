# AgriGuard AI

**A context-aware agricultural decision-support prototype** that brings farm profiles, environmental context, soil analysis, crop-disease demonstrations, and evidence-grounded advisory generation into one web workspace.

<p align="center">
  <a href="https://github.com/tejaswin-amara/AgriGuard-AI/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/tejaswin-amara/AgriGuard-AI/ci.yml?branch=main&label=CI" alt="CI status"></a>
  <a href="https://github.com/tejaswin-amara/AgriGuard-AI/actions/workflows/docker-build.yml"><img src="https://img.shields.io/github/actions/workflow/status/tejaswin-amara/AgriGuard-AI/docker-build.yml?branch=main&label=Docker" alt="Docker workflow status"></a>
  <img src="https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white" alt="Python 3.12">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React 19">
  <img src="https://img.shields.io/badge/FastAPI-API-009688?logo=fastapi&logoColor=white" alt="FastAPI">
  <img src="https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL 16">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/tejaswin-amara/AgriGuard-AI" alt="License"></a>
</p>

> [!IMPORTANT]
> **Prototype, not an agronomic diagnostic system.** Disease inference is deterministic demo logic, soil-model training uses synthetic rule-generated data, and the RAG corpus contains three demonstration documents. Outputs are not field-validated and must not be used as the sole basis for crop treatment, chemical application, or other farm decisions.

[Quick start](#quick-start) · [Features](#what-it-does) · [Architecture](#architecture) · [API](#api-overview) · [Limitations](#known-limitations) · [Documentation](#documentation)

## What it does

- **Farm profiles and context** — stores farm details and combines geocoding, weather, historical climate, air quality, elevation, biodiversity, and agricultural news.
- **Soil analysis** — runs an XGBoost classifier trained on synthetic, heuristic-generated soil samples and returns provenance and limitations with the result.
- **Disease demonstration** — validates uploaded leaf images and returns deterministic demo output; it does not run a trained disease classifier.
- **Grounded advisories** — retrieves passages from a small local Markdown corpus using ChromaDB and sentence-transformer embeddings. IBM watsonx.ai / Granite is optional; a deterministic local provider is used by default.
- **Advisory and farm workspace** — React views for dashboard, farm setup, soil, disease, insights, advisory history, responsible AI, and project information.

## Technology

| Layer | Stack |
| --- | --- |
| Frontend | React 19, TypeScript 6, Vite 8, React Router 7, Tailwind CSS 4, Axios, i18next |
| API | Python 3.12, FastAPI, Uvicorn, Pydantic Settings, SQLModel |
| Data | PostgreSQL 16; ChromaDB persistent local vector index |
| ML / retrieval | XGBoost, NumPy, sentence-transformers, ChromaDB |
| External context | Nominatim, Open-Meteo, NASA POWER, OpenAQ, OpenTopoData, GBIF |
| Engineering | Docker Compose, Nginx, Ruff, Biome, Pytest, Playwright, GitHub Actions, Gitleaks, Trivy |

## Quick start

### Requirements

- Docker Engine with the Docker Compose plugin
- Git

### Run the full stack

```bash
git clone https://github.com/tejaswin-amara/AgriGuard-AI.git
cd AgriGuard-AI
cp .env.example .env
docker compose up --build
```

The Compose stack starts PostgreSQL, the FastAPI backend, and the Nginx-served frontend.

| Service | URL |
| --- | --- |
| Web application | http://localhost |
| FastAPI / Swagger UI | http://localhost:8000/docs |
| OpenAPI schema | http://localhost:8000/api/v1/openapi.json |
| Health endpoint | http://localhost:8000/api/v1/health |
| PostgreSQL | localhost:5432 |

The Compose database credentials are development defaults. Replace them and configure proper secret handling before any shared or production deployment.

### Build the local RAG index

The vector index is generated from the three Markdown files in `rag/corpus/`; it is not committed as a binary artifact. After the backend container is running, build it with:

```bash
docker compose exec backend python /app/rag/ingestion/ingest.py
```

The first run may download the `all-MiniLM-L6-v2` embedding model. Re-run ingestion after changing the corpus.

### Optional IBM watsonx.ai configuration

The local deterministic provider works without cloud credentials. To enable the IBM Granite provider, add these values to the root `.env` file and restart the backend:

```dotenv
WATSONX_API_KEY=
WATSONX_PROJECT_ID=
WATSONX_URL=https://us-south.ml.cloud.ibm.com
GRANITE_MODEL_ID=ibm/granite-4-h-small
```

Do not commit real credentials.

## Local development

Docker Compose can provide the database while you run the API and frontend separately.

```bash
# From the repository root
cp .env.example .env
docker compose up -d db

python -m venv .venv
# Activate the virtual environment, then:
python -m pip install -r backend/requirements.txt
python -m uvicorn app.main:app --app-dir backend --reload --port 8000
```

In a second terminal:

```bash
cd frontend
npm ci
npm run dev
```

Vite serves the frontend at http://localhost:5173 and proxies `/api/v1` requests to the local API on port 8000. The root `.env` file is read by the backend when it is started from the repository root.

## Architecture

```mermaid
flowchart TB
    Browser["React 19 + Vite frontend"]
    Proxy["Vite dev proxy / Nginx reverse proxy"]
    API["FastAPI application"]
    Context["Farm context and external providers"]
    Models["Soil XGBoost demo and disease demo"]
    RAG["ChromaDB retrieval + advisory provider"]
    DB[("PostgreSQL 16")]
    Index[("Local ChromaDB index")]

    Browser --> Proxy --> API
    API --> Context
    API --> Models
    API --> RAG
    API <--> DB
    RAG <--> Index
```

- **Frontend:** `frontend/src/App.tsx` defines the application routes; API requests use the relative `/api/v1` base path.
- **Backend:** `backend/app/main.py` mounts the API routers and initializes SQLModel tables at application startup.
- **Farm context:** provider adapters are orchestrated concurrently and cached in-process. Weather and climate can fall back to deterministic mock values when providers are unavailable; freshness metadata distinguishes these cases.
- **Persistence:** PostgreSQL stores farm profiles and analysis/advisory records. ChromaDB stores the derived local retrieval index under `rag/vector_db/`.
- **Container routing:** the frontend Nginx configuration forwards `/api/v1/` to the backend container.

## API overview

The API is versioned under `/api/v1`. Interactive, authoritative endpoint documentation is available at `/docs` while the backend is running.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/v1/health` | Application and provider health |
| `GET`, `POST` | `/api/v1/farms` | List and create farms |
| `GET` | `/api/v1/farms/{farm_id}` | Retrieve a farm |
| `GET` | `/api/v1/farms/{farm_id}/context` | Retrieve aggregated farm context |
| `POST` | `/api/v1/soil/advise` | Run soil-category demo inference |
| `POST` | `/api/v1/disease/analyze` | Validate an image and run disease demo inference |
| `POST` | `/api/v1/advisory/generate` | Generate an evidence-grounded advisory |
| `GET` | `/api/v1/weather`, `/api/v1/climate` | Retrieve weather and climate context |
| `GET` | `/api/v1/environment/air-quality`, `/api/v1/environment/elevation` | Retrieve environmental context |
| `GET` | `/api/v1/providers`, `/api/v1/providers/health` | Inspect registered provider health |
| `GET` | `/api/v1/news`, `/api/v1/biodiversity` | Retrieve news and biodiversity context |

## Models and data

| Component | Current implementation | Important boundary |
| --- | --- | --- |
| Disease | Deterministic demo inference; validates image readability and returns a fixed demo class/confidence | No trained weights are loaded; not a disease diagnosis |
| Soil | XGBoost classifier trained from 1,000 synthetic samples with heuristic labels | Synthetic training data; not laboratory- or field-validated |
| Advisory RAG | Three Markdown corpus documents, one chunk per document, ChromaDB, `all-MiniLM-L6-v2` | Small demonstration corpus; retrieved material may be insufficient |
| Text generation | Local deterministic provider by default; optional IBM watsonx.ai / Granite | Provider errors fall back to local demo generation |

Rebuildable artifacts are intentionally kept out of Git:

- Soil model: `python models/soil/train.py` generates `models/soil/soil_model_synthetic.json`.
- RAG index: `python rag/ingestion/ingest.py` generates `rag/vector_db/`.

See [DATA_AND_MODELS.md](DATA_AND_MODELS.md) for provenance and artifact policy, and the [dataset and model cards](docs/).

## Known limitations

- Disease inference does not load trained weights; its output is deterministic demonstration data.
- Soil labels are derived from synthetic data and simple rules. Model confidence is not calibrated for real-world use.
- The advisory corpus is limited to three demo documents and is not a comprehensive agricultural evidence base.
- Weather and climate integrations can return deterministic mock fallbacks when upstream providers fail. Check freshness and provenance fields.
- Authentication and authorization are not implemented. Compose credentials are development-only.
- Disease uploads are validated and an image key is recorded, but the current route does not persist the image bytes to object storage.
- The advisory-history frontend currently requests `/advisories`, while the backend route is mounted at `/advisorys`. The history list/detail integration needs reconciliation before relying on that screen.
- This is a local-first prototype, not a production deployment. TLS, production secrets, backups, rate limiting, and production observability are not configured.

## Repository map

```text
.
├── backend/                 # FastAPI app, providers, persistence, tests
├── frontend/                # React application, pages, tests, Nginx config
├── models/
│   ├── disease/             # Disease demo inference
│   └── soil/                # Synthetic soil model training and inference
├── rag/
│   ├── corpus/              # Small Markdown advisory corpus
│   ├── ingestion/           # ChromaDB index builder
│   └── retrieval/            # Advisory retrieval
├── docs/                    # Demo guide, cards, architecture, runbooks
├── docker-compose.yml
├── AGENTS.md
├── DATA_AND_MODELS.md
└── TECHNICAL-ARCHITECTURE.md
```

## Checks

Run checks from the relevant project directory.

```bash
# Backend (from repository root)
ruff check .
ruff format --check .
cd backend
DATABASE_URL=sqlite:///./test.db PYTHONPATH=. pytest tests/ -v

# Frontend
cd ../frontend
npm ci
npx biome ci .
npm run build
npx playwright install chromium
npx playwright test
```

The frontend package does not define an `npm test` script; Playwright is run directly. CI is the source of truth for the latest check status.

## Documentation

- [Technical architecture](TECHNICAL-ARCHITECTURE.md)
- [Data and model artifact policy](DATA_AND_MODELS.md)
- [Agent instructions](AGENTS.md)
- [Demo walkthrough](docs/demo/DEMO.md)
- [Dataset card](docs/dataset-card/DATASET_CARD.md)
- [Disease model card](docs/model-card/DISEASE_MODEL_CARD.md)
- [Soil model card](docs/model-card/SOIL_MODEL_CARD.md)
- [Architecture decisions](docs/architecture/)
- [Deployment notes](docs/architecture/deployment.md)
- [Contributing](CONTRIBUTING.md)
- [Security policy](SECURITY.md)
- [License](LICENSE)

## README engineering references

These are the authoring skills and repositories applied to this README or retained as the project's reference set for future documentation work:

**Authoring skills**
- [README Optimization](https://github.com/samber/developer-relations-skills/tree/main/readme-optimization)
- [Create README](https://github.com/github/awesome-copilot/tree/main/skills/create-readme)
- [README Blueprint Generator](https://github.com/github/awesome-copilot/tree/main/skills/readme-blueprint-generator)
- [Crafting Effective READMEs](https://github.com/softaworks/agent-toolkit/tree/main/skills/crafting-effective-readmes)
- [GitHub README Authoring](https://github.com/yunusemrejr/pocketharness/tree/main/skills/github-readme-authoring)

**Design, diagrams, badges, and Markdown**
- [Awesome README](https://github.com/matiassingers/awesome-readme)
- [Best README Template](https://github.com/othneildrew/Best-README-Template)
- [Shields.io](https://shields.io/)
- [Simple Icons](https://github.com/simple-icons/simple-icons)
- [Mermaid](https://github.com/mermaid-js/mermaid)
- [Carbon](https://carbon.now.sh/)
- [Markdownlint](https://github.com/DavidAnson/markdownlint)
- [Markdown Cheatsheet](https://github.com/adam-p/markdown-here/wiki/Markdown-Cheatsheet)
- [GitHub Flavored Markdown](https://github.github.com/gfm/)

---

Released under the terms of [LICENSE](LICENSE).
