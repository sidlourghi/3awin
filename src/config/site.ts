// Official platform name — see docs/decisions/0003-rename-to-3awin.md.
export const siteName = "3AWIN";

export const donationLimits = {
  // Must stay >= the DB check (amount_dzd >= 100) in supabase/migrations/0001_init.sql.
  minDzd: 100,
  // PLACEHOLDER: no product/compliance sign-off yet, see docs/open-questions.md.
  maxDzd: 2_000_000,
};

// Campaigns with a goal above this need a video call or in-person ID check (docs/06-verification-sop.md).
// PLACEHOLDER: no product sign-off yet.
export const identityVideoCheckThresholdDzd = 500_000;
