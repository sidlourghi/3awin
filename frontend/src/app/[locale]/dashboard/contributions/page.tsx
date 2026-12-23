"use client";
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { Badge, Card, Empty, ErrorAlert, Skeleton, SimulationBadge, statusTone } from "@/components/ui";
import { api, type Contribution, type Page } from "@/lib/api";
import { useAuth } from "@/lib/useAuth";
import { useRequireLogin } from "@/lib/hooks";
import { formatDate, formatDzd } from "@/lib/format";

export default function History() {
  const t = useTranslations("history");
  const ts = useTranslations("status");
  const locale = useLocale();
  const router = useRouter();
  const { me, loading } = useAuth();
  useRequireLogin(me, loading, router.push);
  const [items, setItems] = useState<Contribution[] | null>(null);
  const [error, setError] = useState<unknown>(null);
  useEffect(() => { if (me) api<Page<Contribution>>("me/contributions/").then((p) => setItems(p.results)).catch(setError); }, [me]);
  return (
    <>
      <div className="flex flex-wrap items-center gap-3"><h1 className="text-3xl font-extrabold">{t("title")}</h1><SimulationBadge label="Simulation — no real money" /></div>
      <ErrorAlert error={error} />
      <div className="mt-4 grid gap-3">
        {items === null ? <Skeleton className="h-20 w-full" /> : items.length === 0 ? <Empty title={t("empty")} />
          : items.map((c) => (
            <Card key={c.public_id} className="flex flex-wrap items-center justify-between gap-2">
              <div><Link href={`/contributions/${c.public_id}`} className="font-bold text-primary hover:underline">{c.campaign_title}</Link>
                <p className="text-sm text-muted">{formatDate(c.created_at, locale)} · {formatDzd(c.amount, locale)}</p></div>
              <Badge tone={statusTone(c.status)}>{ts(c.status as "pending")}</Badge>
            </Card>))}
      </div>
    </>
  );
}
