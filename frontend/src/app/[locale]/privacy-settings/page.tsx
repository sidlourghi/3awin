"use client";
import { useCallback, useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Alert, Badge, Button, Card, ErrorAlert, Select, TextArea, TextInput } from "@/components/ui";
import { api, type Me } from "@/lib/api";
import { useAuth } from "@/lib/useAuth";
import { formatDate } from "@/lib/format";

type Req = { public_id: string; type: string; status: string; created_at: string };

export default function PrivacySettings() {
  const t = useTranslations("priv");
  const tc = useTranslations("common");
  const locale = useLocale();
  const { me, loading, refresh } = useAuth();
  const [marketing, setMarketing] = useState<boolean | null>(null);
  const [reqs, setReqs] = useState<Req[]>([]);
  const [type, setType] = useState("access");
  const [details, setDetails] = useState("");
  const [name, setName] = useState(""); const [lang, setLang] = useState("ar");
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<unknown>(null);
  const load = useCallback(() => {
    api<{ marketing_opt_in: boolean }>("me/privacy/").then((r) => setMarketing(r.marketing_opt_in)).catch(setError);
    api<Req[]>("me/privacy/requests/").then(setReqs).catch(setError);
  }, []);
  useEffect(() => { if (me) { load(); setName(me.full_name); setLang(me.preferred_language); } }, [me, load]);

  async function toggle(v: boolean) {
    setError(null); setMarketing(v); // optimistic: safe and reversible
    try { await api("me/privacy/", { method: "PATCH", body: { marketing_opt_in: v } }); setMsg(t("saved")); } catch (e) { setMarketing(!v); setError(e); }
  }
  async function saveProfile(e: React.FormEvent) { e.preventDefault(); setError(null); try { await api<Me>("auth/me/", { method: "PATCH", body: { full_name: name, preferred_language: lang } }); await refresh(); setMsg(t("saved")); } catch (err) { setError(err); } }
  async function sendRequest(e: React.FormEvent) {
    e.preventDefault(); setError(null);
    if (type === "deletion" && !window.confirm(t("confirmDelete"))) return;
    try { await api("me/privacy/requests/", { body: { type, details } }); setDetails(""); setMsg(t("sent")); load(); } catch (err) { setError(err); }
  }
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-3xl font-extrabold">{t("title")}</h1>
      <div role="status" aria-live="polite">{msg && <Alert tone="success">{msg}</Alert>}</div>
      <ErrorAlert error={error} />
      <Card><h2 className="font-bold">{t("cookiePrefs")}</h2>
        <div className="mt-2 flex flex-wrap gap-2"><Button variant="secondary" onClick={() => window.dispatchEvent(new Event("3awin:open-cookie-prefs"))}>{t("openCookie")}</Button>
          <Link className="self-center text-sm text-primary underline" href="/legal/cookies">Cookie Policy</Link></div></Card>
      {loading ? null : !me ? <Alert tone="info">{t("login")} <Link className="font-semibold underline" href="/login">→</Link></Alert> : (
        <>
          <Card><h2 className="font-bold">{t("profile")}</h2>
            <form onSubmit={saveProfile} className="mt-2"><TextInput label={t("name")} value={name} onChange={(e) => setName(e.target.value)} maxLength={150} />
              <Select label={t("lang")} value={lang} onChange={(e) => setLang(e.target.value)}><option value="ar">العربية</option><option value="fr">Français</option><option value="en">English</option></Select>
              <Button type="submit">{tc("save")}</Button></form></Card>
          <Card><label className="flex items-start gap-3"><input type="checkbox" className="mt-1 h-5 w-5" checked={!!marketing} disabled={marketing === null} onChange={(e) => toggle(e.target.checked)} /><span><strong>{t("marketing")}</strong></span></label></Card>
          <Card><h2 className="font-bold">{t("requests")}</h2>
            <p className="mt-1 text-sm text-muted">{t("deleteWarn")}</p>
            <div className="mt-3"><a className="font-semibold text-primary underline" href="/api/v1/me/privacy/export/" download>{t("export")}</a></div>
            <form onSubmit={sendRequest} className="mt-4">
              <Select label={t("requests")} value={type} onChange={(e) => setType(e.target.value)}>
                <option value="access">{t("access")}</option><option value="correction">{t("correction")}</option><option value="deletion">{t("deletion")}</option></Select>
              <TextArea label={t("details")} rows={3} maxLength={2000} value={details} onChange={(e) => setDetails(e.target.value)} />
              <Button type="submit" variant="secondary">{t("send")}</Button></form>
            <h3 className="mt-5 font-semibold">{t("myRequests")}</h3>
            {reqs.length === 0 ? <p className="text-sm text-muted">{t("none")}</p> : <ul className="mt-2 space-y-1 text-sm">{reqs.map((r) => <li key={r.public_id}><Badge tone="info">{t(r.type as "access")}</Badge> {t(`req_${r.status}` as "req_open")} · {formatDate(r.created_at, locale)}</li>)}</ul>}</Card>
        </>)}
    </div>
  );
}
