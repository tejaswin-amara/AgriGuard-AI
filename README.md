<div align="center">

<!-- Animated SVG Hero Banner -->
<svg width="100%" height="168" viewBox="0 0 920 168" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="AgriGuard AI animated hero banner">
  <defs>
    <linearGradient id="heroEmerald" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#052e16">
        <animate attributeName="stop-color" values="#052e16;#064e3b;#0f766e;#052e16" dur="8.5s" repeatCount="indefinite" />
      </stop>
      <stop offset="52%" stop-color="#065f46">
        <animate attributeName="stop-color" values="#065f46;#047857;#0d9488;#065f46" dur="8.5s" repeatCount="indefinite" />
      </stop>
      <stop offset="100%" stop-color="#134e4a" />
    </linearGradient>
  </defs>

  <rect width="920" height="168" rx="16" fill="url(#heroEmerald)" />

  <!-- Animated field sensor wave -->
  <path d="M0 136 Q 115 118, 230 136 T 460 136 T 690 136 T 920 136" fill="none" stroke="#6ee7b7" stroke-opacity="0.28" stroke-width="2">
    <animate attributeName="d" values="M0 136 Q 115 118, 230 136 T 460 136 T 690 136 T 920 136;M0 136 Q 115 154, 230 136 T 460 136 T 690 136 T 920 136;M0 136 Q 115 118, 230 136 T 460 136 T 690 136 T 920 136" dur="4.8s" repeatCount="indefinite" />
  </path>

  <!-- Animated leaf & telemetry mark -->
  <g transform="translate(64, 40)">
    <circle cx="40" cy="40" r="36" fill="#ecfdf5" fill-opacity="0.12" stroke="#6ee7b7" stroke-opacity="0.65" stroke-width="1.8">
      <animate attributeName="r" values="35;38;35" dur="3.6s" repeatCount="indefinite" />
    </circle>
    <path d="M24 46 C26 26, 46 20, 58 22 C56 36, 46 52, 26 54 Z" fill="#a7f3d0" fill-opacity="0.92" />
    <path d="M22 56 L35 43 L42 49 L56 33" fill="none" stroke="#052e16" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <animate attributeName="stroke-dasharray" values="0,120;120,0" dur="2.2s" fill="freeze" />
    </path>
  </g>

  <text x="164" y="64" fill="#ffffff" font-family="system-ui, -apple-system, Segoe UI, Roboto, sans-serif" font-size="34" font-weight="800" letter-spacing="-0.6">
    AgriGuard AI
  </text>
  <text x="166" y="94" fill="#d1fae5" font-family="system-ui, -apple-system, Segoe UI, Roboto, sans-serif" font-size="16" font-weight="500">
    Context-Aware Agricultural Decision Support • Soil Modeling, Disease Demo &amp; Grounded RAG
  </text>
  <text x="166" y="118" fill="#6ee7b7" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="12.5">
    React 19 · TypeScript 6 · FastAPI v2.0.0 · PostgreSQL / pgvector · Redis · Docker Compose
  </text>
</svg>

<br />

`Python 3.12` • `FastAPI v2.0.0` • `React 19` • `TypeScript 6` • `Vite 8` • `PostgreSQL / pgvector` • `Redis` • `Docker Compose`

> **Prototype Status:** Full-stack software prototype and decision-support workspace. Disease inference uses deterministic demo logic, soil modeling uses synthetic training data, and the RAG corpus ships with a three-document demo set—not validated for commercial agronomy or live field decisions without domain review.

[Quick Start](#quick-start) • [Architecture](#system-architecture) • [API & Routes](#api--routes) • [Models & RAG](#models--rag-artifacts) • [Docs & Credits](#repository-documentation)

</div>

---

## Table of Contents

- [What AgriGuard AI Does](#what-agriguard-ai-does)
- [System Architecture](#system-architecture)
- [Quick Start](#quick-start)
- [API & Routes](#api--routes)
- [Models & RAG Artifacts](#models--rag-artifacts)
- [Repository Documentation](#repository-documentation)
- [README Craft & Ecosystem References](#readme-craft--ecosystem-references)
- [License](#license)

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

### Animated Pipeline Flow

<div align="center">

<svg width="100%" height="176" viewBox="0 0 900 176" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Animated AgriGuard AI pipeline">
  <rect width="900" height="176" rx="14" fill="#090d16" stroke="#1e293b" stroke-width="1.5" />

  <rect x="24" y="38" width="186" height="100" rx="10" fill="#0d241c" stroke="#10b981" stroke-width="1.5" />
  <circle cx="44" cy="60" r="5" fill="#34d399">
    <animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite" />
  </circle>
  <text x="58" y="65" fill="#6ee7b7" font-family="system-ui, sans-serif" font-size="14" font-weight="700">1. Farm &amp; Soil</text>
  <text x="117" y="92" text-anchor="middle" fill="#e2e8f0" font-family="system-ui, sans-serif" font-size="12">Geo, Weather &amp; Soil Inputs</text>
  <text x="117" y="114" text-anchor="middle" fill="#34d399" font-family="ui-monospace, monospace" font-size="11">models/soil/train.py</text>

  <line x1="210" y1="88" x2="266" y2="88" stroke="#34d399" stroke-width="2.2" stroke-dasharray="6 5">
    <animate attributeName="stroke-dashoffset" from="11" to="0" dur="1.2s" repeatCount="indefinite" />
  </line>

  <rect x="266" y="38" width="192" height="100" rx="10" fill="#0c1e35" stroke="#38bdf8" stroke-width="1.5" />
  <circle cx="286" cy="60" r="5" fill="#38bdf8">
    <animate attributeName="opacity" values="0.4;1;0.4" dur="2s" repeatCount="indefinite" />
  </circle>
  <text x="300" y="65" fill="#7dd3fc" font-family="system-ui, sans-serif" font-size="14" font-weight="700">2. Disease &amp; RAG</text>
  <text x="362" y="92" text-anchor="middle" fill="#e2e8f0" font-family="system-ui, sans-serif" font-size="12">Disease Demo + Corpus</text>
  <text x="362" y="114" text-anchor="middle" fill="#38bdf8" font-family="ui-monospace, monospace" font-size="11">rag/corpus/*.md</text>

  <line x1="458" y1="88" x2="514" y2="88" stroke="#38bdf8" stroke-width="2.2" stroke-dasharray="6 5">
    <animate attributeName="stroke-dashoffset" from="11" to="0" dur="1.2s" repeatCount="indefinite" />
  </line>

  <rect x="514" y="38" width="188" height="100" rx="10" fill="#17153b" stroke="#818cf8" stroke-width="1.5" />
  <circle cx="534" cy="60" r="5" fill="#818cf8">
    <animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite" />
  </circle>
  <text x="548" y="65" fill="#c7d2fe" font-family="system-ui, sans-serif" font-size="14" font-weight="700">3. API &amp; Storage</text>
  <text x="608" y="92" text-anchor="middle" fill="#e2e8f0" font-family="system-ui, sans-serif" font-size="12">FastAPI v2.0.0 · pgvector</text>
  <text x="608" y="114" text-anchor="middle" fill="#a5b4fc" font-family="ui-monospace, monospace" font-size="11">PostgreSQL + Redis</text>

  <line x1="702" y1="88" x2="744" y2="88" stroke="#a5b4fc" stroke-width="2.2" stroke-dasharray="6 5">
    <animate attributeName="stroke-dashoffset" from="11" to="0" dur="1.2s" repeatCount="indefinite" />
  </line>

  <rect x="744" y="38" width="132" height="100" rx="10" fill="#0d241f" stroke="#2dd4bf" stroke-width="1.5" />
  <text x="810" y="65" text-anchor="middle" fill="#99f6e4" font-family="system-ui, sans-serif" font-size="14" font-weight="700">4. Frontend</text>
  <text x="810" y="92" text-anchor="middle" fill="#e2e8f0" font-family="system-ui, sans-serif" font-size="12">React 19 + TS 6</text>
  <text x="810" y="114" text-anchor="middle" fill="#5eead4" font-family="ui-monospace, monospace" font-size="11">Vite 8 · i18next</text>
</svg>

</div>

### Mermaid Service Topology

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

### Stack & Runtime Matrix

| Layer | Technologies & Runtime | Role in Repository |
| :--- | :--- | :--- |
| **Frontend** | React 19, TypeScript 6, Vite 8, React Router 7, Tailwind CSS 4, Axios, i18next | Interactive farm setup, dashboard, disease demo, and advisory history UI |
| **Backend API** | Python 3.12, FastAPI (`v2.0.0`), Uvicorn, Pydantic Settings | REST API, health probe (`/api/v1/health`), and OpenAPI schema (`/api/v1/openapi.json`) |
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
* [`CONTRIBUTING.md`](CONTRIBUTING.md) & [`SECURITY.md`](SECURITY.md) — Contribution rules and vulnerability reporting

---

## README Craft & Ecosystem References

This documentation structure and visual treatment draw inspiration from established README, diagramming, badge, and Markdown resources:

* **Structure & Badges:** [Awesome README](https://github.com/matiassingers/awesome-readme), [Best-README-Template](https://github.com/othneildrew/Best-README-Template), [readme-md-generator](https://github.com/kefranabg/readme-md-generator), [Shields.io](https://shields.io/), [Naereen/badges](https://github.com/Naereen/badges), [Simple Icons](https://github.com/simple-icons/simple-icons), and [Emoji Cheat Sheet](https://github.com/ikatyang/emoji-cheat-sheet)
* **Diagrams & Animations:** [Mermaid](https://mermaid.js.org/), [readme-typing-svg](https://github.com/DenverCoder1/readme-typing-svg), [github-readme-stats](https://github.com/anuraghazra/github-readme-stats), [Platane/snk](https://github.com/Platane/snk), and [github-profile-readme-generator](https://github.com/rahuldkjain/github-profile-readme-generator)
* **Markdown & Curated Lists:** [Markdown Cheatsheet](https://github.com/adam-p/markdown-here/wiki/Markdown-Cheatsheet) and [Awesome](https://github.com/sindresorhus/awesome)

---

## License

Released under the terms of the [`LICENSE`](LICENSE) file in this repository.
