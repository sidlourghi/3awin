"use client";
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { Badge, Card, Empty, ErrorAlert, Select, Skeleton, statusTone } from "@/components/ui";
import { api, type Page } from "@/lib/api";
import { useAuth } from "@/lib/useAuth";
import { useRequireLogin } from "@/lib/hooks";
import { formatDate } from "@/lib/format";

type Row = { public_id: string; title: string; status: string; submitted_at: string | null; created_at: string; owner: { full_name: string; email: string } };
const statuses = ["pending_review", "needs_changes", "approved", "active", "rejected", "suspended", "all"] as const;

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
    </>
  );
}
