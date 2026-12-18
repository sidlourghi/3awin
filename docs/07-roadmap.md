# 07 · Roadmap

Do the **next unchecked task**. Each task is done only when its acceptance check passes. Tick it here in the same commit.

## Phase 0 · Foundations
- [x] Next.js + TS strict + Tailwind + ESLint/Prettier + next-intl (`ar` default RTL). **Check:** `/ar` renders `dir="rtl"`, `/fr` renders `ltr`.
- [ ] Self-hosted Supabase in `docker/` + `npm run db:up`; `.env.example`. **Check:** Studio opens locally.
- [ ] Apply `0001_init.sql`; wire `npm run db:test` to run `supabase/tests/10_rls_and_guards.sql` on the dev DB. **Check:** "ALL TESTS PASSED".
- [x] Design tokens + fonts + grid background + `Button`, `Input`, `Badge`, `DualProgress`. **Check:** `/dev/ui` page shows all components in ar and fr, light and dark.
- [x] `config/wilayas.ts` (69, from the official text), `categories.ts`, `site.ts` (limits). **Check:** unit test: 69 unique codes. ⚠️ codes 59-69 sourced from secondary coverage of Decree 26-206, not the primary Journal Officiel text — see `docs/open-questions.md` #9.

## Phase 1 · Auth and profiles
- [ ] Email sign-up/login + phone OTP (SMS mocked in dev). **Check:** e2e sign-up in ar.
- [ ] Profile page (name, locale). **Check:** user can't change role (RLS test already covers this).
- [ ] Staff TOTP 2FA. **Check:** verifier can't open `/verify` without 2FA.

## Phase 2 · Associations and verification
- [ ] Association registration + document upload (private) + members. **Check:** e2e.
- [ ] Authorizations CRUD (pending until admin verifies). **Check:** e2e + RLS.
- [ ] Verification queues with SOP checklists (`docs/06`). **Check:** medical needs 2 verifiers (DB test exists) and the UI shows why.
- [ ] Admin: verify association/authorization. **Check:** badges appear in `campaigns_public`.

## Phase 3 · Cases and campaigns
- [ ] Case submission wizard (individual) with private uploads + consent. **Check:** e2e.
- [ ] Association adopts case → campaign draft prefilled. **Check:** e2e.
- [ ] Campaign editor (ar/fr), cover upload, submit for review. **Check:** e2e.
- [ ] Admin review: approve/publish, request changes, reject. **Check:** publish blocked messages are translated.
- [ ] Public: home, discover (filters: category, wilaya, verified), campaign page, association page. **Check:** Lighthouse mobile ≥ 90 performance and accessibility.

## Phase 4 · Donations (TEST MODE)
- [ ] Payment settings: connect a **test** Chargily account (encrypted secret). **Check:** secret never in client bundle (test).
- [ ] `/api/checkout` + webhook + thanks page polling + receipt. **Check:** tests in `docs/03` all pass.
- [ ] `TestModeBanner` everywhere while the flag is off. **Check:** e2e.
- [ ] Donor history page. **Check:** e2e.

## Phase 5 · Transparency and safety
- [ ] Updates timeline; expenses + invoices + redacted public copy. **Check:** green bar moves only after admin verifies.
- [ ] Reports flow + admin handling + suspend. **Check:** e2e.
- [ ] Reconciliation page (donations vs expenses per campaign, CSV export). **Check:** numbers match `campaigns_public`.
- [ ] Audit log viewer (admin). **Check:** doc reads appear.

## Phase 6 · Hardening and pilot
- [ ] Security checklist (`docs/05`) done. **Check:** checklist ticked with evidence.
- [ ] Legal pages (texts from the lawyer; placeholders clearly marked until then).
- [ ] Prod on Algerian VPS: compose, Caddy, backups, restore test, uptime alerts. **Check:** restore drill documented.
- [ ] Pilot: 2–3 associations, one wilaya, 5–10 campaigns (test mode until sign-off).

## Phase 7 · Only after written legal sign-off (`docs/open-questions.md` answered)
- [ ] Switch pilot accounts to live; `LIVE_PAYMENTS_ENABLED=true`.

## Later (don't build now)
Association subscriptions · recurring kafala · CSR matching · licensed-PSP integration · international cards (only if a bank/PSP is authorized) · impact reports · mobile apps.
