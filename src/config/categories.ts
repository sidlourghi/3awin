// Must match `public.campaign_category` in supabase/migrations/0001_init.sql exactly.
export const categories = [
  "medical",
  "families",
  "emergency",
  "orphans",
  "disaster",
  "equipment",
  "community",
] as const;

export type Category = (typeof categories)[number];
