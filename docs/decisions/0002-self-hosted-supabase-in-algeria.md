# ADR 0002 · Self-hosted Supabase on an Algerian VPS

**Status:** accepted (December 2026)

**Context:** Loi 18-07 (amended by 25-11) requires authorization to transfer personal data abroad. We store ID and medical documents. Supabase Cloud runs outside Algeria.

**Decision:** run open-source Supabase (Postgres, Auth, Storage) with Docker Compose on an Algerian VPS (e.g. Icosnet, Algiers/Oran data centres). Backups go to a second Algerian location.

**Consequences:** we operate upgrades, backups and monitoring ourselves; keep the stack minimal; document runbooks in `docs/runbooks/`.
