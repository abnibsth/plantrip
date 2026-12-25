.DEFAULT_GOAL := help

BACKEND := backend
FRONTEND := frontend

# Everything `make gen` writes. Never edit these by hand.
GEN_PATHS := $(BACKEND)/internal/store $(BACKEND)/internal/httpapi/apigen $(FRONTEND)/src/lib/api

# Load .env so targets like `migrate` work without exporting anything by hand.
# Real environment variables still win, and a missing .env is not an error.
-include .env
export

# Fail with a readable message instead of handing goose an empty connection
# string, which it reports as an unrelated parse error.
require-db-url = $(if $(strip $(DATABASE_URL)),,$(error DATABASE_URL is not set. Copy .env.example to .env))

# Keep recipes to single portable commands: this Makefile runs under both
# /bin/sh (Linux, CI, Git Bash) and cmd.exe (plain Windows shell).
#
# $(MAKE) is always single-quoted. Under sh an unquoted path would be word-split
# on spaces, and a backtick anywhere in it -- Windows home directories can
# contain one -- would be read as command substitution.

.PHONY: help
help: ## Show the available targets
	@echo "make dev      - database, api (:8081), and web (:3000)"
	@echo "make migrate  - run database migrations"
	@echo "make gen      - generate code from openapi.yaml and SQL queries"
	@echo "make test     - Go and web tests"
	@echo "make lint     - golangci-lint, eslint, tsc --noEmit"
	@echo "make db-up    - start PostgreSQL only"
	@echo "make db-down  - stop PostgreSQL"
	@echo "make db-reset - delete the database volume and start fresh"

# ---------------------------------------------------------------- development

.PHONY: dev
dev: db-up ## Start database, api, and web
	'$(MAKE)' -j 2 dev-api dev-web

.PHONY: dev-api
dev-api:
	cd $(BACKEND) && go run ./cmd/server

.PHONY: dev-web
dev-web:
	cd $(FRONTEND) && npm run dev

# ------------------------------------------------------------------- database

.PHONY: db-up
db-up: ## Start PostgreSQL and wait until it is healthy
	docker compose up -d --wait db

.PHONY: db-down
db-down: ## Stop PostgreSQL
	docker compose down

.PHONY: db-reset
db-reset: ## Drop the database volume and start fresh
	docker compose down -v
	'$(MAKE)' db-up
	'$(MAKE)' migrate

.PHONY: migrate
migrate: ## Apply database migrations
	$(call require-db-url)
	cd $(BACKEND) && go tool goose -dir db/migrations postgres "$(DATABASE_URL)" up

.PHONY: migrate-down
migrate-down: ## Roll back the last migration
	$(call require-db-url)
	cd $(BACKEND) && go tool goose -dir db/migrations postgres "$(DATABASE_URL)" down

.PHONY: migrate-status
migrate-status: ## Show which migrations have been applied
	$(call require-db-url)
	cd $(BACKEND) && go tool goose -dir db/migrations postgres "$(DATABASE_URL)" status

.PHONY: migrate-new
migrate-new: ## Create a migration: make migrate-new name=add_trips
	cd $(BACKEND) && go tool goose -dir db/migrations -s create $(name) sql

# ------------------------------------------------------------------ code gen

.PHONY: gen
gen: gen-api gen-sql gen-types ## Generate all code from openapi.yaml and SQL queries

.PHONY: gen-api
gen-api:
	cd $(BACKEND) && go tool oapi-codegen -config oapi-codegen.yaml openapi.yaml

.PHONY: gen-sql
gen-sql:
	cd $(BACKEND) && go tool sqlc generate

.PHONY: gen-types
gen-types:
	cd $(FRONTEND) && npm run gen:types

.PHONY: gen-check
# --intent-to-add first, so a brand new generated file shows up in the diff
# instead of sitting untracked and passing the check.
gen-check: gen ## Fail if generated code is out of date (used by CI)
	git add --intent-to-add -- $(GEN_PATHS)
	git diff --exit-code -- $(GEN_PATHS)

# --------------------------------------------------------------- test & lint

.PHONY: test
test: test-api test-web ## Run Go and web tests

.PHONY: test-api
test-api:
	cd $(BACKEND) && go test ./...

.PHONY: test-web
test-web:
	cd $(FRONTEND) && npm test

.PHONY: lint
lint: lint-api lint-web ## Run golangci-lint, eslint, and tsc --noEmit

.PHONY: lint-api
lint-api:
	cd $(BACKEND) && go vet ./...
	cd $(BACKEND) && go tool golangci-lint run

.PHONY: lint-web
lint-web:
	cd $(FRONTEND) && npm run lint
	cd $(FRONTEND) && npm run typecheck
