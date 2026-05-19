# Dev to Production Workflow

## Local development

1. `cp .env.example .env`
2. `make dev-backend` — Postgres + API with hot reload
3. `make dev-mobile` — Expo; set `EXPO_PUBLIC_API_BASE_URL`

## Branches

- `main` — stable
- Feature branches → PR

## PR workflow

1. Run `make test` and `make lint` locally
2. Open PR; CI runs backend, shared, mobile, Docker build
3. Review safety-sensitive changes (red flags, prompts, disclaimers)

## CI

`.github/workflows/ci.yml` — pytest, ruff, ESLint, tsc, docker build

## Docker

- `docker-compose.yml` for local stack
- `make docker-build` for image verification

## Staging (concept)

- Deploy API container + managed Postgres
- Point mobile staging build at staging API URL
- Seed anatomy JSON via image bake or volume

## Deployment (concept)

- API: container orchestration (e.g. Fly.io, ECS, Cloud Run)
- DB: managed Postgres
- Secrets: `LLM_API_KEY`, `DATABASE_URL` via secret manager

## Monitoring (concept)

- `/health` and `/ready` for probes
- Structured logs without PHI/free-text in prod
- Alert on 5xx rate

## Rollback

- Previous container image tag
- DB migrations backward-compatible or reversible scripts

## Rate limiting (future)

Documented placeholder — add middleware or API gateway in production.
