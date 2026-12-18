#!/usr/bin/env bash
# Runs the migration + RLS tests on a THROWAWAY plain PostgreSQL database (not Supabase).
# Usage: PGHOST=localhost PGUSER=postgres scripts/test-db.sh
set -euo pipefail
DB="${TEST_DB:-3awin_test}"
cd "$(dirname "$0")/.."
psql -q -v ON_ERROR_STOP=1 -d postgres -c "drop database if exists \"$DB\"" -c "create database \"$DB\""
psql -q -v ON_ERROR_STOP=1 -d "$DB" -f supabase/tests/00_supabase_shim.sql
for f in supabase/migrations/*.sql; do psql -q -v ON_ERROR_STOP=1 -d "$DB" -f "$f"; done
psql -q -tA -v ON_ERROR_STOP=1 -d "$DB" -f supabase/tests/10_rls_and_guards.sql 2>&1 | grep -E "PASS|FAIL|ERROR|ALL TESTS" | sed 's/^psql:[^ ]* //'
