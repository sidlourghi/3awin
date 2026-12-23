"use client";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { Button, ErrorAlert, TextInput } from "@/components/ui";
import { AuthShell } from "@/components/layout/AuthForm";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/useAuth";

export default function Register() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const router = useRouter();
  const { refresh } = useAuth();
  const [f, setF] = useState({ email: "", password: "", full_name: "" });
  const [terms, setTerms] = useState(false); const [marketing, setMarketing] = useState(false);
  const [error, setError] = useState<unknown>(null); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(null);
    try {
      await api("auth/register/", { body: { ...f, accept_terms: terms, marketing_opt_in: marketing, preferred_language: locale } });
      await refresh(); router.push("/dashboard");
    } catch (err) { setError(err); } finally { setBusy(false); }
  }
  return (
    <AuthShell title={t("registerTitle")}>
      <form onSubmit={submit}>
        <ErrorAlert error={error} />
        <TextInput label={t("name")} autoComplete="name" value={f.full_name} onChange={(e) => setF({ ...f, full_name: e.target.value })} />
        <TextInput label={t("email")} type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required />
        <TextInput label={t("password")} hint={t("passwordHint")} type="password" autoComplete="new-password" minLength={10} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required />
        <label className="mb-3 flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1 h-5 w-5" checked={terms} onChange={(e) => setTerms(e.target.checked)} required /><span>{t("acceptTerms")}</span></label>
        <label className="mb-4 flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1 h-5 w-5" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} /><span>{t("marketing")}</span></label>
        <Button type="submit" disabled={busy} className="w-full">{t("registerBtn")}</Button>
      </form>
      <p className="mt-4 text-sm">{t("haveAccount")} <Link className="font-semibold text-primary underline" href="/login">{t("loginBtn")}</Link></p>
    </AuthShell>
  );
}
