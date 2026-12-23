# Decisions log

| Date | Decision | Reason | Owner approval |
|---|---|---|---|
| 2026-12-19 | Work on branch `feature/3awin-django-platform` from `origin/main`; no history changes | Project brief §16 | Instruction in kickoff prompt |
| 2026-12-19 | Backend is Django/DRF in `backend/`; Supabase/RLS stack is superseded (not yet deleted) | Project brief §6; kickoff prompt | Yes (kickoff prompt) |
| 2026-12-19 | Tests run on SQLite fallback when `DATABASE_URL` unset; PostgreSQL is the target and used when configured | No Postgres/Docker on this machine | Assumption — revisit when Postgres available |
| 2026-12-19 | The local project brief stays git-ignored | Remote history shows owner untracked it on purpose | Pending confirmation |
