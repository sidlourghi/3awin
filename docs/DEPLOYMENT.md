# Deployment

**Status:** configuration prepared, **never deployed**. The Docker files were not built here (Docker is not installed on the development machine); the Django production settings were verified against PostgreSQL 16.2 (migrate, collectstatic, health checks, HSTS/redirect behaviour, refusal to start misconfigured). Do not deploy publicly or provision paid services without the owner's authorisation.

## Architecture
Caddy (HTTPS, automatic certificates) → Next.js (standalone, port 3000) → proxies `/api/v1/*` to Django/gunicorn (port 8000, private network) → PostgreSQL 16. Private evidence lives on a dedicated volume (`private_media`) that is never served by any web server; only the authorised, audited endpoint reads it.
Files: `backend/Dockerfile`, `frontend/Dockerfile`, `deploy/docker-compose.yml`, `deploy/Caddyfile`, `deploy/.env.example`.

## Environments
| | Development | Staging / Production |
|---|---|---|
| DB | SQLite (quick) or `DATABASE_URL` PostgreSQL | PostgreSQL required (app refuses to start without `DATABASE_URL` when `DJANGO_DEBUG=False`) |
| Debug | `DJANGO_DEBUG=True` | `False` |
| Email | console/file backend | SMTP (`EMAIL_*`) |
| Payments | sandbox | **sandbox** — `REAL_PAYMENTS_ENABLED=True` aborts startup |

## Environment variables
`DJANGO_SECRET_KEY` (required), `DJANGO_DEBUG`, `DJANGO_ALLOWED_HOSTS` (real hostnames; `localhost` rejected in production), `DATABASE_URL`, `CSRF_TRUSTED_ORIGINS`, `CORS_ALLOWED_ORIGINS`, `FRONTEND_URL`, `DEFAULT_FROM_EMAIL`, `EMAIL_BACKEND/HOST/PORT/HOST_USER/HOST_PASSWORD/USE_TLS`, `PRIVATE_MEDIA_ROOT`, `STATIC_ROOT`, `LOG_LEVEL`, `REAL_PAYMENTS_ENABLED` (must stay False). Frontend: `BACKEND_URL` (build-time rewrite target), `NEXT_PUBLIC_SITE_URL` (sitemap/robots). Secrets only via environment or a secret manager; `.env*` are git-ignored; examples contain placeholders.

## First deploy (when authorised)
```powershell
copy deploy\.env.example deploy\.env   # fill real values
docker compose -f deploy/docker-compose.yml --env-file deploy/.env up -d --build
docker compose -f deploy/docker-compose.yml exec backend python manage.py createsuperuser
```
Create moderators by setting the user's role in Django admin (role is never settable through the public API).
Migrations run on container start (`migrate --noinput`). For zero-downtime releases run migrations as a separate step first.

## Health checks
`GET /healthz` (liveness) and `GET /readyz` (database check, 503 without details). Exempt from the HTTPS redirect so container probes work.

## Logging and monitoring
Application logs go to stdout (collect with the platform's log driver). Request bodies, cookies, passwords, tokens and document contents are never logged by application code. No error-reporting service is configured; adding one (e.g. Sentry) needs owner approval and a PII-scrubbing review. Alert on `/readyz` failures and 5xx rate.

## Backups
- Database: `docker compose exec db pg_dump -U $POSTGRES_USER -Fc $POSTGRES_DB > backup-$(date +%F).dump` daily; keep off-site, encrypted; **dumps contain personal data — never commit them**. Restore: `pg_restore --clean --if-exists -d $POSTGRES_DB backup.dump` into a scratch database first and run `manage.py check` + smoke tests.
- Evidence files: snapshot the `private_media` volume with the same schedule and encryption; restore together with the matching DB dump.
- Drill a restore before launch and after any schema change. Retention of backups is subject to the (unvalidated) retention policy.

## Rollback
Keep the previous image tag. Roll back code by redeploying the previous tag; Django migrations are forward-only, so for a bad migration restore the pre-release DB dump. Never edit applied migrations.

## Launch checklist (real-money launch is BLOCKED until every item is confirmed in writing)
- [ ] Legal counsel review of all drafts and `docs/legal/legal-review-checklist.md`
- [ ] Legal entity registered; business information page completed with verified data
- [ ] Written confirmation on fundraising authorisation, payment/banking/FX rules, data hosting and transfers
- [ ] Payment provider contract + security review; real provider implemented behind the feature flag, tested in the provider's sandbox
- [ ] ANPDP/data-protection obligations met; retention periods validated and deletion job implemented
- [ ] Penetration test / security review; dependency audit; secrets rotated
- [ ] Backups restored successfully in a drill; monitoring and alerting live
- [ ] Moderator procedures and abuse/report workflow in place
