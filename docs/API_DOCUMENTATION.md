# API (v1)

Base `/api/v1/`. Interactive OpenAPI: `/api/v1/docs/`. Session auth; send `X-CSRFToken` (from `GET auth/csrf/`) on unsafe requests.

## Auth
`POST auth/register/` · `auth/login/` · `auth/logout/` · `GET/PATCH auth/me/` · `POST auth/deletion-request/` · `auth/verify-email/request/` · `auth/verify-email/confirm/` · `auth/password-reset/` · `auth/password-reset/confirm/`

## Campaigns
Public: `GET categories/`, `GET campaigns/?category=&wilaya=&q=`, `GET campaigns/{id}/`.
Owner: `GET/POST me/campaigns/`, `GET/PATCH me/campaigns/{id}/`, `POST me/campaigns/{id}/submit|cancel|launch/`, `GET/POST me/campaigns/{id}/documents/` (multipart), `GET documents/{id}/download/` (owner or moderator, audited).
Moderator: `GET moderation/campaigns/`, `POST moderation/campaigns/{id}/approve|reject|request-changes|suspend/`.

## Moderation (moderator/admin only; others get 403)
`GET moderation/campaigns/?status=pending_review|needs_changes|approved|active|rejected|suspended|all` · `GET moderation/campaigns/{id}/` (owner contact, documents metadata, review history, audit trail; the view is audited) · `GET moderation/campaigns/{id}/documents/` · decisions as above. File paths are never returned; files are downloaded via `documents/{id}/download/` (audited).

## Privacy
`POST privacy/cookie-consent/` (anonymous; stores purpose/choice/version only) · `GET/PATCH me/privacy/` (`marketing_opt_in`) · `GET/POST me/privacy/requests/` (`type`: access|correction|deletion; one open request per type) · `GET me/privacy/export/` (JSON of the caller's own data). Staff process requests in Django admin (audited). Profile correction: `PATCH auth/me/`.

## Engagement
`GET campaigns/{id}/updates/` (public) · `POST me/campaigns/{id}/updates/` (owner, live campaigns only; notifies contributors with succeeded contributions) · `GET me/notifications/` (`unread`, `results`) · `POST me/notifications/` (mark all read) · `POST campaigns/{id}/report/` (reason fraud|false_info|illegal|copyright|other; one open report per user+campaign; reporter identity never public) · `GET moderation/reports/?status=open|actioned|dismissed|all` · `POST moderation/reports/{id}/resolve/` (`status`, `note`; audited).
Health: `GET /healthz`, `GET /readyz` (outside `/api/v1`).

## Sandbox contributions — **Simulation — no real money**
All responses carry `simulation_notice: "Simulation — no real money"`; `is_simulation` is always `true`.

| Endpoint | Notes |
|---|---|
| `POST campaigns/{id}/contributions/` | Body `{amount}` only. **Header `Idempotency-Key` (8–64 ASCII chars) required.** 201 on create; 200 with the same record on a repeat; 409 if the key is reused with a different amount/campaign. Campaign must be `active`; owners cannot contribute to their own campaign. Amount: plain decimal, ≤2 places, 100.00–1,000,000.00 DZD (no exponent/NaN/negatives; JSON floats rejected). |
| `POST contributions/{id}/confirm/` | Body `{outcome: "success"\|"failure"}` (simulated). Repeating the same outcome returns the existing result (200); a conflicting outcome on a settled record returns 409. |
| `POST contributions/{id}/cancel/` | Pending only; repeat is a no-op; 409 once settled. |
| `GET me/contributions/` | Own history (paginated). |
| `GET contributions/{id}/receipt/` | Own receipt incl. sandbox reference and disclaimer. |

Other users' contributions return 404 (including moderators and the campaign owner). There is no endpoint to edit or delete a contribution.
Public campaign fields: `raised_amount` (Decimal string, succeeded simulated contributions only), `contribution_count`, `raised_label` = "Simulation — no real money".

Lifecycle: `pending → succeeded | failed | cancelled` (terminal states are final).
