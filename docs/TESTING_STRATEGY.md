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

Last result: 37 passed (SQLite). Frontend vitest and Playwright not yet run for this branch.
