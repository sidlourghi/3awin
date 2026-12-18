# CLAUDE.md: Algerian Charity Crowdfunding Platform

Charity-only crowdfunding for Algeria and its diaspora. **Registered associations** collect donations into **their own accounts**. The platform verifies, publishes and records, and **never holds money**.
Official name: **3AWIN** (formerly "Tadamon", renamed December 2026 — see `docs/decisions/0003-rename-to-3awin.md`), set in `src/config/site.ts`.

This file is short on purpose. Details live in `docs/`. **Read the doc for an area before working on it.**

| Area | Read first |
|---|---|
| Legal rules and why | `docs/01-legal-guardrails.md` |
| Architecture, stack, folders | `docs/02-architecture.md` |
| Payments (Chargily) | `docs/03-payments-chargily.md` |
| Design system and UX | `docs/04-design-system.md` |
| Security and privacy | `docs/05-security-privacy.md` |
| Verification procedures | `docs/06-verification-sop.md` |
| Roadmap and current phase | `docs/07-roadmap.md` |
| Testing | `docs/08-testing.md` |
| Copy, i18n, terminology | `docs/09-content-i18n.md` |
| Open legal questions | `docs/open-questions.md` |
| Decisions (ADRs) | `docs/decisions/` |

---

## Hard rules (never break, never "temporarily" bypass)

1. **No platform-held funds.** Donations go straight to the association's own gateway account. The server creates the checkout and records webhooks. No payouts, no wallet, no escrow, no "platform balance".
2. **Every published campaign = verified association + valid verified collection authorization**, with the campaign's wilaya inside the authorization's scope. The database enforces this (`guard_campaign`). Never remove or weaken it.
3. **Individuals never publish appeals.** They submit cases; a verified association adopts them.
4. **Medical cases need two different verifiers** before publishing (enforced by `guard_verification`).
5. **Test mode until legal sign-off.** `LIVE_PAYMENTS_ENABLED=false` means test gateway accounts only, plus a visible test banner. Never build a real-looking fake payment.
6. **No foreign cards, PayPal, Stripe, crypto or stablecoins.** Crypto is illegal in Algeria (Law 25-10).
7. **Personal, ID and medical data stay in Algeria.** Add no third-party service that receives personal data (analytics, error tracking, email, AI APIs) without asking.
8. **Badges come only from recorded checks** (`campaign_badges()`). Never hard-code a badge.
9. **No commission, tips or platform fee** in the donation flow.
10. **Security lives in the database (RLS + triggers).** UI hiding is never the protection. `service_role` is used only in `src/lib/supabase/admin.ts`, server-side.

If a task conflicts with a hard rule: **stop and ask.** Don't look for a workaround.

---

## Stack (summary)

Next.js App Router + TypeScript · Tailwind (logical properties only) · next-intl (`ar` default RTL, `fr`, `en`) · **self-hosted Supabase** (Postgres, Auth, Storage, RLS) in Docker on an Algerian VPS · zod · react-hook-form · Chargily Pay V2 per association · Vitest + Playwright + SQL tests.
No ORM. No new heavy dependency without asking.

## Commands

```bash
npm run dev              # app
npm run db:up            # local Supabase (docker compose)
npm run db:migrate       # apply supabase/migrations
npm run db:test          # SQL/RLS tests (also: scripts/test-db.sh on plain Postgres)
npm run test             # vitest
npm run e2e              # playwright (ar + fr, 360px + desktop)
npm run lint && npm run typecheck
```

## How to work here

- Find the current phase in `docs/07-roadmap.md`. Do the **next unchecked task only**, then tick it.
- Before coding: say in 3–6 lines what you'll change and which files. After: run lint, typecheck, tests, and show what passed.
- **Database changes:** new numbered file in `supabase/migrations/` (never edit an applied one) + RLS policies + a test in `supabase/tests/`. A migration without a test isn't done.
- **UI text:** only in `src/messages/{ar,fr,en}.json`, Arabic first, terms from `docs/09-content-i18n.md`.
- **Every page:** check Arabic RTL and French LTR, at 360px and at desktop width.
- **Payments:** follow `docs/03-payments-chargily.md` exactly. If a field or endpoint isn't in the official docs, **don't invent it**: ask.
- Small commits with clear messages (`feat:`, `fix:`, `db:`, `docs:`).
- Unsure about law, money, or privacy? Ask. Don't guess.
- When a decision is made, add a short ADR in `docs/decisions/`.

## Project slash commands

`/next` (do the next roadmap task) · `/guardrails` (audit the diff against the hard rules) · `/review` (code review) · `/rtl-check` (i18n/RTL audit) · `/migration <name>` (new migration + test)

## Definition of done (MVP)

A verified association with a valid authorization publishes a campaign (including an adopted individual case). A donor pays by CIB/Edahabia into the association's account (test mode until sign-off), gets a receipt, and follows updates and invoices. Verifiers and admins review, verify, suspend and audit. Private data stays private and in Algeria. All tests are green.
