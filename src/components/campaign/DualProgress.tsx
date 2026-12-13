import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/i18n/routing";
import { formatDzd } from "@/lib/format/money";

type Props = {
  raisedDzd: number;
  spentVerifiedDzd: number;
  goalDzd: number;
};

// 04-design-system.md: orange bar = raised/goal, green bar = spent_verified/goal, each capped at 100%.
export function DualProgress({ raisedDzd, spentVerifiedDzd, goalDzd }: Props) {
  const locale = useLocale() as Locale;
  const t = useTranslations("campaign.progress");

  const raisedPct = Math.min(100, (raisedDzd / goalDzd) * 100);
  const spentPct = Math.min(100, (spentVerifiedDzd / goalDzd) * 100);

  const raisedText = t("raised", {
    raised: formatDzd(locale, raisedDzd),
    goal: formatDzd(locale, goalDzd),
  });
  const spentText = t("spent", { spent: formatDzd(locale, spentVerifiedDzd) });

  return (
    <div role="img" aria-label={`${raisedText}. ${spentText}`} className="flex flex-col gap-2">
      <div className="h-2 overflow-hidden rounded-full bg-ink/10">
        <div className="h-full rounded-full bg-in" style={{ width: `${raisedPct}%` }} />
      </div>
      <p className="text-sm text-ink">{raisedText}</p>

      <div className="h-2 overflow-hidden rounded-full bg-ink/10">
        <div className="h-full rounded-full bg-out" style={{ width: `${spentPct}%` }} />
      </div>
      <p className="text-sm text-ink">{spentText}</p>
    </div>
  );
}
