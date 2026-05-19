# Architecture

## Overview

AthleteAid is a monorepo with three deployable concerns:

1. **Mobile** (`apps/mobile`) — Expo React Native, Expo Router, triage UX
2. **API** (`apps/api`) — FastAPI, service modules, Postgres persistence
3. **Shared** (`packages/shared`) — Zod schemas and types

Future **ML** (`ml/`) holds training and inference code for a body-region classifier only.

## Mobile app

- File-based routing under `app/`
- `TriageContext` holds session state across screens
- Calls REST API via `src/api/client.ts`
- `EXPO_PUBLIC_API_BASE_URL` configures backend host

## FastAPI backend

### Service modules (tool-like design)

| Module | Role |
|--------|------|
| `anatomy_service` | Load region taxonomy from JSON |
| `red_flag_service` | Deterministic urgent screening |
| `retrieval_service` | Keyword/tag RAG from curated JSON |
| `image_service` | Safe upload + MVP placeholder classifier |
| `llm_service` | Structured report generation (OpenAI JSON mode) |
| `report_validator` | Schema + disclaimer + anti-diagnosis scan |
| `triage_agent` | Orchestrates workflow and persistence |

Services are plain Python functions/classes — no MCP in MVP. They can later map 1:1 to MCP tools.

### LLM orchestration

1. Normalize intake
2. Anatomy lookup
3. Red-flag screen (rules, not LLM)
4. Retrieve snippets
5. LLM or **fallback** report if `LLM_API_KEY` unset
6. Validate; retry once; else fallback
7. Persist `TriageSession`

### Database

- Postgres via SQLAlchemy async
- `triage_sessions` stores symptoms, image metadata, report JSON
- Alembic migrations in `apps/api/alembic/`

## Future ML

- Broad region classifier under `ml/src/athleteaid_ml/`
- Wired through `image_service` only; never overrides red flags

## Future MCP extension

See [optional_mcp_extension.md](./optional_mcp_extension.md).
