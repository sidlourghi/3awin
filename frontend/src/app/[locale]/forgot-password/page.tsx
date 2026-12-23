"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Alert, Button, ErrorAlert, TextInput } from "@/components/ui";
import { AuthShell } from "@/components/layout/AuthForm";
import { api } from "@/lib/api";

export default function Forgot() {
  const t = useTranslations("auth");
  const [email, setEmail] = useState(""); const [done, setDone] = useState(false); const [error, setError] = useState<unknown>(null);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(null);
    try { await api("auth/password-reset/", { body: { email } }); setDone(true); } catch (err) { setError(err); }
  }
  return (
    <AuthShell title={t("forgotTitle")}>
      {done ? <Alert tone="success">{t("forgotDone")}</Alert> : (
        <form onSubmit={submit}><ErrorAlert error={error} />
          <TextInput label={t("email")} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Button type="submit" className="w-full">{t("forgotBtn")}</Button></form>)}
    </AuthShell>
  );
}
