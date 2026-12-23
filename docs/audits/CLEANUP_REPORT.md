# Cleanup report

Nothing has been deleted so far. Candidates (verify before removal):

| Item | Former purpose | Reason | Replacement | Impact | Status |
|---|---|---|---|---|---|
| `supabase/` | RLS schema + SQL tests | Second auth/DB system forbidden by the project brief §6 | Django models + pytest | Business rules must be ported first (guard triggers: campaign, verification, expense) | Keep until ported |
| `docker/` (Supabase stack) | Self-hosted Supabase | Same | Plain PostgreSQL service | None to runtime | Keep until ported |
| `scripts/db-*.sh`, `test-db.sh` | Run SQL tests | Tied to Supabase | pytest | None | Keep until ported |
| `docs/03-payments-chargily.md` | Real-provider design | Real payments disabled | `SandboxProvider` | None | Keep, mark deferred |
| `project-steps.md` | Progress log | Duplicates roadmap | `docs/IMPLEMENTATION_ROADMAP.md` | None | Merge later |
