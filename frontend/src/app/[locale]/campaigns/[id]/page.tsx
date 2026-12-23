"use client";
import { use, useCallback, useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Alert, Badge, Card, ErrorAlert, ProgressBar, Skeleton, SimulationBadge } from "@/components/ui";
import { ContributeBox } from "@/components/campaign/ContributeBox";
import { ReportBox, ShareButton, UpdatesList } from "@/components/campaign/CampaignExtras";
import { api, type Campaign } from "@/lib/api";
import { useCategories } from "@/lib/hooks";
import { formatDzd, progressPct } from "@/lib/format";
import { wilayas } from "@/config/wilayas";

export default function CampaignDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const t = useTranslations("campaign");
  const locale = useLocale();
  const { cats, name } = useCategories();
  const [c, setC] = useState<Campaign | null>(null);
  const [error, setError] = useState<unknown>(null);
  const load = useCallback(() => { api<Campaign>(`campaigns/${id}/`).then(setC).catch(setError); }, [id]);
  useEffect(() => { load(); }, [load]);

  if (error) return <ErrorAlert error={error} />;
  if (!c) return <div className="space-y-3"><Skeleton className="h-10 w-2/3" /><Skeleton className="h-64 w-full" /></div>;
  const w = wilayas.find((x) => x.code === c.wilaya_code);
  const cat = cats.find((x) => x.slug === c.category);
  return (
    <article className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <div>
        <div className="flex flex-wrap items-center gap-2"><Badge tone="info">{name(c.category)}</Badge>{w && <span className="text-sm text-muted">{locale === "ar" ? w.name_ar : w.name_fr}</span>}</div>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-3"><h1 className="text-3xl font-extrabold leading-tight">{c.title}</h1><ShareButton title={c.title} /></div>
        <p className="mt-2 text-lg text-muted">{c.summary}</p>
        {cat?.requires_no_equity_notice && <div className="mt-4"><Alert tone="warn">{t("businessNotice")}</Alert></div>}
        <h2 className="mt-8 text-xl font-bold">{t("about")}</h2>
        <p className="mt-2 whitespace-pre-line">{c.description}</p>
        <Card className="mt-8"><h2 className="font-bold">{t("verifyTitle")}</h2><p className="mt-1 text-sm text-muted">{t("verifyBody")}</p>
          {c.verification_checks && c.verification_checks.length > 0 ? <ul className="mt-3 list-inside list-disc text-sm">{c.verification_checks.map((v) => <li key={v}>{v}</li>)}</ul> : <p className="mt-3 text-sm">{t("noChecks")}</p>}</Card>
        <UpdatesList campaignId={c.public_id} />
      </div>
      <aside className="space-y-4">
        <Card>
          <p className="text-sm text-muted">{t("goal")}: {formatDzd(c.goal_amount, locale)}</p>
          <p className="mt-1 text-3xl font-extrabold text-primary">{formatDzd(c.raised_amount ?? "0", locale)}</p>
          <div className="mt-3"><ProgressBar pct={progressPct(c.raised_amount, c.goal_amount)} label={t("goal")} /></div>
          <p className="mt-2 text-sm text-muted">{t("contributions", { count: c.contribution_count ?? 0 })}</p>
          <div className="mt-3"><SimulationBadge label={c.raised_label ?? "Simulation — no real money"} /></div>
        </Card>
        <ContributeBox campaign={c} onChanged={load} />
        <ReportBox campaignId={c.public_id} />
      </aside>
    </article>
  );
}
