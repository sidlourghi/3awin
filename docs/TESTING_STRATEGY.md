# Testing strategy and traceability

Run: `cd backend; .\.venv\Scripts\python -m pytest` (settings `config.settings_test`).

| Acceptance criterion | Test | Status |
|---|---|---|
| Unverified campaigns cannot be published | `test_unverified_campaign_cannot_be_approved_or_published`, `test_draft_not_public` | ✅ |
| Owners cannot approve own campaigns | `test_owner_cannot_approve_own_campaign` | ✅ |
| Ordinary users cannot access admin APIs | `test_regular_user_cannot_use_moderation_api` | ✅ |
| Cross-user access (IDOR) | `test_idor_other_users_campaign` | ✅ |
| Admin actions audited | `test_full_happy_path_and_audit`, `test_audit_log_immutable` | ✅ |
| Marketing consent not forced | `test_terms_required_marketing_not` | ✅ |
| Role escalation blocked | `test_cannot_self_assign_role`, `test_owner_cannot_set_status_via_api` | ✅ |
| Sandbox marked simulated | `test_full_happy_path_and_audit` (public notice) | 🟡 partial (no contributions yet) |
| Users cannot access other users' private documents; sensitive docs stay private; document access audited | `test_documents.py` (other user 404, anonymous denied, audited downloads, not in public API) | ✅ |
| Sandbox simulated; no real money; duplicate confirmations do not duplicate; totals from valid server records; owners cannot alter payment records | `test_contributions.py` | ✅ (SQLite) |
| Concurrency (threads) | `test_concurrent_*` | ⏭ skipped on SQLite; runs only on PostgreSQL |
| Duplicate payments, totals, owners vs payment records, cookie consent, legal pages, privacy requests, a11y, business placeholders | — | ⬜ not implemented |

Last result (2026-12-19): **SQLite 92 passed, 2 skipped; PostgreSQL 16.2 94 passed, 0 skipped**, including two real multi-threaded tests (8 concurrent initiations with one idempotency key -> 1 row; 8 concurrent confirmations -> counted once).

## End-to-end (Playwright)
`cd frontend; npm run e2e` starts Django (throwaway SQLite + file mail backend, port 8100) and Next dev (3100). 21 journeys: registration, email verification, login/logout, password reset, campaign creation, evidence upload (incl. rejected file), submission, owner/other-user/anonymous authorization, moderator approve/reject/request changes, self-review blocked, sandbox contribution + receipt + history + totals, idempotency, failed/cancelled not counted, cookie consent, privacy settings/export/requests, legal pages ar/fr/en, mobile nav + RTL, keyboard. Last run: **36 passed** (35 desktop + 1 mobile), including 13 axe-core WCAG 2.0/2.1/2.2 A/AA scans (no serious/critical violations on 12 pages in ar/fr/en + the cookie banner) and updates/notifications/reports. Axe finds only part of the accessibility issues; manual screen-reader testing has NOT been done.
Other frontend checks: `npm run typecheck`, `npm run lint`, `npm test` (vitest), `npm run build`.

## Running against PostgreSQL
```powershell
$env:DATABASE_URL = "postgresql://USER:PASSWORD@HOST:5432/DBNAME"   # role needs CREATEDB (pytest creates test_DBNAME)
$env:TEST_USE_ENV_DB = "1"
.\.venv\Scripts\python -m pytest
```
Without `TEST_USE_ENV_DB=1`, tests ignore `DATABASE_URL` and use SQLite. This run used the throwaway embedded server from the `pgserver` pip package (not a project dependency; its Windows build lacks time-zone data, which had to be copied in from the `tzdata` package). A normal PostgreSQL install needs no workaround. Staging/production PostgreSQL (managed instance, backups, TLS) is still to be provisioned by the owner.
. Frontend vitest and Playwright not yet run for this branch.
