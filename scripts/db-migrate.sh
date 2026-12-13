#!/usr/bin/env bash
# Applies supabase/migrations/*.sql, in order, to the dev Supabase database.
set -euo pipefail
cd "$(dirname "$0")/.."
source scripts/db-env.sh
for f in supabase/migrations/*.sql; do
  echo "applying $f"
  psql -q -v ON_ERROR_STOP=1 -f "$f"
done
echo "migrations applied"
