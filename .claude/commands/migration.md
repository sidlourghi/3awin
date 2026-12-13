Create a new database migration named "$ARGUMENTS".
1. Add `supabase/migrations/NNNN_$ARGUMENTS.sql` (next number; never edit applied migrations).
2. Enable RLS on any new table and write explicit policies; add column privileges where data is sensitive; add audit triggers for sensitive tables.
3. Add tests to `supabase/tests/` covering at least one allowed and one blocked case per policy/trigger, using t.check / t.fails.
4. Run `npm run db:test` (or scripts/test-db.sh) and show the PASS lines.
5. Update docs/02-architecture.md if the data model changed.
