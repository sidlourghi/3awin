"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { LinkButton, Alert } from "@/components/ui";
import { AuthShell } from "@/components/layout/AuthForm";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/useAuth";

function Inner() {
  const t = useTranslations("auth");
  const token = useSearchParams().get("token") ?? "";
  const { refresh } = useAuth();
  const [state, setState] = useState<"loading" | "ok" | "bad">("loading");
  useEffect(() => {
    api("auth/verify-email/confirm/", { body: { token } }).then(() => { setState("ok"); void refresh(); }).catch(() => setState("bad"));
  }, [token, refresh]);
  return (
    <AuthShell title={t("verifying")}>
      {state === "loading" && <p>{t("verifying")}</p>}
      {state === "ok" && <><Alert tone="success">{t("verified")}</Alert><LinkButton href="/dashboard">{t("loginBtn")}</LinkButton></>}
      {state === "bad" && <Alert tone="error">{t("verifyFailed")}</Alert>}
    </AuthShell>
  );
}
export default function VerifyEmail() { return <Suspense><Inner /></Suspense>; }
