<div align="center">

<!-- Animated SVG Hero Banner -->
<svg width="100%" height="164" viewBox="0 0 920 164" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="AgriGuard AI animated hero banner">
  <defs>
    <linearGradient id="heroEmerald" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#052e16">
        <animate attributeName="stop-color" values="#052e16;#064e3b;#0f766e;#052e16" dur="9s" repeatCount="indefinite" />
      </stop>
      <stop offset="52%" stop-color="#065f46">
        <animate attributeName="stop-color" values="#065f46;#047857;#0d9488;#065f46" dur="9s" repeatCount="indefinite" />
      </stop>
      <stop offset="100%" stop-color="#134e4a" />
    </linearGradient>
    <linearGradient id="accentMint" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#6ee7b7" />
      <stop offset="100%" stop-color="#5eead4" />
    </linearGradient>
    <filter id="glowBadge" x="-25%" y="-25%" width="150%" height="150%">
      <feGaussianBlur stdDeviation="3.5" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>

  <rect width="920" height="164" rx="16" fill="url(#heroEmerald)" />

  <!-- Animated field telemetry wave -->
  <path d="M0 132 Q 115 112, 230 132 T 460 132 T 690 132 T 920 132" fill="none" stroke="#6ee7b7" stroke-opacity="0.22" stroke-width="2">
    <animate attributeName="d" values="M0 132 Q 115 112, 230 132 T 460 132 T 690 132 T 920 132;M0 132 Q 115 150, 230 132 T 460 132 T 690 132 T 920 132;M0 132 Q 115 112, 230 132 T 460 132 T 690 132 T 920 132" dur="5s" repeatCount="indefinite" />
  </path>

  <!-- Animated crop & signal emblem -->
  <g transform="translate(64, 38)" filter="url(#glowBadge)">
    <circle cx="44" cy="44" r="40" fill="#ecfdf5" fill-opacity="0.10" stroke="url(#accentMint)" stroke-opacity="0.6" stroke-width="1.8">
      <animate attributeName="r" values="39;42;39" dur="3.6s" repeatCount="indefinite" />
    </circle>
    <path d="M26 52 C28 28, 50 22, 64 24 C62 40, 50 58, 28 60 Z" fill="#a7f3d0" fill-opacity="0.92" />
    <path d="M24 62 L38 47 L46 54 L62 35" fill="none" stroke="#052e16" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
      <animate attributeName="stroke-dasharray" values="0,140;140,0" dur="2.4s" fill="freeze" />
    </path>
  </g>

  <text x="168" y="68" fill="#ffffff" font-family="system-ui, -apple-system, Segoe UI, Roboto, sans-serif" font-size="36" font-weight="800" letter-spacing="-0.6">
    AgriGuard AI
  </text>
  <text x="170" y="99" fill="#d1fae5" font-family="system-ui, -apple-system, Segoe UI, Roboto, sans-serif" font-size="16.5" font-weight="500">
    Context-Aware Agricultural Decision Support • Soil Modeling, Disease Demo &amp; Grounded RAG
  </text>
  <text x="170" y="124" fill="#6ee7b7" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="13">
    React 19 · TypeScript 6 · FastAPI v2.0.0 · PostgreSQL / pgvector · Redis · Docker Compose
  </text>
</svg>

<br />

`Python 3.12` • `FastAPI v2.0.0` • `React 19` • `TypeScript 6` • `Vite 8` • `PostgreSQL / pgvector` • `Redis` • `Docker Compose`

> **Prototype Status:** Full-stack software prototype and decision-support workspace. Disease inference uses deterministic demo logic, soil modeling uses synthetic training data, and the RAG corpus ships with a three-document demo set—not validated for commercial agronomy or live field decisions without domain review.

[Quick Start](#quick-start) • [Visual Overview](#visual-overview) • [Architecture](#system-architecture) • [API & Routes](#api--routes) • [Docs](#repository-documentation)

</div>

---

## Visual Overview

<div align="center">

<!-- Animated End-to-End Signal Flow -->
<svg width="100%" height="184" viewBox="0 0 900 184" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Animated AgriGuard AI signal flow">
  <rect width="900" height="184" rx="14" fill="#090d16" stroke="#1e293b" stroke-width="1.5" />

  <!-- Stage 1 -->
  <rect x="24" y="42" width="186" height="100" rx="10" fill="#0d241c" stroke="#10b981" stroke-width="1.5" />
  <circle cx="44" cy="64" r="5" fill="#34d399">
    <animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite" />
  </circle>
  <text x="58" y="69" fill="#6ee7b7" font-family="system-ui, sans-serif" font-size="14" font-weight="700">1. Farm &amp; Soil</text>
  <text x="117" y="96" text-anchor="middle" fill="#e2e8f0" font-family="system-ui, sans-serif" font-size="12">Geo, Weather &amp; Soil Inputs</text>
  <text x="117" y="118" text-anchor="middle" fill="#34d399" font-family="ui-monospace, monospace" font-size="11">models/soil/train.py</text>

  <!-- Flow 1 -> 2 -->
  <line x1="210" y1="92" x2="266" y2="92" stroke="#34d399" stroke-width="2.2" stroke-dasharray="6 5">
    <animate attributeName="stroke-dashoffset" from="11" to="0" dur="1.2s" repeatCount="indefinite" />
  </line>

  <!-- Stage 2 -->
  <rect x="266" y="42" width="192" height="100" rx="10" fill="#0c1e35" stroke="#38bdf8" stroke-width="1.5" />
  <circle cx="286" cy="64" r="5" fill="#38bdf8">
    <animate attributeName="opacity" values="0.4;1;0.4" dur="2s" repeatCount="indefinite" />
  </circle>
  <text x="300" y="69" fill="#7dd3fc" font-family="system-ui, sans-serif" font-size="14" font-weight="700">2. Disease &amp; RAG</text>
  <text x="362" y="96" text-anchor="middle" fill="#e2e8f0" font-family="system-ui, sans-serif" font-size="12">Disease Demo + Corpus</text>
  <text x="362" y="118" text-anchor="middle" fill="#38bdf8" font-family="ui-monospace, monospace" font-size="11">rag/corpus/*.md</text>

  <!-- Flow 2 -> 3 -->
  <line x1="458" y1="92" x2="514" y2="92" stroke="#38bdf8" stroke-width="2.2" stroke-dasharray="6 5">
    <animate attributeName="stroke-dashoffset" from="11" to="0" dur="1.2s" repeatCount="indefinite" />
  </line>

  <!-- Stage 3 -->
  <rect x="514" y="42" width="188" height="100" rx="10" fill="#17153b" stroke="#818cf8" stroke-width="1.5" />
  <circle cx="534" cy="64" r="5" fill="#818cf8">
    <animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite" />
  </circle>
  <text x="548" y="69" fill="#c7d2fe" font-family="system-ui, sans-serif" font-size="14" font-weight="700">3. API &amp; Storage</text>
  <text x="608" y="96" text-anchor="middle" fill="#e2e8f0" font-family="system-ui, sans-serif" font-size="12">FastAPI v2.0.0 · pgvector</text>
  <text x="608" y="118" text-anchor="middle" fill="#a5b4fc" font-family="ui-monospace, monospace" font-size="11">PostgreSQL + Redis</text>

  <!-- Flow 3 -> 4 -->
  <line x1="702" y1="92" x2="744" y2="92" stroke="#a5b4fc" stroke-width="2.2" stroke-dasharray="6 5">
    <animate attributeName="stroke-dashoffset" from="11" to="0" dur="1.2s" repeatCount="indefinite" />
  </line>

  <!-- Stage 4 -->
  <rect x="744" y="42" width="132" height="100" rx="10" fill="#0d241f" stroke="#2dd4bf" stroke-width="1.5" />
  <text x="810" y="69" text-anchor="middle" fill="#99f6e4" font-family="system-ui, sans-serif" font-size="14" font-weight="700">4. Frontend</text>
  <text x="810" y="96" text-anchor="middle" fill="#e2e8f0" font-family="system-ui, sans-serif" font-size="12">React 19 + TS 6</text>
  <text x="810" y="118" text-anchor="middle" fill="#5eead4" font-family="ui-monospace, monospace" font-size="11">Vite 8 · i18next</text>
</svg>

</div>

---

## What AgriGuard AI Does

AgriGuard AI brings together farm context, environmental signals, soil inputs, crop-disease demonstration workflows, and evidence-grounded advisory generation:

* **Farm & Environmental Context:** Captures farm parameters and geocoding/weather inputs to anchor field recommendations.
* **Soil Health Modeling (`models/soil/`):** Provides reproducible training and inference code (`train.py`) over synthetic datasets.
* **Crop Disease Demo (`models/disease/`):** Supplies deterministic prototype logic for inspecting crop disease flows and UI states.
* **Grounded Advisory RAG (`rag/`):** Retrieves guidance from the local advisory corpus (`advisory_1.md` Leaf Blight Management, `advisory_2.md` Soil pH and Nutrient Availability, `advisory_3.md` Basic Moisture Stress Mitigation) and advisory history.
* **Multi-Page Frontend (`frontend/src/App.tsx`):** Offers `Dashboard`, `FarmSetup`, `Disease`, `AdvisoryHistory`, and `About` pages with `i18next` localization and `Tailwind CSS 4` styling.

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

### Stack Matrix

| Layer | Technologies & Runtime | Role in Repository |
| :--- | :--- | :--- |
| **Frontend** | React 19, TypeScript 6, Vite 8, React Router 7, Tailwind CSS 4, Axios, i18next | Interactive farm setup, dashboard, disease demo, and advisory history UI |
| **Backend API** | Python 3.12, FastAPI (`v2.0.0`), Uvicorn, Pydantic Settings | REST API, health check (`/api/v1/health`), and OpenAPI schema (`/api/v1/openapi.json`) |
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

Review `.env` and set database, cache, and API configuration variables before launching services.

### 2. Run with Docker Compose

```bash
docker compose up --build
```

See container and deployment notes in [`docs/architecture/container.md`](docs/architecture/container.md) and [`docs/architecture/deployment.md`](docs/architecture/deployment.md).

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

Per [`DATA_AND_MODELS.md`](DATA_AND_MODELS.md), source code and reproducible scripts stay in Git while generated ML artifacts and vector stores are rebuildable state:

* **Soil Model (`models/soil/train.py`):** Generates synthetic samples and trains models without committing large binary weights by default.
* **Disease Module (`models/disease/`):** Deterministic prototype logic for end-to-end flow and UI testing.
* **Demo Corpus (`rag/corpus/`):** Includes `advisory_1.md`, `advisory_2.md`, and `advisory_3.md` covering leaf blight management, soil pH and nutrient availability, and moisture stress mitigation.

---

## Repository Documentation

* [`AGENTS.md`](AGENTS.md) & [`CLAUDE.md`](CLAUDE.md) — Canonical agent instructions and implementation boundaries
* [`TECHNICAL-ARCHITECTURE.md`](TECHNICAL-ARCHITECTURE.md) — Architecture and component breakdown
* [`DATA_AND_MODELS.md`](DATA_AND_MODELS.md) — Data handling, training scripts, and rebuildable artifact policy
* [`docs/demo/DEMO.md`](docs/demo/DEMO.md) — Local prototype walkthrough and demo disclaimers
* [`docs/runbooks/rollback.md`](docs/runbooks/rollback.md) — Rollback runbook for regressions
* [`CONTRIBUTING.md`](CONTRIBUTING.md) & [`SECURITY.md`](SECURITY.md) — Contribution rules and vulnerability reporting

---

## License

Released under the terms of the [`LICENSE`](LICENSE) file in this repository.
