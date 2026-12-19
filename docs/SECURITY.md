# Security

Implemented & tested: Argon2 password hashing, password validators (min 10), CSRF + session cookies flags, DRF throttling (login 10/min, register 5/min, campaign writes), generic duplicate-email error, role not writable via API, object-level scoping (IDOR tests), moderator-only endpoints, immutable audit log, `REAL_PAYMENTS_ENABLED` guard (startup refuses to run if true), `X_FRAME_OPTIONS=DENY`.

Added (phase 5a): signed time-limited email-verification tokens; password reset via Django token generator (single-use, same response whether or not the account exists); evidence uploads validated by extension allowlist (PDF/JPG/PNG), magic bytes, 5 MB limit, server-generated filenames, SHA-256 recorded, stored outside any URL-served path, downloaded only via an authorised, audited endpoint with `no-store`/`nosniff`/attachment headers.

Known gaps: uploads are not virus-scanned or image re-encoded; files are unencrypted at rest; no retention/deletion job yet; emails use the console backend until SMTP is configured; throttle cache is per-process (use Redis in production); `manage.py check --deploy` still reports HSTS subdomain/preload and secret-length warnings (environment-dependent); no dependency audit run; PostgreSQL untested; no full-history secret scan of the remote.

Threat model, data inventory and retention docs: TODO (CLAUDE.md §9).
