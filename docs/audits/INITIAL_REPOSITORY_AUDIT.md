# Initial repository audit (Phase 0)

Date: 2026-12-19 · Auditor: automated session for SidLourghi · Scope: read-only inspection before any change.

## Git state
- Local folder `3AWIN` was **not** a Git repository (only `CLAUDE.md` present).
- `origin` = `https://github.com/sidlourghi/3awin.git` (confirmed). Remote has `main` (7a9e51b), branch `cleanup/remove-claude-artifacts` (PR #1), 7 commits, authored as "Sidou Lourghi".
- Action: `git init`, add `origin`, fetch, create `feature/3awin-django-platform` from `origin/main`. No history rewritten, nothing force-pushed.
- **Git identity is not configured** (`user.name`/`user.email` empty). Commits are blocked until the owner confirms the identity (history shows two emails). Not invented.
- `CLAUDE.md` is deliberately git-ignored on the remote (commits "stop tracking CLAUDE.md"). Kept untracked; this contradicts CLAUDE.md's "checked into the codebase" wording — owner decision needed.
- `gh` CLI not installed; push auth unverified. `psql` and Docker are not installed locally.

## What exists (74 tracked files)
| Area | Content | Verdict |
|---|---|---|
| Frontend | Next.js 16 + TS + Tailwind 4 + next-intl (ar/fr/en, RTL confirmed), design tokens, `Button/Input/Badge/DualProgress`, `/dev/ui`, `config/wilayas.ts` (69 wilayas, 3 tests) | **Keep.** Compatible with CLAUDE.md stack. Move under `frontend/` later. |
| Database | `supabase/migrations/0001_init.sql` (639 lines, RLS, guard triggers) + SQL tests; `docker/` self-hosted Supabase stack | **Incompatible** with CLAUDE.md (§6: no Supabase Auth, Django migrations are schema source of truth). Superseded; keep until its rules are ported to Django, then remove (see CLEANUP_REPORT). |
| Docs | `docs/01-09`, ADRs 0001-0003, `open-questions.md` | **Keep as input.** Legal claims are marked "reported (secondary sources)". They are not treated as confirmed. |
| Payments design | `docs/03-payments-chargily.md`, ADR 0001 (associations collect) | **Conflicts** with CLAUDE.md (§8 sandbox-only, provider abstraction, no real provider before legal approval). Not implemented. |
| Secrets | `.env.example` only (placeholders); `.env*` ignored | No tracked secrets found in file list. Full-history secret scan still to do. |
| Tests | 3 vitest tests (wilayas); SQL tests unrunnable here | Backend tests: none yet. |

## Findings
- Architecture conflict: Supabase/RLS vs Django (resolved in favour of CLAUDE.md and the owner's latest instruction; recorded in `docs/DECISIONS.md`).
- Product-model conflict: "only associations collect" (ADR 0001) vs CLAUDE.md "campaign owners" incl. individuals. Kept as an **open question**; the Django model supports an organisation flag on the owner.
- `project-steps.md` documents that the DB suite was never re-verified in the last session.
- Wilayas 59-69 come from secondary sources (open question #9). Will not be presented as legally final.
- Skills: Django Skills, Superpowers, Playwright MCP, Graphify MCP and Frontend Design are present in this session. **Hallmark and Security Guidance were not found** in the available list; the normal review workflow plus `django-skills:django-security` is used instead. Context7 is not used.
