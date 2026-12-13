# 03 · Payments: Chargily Pay V2, one account per association

**Before coding, open the official docs and re-check every field:** https://dev.chargily.com (page index: https://dev.chargily.com/llms.txt). Put a comment with the doc URL above each API call. **Never invent fields, endpoints or headers.**

## What the docs said (checked December 2026)
- **Create checkout** body: `amount` (integer) + `currency` (`"dzd"`), or `items`; `success_url` (required), `failure_url`, `webhook_endpoint`, `metadata`, `locale` (`ar` | `fr` | `en`), `payment_method` (`edahabia` default, `cib`, `chargily_app`), `description`, `chargily_pay_fees_allocation` (`customer` | `merchant` | `split`).
- **Webhook signing:** header `signature` = HMAC-SHA256 (hex) of the **raw request body**, keyed with the account's **API secret key**.
- **Events:** `checkout.paid`, `checkout.failed`, `checkout.canceled`.
- **Not confirmed from the pages read:** API base URLs, auth header format, full status list. **Look these up; don't assume.**
- Terms: last transactions held 48h; payouts max once a day; funds can be frozen during an investigation. Fees depend on the merchant's plan.

## Flow
1. `POST /api/checkout` `{ campaignSlug, amount, anonymous, displayName? }` → zod: integer DZD, min/max from `config/site.ts`.
2. Server loads the campaign from `campaigns_public` (must be `published`), then the association's **active** `payment_account` (service role). Reject `live` accounts while `LIVE_PAYMENTS_ENABLED=false`.
3. Insert `donations` (`pending`, `mode` = account mode) → create the Chargily checkout on **the association's** secret with `metadata.donation_id`, `locale`, `webhook_endpoint = {SITE_URL}/api/webhooks/chargily/{accountId}`, `success_url = /c/{slug}/thanks?d={donationId}` → store `provider_checkout_id` → return `checkout_url`.
4. Webhook route: read the **raw body** (don't parse it first); load that account's secret; verify `signature` with constant-time compare; on mismatch return 401 and write an audit row.
5. Upsert by `provider_checkout_id` (**idempotent**): `checkout.paid` → `paid` + `paid_at`; `failed`/`canceled` → matching status. Ignore repeats. Return 200 fast.
6. The thanks page **never** marks a donation paid. It polls the donation status (only the webhook writes it).
7. Receipt email if an address is known (via `lib/notify`).

## Fees
`chargily_pay_fees_allocation` is the **association's** choice, set in its payment settings (default `merchant`). It's the gateway's fee, not a platform fee. Show it plainly at checkout if the donor pays it.

## Provider interface (`lib/payments/provider.ts`)
```ts
export interface PaymentProvider {
  createCheckout(input: { secret: string; amountDzd: number; donationId: string; locale: 'ar'|'fr'|'en';
    successUrl: string; failureUrl: string; webhookUrl: string; method?: 'edahabia'|'cib' }): Promise<{ id: string; url: string }>;
  verifyWebhook(rawBody: string, signature: string | null, secret: string): boolean;
  parseEvent(rawBody: string): { type: 'paid'|'failed'|'canceled'|'other'; checkoutId: string; amount?: number };
}
```
SATIM/CIBWEB or a licensed PSP can be added later behind the same interface.

## Tests (required)
- Signature: valid, tampered body, wrong secret, missing header.
- Idempotency: same `checkout.paid` twice → one paid donation.
- Live account rejected while the flag is off.
- Amount mismatch between webhook and donation → flagged for admin, not marked paid.
