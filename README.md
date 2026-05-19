# AthleteAid

**Educational sports injury triage for athletes** — mobile-first, portfolio-grade monorepo demonstrating product engineering, FastAPI backend design, LLM orchestration, RAG, deterministic safety rules, and production-style workflows.

> **This is not a medical diagnosis tool.** AthleteAid helps users reason about anatomy and injury patterns and when to seek care. Every report includes: *"This is not a medical diagnosis. Seek a licensed clinician for diagnosis or urgent care if symptoms are severe or worsening."*

![Screenshots placeholder](./docs/assets/screenshots-placeholder.png)

## Why mobile-first

Athletes capture symptoms at the gym, field, or trail. A native Expo app provides thumb-friendly intake, camera access, and offline-tolerant UX patterns while the API handles triage logic centrally.

## Architecture

```
┌─────────────────┐     HTTPS/JSON      ┌──────────────────────────────────┐
│  Expo Mobile    │ ──────────────────► │  FastAPI (apps/api)              │
│  apps/mobile    │                       │  ├ anatomy_service               │
└─────────────────┘                       │  ├ red_flag_service (rules)      │
        │                                 │  ├ retrieval_service (JSON RAG)  │
        │                                 │  ├ image_service (upload)        │
        ▼                                 │  ├ triage_agent (orchestration)  │
 packages/shared (Zod/types)              │  └ report_validator              │
                                          └──────────────┬───────────────────┘
                                                         │
                                          ┌──────────────▼──────────────┐
                                          │  PostgreSQL                  │
                                          └──────────────────────────────┘
```

See [docs/architecture.md](./docs/architecture.md) for details.

## Why MCP is not in the MVP

This app has **one mobile client and one backend**. Direct service modules are simpler, testable, and sufficient. MCP is documented as a [future extension](./docs/optional_mcp_extension.md) only.

## Portfolio highlights

- End-to-end triage flow (body map → symptoms → optional photo → report)
- Deterministic red-flag engine with golden tests
- Curated JSON retrieval + LLM structured report (fallback without API key)
- Strict Pydantic report schema + anti-diagnosis validation
- Docker Compose local backend, GitHub Actions CI
- Shared TypeScript/Zod types between mobile and docs

## Quick start

### Prerequisites

- Docker Desktop
- Node 20+
- Python 3.12+ (optional for local API without Docker)

### Backend

```bash
cp .env.example .env
# Optional: set LLM_API_KEY for OpenAI-compatible reports

make dev-backend
```

API: http://localhost:8000  
Docs: http://localhost:8000/docs

### Mobile

```bash
cd apps/mobile
cp .env.example .env
npm install
make dev-mobile   # from repo root, or: npx expo start
```

**API URL**

| Environment | `EXPO_PUBLIC_API_BASE_URL` |
|-------------|----------------------------|
| iOS Simulator | `http://localhost:8000` |
| Physical device | `http://<your-lan-ip>:8000` |

Find LAN IP: `ipconfig getifaddr en0` (macOS Wi‑Fi).

## Commands

| Command | Description |
|---------|-------------|
| `make dev-backend` | Postgres + FastAPI via Docker Compose |
| `make dev-mobile` | Expo dev server |
| `make test` | Backend (+ mobile if configured) tests |
| `make lint` | Ruff + ESLint |
| `make typecheck` | mypy (optional) + TS |
| `make docker-build` | Build API image |

## Example triage request

```bash
curl -s -X POST http://localhost:8000/triage \
  -H "Content-Type: application/json" \
  -d '{
    "symptoms": {
      "selected_region": "knee",
      "selected_side": "left",
      "onset": "sudden",
      "mechanism": "twist",
      "pain_severity": 6,
      "pain_quality": "sharp",
      "swelling": "moderate",
      "bruising": "no",
      "reduced_range_of_motion": "yes",
      "numbness_or_tingling": "no",
      "weakness": "no",
      "able_to_bear_weight": "yes",
      "free_text_description": "Twisted knee playing soccer"
    }
  }' | jq '.report.disclaimer, .has_urgent_red_flags'
```

## Testing

```bash
cd apps/api && pip install -e ".[dev]" && pytest -q
cd packages/shared && npm ci && npm test
cd apps/mobile && npm ci && npm test
```

## Roadmap

- [ ] pgvector embeddings for retrieval
- [ ] Broad body-region image classifier (not injury detection)
- [ ] Rate limiting and auth for production
- [ ] Staging deployment + observability
- [ ] Optional MCP tool exposure for external agents

## Documentation

- [Architecture](./docs/architecture.md)
- [Product requirements](./docs/product_requirements.md)
- [Mobile UX](./docs/mobile_ux.md)
- [API contract](./docs/api_contract.md)
- [ML pipeline](./docs/ml_pipeline.md)
- [Responsible AI & safety](./docs/responsible_ai_safety.md)
- [Dev to prod](./docs/dev_to_prod_workflow.md)
- [Optional MCP extension](./docs/optional_mcp_extension.md)

## License

MIT (portfolio use)
