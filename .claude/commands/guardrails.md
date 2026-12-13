Audit the current uncommitted diff (`git diff` and `git diff --staged`) against the 10 hard rules in CLAUDE.md.
For each rule, answer: OK / VIOLATION (file:line, why) / NOT AFFECTED.
Also check: secrets in client code, `service_role` outside `src/lib/supabase/admin.ts`, personal data in logs, new third-party services, hard-coded UI strings, missing RLS or missing DB tests for new tables/policies.
Do not change code; report only.
