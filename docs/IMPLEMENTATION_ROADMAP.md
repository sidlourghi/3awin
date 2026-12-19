# Implementation roadmap

| Phase | Status | Evidence |
|---|---|---|
| 0 Audit | ✅ | `docs/audits/` (no deletions made) |
| 1 Architecture | 🟡 | `docs/ARCHITECTURE.md`; PRD, DB schema, legal research docs pending |
| 2 Backend foundation | 🟡 | Django project, migrations, settings; PostgreSQL unverified |
| 3 Authentication | 🟡 | register/login/logout/me/deletion request; email verification & reset pending |
| 4 Campaigns | 🟡 | CRUD, lifecycle, public list/filters; images/updates pending |
| 5 Verification | 🟡 | review service + checks list; document upload pending |
| 6-12 | ⬜ | not started |

## Phase report (session 1)
Implemented: see README. Tests: 23 passed (SQLite). Commit/push: **not done — Git identity unset** (see audit).
