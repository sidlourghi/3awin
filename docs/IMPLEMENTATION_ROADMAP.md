# Implementation roadmap

Legend: ✅ implemented and tested · 🟡 partial · ⬜ not started · ⛔ blocked

| Phase | Status | Evidence / gaps |
|---|---|---|
| 0 Audit | ✅ | `docs/audits/` |
| 1 Architecture | ✅ | ARCHITECTURE, PRD, DATABASE_SCHEMA, THREAT_MODEL, DATA_INVENTORY |
| 2 Backend foundation | ✅ | Django/DRF, migrations, PostgreSQL 16.2 verified |
| 3 Authentication | 🟡 | register/login/verify/reset/profile/deletion request ✅; SMTP not configured, no 2FA |
| 4 Campaigns | 🟡 | CRUD, lifecycle, filters, updates ✅; campaign images ⬜ |
| 5 Verification | ✅ | private evidence, moderator review, checks list, audit |
| 6 Sandbox contributions | ✅ | idempotent, server totals, receipts; real payments ⛔ by design |
| 7 Dashboards & communication | 🟡 | user dashboard, moderation UI, notifications ✅; admin dashboard = Django admin only; no email notifications |
| 8 Privacy & legal | 🟡 | consent, requests, export, cookie banner, drafts in ar/fr/en ✅; **legal review ⛔ external**; retention job ⬜ |
| 9 Accessibility & design | 🟡 | axe scans clean, keyboard, RTL; manual SR audit + Hallmark review ⬜ |
| 10 Security review | 🟡 | tests for IDOR/escalation/throttle/uploads; no external pen test, no dependency audit run |
| 11 Testing | ✅ | backend 92(+2 PG-only), E2E 36, vitest 9 |
| 12 Deployment preparation | 🟡 | Docker/compose/Caddy/health/backups docs written; **Docker never built here**, nothing deployed |
