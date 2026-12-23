"use client";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { Alert, Badge, Button, Card, Empty, ErrorAlert, LinkButton, Skeleton, statusTone } from "@/components/ui";
import { api, type Campaign, type Page } from "@/lib/api";
import { useAuth } from "@/lib/useAuth";
import { useRequireLogin } from "@/lib/hooks";

export default function Dashboard() {
  const t = useTranslations("dash");
  const ta = useTranslations("auth");
  const ts = useTranslations("status");
  const router = useRouter();
  const { me, loading } = useAuth();
  useRequireLogin(me, loading, router.push);
  const [items, setItems] = useState<Campaign[] | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [sent, setSent] = useState(false);
  useEffect(() => { if (me) api<Page<Campaign>>("me/campaigns/").then((p) => setItems(p.results)).catch(setError); }, [me]);
  if (!me) return <Skeleton className="h-40 w-full" />;
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold">{t("title")}</h1>
        <div className="flex gap-2"><LinkButton variant="secondary" href="/dashboard/contributions">{t("contributions")}</LinkButton><LinkButton variant="secondary" href="/privacy-settings">{t("profile")}</LinkButton><LinkButton href="/dashboard/campaigns/new">{t("create")}</LinkButton></div>
      </div>
      {!me.email_verified && (
        <div className="mt-4"><Alert tone="warn" title={ta("verifyBanner")}>
          {sent ? <p>{ta("resent")}</p> : <Button variant="secondary" onClick={async () => { await api("auth/verify-email/request/", { method: "POST", body: {} }); setSent(true); }}>{ta("resend")}</Button>}</Alert></div>)}
      <h2 className="mt-8 text-xl font-bold">{t("myCampaigns")}</h2>
      <ErrorAlert error={error} />
      <div className="mt-3 grid gap-3">
        {items === null ? [0, 1].map((i) => <Skeleton key={i} className="h-20 w-full" />)
          : items.length === 0 ? <Empty title={t("empty")}><LinkButton href="/dashboard/campaigns/new">{t("create")}</LinkButton></Empty>
          : items.map((c) => (
            <Card key={c.public_id} className="flex flex-wrap items-center justify-between gap-3">
              <div><Link className="font-bold text-primary hover:underline" href={`/dashboard/campaigns/${c.public_id}`}>{c.title}</Link></div>
              <Badge tone={statusTone(c.status)}>{ts(c.status as "draft")}</Badge>
            </Card>))}
      </div>
    </>
  );
}
