"use client";
import { useCallback, useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Alert, Button, Card, ErrorAlert, Select, TextArea, TextInput } from "@/components/ui";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/useAuth";
import { formatDate } from "@/lib/format";

type Update = { public_id: string; title: string; body: string; created_at: string };

export function UpdatesList({ campaignId }: { campaignId: string }) {
  const t = useTranslations("updates");
  const locale = useLocale();
  const [items, setItems] = useState<Update[] | null>(null);
  useEffect(() => { api<Update[]>(`campaigns/${campaignId}/updates/`).then(setItems).catch(() => setItems([])); }, [campaignId]);
  return (
    <section aria-labelledby="upd" className="mt-8"><h2 id="upd" className="text-xl font-bold">{t("title")}</h2>
      {items === null ? null : items.length === 0 ? <p className="mt-2 text-sm text-muted">{t("none")}</p> : (
        <ol className="mt-3 space-y-3">{items.map((u) => <li key={u.public_id}><Card><p className="text-xs text-muted">{formatDate(u.created_at, locale)}</p><h3 className="font-bold">{u.title}</h3><p className="mt-1 whitespace-pre-line text-sm">{u.body}</p></Card></li>)}</ol>)}
    </section>
  );
}

export function PostUpdate({ campaignId, onPosted }: { campaignId: string; onPosted: () => void }) {
  const t = useTranslations("updates");
  const [title, setTitle] = useState(""); const [body, setBody] = useState("");
  const [ok, setOk] = useState(false); const [error, setError] = useState<unknown>(null);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(null); setOk(false);
    try { await api(`me/campaigns/${campaignId}/updates/`, { body: { title, body } }); setTitle(""); setBody(""); setOk(true); onPosted(); } catch (err) { setError(err); }
  }
  return (
    <Card><form onSubmit={submit}><ErrorAlert error={error} />{ok && <Alert tone="success">{t("posted")}</Alert>}
      <TextInput label={t("titleLabel")} value={title} maxLength={160} onChange={(e) => setTitle(e.target.value)} required />
      <TextArea label={t("body")} rows={4} value={body} onChange={(e) => setBody(e.target.value)} required />
      <Button type="submit">{t("post")}</Button></form></Card>
  );
}

const reasons = ["fraud", "false_info", "illegal", "copyright", "other"] as const;
export function ReportBox({ campaignId }: { campaignId: string }) {
  const t = useTranslations("report");
  const { me } = useAuth();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<string>("fraud"); const [details, setDetails] = useState("");
  const [done, setDone] = useState(false); const [error, setError] = useState<unknown>(null);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(null);
    try { await api(`campaigns/${campaignId}/report/`, { body: { reason, details } }); setDone(true); } catch (err) { setError(err); }
  }
  if (!me) return <p className="text-sm"><Link className="text-primary underline" href="/login">{t("loginFirst")}</Link></p>;
  if (done) return <Alert tone="success">{t("sent")}</Alert>;
  return open ? (
    <Card><h2 className="font-bold">{t("title")}</h2><form onSubmit={submit} className="mt-2"><ErrorAlert error={error} />
      <Select label={t("reason")} value={reason} onChange={(e) => setReason(e.target.value)}>{reasons.map((r) => <option key={r} value={r}>{t(r)}</option>)}</Select>
      <TextArea label={t("details")} rows={3} maxLength={2000} value={details} onChange={(e) => setDetails(e.target.value)} />
      <Button type="submit" variant="secondary">{t("send")}</Button></form></Card>
  ) : <Button variant="ghost" onClick={() => setOpen(true)}>{t("button")}</Button>;
}

export function ShareButton({ title }: { title: string }) {
  const t = useTranslations("share");
  const [copied, setCopied] = useState(false);
  const share = useCallback(async () => {
    const url = window.location.href;
    if (navigator.share) { try { await navigator.share({ title, url }); return; } catch { /* user cancelled */ } }
    await navigator.clipboard.writeText(url); setCopied(true);
  }, [title]);
  return <span><Button variant="secondary" onClick={share}>{t("button")}</Button><span role="status" className="ms-2 text-sm text-muted">{copied ? t("copied") : ""}</span></span>;
}
