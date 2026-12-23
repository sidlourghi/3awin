"use client";
import { useCallback, useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { Button, Card, Empty, ErrorAlert, Skeleton } from "@/components/ui";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/useAuth";
import { useRequireLogin } from "@/lib/hooks";
import { formatDate } from "@/lib/format";

type N = { id: number; kind: string; campaign: string | null; campaign_title: string | null; detail: string; created_at: string; read_at: string | null };

export default function Notifications() {
  const t = useTranslations("notif");
  const locale = useLocale();
  const router = useRouter();
  const { me, loading } = useAuth();
  useRequireLogin(me, loading, router.push);
  const [data, setData] = useState<{ unread: number; results: N[] } | null>(null);
  const [error, setError] = useState<unknown>(null);
  const load = useCallback(() => { api<{ unread: number; results: N[] }>("me/notifications/").then(setData).catch(setError); }, []);
  useEffect(() => { if (me) load(); }, [me, load]);
  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex flex-wrap items-center justify-between gap-2"><h1 className="text-3xl font-extrabold">{t("title")}</h1>
        {data && data.unread > 0 && <Button variant="secondary" onClick={async () => { await api("me/notifications/", { method: "POST", body: {} }); load(); }}>{t("markRead")}</Button>}</div>
      <ErrorAlert error={error} />
      <div className="mt-4 space-y-3">
        {!data ? <Skeleton className="h-16 w-full" /> : data.results.length === 0 ? <Empty title={t("none")} /> : data.results.map((n) => (
          <Card key={n.id} className={n.read_at ? "" : "border-primary"}>
            <p className="font-semibold">{t(n.kind as "campaign_update")}</p>
            {n.detail && <p className="text-sm text-muted">{n.detail}</p>}
            <p className="mt-1 text-xs text-muted">{formatDate(n.created_at, locale)} {n.campaign && <Link className="text-primary underline" href={`/campaigns/${n.campaign}`}>{n.campaign_title}</Link>}</p>
          </Card>))}
      </div>
    </div>
  );
}
