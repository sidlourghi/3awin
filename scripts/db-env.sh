#!/usr/bin/env bash
# Shared connection defaults: dockerized Supabase if docker/.env exists, else a plain local Postgres.
# POSTGRES_HOST in docker/.env is the in-network container name ("db"); from the host we always
# reach Postgres via localhost on the port Supavisor publishes (POSTGRES_PORT).
cd "$(dirname "${BASH_SOURCE[0]}")/.."
if [ -f docker/.env ]; then set -a; source docker/.env; set +a; fi
export PGHOST="${PGHOST:-localhost}"
export PGPORT="${PGPORT:-${POSTGRES_PORT:-5432}}"
export PGUSER="${PGUSER:-postgres}"
export PGPASSWORD="${PGPASSWORD:-${POSTGRES_PASSWORD:-}}"
export PGDATABASE="${PGDATABASE:-${POSTGRES_DB:-postgres}}"
