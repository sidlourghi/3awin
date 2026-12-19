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

## Layout
- `backend/` — Django + DRF (`/api/v1/`), PostgreSQL target (SQLite fallback for local tests only)
- `src/` — existing Next.js frontend (to move to `frontend/`); `supabase/` and `docker/` are a superseded prototype (see `docs/audits/CLEANUP_REPORT.md`)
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
