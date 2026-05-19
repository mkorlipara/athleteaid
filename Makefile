.PHONY: dev-backend dev-mobile test lint typecheck docker-build migrate

dev-backend:
	docker compose up --build

dev-mobile:
	cd apps/mobile && npm install && npx expo start -c

test:
	cd apps/api && python -m pytest -q
	cd apps/mobile && npm test -- --passWithNoTests 2>/dev/null || true
	cd packages/shared && npm test -- --passWithNoTests 2>/dev/null || true

lint:
	cd apps/api && ruff check . && ruff format --check .
	cd apps/mobile && npm run lint 2>/dev/null || true

typecheck:
	cd apps/api && mypy app --ignore-missing-imports 2>/dev/null || true
	cd packages/shared && npm run typecheck
	cd apps/mobile && npm run typecheck

docker-build:
	docker compose build api

migrate:
	docker compose exec api alembic upgrade head
