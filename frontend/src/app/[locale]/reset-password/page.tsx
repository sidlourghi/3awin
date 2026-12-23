"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Alert, Button, ErrorAlert, LinkButton, TextInput } from "@/components/ui";
import { AuthShell } from "@/components/layout/AuthForm";
import { api } from "@/lib/api";

function Inner() {
  const t = useTranslations("auth");
  const sp = useSearchParams();
  const [pw, setPw] = useState(""); const [done, setDone] = useState(false); const [error, setError] = useState<unknown>(null);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(null);
    try { await api("auth/password-reset/confirm/", { body: { uid: sp.get("uid"), token: sp.get("token"), new_password: pw } }); setDone(true); } catch (err) { setError(err); }
  }
  return (
    <AuthShell title={t("resetTitle")}>
      {done ? <><Alert tone="success">{t("resetDone")}</Alert><LinkButton href="/login">{t("loginBtn")}</LinkButton></> : (
        <form onSubmit={submit}><ErrorAlert error={error} />
          <TextInput label={t("newPassword")} hint={t("passwordHint")} type="password" autoComplete="new-password" minLength={10} value={pw} onChange={(e) => setPw(e.target.value)} required />
          <Button type="submit" className="w-full">{t("resetBtn")}</Button></form>)}
    </AuthShell>
  );
}
export default function Reset() { return <Suspense><Inner /></Suspense>; }
