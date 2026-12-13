# 05 · Security and privacy

## Storage buckets
| Bucket | Content | Access |
|---|---|---|
| `public-media` | covers, update photos (EXIF stripped, WebP) | public read |
| `private-docs` | IDs, medical, statutes, authorizations, consents | **no public access**; only via `/api/documents/sign` |
| `invoices` | expense invoices | private; a **redacted copy** becomes public after admin verification |

`/api/documents/sign`: checks the user can `select` the `documents` row under RLS, issues a **60-second** signed URL, writes `audit_logs` (`action='doc_read'`). Medical/ID files: admins and **assigned, pending** verifiers only (RLS `d_read`).

## Checklist
- [ ] RLS on every table, tested (`supabase/tests/`).
- [ ] `service_role` only in `lib/supabase/admin.ts`; lint rule bans imports elsewhere.
- [ ] Gateway secrets: AES-256-GCM, key `PAYMENTS_ENC_KEY` (32 bytes), random IV per secret, never logged, never sent to the browser.
- [ ] Webhooks: raw body, HMAC verify, constant-time compare, idempotent.
- [ ] Rate limits: auth, OTP, checkout, reports, case submission (per IP + per user).
- [ ] Uploads: allow-list (jpg, png, webp, pdf), max size, ClamAV scan, EXIF strip, random file names.
- [ ] Headers: CSP (no inline scripts except nonce), HSTS, frame-ancestors none, referrer-policy strict.
- [ ] Staff: TOTP 2FA required for `verifier` and `admin`; session timeout 30 min.
- [ ] Logs: no personal data, no tokens, no URLs with IDs of beneficiaries.
- [ ] Backups: nightly encrypted, 2nd Algerian site, weekly restore test documented.
- [ ] Dependency audit in CI; pin versions.

## Privacy (Loi 18-07 / 25-11)
- Declare processing to the **ANPDP**; appoint a **DPO**; keep a **processing register**; run a **DPIA** for medical/ID data.
- Consent forms for beneficiaries (what is published, where, how long), signed and stored in `private-docs`.
- Retention (until the lawyer decides): ID/medical docs deleted 12 months after campaign close; financial records kept per accounting law; audit logs 5 years. Implement as a scheduled job.
- Data subject requests (access, correction, deletion) handled by admins within the legal delay; log each one.
- Breach: contain → assess → notify ANPDP within the legal deadline (reported as 5 days) → inform users if needed. Keep the runbook in `docs/runbooks/breach.md`.
