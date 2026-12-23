"use client";
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { Badge, Button, Card, Empty, ErrorAlert, Select, Skeleton, statusTone } from "@/components/ui";
import { api, type Page } from "@/lib/api";
import { useAuth } from "@/lib/useAuth";
import { useRequireLogin } from "@/lib/hooks";
import { formatDate } from "@/lib/format";

type Row = { public_id: string; title: string; status: string; submitted_at: string | null; created_at: string; owner: { full_name: string; email: string } };
const statuses = ["pending_review", "needs_changes", "approved", "active", "rejected", "suspended", "all"] as const;

type Rep = { public_id: string; campaign: string; campaign_title: string; reporter: string; reason: string; details: string };
function Reports() {
  const t = useTranslations("report");
  const [items, setItems] = useState<Rep[] | null>(null);
  const load = () => { api<Page<Rep>>("moderation/reports/").then((p) => setItems(p.results)).catch(() => setItems([])); };
  useEffect(load, []);
  const resolve = async (id: string, status: "actioned" | "dismissed") => { await api(`moderation/reports/${id}/resolve/`, { body: { status, note: "" } }); load(); };
  return (
    <section className="mt-10" aria-labelledby="rep"><h2 id="rep" className="text-xl font-bold">{t("queue")}</h2>
      {items === null ? null : items.length === 0 ? <p className="mt-2 text-sm text-muted">{t("noneOpen")}</p> : (
        <div className="mt-3 grid gap-3">{items.map((r) => (
          <Card key={r.public_id}><Link className="font-bold text-primary hover:underline" href={`/moderation/${r.campaign}`}>{r.campaign_title}</Link>
            <p className="text-sm"><Badge tone="warn">{t(r.reason as "other")}</Badge> {r.details}</p><p className="text-xs text-muted">{r.reporter}</p>
            <div className="mt-2 flex gap-2"><Button variant="secondary" onClick={() => resolve(r.public_id, "actioned")}>{t("action")}</Button><Button variant="ghost" onClick={() => resolve(r.public_id, "dismissed")}>{t("dismiss")}</Button></div></Card>))}</div>)}
    </section>
  );
}

export default function Queue() {
  const t = useTranslations("mod");
  const ts = useTranslations("status");
  const locale = useLocale();
  const router = useRouter();
  const { me, loading } = useAuth();
  useRequireLogin(me, loading, router.push);
  const [st, setSt] = useState<string>("pending_review");
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<unknown>(null);
  useEffect(() => {
    if (!me || me.role === "user") return;
    setRows(null); setError(null);
    api<Page<Row>>(`moderation/campaigns/?status=${st}`).then((p) => setRows(p.results)).catch(setError);
  }, [me, st]);
  if (!me) return <Skeleton className="h-40 w-full" />;
  if (me.role === "user") return <ErrorAlert error={new Error("forbidden")} />;
  return (
    <>
      <h1 className="text-3xl font-extrabold">{t("title")}</h1>
      <div className="mt-4 max-w-xs"><Select label={ts("pending")} value={st} onChange={(e) => setSt(e.target.value)}>
        {statuses.map((s) => <option key={s} value={s}>{s === "all" ? "—" : ts(s as "draft")}</option>)}</Select></div>
      <ErrorAlert error={error} />
      <div className="mt-2 grid gap-3">
        {rows === null ? <Skeleton className="h-20 w-full" /> : rows.length === 0 ? <Empty title={t("empty")} />
          : rows.map((r) => (
            <Card key={r.public_id} className="flex flex-wrap items-center justify-between gap-3">
              <div><Link className="font-bold text-primary hover:underline" href={`/moderation/${r.public_id}`}>{r.title}</Link>
                <p className="text-sm text-muted">{r.owner.email} · {t("submitted")}: {r.submitted_at ? formatDate(r.submitted_at, locale) : "—"}</p></div>
              <Badge tone={statusTone(r.status)}>{ts(r.status as "draft")}</Badge>
            </Card>))}
      </div>
      <Reports />
    </>
  );
}
