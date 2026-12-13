# 02 · Architecture

```
Browser (ar/fr/en, mobile-first)
   │ HTTPS (Caddy, Algerian VPS)
   ▼
Next.js (App Router, SSR) ──► Supabase self-hosted (Postgres + RLS, Auth, Storage)
   │  route handlers (server only)          ▲
   ├─ POST /api/checkout ──► Chargily API (association's own account)
   └─ POST /api/webhooks/chargily/[accountId] ◄── Chargily (signed webhook)
Backups: nightly encrypted pg_dump + storage sync → 2nd Algerian location; weekly restore test
```

## Folder structure
```
src/
  app/[locale]/(public)/        home, discover, c/[slug], a/[slug], how-we-verify, legal/*
  app/[locale]/(auth)/          login, register, verify-phone
  app/[locale]/donor/           donations, reports
  app/[locale]/submit-case/     wizard
  app/[locale]/association/     dashboard: profile, authorizations, payment, cases, campaigns, updates, expenses, ledger, members
  app/[locale]/verify/          verifier queues
  app/[locale]/admin/           review, associations, users, reports, reconciliation, audit, settings
  app/api/checkout/route.ts
  app/api/webhooks/chargily/[accountId]/route.ts
  app/api/documents/sign/route.ts      (short signed URLs + audit row)
  app/api/reports/route.ts             (rate-limited)
  components/ui/  components/campaign/
  lib/supabase/{server,client,admin}.ts
  lib/payments/{provider.ts,chargily.ts}
  lib/crypto/secrets.ts                 (AES-256-GCM)
  lib/notify/{email.ts,sms.ts}          (interfaces + mock)
  lib/validation/  lib/format/  lib/rate-limit/
  config/{site.ts,categories.ts,wilayas.ts}
  messages/{ar,fr,en}.json
supabase/migrations/  supabase/tests/  scripts/  docs/  tests/e2e/
```

## Data model (see `supabase/migrations/0001_init.sql`, tested)
profiles · associations · association_members · collection_authorizations · payment_accounts · case_submissions · campaigns · beneficiaries · documents · verifications · donations · campaign_updates · expenses · reports · audit_logs · view `campaigns_public`.

Key database protections (all tested in `supabase/tests/10_rls_and_guards.sql`):
- `guard_campaign`: publish only with a verified association, a valid verified authorization and the wilaya in scope; medical needs a passed `medical_case`; members can't publish or edit a published campaign.
- `guard_verification`: medical needs two different verifiers.
- `guard_expense`: expenses ≤ paid donations; only admins verify expenses.
- Column privileges: no API access to `api_secret_enc`; browsers can't write donations; users can't change their own role.
- `audit()` triggers on all sensitive tables (secrets stripped).
- `is_trusted()`: admin, service role, or a DB job (pg_cron) without an API session.

## `config/wilayas.ts`
69 wilayas (codes 1–69; 59–69 are the 2026 ones). Build the list **from the official text** (JO n° 25 of 5 Apr 2026 and the June 2026 order on codes). Press articles disagree on the numbering of some new wilayas, so don't copy them. Store `{ code, name_ar, name_fr }`.

## Environment
See `.env.example`. Secrets are server-only. `LIVE_PAYMENTS_ENABLED=false` by default.
