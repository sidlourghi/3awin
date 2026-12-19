"use client";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Badge, Card, ProgressBar, SimulationBadge } from "@/components/ui";
import type { Campaign } from "@/lib/api";
import { formatDzd, progressPct } from "@/lib/format";
import { wilayas } from "@/config/wilayas";

export function CampaignCard({ c, categoryName }: { c: Campaign; categoryName: string }) {
  const t = useTranslations("card");
  const locale = useLocale();
  const w = wilayas.find((x) => x.code === c.wilaya_code);
  return (
    <Card className="flex h-full flex-col transition-shadow hover:shadow-md">
      <div className="flex flex-wrap items-center gap-2"><Badge tone="info">{categoryName}</Badge>
        {w && <span className="text-xs text-muted">{locale === "ar" ? w.name_ar : w.name_fr}</span>}</div>
      <h3 className="mt-3 text-lg font-bold leading-snug"><Link href={`/campaigns/${c.public_id}`} className="after:absolute after:inset-0 relative hover:underline">{c.title}</Link></h3>
      <p className="mt-1 line-clamp-3 text-sm text-muted">{c.summary}</p>
      <div className="mt-auto pt-4">
        <ProgressBar pct={progressPct(c.raised_amount, c.goal_amount)} label={t("simRaised")} />
        <p className="mt-2 text-sm"><strong>{formatDzd(c.raised_amount ?? "0", locale)}</strong> <span className="text-muted">{t("of", { goal: formatDzd(c.goal_amount, locale) })}</span></p>
        <div className="mt-2"><SimulationBadge label="Simulation — no real money" /></div>
      </div>
    </Card>
  );
}
