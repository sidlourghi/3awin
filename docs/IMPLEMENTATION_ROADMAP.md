# Implementation roadmap

| Phase | Status | Evidence |
|---|---|---|
| 0 Audit | ✅ | `docs/audits/` (no deletions made) |
| 1 Architecture | 🟡 | `docs/ARCHITECTURE.md`; PRD, DB schema, legal research docs pending |
| 2 Backend foundation | 🟡 | Django project, migrations, settings; PostgreSQL unverified |
| 3 Authentication | 🟡 | + email verification and password reset (console email backend; SMTP not configured) |
| 4 Campaigns | 🟡 | CRUD, lifecycle, public list/filters; images/updates pending |
| 5 Verification | 🟡 | review service + checks list; private document upload/download done; moderator document-review UI pending |
| 6 Sandbox contributions | 🟡 | provider interface, sandbox provider, idempotent lifecycle, totals, receipts; frontend + PostgreSQL concurrency run pending |
| 7-12 | ⬜ | not started |

## Phase report (session 1)
Implemented: see README. Tests: 23 passed (SQLite). Commit/push: **not done — Git identity unset** (see audit).
