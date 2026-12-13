# 08 · Testing

| Layer | Tool | Where | Must cover |
|---|---|---|---|
| Database / RLS | SQL tests | `supabase/tests/` | every policy and guard: allowed **and** blocked cases |
| Unit | Vitest | `src/**/*.test.ts` | formatting, validation, crypto, payment signature, provider parsing |
| E2E | Playwright | `tests/e2e/` | donor, association, verifier, admin flows, each in **ar and fr**, at **360px and 1280px** |
| Accessibility | axe in Playwright | e2e | no serious violations on public pages |

## DB tests
`supabase/tests/10_rls_and_guards.sql` already has 35 checks (all passing on PostgreSQL 16).
- On the dev Supabase: `npm run db:test` (apply migrations to a fresh DB, then run the test file).
- On plain Postgres without Supabase: `scripts/test-db.sh` (loads `00_supabase_shim.sql` first; **the shim is test-only**).

Rule: **every new policy or trigger gets at least one "allowed" and one "blocked" test.** Use `t.check(name, condition)` and `t.fails(name, sql, error_pattern)`.

## Fixtures
Only clearly fake data ("جمعية تجريبية", phone `0555 00 00 00`). Never real people, photos or medical documents.

## CI (GitHub Actions)
lint → typecheck → unit → DB tests (Postgres service + shim) → build → e2e (on the main branch).
