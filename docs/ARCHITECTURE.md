# Architecture

- Modular Django monolith in `backend/apps/`: `accounts` (custom User, roles), `campaigns` (Category, Campaign, CampaignReview, `services.py` state machine), `audit` (immutable AuditLog). Planned: `verification`, `contributions`, `moderation` (reports), `privacy`.
- Versioned REST API `/api/v1/`, OpenAPI at `/api/v1/docs/`. Session auth + CSRF (`/auth/csrf/`), cookies HttpOnly/SameSite=Lax/Secure outside DEBUG. Separate Next.js frontend consumes the API.
- Status transitions only through `campaigns/services.py` (row-locked, transactional, audited). `status` is read-only in every serializer and in Django admin.
- Roles (`user`, `moderator`, `admin`) are set server-side only. Owners cannot review their own campaigns.
- Public IDs are UUIDs; owner endpoints scope the queryset to the owner (404 for others).
- Money: integer DZD in `goal_amount` + explicit `currency`; no floats. Raised totals will come only from valid contribution records.
- Storage (planned): public images and private evidence in separate locations; private files served only via authorised endpoints.
- Frontend i18n library: `next-intl` (existing). Arabic default RTL; logical CSS properties.
- Database: PostgreSQL target via `DATABASE_URL`. This machine has no PostgreSQL/Docker, so tests ran on SQLite; **PostgreSQL has not yet been exercised**.
