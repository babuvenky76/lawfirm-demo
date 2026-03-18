<div align="center">

# ⚖️ LexAI Workbench

### Local-First AI Copilot for Legal Teams

[![Node](https://img.shields.io/badge/Node-20-339933?logo=node.js&logoColor=white)](#)
[![Python](https://img.shields.io/badge/Python-3.12-3776ab?logo=python&logoColor=white)](#)
[![MongoDB](https://img.shields.io/badge/MongoDB-7-47A248?logo=mongodb&logoColor=white)](#)
[![LangChain](https://img.shields.io/badge/LangChain-LangGraph-1C3C3C?logo=chainlink&logoColor=white)](#)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)](#)
[![License](https://img.shields.io/badge/License-MIT-blue)](#license)

**Clause extraction · Risk flagging · Obligation tracking · LangGraph + Ollama · Prometheus + Grafana**

[Quick Start](#-quick-start) · [Architecture](#-architecture) · [Services](#-services--ports) · [Configuration](#-configuration) · [Contributing](#-contributing)

</div>

---

## 📖 Overview

**LexAI Workbench** is a production-grade, local-first AI copilot built for legal teams. It combines a LangGraph-orchestrated LLM pipeline with a premium multi-panel UI, JWT-secured API, MongoDB prompt corpus, and full Prometheus/Grafana observability — all deployable with a single `docker compose up --build`.

> **No cloud required.** All LLM inference runs locally through [Ollama](https://ollama.com). Langfuse tracing is optional for those who want cloud lineage.

### Business Problems Solved

| Pain Point | LexAI Solution |
|---|---|
| Slow, manual contract review | AI clause extraction in seconds |
| Missed obligations & deadlines | Dedicated Obligations Tracker tab |
| Inconsistent LLM outputs | LangGraph flow with structured output + retry |
| No audit trail of AI responses | trace_id passthrough (Langfuse-ready) |
| Fragmented local tooling | Single `docker compose up` for full stack |

---

## ✨ Features

- **🤖 AI Chat** — Full conversational interface with message history, typing indicator, and JSON/Text toggle
- **📄 Clause Analyzer** — Extract and classify contract clauses with quick-prompt library
- **🛡️ Risk Flags** — Identify high-risk terms, ambiguous language, and missing protections
- **📅 Obligation Tracker** — Pull deadlines, duties, and notice periods from any agreement
- **📊 System Status** — Live health badges for API, LLM, and Prometheus with dashboard links
- **🔐 JWT Authentication** — Secure API with 8-hour bearer tokens
- **📈 Observability** — Prometheus metrics + prebuilt Grafana dashboards out of the box
- **🧪 Legal Benchmark Corpus** — 100 seeded legal prompts for evaluation and testing

---

## 🏗️ Architecture

```mermaid
graph TD
    UI["🖥️ LexAI UI<br/>:4300"]
    API["⚙️ Express API<br/>:8080"]
    LLM["🤖 FastAPI LLM<br/>:8100"]
    LC["🔗 LangChain Layer"]
    OL["🦙 Ollama<br/>:11434"]
    MG["🍃 MongoDB<br/>:27017"]
    PR["📈 Prometheus<br/>:9090"]
    GR["📊 Grafana<br/>:3300"]
    LF["🔍 Langfuse (opt)"]

    UI -->|JWT Bearer| API
    API -->|POST /api/llm/query| LLM
    LLM -->|LangGraph chain| LC
    LC -->|Ollama API| OL
    API --> MG
    API -->|/metrics| PR
    LLM -->|/metrics| PR
    PR --> GR
    LLM -.->|trace_id| LF
```

**Data Flow:**
```
Browser → Express API (auth + routing) → FastAPI LLM (LangGraph) → Ollama → Response
                                                                 ↓
                                                         Langfuse trace (optional)
```

---

## 🚀 Quick Start

### Prerequisites

| Tool | Version | Notes |
|---|---|---|
| Docker Desktop or Colima | Latest | Required |
| Docker Compose | v2+ | Bundled with Docker Desktop |
| Node.js | 20+ | Only for local seeding |

> **macOS with Colima?** Run `colima start` before `docker compose up`.

### 1 — Clone & Configure

```bash
git clone https://github.com/your-org/lawfirm-demo.git
cd lawfirm-demo
cp .env_example .env
```

Edit `.env` — at minimum set a strong `JWT_SECRET`:

```bash
JWT_SECRET=your-super-secret-key-change-me
```

### 2 — Build & Start

```bash
docker compose up --build
```

> First run downloads the Ollama base image and pulls the `llama3` model — allow 5–10 minutes.

### 3 — Pull the LLM Model

Open a second terminal after services are running:

```bash
docker exec -it lawfirm-demo-ollama-1 ollama pull llama3
```

### 4 — Open the UI

Navigate to **[http://localhost:4300](http://localhost:4300)** and log in with the demo credentials:

| Field | Value |
|---|---|
| Email | `demo@example.com` |
| Password | `demo-pass` |

---

## 🔌 Services & Ports

| Service | Port | URL | Description |
|---|---|---|---|
| **UI** | 4300 | http://localhost:4300 | LexAI Workbench frontend |
| **API** | 8080 | http://localhost:8080 | Express REST API |
| **API Health** | 8080 | http://localhost:8080/healthz | Health check |
| **API Metrics** | 8080 | http://localhost:8080/metrics | Prometheus scrape |
| **LLM Service** | 8100 | http://localhost:8100 | FastAPI + LangGraph |
| **LLM Health** | 8100 | http://localhost:8100/healthz | Health check |
| **LLM Metrics** | 8100 | http://localhost:8100/metrics | Prometheus scrape |
| **Ollama** | 11434 | http://localhost:11434 | Local LLM runtime |
| **MongoDB** | 27017 | mongodb://localhost:27017 | Prompt corpus |
| **Prometheus** | 9090 | http://localhost:9090 | Metrics store |
| **Grafana** | 3300 | http://localhost:3300 | Dashboards (admin/admin) |

---

## ⚙️ Configuration

All configuration is driven by `.env`. Copy `.env_example` and customize.

| Variable | Default | Description |
|---|---|---|
| `APP_ENV` | `local` | Environment tag |
| `UI_PORT` | `4300` | Frontend port |
| `API_PORT` | `8080` | Backend API port |
| `LLM_API_PORT` | `8100` | LLM service port |
| `MONGO_URL` | `mongodb://mongo:27017/lawfirmdemo` | MongoDB connection string |
| `JWT_SECRET` | *(required)* | JWT signing secret — **change this** |
| `DEMO_USER_EMAIL` | `demo@example.com` | Demo login email |
| `DEMO_USER_PASSWORD` | `demo-pass` | Demo login password |
| `LLM_PROVIDER` | `ollama` | LLM backend (`ollama` or `vllm`) |
| `LLM_MODEL` | `llama3` | Ollama model name |
| `LLM_BASE_URL` | `http://ollama:11434` | Ollama endpoint |
| `LLM_TIMEOUT_S` | `60` | LLM request timeout (seconds) |
| `PROM_PORT` | `9090` | Prometheus port |
| `GRAFANA_PORT` | `3300` | Grafana port |
| `LANGFUSE_PUBLIC_KEY` | *(optional)* | Langfuse public key |
| `LANGFUSE_SECRET_KEY` | *(optional)* | Langfuse secret key |
| `LANGFUSE_HOST` | *(optional)* | Langfuse host URL |
| `LOG_LEVEL` | `INFO` | Global log level |
| `LOG_JSON` | `true` | Structured JSON logging |

---

## 🌱 Seed Legal Dataset

The benchmark corpus contains 100 legal prompts categorized by practice area:

```bash
# With Docker running:
docker exec -it lawfirm-demo-api-1 \
  sh -c "MONGO_URL=mongodb://mongo:27017/lawfirmdemo npm run seed"

# Or locally (Node 20+):
cd backend
MONGO_URL="mongodb://localhost:27017/lawfirmdemo" npm run seed
```

---

## 📈 Observability

### Prometheus

All services expose a `/metrics` endpoint. Prometheus is pre-configured to scrape:
- `api:8080/metrics` — Express request counters + latency histograms
- `llm:8100/metrics` — LLM request counters + inference latency histograms

Access at **[http://localhost:9090](http://localhost:9090)**

### Grafana

Pre-provisioned dashboards are loaded from `./infra/grafana/provisioning`.

Access at **[http://localhost:3300](http://localhost:3300)** · credentials: `admin / admin`

### Langfuse (Optional)

Set `LANGFUSE_PUBLIC_KEY`, `LANGFUSE_SECRET_KEY`, and `LANGFUSE_HOST` in `.env` to enable prompt/response lineage tracing. Every LLM response includes a `trace_id` for full chain-of-thought auditability.

---

## 🔐 Security Notes

- **JWT Secret**: The default `changeme-jwt` is for demo only. Always set a strong secret in production.
- **Demo Credentials**: Rotate `DEMO_USER_EMAIL` / `DEMO_USER_PASSWORD` before any shared deployment.
- **Helmet**: The Express API uses `helmet` for HTTP security headers.
- **Network Isolation**: In production, expose only the UI port behind a reverse proxy (NGINX/Caddy). Keep API, LLM, Mongo ports internal.

---

## 🗂️ Project Structure

```
lawfirm-demo/
├── frontend/               # Express static server + SPA UI
│   ├── public/index.html   # LexAI Workbench UI (single-file SPA)
│   ├── server.js           # Static file server + /healthz
│   └── Dockerfile
├── backend/                # Node.js / Express REST API
│   ├── src/
│   │   ├── server.js       # App entry, Prometheus metrics, CORS
│   │   ├── config.js       # Env-driven configuration
│   │   ├── routes/
│   │   │   ├── auth.js     # POST /api/auth/login (JWT)
│   │   │   └── llm.js      # POST /api/llm/query (proxy to LLM)
│   │   ├── errors.js       # Error factory helpers
│   │   └── logger.js       # Pino structured logger
│   ├── scripts/seed.js     # Legal corpus seeder
│   └── Dockerfile
├── llm-service/            # FastAPI + LangGraph + Ollama
│   ├── app/
│   │   ├── main.py         # FastAPI app, LangGraph chain, metrics
│   │   └── config.py       # Pydantic settings
│   ├── requirements.txt
│   └── Dockerfile
├── langchain-layer/        # Optional extended chain workers
├── observability/          # Langfuse integration worker
├── infra/
│   ├── prometheus/         # prometheus.yml scrape config
│   └── grafana/            # Provisioned dashboards + datasources
├── docs/                   # Extended documentation
├── docker-compose.yml      # Full stack orchestration
├── .env_example            # Configuration template
└── README.md
```

---

## 🛠️ Development

### Running Services Locally (without Docker)

**Backend API:**
```bash
cd backend
npm install
JWT_SECRET=dev MONGO_URL=mongodb://localhost:27017/lawfirmdemo npm start
```

**LLM Service:**
```bash
cd llm-service
pip install -r requirements.txt
LLM_BASE_URL=http://localhost:11434 uvicorn app.main:app --port 8100 --reload
```

**Frontend:**
```bash
cd frontend
npm install
node server.js
```

### Running Tests

```bash
# Backend (if tests are added)
cd backend && npm test

# LLM service
cd llm-service && pytest
```

---

## 🔧 Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `Cannot connect to Docker daemon` | Docker/Colima not running | `colima start` or start Docker Desktop |
| `mongo connection refused` | Mongo not ready | `docker compose ps` — wait for healthy; use `mongodb://mongo:27017/lawfirmdemo` inside containers |
| `LLM service unavailable` | Ollama model not pulled | `docker exec -it <ollama-container> ollama pull llama3` |
| `JWT_SECRET must be set` | Missing env var | Set `JWT_SECRET` in `.env` |
| Port conflict | Port already in use | Change `UI_PORT`, `API_PORT`, etc. in `.env` |
| No metrics in Grafana | Prometheus targets down | Check `http://localhost:9090/targets`; verify `/metrics` on containers |
| Langfuse traces missing | Keys not set | Set all three `LANGFUSE_*` vars in `.env` |
| Slow first LLM response | Model loading | Ollama loads model into RAM on first call — subsequent calls are faster |

---

## 🗺️ Roadmap

- [ ] **Vector RAG** — Qdrant integration for document-grounded answers
- [ ] **Document Upload** — PDF/DOCX ingestion pipeline
- [ ] **Multi-model support** — Model selector in UI (llama3, mistral, codellama)
- [ ] **Role-based access** — Partner / Associate / Paralegal roles
- [ ] **Audit log** — Persistent query history in MongoDB
- [ ] **Case management** — Link queries to matter/case numbers
- [ ] **Export** — Download analysis results as PDF/DOCX

---

## 🚀 Future Business Scope

LexAI Workbench is designed to evolve into a full-scale **AI Legal Operating System**. Our vision for the next 24 months includes:

*   **🌍 Global Jurisdictional Awareness** — Automated adaptation of risk markers to regional laws (GDPR, CCPA, EU AI Act, and UK Common Law).
*   **⚖️ Predictive Litigation Analytics** — Analyzing millions of past court rulings to estimate case success probabilities and settlement ranges.
*   **🔗 Blockchain-Based Smart Contracts** — Transitioning from "static" legal documents to immutable, self-executing smart contracts with cryptographic proof of intent.
*   **🏢 Enterprise Ecosystem Integration** — Native connectors for industry-standard tools like **Clio**, **iManage**, and **NetDocuments** for seamless document synchronization.
*   **🎙️ Multi-modal Evidence Analysis** — Transcription and sentiment analysis of court recordings, depositions, and video evidence using specialized specialized AI layers.
*   **🛡️ Client-Facing Legal Portals** — White-labeled interfaces for law firm clients to receive instant, AI-guided answers to routine legal inquiries and case status.

---

## 🤝 Contributing

Contributions are welcome! Please follow these conventions:

1. **Fork** the repository and create a feature branch: `git checkout -b feat/your-feature`
2. **Keep changes modular** — one concern per PR, files under 500 LOC
3. **Env-driven config** — never hardcode secrets or ports
4. **Add observability** — if you add a new route or service, expose `/metrics`
5. **Update seeds** — if you add new legal intents, add corresponding benchmark prompts
6. **Update dashboards** — if you add new metrics, update Grafana provisioning
7. **Open a PR** with a clear description of the change and why

---

## 📄 License

[MIT](LICENSE) — free to use, modify, and distribute. Not legal advice.

---

<div align="center">
Built with ⚖️ for legal teams who want AI that runs locally, observably, and securely.
</div>
