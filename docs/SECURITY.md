# Security

Implemented & tested: Argon2 password hashing, password validators (min 10), CSRF + session cookies flags, DRF throttling (login 10/min, register 5/min, campaign writes), generic duplicate-email error, role not writable via API, object-level scoping (IDOR tests), moderator-only endpoints, immutable audit log, `REAL_PAYMENTS_ENABLED` guard (startup refuses to run if true), `X_FRAME_OPTIONS=DENY`.

Known gaps: no email verification/password reset yet; no upload handling yet; throttle cache is per-process (use Redis in production); `manage.py check --deploy` still reports HSTS subdomain/preload and secret-length warnings (environment-dependent); no dependency audit run; PostgreSQL untested; no full-history secret scan of the remote.

Threat model, data inventory and retention docs: TODO (CLAUDE.md §9).
