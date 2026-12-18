# Project Steps — 3AWIN

Development history and progress tracker for **3AWIN** (formerly "Tadamon" — renamed December 2026, see `docs/decisions/0003-rename-to-3awin.md`), the Algerian charity crowdfunding platform. Updated as work happens; see `docs/07-roadmap.md` for the authoritative, checkbox-level roadmap this summarizes.

Status legend: `[COMPLETED]` all tasks + acceptance checks + tests verified · `[IN PROGRESS]` some tasks done, rest pending · `[NOT STARTED]` no work done yet.

---

## [IN PROGRESS] Phase 0 — Foundation

**Done and verified this session:**
- Platform renamed from "Tadamon" to **3AWIN** — brand/title (`src/config/site.ts`, `ar.json`/`fr.json`/`en.json`), npm package slug (`package.json`: `3awin`), `README.md`. Documented in `docs/decisions/0003-rename-to-3awin.md`. Verified: `npm run lint`, `npm run typecheck`, `npm run build` all pass after the rename.
- `CLAUDE.md` untracked from Git (was already in `.gitignore` but had never been removed from the index since the initial commit) — stays in the working directory, no longer published to GitHub.
- `src/config/wilayas.ts` added: all 69 wilayas (`{ code, name_ar, name_fr }`), matching the `wilaya_code between 1 and 69` constraint already in `supabase/migrations/0001_init.sql`. Codes 1-58 are the stable historical + 2019 wilayas. Codes 59-69 (2026 additions under Loi 26-06 / Decree 26-206) are sourced from secondary coverage citing that decree — **not yet cross-checked against the primary Journal Officiel text**; flagged in `docs/open-questions.md` #9 for lawyer sign-off before relying on it as legally final.
- Added Vitest (dev dependency) + `src/config/wilayas.test.ts`: asserts 69 entries, 69 unique codes covering 1-69, and non-empty `name_ar`/`name_fr` for each. **3/3 tests pass** (`npm run test`).

**Carried over from before this session (previously done):** Next.js/TS/Tailwind/next-intl scaffold, RTL confirmed (`/ar` = `dir="rtl"`, `/fr` = `ltr`), design tokens + `Button`/`Input`/`Badge`/`DualProgress` on `/dev/ui`, full DB schema + guard triggers (`guard_campaign`, `guard_verification`, `guard_expense`, `campaign_badges()`) in `supabase/migrations/0001_init.sql`, matching `supabase/tests/10_rls_and_guards.sql`, docker Supabase config, full `docs/` set, ADRs 0001-0002.

**Blocked — infrastructure unavailable in this environment:**
- `npm run db:up` (bring up self-hosted Supabase via Docker) — **Docker is not installed/available here.** Cannot verify Studio opens locally.
- Applying `supabase/migrations/0001_init.sql` to a running database, and `npm run db:test` — blocked by the same missing Docker, and `scripts/test-db.sh`'s plain-Postgres fallback also needs a `psql`/Postgres binary, which is likewise unavailable here. **"ALL TESTS PASSED" has not been re-verified in this session** (it was last verified at 35/35 per `docs/08-testing.md`, but that predates this session and wasn't re-run here).
- These need to be run on a machine with Docker (or Postgres) installed — the next session with that environment should run `npm run db:up` → `npm run db:migrate` → `npm run db:test` and report the actual output before ticking those roadmap boxes.

**Remaining to complete Phase 0:** the three blocked items above.

---

## [NOT STARTED] Phase 1 — Auth & profiles
Email sign-up/login + phone OTP, profile page, staff TOTP 2FA. Depends on Supabase Auth being up (Phase 0 blocker above).

## [NOT STARTED] Phase 2 — Associations & verification
Association registration + documents, authorizations CRUD, verification queues (SOP in `docs/06`), admin verify flow.

## [NOT STARTED] Phase 3 — Cases & campaigns
Case submission wizard, adoption flow, campaign editor, admin review, public pages (home/discover/campaign/association).

## [NOT STARTED] Phase 4 — Donations (test mode)
Chargily test account settings, `/api/checkout` + webhook + receipts, test-mode banner, donor history. Must follow `docs/03-payments-chargily.md` exactly — no invented fields/endpoints.

## [NOT STARTED] Phase 5 — Transparency & safety
Updates/expenses/invoices timeline, reports + suspend flow, reconciliation page, audit log viewer.

## [NOT STARTED] Phase 6 — Hardening & pilot
Security checklist (`docs/05`), legal pages, production VPS deploy (Caddy, backups, restore drill), 2-3 association pilot.

## [NOT STARTED] Phase 7 — Live payments
Gated entirely behind written legal sign-off — see `docs/open-questions.md` (9 open questions, including the new #9 on wilaya data).

---

## Session log

### 2026-12-18
- Renamed platform Tadamon → 3AWIN (ADR 0003). Commits: `chore: stop tracking CLAUDE.md`, `feat: rename platform to 3AWIN`.
- Added `src/config/wilayas.ts` + test + Vitest setup. Commit: `feat: add config/wilayas.ts for all 69 wilayas`.
- Identified infrastructure blocker: no Docker/Postgres available in this environment, so `db:up`/`db:migrate`/`db:test` could not be executed or re-verified here.
- All commits pushed to `origin/main` (`https://github.com/sidlourghi/3awin.git`).

## Suggested next step
On a machine with Docker available: run `npm run db:up`, confirm Studio opens, run `npm run db:migrate` and `npm run db:test`, and report the actual pass/fail output — that closes out the last two unchecked Phase 0 items. In parallel, get the wilaya 59-69 data (`docs/open-questions.md` #9) confirmed against the primary Journal Officiel text.
