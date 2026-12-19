"use client";
import { use, useCallback, useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Alert, Badge, Button, Card, ErrorAlert, Skeleton, TextArea, statusTone } from "@/components/ui";
import { api, type DocMeta } from "@/lib/api";
import { useAuth } from "@/lib/useAuth";
import { useRequireLogin } from "@/lib/hooks";
import { formatDate, formatDzd } from "@/lib/format";

type Detail = {
  public_id: string; title: string; summary: string; description: string; category: string; goal_amount: number; status: string;
  owner: { public_id: string; full_name: string; email: string };
  reviews: { decision: string; notes: string; checks_performed: string[]; reviewer: string; created_at: string }[];
  documents: DocMeta[]; audit_trail: { action: string; actor: string | null; created_at: string }[];
};

export default function Review({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const t = useTranslations("mod");
  const tf = useTranslations("form");
  const td = useTranslations("doc");
  const ts = useTranslations("status");
  const locale = useLocale();
  const router = useRouter();
  const { me, loading } = useAuth();
  useRequireLogin(me, loading, router.push);
  const [d, setD] = useState<Detail | null>(null);
  const [notes, setNotes] = useState(""); const [checks, setChecks] = useState("");
  const [error, setError] = useState<unknown>(null); const [done, setDone] = useState(false);
  const load = useCallback(() => { api<Detail>(`moderation/campaigns/${id}/`).then(setD).catch(setError); }, [id]);
  useEffect(() => { if (me && me.role !== "user") load(); }, [me, load]);
  async function decide(action: "approve" | "reject" | "request-changes" | "suspend") {
    setError(null); setDone(false);
    try {
      await api(`moderation/campaigns/${id}/${action}/`, { body: { notes, checks_performed: checks.split("\n").map((x) => x.trim()).filter(Boolean) } });
      setNotes(""); setChecks(""); setDone(true); load();
    } catch (e) { setError(e); }
  }
  if (me && me.role === "user") return <Alert tone="error">403</Alert>;
  if (!d) return error ? <ErrorAlert error={error} /> : <Skeleton className="h-64 w-full" />;
  const own = d.owner.public_id === me?.public_id;
  const decidable = d.status === "pending_review";
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2"><h1 className="text-3xl font-extrabold">{d.title}</h1><Badge tone={statusTone(d.status)}>{ts(d.status as "draft")}</Badge></div>
        <p className="text-muted">{t("owner")}: {d.owner.full_name || "—"} · {d.owner.email}</p>
        <p>{d.summary}</p><p className="whitespace-pre-line">{d.description}</p>
        <p className="font-semibold">{formatDzd(d.goal_amount, locale)}</p>
        <Card><h2 className="font-bold">{t("evidence")}</h2><p className="text-sm text-muted">{t("evidenceNote")}</p>
          <ul className="mt-2 divide-y divide-line text-sm">{d.documents.map((x) => <li key={x.public_id} className="flex justify-between py-2"><span>{td(x.doc_type as "other")} · {Math.ceil(x.size / 1024)} KB</span>
            <a className="font-semibold text-primary underline" href={`/api/v1/documents/${x.public_id}/download/`}>{tf("download")}</a></li>)}</ul></Card>
        <Card><h2 className="font-bold">{t("history")}</h2>
          {d.reviews.length === 0 ? <p className="text-sm text-muted">—</p> : <ul className="mt-2 space-y-2 text-sm">{d.reviews.map((r, i) => <li key={i}><Badge tone="info">{r.decision}</Badge> {r.notes} <span className="text-muted">— {r.reviewer}, {formatDate(r.created_at, locale)}</span>{r.checks_performed.length > 0 && <ul className="ms-5 list-disc">{r.checks_performed.map((c) => <li key={c}>{c}</li>)}</ul>}</li>)}</ul>}</Card>
        <Card><h2 className="font-bold">{t("audit")}</h2>
          <ul className="mt-2 space-y-1 text-sm">{d.audit_trail.map((a, i) => <li key={i}><code>{a.action}</code> · {a.actor ?? "—"} · {formatDate(a.created_at, locale)}</li>)}</ul></Card>
      </div>
      <aside>
        <Card>
          <ErrorAlert error={error} />
          {done && <Alert tone="success">{t("done")}</Alert>}
          {own ? <Alert tone="warn">{t("ownSelf")}</Alert> : (
            <>
              <TextArea label={t("checks")} rows={4} value={checks} onChange={(e) => setChecks(e.target.value)} />
              <TextArea label={t("notes")} rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} />
              <div className="flex flex-col gap-2">
                {decidable && <><Button onClick={() => decide("approve")}>{t("approve")}</Button>
                  <Button variant="secondary" onClick={() => decide("request-changes")}>{t("changes")}</Button>
                  <Button variant="danger" onClick={() => decide("reject")}>{t("reject")}</Button></>}
                {["approved", "active"].includes(d.status) && <Button variant="danger" onClick={() => decide("suspend")}>{t("suspend")}</Button>}
              </div>
            </>)}
        </Card>
      </aside>
    </div>
  );
}
