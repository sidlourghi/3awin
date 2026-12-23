# ADR 0003 · Rename the platform to 3AWIN

**Status:** accepted (December 2026)

**Context:** The project shipped Phase 0 under the working name "Tadamon" (`src/config/site.ts`, `package.json`, UI strings), explicitly marked as a placeholder pending a real brand decision (see original project brief and `src/config/categories.ts`/`site.ts` comments).

**Decision:** Official name is **3AWIN**.
- Brand name and application title: `3AWIN` (all caps, Latin script), used as-is in `site.title` across `ar.json`, `fr.json` and `en.json` — it is a proper brand name, not translated per locale.
- Technical slug: `3awin` (`package.json` `name`, npm scope).
- `src/config/site.ts`'s `siteName` constant now holds `"3AWIN"`.

**Internal identifiers intentionally retained:**
- `supabase/migrations/0001_init.sql` is applied history (per the project brief: "never edit an applied migration") and contains no "Tadamon" references needing change.
- `docker/` compose/service names are infra identifiers, not user-facing brand; left unchanged unless a later task needs them renamed.
- Historical git commit messages (e.g. "Phase 0 foundations") are not rewritten — rule against rewriting git history.

**Consequences:** `project-steps.md`, `README.md`, and the project brief's working-name note are updated to reflect 3AWIN. No legal, security, or architectural behavior changes — this is a branding-only decision.
