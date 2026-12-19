"use client";
import { use, useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { Alert, Card, ErrorAlert, Skeleton } from "@/components/ui";
import { api, type Contribution } from "@/lib/api";
import { useAuth } from "@/lib/useAuth";
import { useRequireLogin } from "@/lib/hooks";
import { formatDate, formatDzd } from "@/lib/format";

export default function Receipt({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const t = useTranslations("receipt");
  const ts = useTranslations("status");
  const locale = useLocale();
  const router = useRouter();
  const { me, loading } = useAuth();
  useRequireLogin(me, loading, router.push);
  const [c, setC] = useState<Contribution | null>(null);
  const [error, setError] = useState<unknown>(null);
  useEffect(() => { if (me) api<Contribution>(`contributions/${id}/receipt/`).then(setC).catch(setError); }, [me, id]);
  if (error) return <ErrorAlert error={error} />;
  if (!c) return <Skeleton className="h-64 w-full" />;
  const rows: [string, string][] = [
    [t("campaign"), c.campaign_title], [t("amount"), formatDzd(c.amount, locale)], [t("status"), ts(c.status as "pending")],
    [t("date"), formatDate(c.created_at, locale)], [t("reference"), c.reference ?? ""],
  ];
  return (
    <div className="mx-auto max-w-xl">
      <h1 className="mb-4 text-3xl font-extrabold">{t("title")}</h1>
      <Alert tone="warn"><strong>{c.simulation_notice}</strong><p>{c.note}</p></Alert>
      <Card><dl className="divide-y divide-line">{rows.map(([k, v]) => <div key={k} className="flex justify-between gap-4 py-2"><dt className="text-muted">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl></Card>
      <p className="mt-4"><Link className="text-primary underline" href={`/campaigns/${c.campaign}`}>{c.campaign_title}</Link></p>
    </div>
  );
}
