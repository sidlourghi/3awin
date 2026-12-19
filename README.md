# 3AWIN (عاون)

Donation-based crowdfunding platform for Algeria — "Together, We Make a Difference."
Creator and owner: **SidLourghi**.

## Honest status
Early development. **Sandbox only — no real money is collected, and no payment provider is integrated.**
Implemented and tested (backend): custom user model, session auth, campaign lifecycle with server-side state machine, moderation review with audit log, public campaign API, rate limiting, OpenAPI docs.
Also implemented: email verification, password reset, private evidence upload/download (owner or moderator only, audited). Submission requires a verified email and at least one document.
Sandbox contributions (simulation only, idempotent, server-side totals) are implemented: see `docs/API_DOCUMENTATION.md`. **No real payment provider exists and none can be enabled.**
Not yet implemented: dashboards, legal pages, frontend integration with the API, Playwright E2E.
Legal documents and compliance research are **drafts requiring review by qualified Algerian counsel**. Nothing here is a compliance claim.

## Status update
Implemented and tested end to end (Playwright 36/36, backend 94 on PostgreSQL): API-integrated Next.js frontend (ar/fr/en, RTL), registration/verification/reset, campaign creation + private evidence + submission, moderator review UI with audit trail, sandbox contributions with receipts/history, campaign updates, notifications, abuse reports, privacy settings (consent records, data export/requests), cookie consent, legal **drafts** in 3 languages, production configuration (health checks, Docker, Caddy — **Docker files untested here**; nothing deployed).
Not done: real payments (blocked by design), legal review, SMTP/real email, image uploads for campaigns, admin dashboard beyond Django admin, 2FA, automated retention/deletion, manual screen-reader audit, Hallmark review (tool not available).

## Layout
- `backend/` — Django + DRF (`/api/v1/`), PostgreSQL target (SQLite fallback for local tests only)
- `frontend/` — Next.js + TypeScript + Tailwind + next-intl; `npm run dev|build|typecheck|lint|test|e2e`
- `deploy/` — production compose/Caddy templates; `supabase/` and `docker/` are a superseded prototype kept until reviewed (see `docs/audits/CLEANUP_REPORT.md`)
- `docs/` — architecture, security, testing, roadmap, decisions, audits

## Backend quick start
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python -m pip install -r requirements.txt
copy .env.example .env   # then edit
.\.venv\Scripts\python manage.py migrate
.\.venv\Scripts\python manage.py runserver
.\.venv\Scripts\python -m pytest
```
API docs: `/api/v1/docs/`.
