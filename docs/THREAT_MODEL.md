# Threat model (initial)

| Threat | Mitigation in code | Gap |
|---|---|---|
| Fake campaigns | Mandatory evidence + moderator review; verified-email required; audit trail | No automated fraud signals, no report workflow |
| Identity fraud | Moderator reviews identity docs; no public exposure | Manual process only |
| Account takeover | Argon2, rate limits, session cookie flags, generic reset responses | No 2FA, no login-anomaly alerts |
| Malicious uploads | Extension allowlist, magic bytes, 5 MB, server filenames, attachment + nosniff | No AV scan or re-encoding |
| Unauthorised document access | Owner/moderator only, 404 otherwise, audited | Files unencrypted at rest |
| Admin abuse | Audit log append-only, owners cannot self-review, admin edits to campaign status disabled | Django superuser can still alter data in DB |
| Spam | Throttles on register/login/upload/contribution/reset | Per-process throttle cache |
| Data leakage | Public serializers exclude owner/contributor; CORS/CSRF limited | No automated PII scan of logs |
| Payment replay | Idempotency key + unique constraints + row locks | Sandbox only; no webhooks exist |
