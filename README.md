# Tadamon project kit

Drop these files into an empty project folder, then open Claude Code there and type `/next`.

- `CLAUDE.md`: short rules Claude reads every session
- `docs/`: details (legal, architecture, payments, design, security, verification SOP, roadmap, testing, i18n, ADRs, open legal questions)
- `supabase/migrations/0001_init.sql`: full schema with RLS, guards and audit (tested: 35/35 checks pass on PostgreSQL 16)
- `supabase/tests/`: SQL tests; `00_supabase_shim.sql` is for plain Postgres only
- `.claude/commands/`: /next, /guardrails, /review, /rtl-check, /migration
- `scripts/test-db.sh`: run the DB tests on a throwaway Postgres database
