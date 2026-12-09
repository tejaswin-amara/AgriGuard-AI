<div align="center">

<!-- Animated SVG Banner -->
<svg width="100%" height="148" viewBox="0 0 900 148" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="AgriGuard AI animated banner">
  <defs>
    <linearGradient id="agriGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#064e3b">
        <animate attributeName="stop-color" values="#064e3b;#065f46;#0f766e;#064e3b" dur="8s" repeatCount="indefinite" />
      </stop>
      <stop offset="55%" stop-color="#047857">
        <animate attributeName="stop-color" values="#047857;#0d9488;#047857" dur="8s" repeatCount="indefinite" />
      </stop>
      <stop offset="100%" stop-color="#115e59" />
    </linearGradient>
    <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="3" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>

  <rect width="900" height="148" rx="14" fill="url(#agriGrad)" />

  <!-- Subtle animated telemetry scanline -->
  <line x1="0" y1="74" x2="900" y2="74" stroke="#a7f3d0" stroke-opacity="0.14" stroke-width="1.5" stroke-dasharray="8 8">
    <animate attributeName="stroke-dashoffset" from="0" to="32" dur="3s" repeatCount="indefinite" />
  </line>

  <!-- Animated leaf & pulse mark -->
  <g transform="translate(68, 34)" filter="url(#softGlow)">
    <circle cx="40" cy="40" r="36" fill="#ecfdf5" fill-opacity="0.12" stroke="#6ee7b7" stroke-opacity="0.45" stroke-width="1.5">
      <animate attributeName="r" values="35;38;35" dur="4s" repeatCount="indefinite" />
    </circle>
    <path d="M24 46 C26 26, 46 20, 58 22 C56 36, 46 52, 26 54 Z" fill="#a7f3d0" fill-opacity="0.9" />
    <path d="M22 56 L35 43 L42 49 L56 33" fill="none" stroke="#064e3b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <animate attributeName="stroke-dasharray" values="0,120;120,0" dur="2.6s" fill="freeze" />
    </path>
  </g>

  <text x="165" y="66" fill="#ffffff" font-family="system-ui, -apple-system, Segoe UI, Roboto, sans-serif" font-size="34" font-weight="800" letter-spacing="-0.5">
    AgriGuard AI
  </text>
  <text x="167" y="96" fill="#d1fae5" font-family="system-ui, -apple-system, Segoe UI, Roboto, sans-serif" font-size="16" font-weight="500">
    Context-Aware Agricultural Decision Support • Soil, Disease Demo &amp; Grounded RAG
  </text>
  <text x="167" y="120" fill="#a7f3d0" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="12.5">
    React 19 + TypeScript • FastAPI (v2.0.0) • PostgreSQL / pgvector • Redis • Docker Compose
  </text>
</svg>

<br />

`Python 3.12` • `FastAPI v2.0.0` • `React 19` • `TypeScript 6` • `PostgreSQL / pgvector` • `Redis` • `Docker Compose`

> **Prototype Status:** Full-stack software prototype and decision-support workspace. Disease inference uses deterministic demo logic, soil modeling uses synthetic training data, and the RAG corpus ships with a three-document demo set—not validated for commercial agronomy or live field decisions without domain review.

[Quick Start](#quick-start) • [Architecture](#system-architecture) • [API & Routes](#api--routes) • [Models & RAG](#models--rag-artifacts) • [Docs](#repository-documentation)

</div>

---

## Visual Overview

<div align="center">

<!-- Animated Telemetry & Advisory Pipeline Graphic -->
<svg width="100%" height="176" viewBox="0 0 880 176" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="AgriGuard AI pipeline visual">
  <rect width="880" height="176" rx="12" fill="#0f172a" stroke="#1e293b" stroke-width="1.5" />

  <!-- Node 1: Farm & Soil -->
  <rect x="28" y="38" width="180" height="100" rx="10" fill="#132a24" stroke="#10b981" stroke-width="1.5" />
  <text x="118" y="72" text-anchor="middle" fill="#6ee7b7" font-family="system-ui, sans-serif" font-size="14" font-weight="700">1. Farm &amp; Soil</text>
  <text x="118" y="96" text-anchor="middle" fill="#cbd5e1" font-family="system-ui, sans-serif" font-size="12">Location, Soil &amp; Weather</text>
  <text x="118" y="116" text-anchor="middle" fill="#34d399" font-family="ui-monospace, monospace" font-size="11">models/soil/train.py</text>

  <!-- Connector 1 -> 2 -->
  <line x1="208" y1="88" x2="262" y2="88" stroke="#34d399" stroke-width="2" stroke-dasharray="6 4">
    <animate attributeName="stroke-dashoffset" from="10" to="0" dur="1.4s" repeatCount="indefinite" />
  </line>

  <!-- Node 2: Disease & RAG -->
  <rect x="262" y="38" width="188" height="100" rx="10" fill="#172554" stroke="#38bdf8" stroke-width="1.5" />
  <text x="356" y="72" text-anchor="middle" fill="#7dd3fc" font-family="system-ui, sans-serif" font-size="14" font-weight="700">2. Signals &amp; RAG</text>
  <text x="356" y="96" text-anchor="middle" fill="#cbd5e1" font-family="system-ui, sans-serif" font-size="12">Disease Demo + Corpus</text>
  <text x="356" y="116" text-anchor="middle" fill="#38bdf8" font-family="ui-monospace, monospace" font-size="11">rag/corpus/*.md</text>

  <!-- Connector 2 -> 3 -->
  <line x1="450" y1="88" x2="504" y2="88" stroke="#38bdf8" stroke-width="2" stroke-dasharray="6 4">
    <animate attributeName="stroke-dashoffset" from="10" to="0" dur="1.4s" repeatCount="indefinite" />
  </line>

  <!-- Node 3: FastAPI + Stores -->
  <rect x="504" y="38" width="176" height="100" rx="10" fill="#1e1b4b" stroke="#818cf8" stroke-width="1.5" />
  <text x="592" y="72" text-anchor="middle" fill="#c7d2fe" font-family="system-ui, sans-serif" font-size="14" font-weight="700">3. API &amp; State</text>
  <text x="592" y="96" text-anchor="middle" fill="#cbd5e1" font-family="system-ui, sans-serif" font-size="12">FastAPI v2.0.0 · pgvector</text>
  <text x="592" y="116" text-anchor="middle" fill="#a5b4fc" font-family="ui-monospace, monospace" font-size="11">PostgreSQL + Redis</text>

  <!-- Connector 3 -> 4 -->
  <line x1="680" y1="88" x2="722" y2="88" stroke="#a5b4fc" stroke-width="2" stroke-dasharray="6 4">
    <animate attributeName="stroke-dashoffset" from="10" to="0" dur="1.4s" repeatCount="indefinite" />
  </line>

  <!-- Node 4: React 19 UI -->
  <rect x="722" y="38" width="130" height="100" rx="10" fill="#142923" stroke="#2dd4bf" stroke-width="1.5" />
  <text x="787" y="72" text-anchor="middle" fill="#99f6e4" font-family="system-ui, sans-serif" font-size="14" font-weight="700">4. UI Views</text>
  <text x="787" y="96" text-anchor="middle" fill="#cbd5e1" font-family="system-ui, sans-serif" font-size="12">React 19 + TS 6</text>
  <text x="787" y="116" text-anchor="middle" fill="#5eead4" font-family="ui-monospace, monospace" font-size="11">Vite 8 · i18next</text>
</svg>

</div>

---

## What AgriGuard AI Does

AgriGuard AI unifies farm setup, environmental signals, soil inputs, crop-disease demonstration workflows, and evidence-grounded advisory generation in one workspace:

* **Farm & Environmental Context:** Captures farm parameters and geocoding/weather context to anchor downstream recommendations.
* **Soil Health Modeling (`models/soil/`):** Provides reproducible training and inference logic (`train.py`) built on synthetic agricultural datasets.
* **Crop Disease Demo (`models/disease/`):** Offers a deterministic prototype workflow for testing disease inspection and UI states.
* **Grounded Advisory RAG (`rag/`):** Retrieves passages from the local advisory corpus (`advisory_1.md` Leaf Blight Management, `advisory_2.md` Soil pH and Nutrient Availability, `advisory_3.md` Basic Moisture Stress Mitigation) and advisory history.
* **Multi-Page Frontend (`frontend/src/App.tsx`):** Delivers `Dashboard`, `FarmSetup`, `Disease`, `AdvisoryHistory`, and `About` views with localization (`i18next`) and styling (`Tailwind CSS 4`).

---

## System Architecture

```mermaid
flowchart LR
  subgraph Client["Frontend (React 19 + TS 6 + Vite 8)"]
    UI["Dashboard · FarmSetup · Disease · AdvisoryHistory · About"]
  end

  subgraph API["Backend API (FastAPI v2.0.0 · Python 3.12)"]
    Router["REST Endpoints (/api/v1)"]
    Soil["Soil Health Logic (Synthetic Data)"]
    Disease["Disease Demo Logic (Deterministic)"]
    RAG["RAG Retrieval Pipeline"]
  end

  subgraph Data["Data & State Stores"]
    PG[("PostgreSQL + pgvector")]
    RD[("Redis Cache / State")]
    Corpus["RAG Corpus (advisory_1..3.md)"]
  end

  UI <-->|HTTP / JSON| Router
  Router --> Soil
  Router --> Disease
  Router --> RAG
  RAG --> Corpus
  Router <--> PG
  Router <--> RD
```

### Stack & Runtime Components

| Layer | Technologies & Runtime | Role in Repository |
| :--- | :--- | :--- |
| **Frontend** | React 19, TypeScript 6, Vite 8, React Router 7, Tailwind CSS 4, Axios, i18next | Interactive farm setup, dashboard, disease demo, and advisory history UI |
| **Backend API** | Python 3.12, FastAPI (`v2.0.0`), Uvicorn, Pydantic Settings | REST API, health probe (`/api/v1/health`), and OpenAPI spec (`/api/v1/openapi.json`) |
| **Models & RAG** | XGBoost / NumPy (`models/soil/train.py`), Markdown corpus (`rag/corpus/`) | Synthetic-data soil model training and grounded demo advisory retrieval |
| **Persistence & Containers** | PostgreSQL (`pgvector`), Redis, Docker Compose (`docker-compose.yml`) | Multi-container local stack for relational/vector and cache workloads |

---

## Quick Start

### 1. Clone & Configure Environment

```bash
git clone https://github.com/tejaswin-amara/AgriGuard-AI.git
cd AgriGuard-AI
cp .env.example .env
```

Review `.env` and populate required database, cache, and API configuration variables before starting services.

### 2. Run with Docker Compose

```bash
docker compose up --build
```

Inspect container topology and service details in [`docs/architecture/container.md`](docs/architecture/container.md) and [`docs/architecture/deployment.md`](docs/architecture/deployment.md).

### 3. Local Development (Backend & Frontend)

```bash
# Backend (Python 3.12)
cd backend
python -m uvicorn app.main:app --reload --port 8000

# Frontend (Node 22+)
cd ../frontend
npm ci
npm run dev
```

---

## API & Routes

When running the backend locally on port `8000`:

| Endpoint / Route | Purpose |
| :--- | :--- |
| `GET /api/v1/health` | Service health check |
| `GET /api/v1/openapi.json` | Auto-generated OpenAPI schema |
| `/`, `/farm-setup`, `/disease`, `/advisory-history`, `/about` | Frontend application views (`frontend/src/App.tsx`) |

---

## Models & RAG Artifacts

Per [`DATA_AND_MODELS.md`](DATA_AND_MODELS.md), source code and reproducible generation scripts live in Git, while generated ML artifacts and derived vector stores are treated as rebuildable state:

* **Soil Model (`models/soil/train.py`):** Generates synthetic training samples and trains models without committing large binary weights by default.
* **Disease Module (`models/disease/`):** Deterministic prototype logic intended for end-to-end workflow and UI demonstration.
* **Demo Corpus (`rag/corpus/`):** Contains `advisory_1.md`, `advisory_2.md`, and `advisory_3.md` covering leaf blight management, soil pH and nutrient availability, and moisture stress mitigation.

---

## Repository Documentation

* [`AGENTS.md`](AGENTS.md) & [`CLAUDE.md`](CLAUDE.md) — Canonical agent instructions and current implementation boundaries
* [`TECHNICAL-ARCHITECTURE.md`](TECHNICAL-ARCHITECTURE.md) — Detailed architecture and component breakdown
* [`DATA_AND_MODELS.md`](DATA_AND_MODELS.md) — Data handling, training scripts, and rebuildable artifact policy
* [`docs/demo/DEMO.md`](docs/demo/DEMO.md) — Local prototype walkthrough and demo disclaimers
* [`docs/runbooks/rollback.md`](docs/runbooks/rollback.md) — Rollback procedure for regressions
* [`CONTRIBUTING.md`](CONTRIBUTING.md) & [`SECURITY.md`](SECURITY.md) — Contribution guidelines and vulnerability reporting

---

## License

Released under the terms of the [`LICENSE`](LICENSE) file in this repository.
