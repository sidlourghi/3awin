#!/usr/bin/env bash
# npm run db:test: runs supabase/tests on a throwaway database inside whichever
# Postgres is reachable (dockerized Supabase if docker/.env exists, else a plain
# local Postgres) via scripts/test-db.sh.
set -euo pipefail
cd "$(dirname "$0")/.."
source scripts/db-env.sh
exec scripts/test-db.sh
