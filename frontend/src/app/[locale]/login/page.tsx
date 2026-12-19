"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { Button, ErrorAlert, TextInput } from "@/components/ui";
import { AuthShell } from "@/components/layout/AuthForm";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/useAuth";

export default function Login() {
  const t = useTranslations("auth");
  const router = useRouter();
  const { refresh } = useAuth();
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [error, setError] = useState<unknown>(null); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(null);
    try { await api("auth/login/", { body: { email, password } }); await refresh(); router.push("/dashboard"); }
    catch (err) { setError(err); } finally { setBusy(false); }
  }
  return (
    <AuthShell title={t("loginTitle")}>
      <form onSubmit={submit}>
        <ErrorAlert error={error} />
        <TextInput label={t("email")} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <TextInput label={t("password")} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <Button type="submit" disabled={busy} className="w-full">{t("loginBtn")}</Button>
      </form>
      <p className="mt-4 text-sm"><Link className="text-primary underline" href="/forgot-password">{t("forgot")}</Link></p>
      <p className="mt-2 text-sm">{t("noAccount")} <Link className="font-semibold text-primary underline" href="/register">{t("registerBtn")}</Link></p>
    </AuthShell>
  );
}
