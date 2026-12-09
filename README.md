<div align="center">

# 🌱 AgriGuard AI

### Context-aware agricultural intelligence & advisory prototype

**Bring farm context, environmental signals, soil inputs and explainable risk indicators into one decision-support workspace.**

<p>
  <a href="https://github.com/tejaswin-amara/AgriGuard-AI/actions/workflows/ci.yml"><img src="https://github.com/tejaswin-amara/AgriGuard-AI/actions/workflows/ci.yml/badge.svg" alt="CI/CD"></a>
  <a href="https://github.com/tejaswin-amara/AgriGuard-AI/actions/workflows/docker-build.yml"><img src="https://github.com/tejaswin-amara/AgriGuard-AI/actions/workflows/docker-build.yml/badge.svg" alt="Docker build and scan"></a>
  <img src="https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white" alt="Python 3.12">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=111" alt="React 19">
  <img src="https://img.shields.io/badge/FastAPI-0.165%2B-009688?logo=fastapi&logoColor=white" alt="FastAPI">
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white" alt="TypeScript">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="MIT License"></a>
</p>

[Explore the code](https://github.com/tejaswin-amara/AgriGuard-AI) · [Report a bug](https://github.com/tejaswin-amara/AgriGuard-AI/issues) · [Read the demo guide](docs/demo/DEMO.md)

</div>

> [!IMPORTANT]
> **Prototype, not a field-validated agricultural product.** Disease inference currently returns deterministic demo output; soil classification is trained on synthetic heuristic data; and the RAG knowledge base contains three demonstration documents. Do not use these outputs to make treatment, pesticide, fertilizer or other high-impact farm decisions.

---

## Contents

- [Overview](#-overview)
- [Capabilities](#-capabilities)
- [How it works](#-how-it-works)
- [Technology](#-technology)
- [Quick start](#-quick-start)
- [Configuration](#-configuration)
- [Development](#-development)
- [API reference](#-api-reference)
- [Responsible AI and known limitations](#-responsible-ai-and-known-limitations)
- [Project structure](#-project-structure)
- [Documentation](#-documentation)
- [Contributing](#-contributing)
- [License](#-license)

## 🌾 Overview

AgriGuard AI is a full-stack agricultural decision-support prototype. It brings together farm location, weather, historical climate and environmental context with soil and crop-analysis workflows, qualitative risk indicators, and retrieval-grounded advisory generation.

The application is built around one principle: **show the context and limitations behind an output, not just the output itself.** Provider provenance, data freshness, model status, advisory citations and explanatory risk signals are represented in the API and surfaced throughout the product.

### At a glance

| Layer | Implementation |
|---|---|
| Web application | React 19, TypeScript, Vite, Tailwind CSS |
| API | Python 3.12, FastAPI, Pydantic |
| Persistence | PostgreSQL, SQLModel |
| Soil model | XGBoost classifier trained on synthetic heuristic data |
| Disease workflow | Image validation + deterministic demo inference |
| Advisory retrieval | ChromaDB + Sentence Transformers |
| Text generation | Local deterministic provider or IBM watsonx.ai / Granite |
| External context | Open-Meteo, NASA POWER, Nominatim, OpenAQ, GBIF and Open Topo Data |
| Delivery and checks | Docker Compose, GitHub Actions, Ruff, Biome, Playwright, Gitleaks and Trivy |

## ✨ Capabilities

<table>
  <tr>
    <td width="50%">
      <h3>🌍 Farm intelligence</h3>
      Create farms from a location query and assemble location, weather, climate, environmental and provider-health context.
    </td>
    <td width="50%">
      <h3>🌦️ Environmental context</h3>
      Combine current weather, forecasts, historical agroclimate, air quality, elevation and regional biodiversity observations.
    </td>
  </tr>
  <tr>
    <td width="50%">
      <h3>🧪 Soil health workflow</h3>
      Evaluate nitrogen, phosphorus, potassium, pH and moisture inputs using the prototype XGBoost pipeline.
    </td>
    <td width="50%">
      <h3>🍃 Crop image workflow</h3>
      Upload JPEG, PNG or WebP leaf images (up to 10 MB) and exercise the disease-analysis API/UI flow.
    </td>
  </tr>
  <tr>
    <td width="50%">
      <h3>📚 Grounded advisory</h3>
      Retrieve relevant passages from the local ChromaDB corpus, attach citations and generate a response through the configured provider.
    </td>
    <td width="50%">
      <h3>⚠️ Explainable risk signals</h3>
      Derive qualitative fungal-pressure, water-stress and heat-stress indicators from available weather and climate inputs.
    </td>
  </tr>
  <tr>
    <td width="50%">
      <h3>🧾 Advisory history</h3>
      Persist farm, soil, disease-analysis and advisory records for review through the API.
    </td>
    <td width="50%">
      <h3>🔎 Provenance and freshness</h3>
      Represent source attribution, timestamps, freshness state, data quality and model limitations alongside results.
    </td>
  </tr>
</table>

## 🧭 How it works

The frontend communicates with a versioned FastAPI API. The API coordinates application services, persistence, model workflows, retrieval and external data providers.

```mermaid
flowchart TD
    USER["Farmer / Evaluator"] --> WEB["React + TypeScript UI"]
    WEB --> API["FastAPI · /api/v1"]

    API --> FARM["Farm & location context"]
    API --> ENV["Weather, climate & environment"]
    API --> ML["Soil & disease workflows"]
    API --> RISK["Qualitative risk engine"]
    API --> RAG["Advisory retrieval"]
    API --> DB[("PostgreSQL")]

    FARM --> GEO["Nominatim / OpenStreetMap"]
    ENV --> SOURCES["Open-Meteo · NASA POWER<br/>OpenAQ · GBIF · Open Topo Data"]

    ML --> SOIL["Synthetic XGBoost model"]
    ML --> DISEASE["Deterministic disease demo"]

    RAG --> CHROMA[("ChromaDB")]
    RAG --> EMB["Sentence Transformers"]
    RAG --> LLM["Local demo provider<br/>or IBM Granite"]
```

### Advisory request flow

1. A user creates or selects a farm, submits soil values, uploads a leaf image, or enters an advisory query.
2. FastAPI validates the request and persists supported records.
3. Farm-context services collect external data through provider adapters and attach provenance/freshness metadata.
4. The risk engine derives qualitative environmental indicators and explanations.
5. The advisory service retrieves up to three relevant passages from the local corpus.
6. Retrieved evidence and available context are passed to the configured text-generation provider.
7. If retrieval returns no evidence, the service returns an insufficient-evidence response instead of fabricating a recommendation.

## 🧰 Technology

| Area | Tools |
|---|---|
| Frontend | React 19, TypeScript 6, Vite 8, React Router 7, Axios, Tailwind CSS, i18next |
| UI quality | Biome, Playwright |
| Backend | Python 3.12, FastAPI, Uvicorn, Pydantic Settings |
| Data | PostgreSQL 16, SQLModel, psycopg, Alembic scaffolding |
| ML and data processing | XGBoost, NumPy, Pillow |
| Retrieval and AI | ChromaDB, Sentence Transformers, IBM watsonx.ai / Granite |
| External data | Open-Meteo, NASA POWER, Nominatim, OpenAQ, Open Topo Data, GBIF |
| Infrastructure | Docker, Docker Compose, GitHub Actions |
| Security and quality | Ruff, Gitleaks, Trivy, pre-commit |

## 🚀 Quick start

### Prerequisites

- Git
- Docker Engine and Docker Compose plugin
- Optional: Python 3.12 and Node.js 22 for local development

### 1. Clone the repository

```bash
git clone https://github.com/tejaswin-amara/AgriGuard-AI.git
cd AgriGuard-AI
```

### 2. Configure environment

```bash
cp .env.example .env
```

The example file contains placeholders. The local Docker Compose database defaults are configured in the Compose file; IBM watsonx.ai credentials are optional.

### 3. Start the services

```bash
docker compose up --build -d
```

### 4. Open the local services

| Service | Address |
|---|---|
| Frontend | [http://localhost](http://localhost) |
| FastAPI Swagger UI | [http://localhost:8000/docs](http://localhost:8000/docs) |
| OpenAPI schema | [http://localhost:8000/api/v1/openapi.json](http://localhost:8000/api/v1/openapi.json) |
| PostgreSQL | `localhost:5432` |

> [!NOTE]
> The current frontend Nginx configuration does not reverse-proxy `/api/v1` to FastAPI. The API is available directly on port `8000`, but a same-origin proxy or frontend API configuration is needed for a complete browser-to-API flow in the Compose setup. See the [demo guide](docs/demo/DEMO.md) before evaluating the full UI workflow.

### 5. Prepare local demo data

The vector database and soil-model artifact are generated locally and are not committed.

From the repository root:

```bash
python rag/ingestion/ingest.py
python models/soil/train.py
```

This ingests the three demo corpus documents into ChromaDB and generates `models/soil/soil_model_synthetic.pkl`.

## ⚙️ Configuration

Copy `.env.example` to `.env`. The supported variables are:

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | SQLModel database connection |
| `WATSONX_API_KEY` | Optional IBM watsonx.ai API key |
| `WATSONX_PROJECT_ID` | Optional IBM watsonx.ai project |
| `WATSONX_URL` | watsonx.ai service endpoint |
| `GRANITE_MODEL_ID` | Optional Granite model identifier |

Without valid watsonx.ai credentials, the application uses its local deterministic demo provider. Keep real credentials in your local environment or secret manager; never commit them.

## 🧪 Development

### Backend

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt

cd backend
ruff check .
ruff format --check .
DATABASE_URL=sqlite:///./test.db PYTHONPATH=. pytest tests/ -v
```

Run the API locally:

```bash
cd backend
DATABASE_URL=sqlite:///./dev.db PYTHONPATH=. uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Quality checks:

```bash
npm run lint
npm run build
npx playwright install --with-deps chromium
npx playwright test
```

### Pre-commit hooks

The repository includes checks for secret detection, Python lint/formatting, standard file hygiene and frontend formatting.

```bash
pip install pre-commit
pre-commit install
pre-commit run --all-files
```

### CI pipeline

GitHub Actions runs backend linting/tests, frontend lint/build/Playwright checks, and repository security scanning. A separate workflow builds and scans the Docker images.

- [CI/CD workflow](.github/workflows/ci.yml)
- [Docker build workflow](.github/workflows/docker-build.yml)

## 📡 API reference

All application routes are mounted under `/api/v1`.

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/health` | Application and required-provider health |
| `POST` · `GET` | `/farms` | Create and list farms |
| `GET` | `/farms/{farm_id}` | Retrieve a farm |
| `GET` | `/farms/{farm_id}/context` | Aggregate farm context |
| `POST` | `/location/geocode` | Forward geocoding |
| `GET` | `/location/reverse` | Reverse geocoding |
| `GET` | `/weather` · `/climate` | Weather and historical climate |
| `GET` | `/environment/air-quality` · `/environment/elevation` | Environmental observations |
| `GET` | `/biodiversity` · `/news` | Biodiversity and curated news |
| `GET` | `/providers` · `/providers/health` | Provider registry and health |
| `POST` | `/disease/analyze` | Leaf-image demo workflow |
| `POST` | `/soil/advise` | Soil-input analysis |
| `POST` | `/advisory/generate` | Generate a grounded advisory |
| `GET` | `/advisories` · `/advisories/{id}` | Advisory history and details |

For request schemas, response models and interactive testing, start the backend and open [Swagger UI](http://localhost:8000/docs).

## 🛡️ Responsible AI and known limitations

AgriGuard AI deliberately distinguishes live provider observations, deterministic fallbacks, model outputs and generated text. These distinctions matter when interpreting the dashboard or API responses.

| Component | Current implementation | What it does **not** establish |
|---|---|---|
| Disease analysis | Validates an image and returns deterministic `Leaf Blight` demo output with a fixed confidence field | No trained weights are loaded; this is not a diagnosis |
| Soil analysis | XGBoost classifier trained on 1,000 synthetic samples with heuristic labels | Not laboratory-grounded, calibrated or field-validated |
| RAG corpus | Three local Markdown demonstration documents indexed in ChromaDB | Not a comprehensive or independently verified agronomy knowledge base |
| LLM | Local deterministic provider; optional IBM Granite integration | Generated text is not a substitute for agronomic review |
| Risk engine | Rule-based qualitative fungal, water and heat stress signals | Scores are not calibrated probabilities or yield predictions |
| External providers | Adapter-based live integrations, caching and some deterministic fallback paths | A fallback value must not be interpreted as a live observation |

Additional implementation notes:

- Some weather/climate and environmental paths can return deterministic fallback values when providers fail.
- Farm creation currently has a fixed-coordinate fallback when geocoding fails.
- Curated agricultural news is a static/demo provider, not a live news aggregation service.
- Alembic migration files are present, but application startup currently creates SQLModel tables directly.
- The current API has no authentication layer.
- The repository is a local-first prototype; it does not provision Cloudflare, Supabase or hosted model infrastructure.

**Use responsibly:** verify soil measurements and crop-health concerns with qualified local agronomic expertise. Do not use prototype output as the sole basis for pesticide, fungicide, fertilizer or treatment decisions.

## 🗂️ Project structure

```text
AgriGuard-AI/
├── backend/
│   ├── app/
│   │   ├── api/routes/       # Versioned REST endpoints
│   │   ├── core/             # Application configuration
│   │   ├── db/               # Database session and setup
│   │   ├── models/           # SQLModel entities
│   │   ├── schemas/           # Request and response contracts
│   │   └── services/
│   │       ├── external/     # Provider adapters, cache and registry
│   │       ├── disease.py
│   │       ├── soil.py
│   │       ├── rag.py
│   │       └── risk_engine.py
│   ├── tests/
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── types/
│   └── tests/e2e/
├── models/
│   ├── disease/              # Disease demo and model notes
│   └── soil/                 # Synthetic training and inference
├── rag/
│   ├── corpus/               # Demo advisory documents
│   ├── ingestion/            # ChromaDB ingestion
│   └── retrieval/            # Semantic retrieval
├── docs/                     # Demo, model cards and project docs
├── .github/workflows/        # CI and Docker workflows
├── docker-compose.yml
├── .env.example
├── DATA_AND_MODELS.md
├── TECHNICAL-ARCHITECTURE.md
└── README.md
```

## 📚 Documentation

| Resource | Description |
|---|---|
| [Demo guide](docs/demo/DEMO.md) | Local setup and evaluator walkthrough |
| [Technical architecture](TECHNICAL-ARCHITECTURE.md) | Runtime architecture and implementation details |
| [Data and models](DATA_AND_MODELS.md) | Dataset, model and artifact handling |
| [Disease model notes](models/disease/README.md) | Disease workflow status and limitations |
| [Soil model notes](models/soil/README.md) | Synthetic training pipeline and limitations |
| [Internship compliance](docs/INTERNSHIP-COMPLIANCE.md) | Project compliance notes |
| [Security policy](SECURITY.md) | Vulnerability reporting |
| [Contributing guide](CONTRIBUTING.md) | Contribution workflow |
| [Changelog](CHANGELOG.md) | Project history |

## 🤝 Contributing

Contributions are welcome. Before opening a pull request:

1. Read [CONTRIBUTING.md](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md).
2. Keep implementation claims and documentation aligned with the current code.
3. Run the relevant backend, frontend and security checks.
4. Include tests for behavior changes and update documentation where needed.

Use the [issue tracker](https://github.com/tejaswin-amara/AgriGuard-AI/issues) for bugs and feature proposals.

## 📄 License

This project is distributed under the [MIT License](LICENSE).

---

<div align="center">

**AgriGuard AI**

*Context-aware agricultural intelligence, with transparent evidence and explicit limitations.*

[Back to top ↑](#-agriguard-ai)

</div>
