"use client";
import { useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Alert, Button, Card, ErrorAlert, SimulationBadge, TextInput } from "@/components/ui";
import { api, type Campaign, type Contribution } from "@/lib/api";
import { useAuth } from "@/lib/useAuth";
import { formatDzd } from "@/lib/format";

export function ContributeBox({ campaign, onChanged }: { campaign: Campaign; onChanged: () => void }) {
  const t = useTranslations("contribute");
  const ts = useTranslations("status");
  const locale = useLocale();
  const { me } = useAuth();
  const [amount, setAmount] = useState("1000");
  const [c, setC] = useState<Contribution | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  // One key per attempt: double-clicks and network retries reuse it, so they can never create two contributions.
  const key = useRef<string>(crypto.randomUUID());

  async function run(fn: () => Promise<Contribution>) {
    setBusy(true); setError(null);
    try { const r = await fn(); setC(r); if (r.status !== "pending") { onChanged(); key.current = crypto.randomUUID(); } }
    catch (e) { setError(e); } finally { setBusy(false); }
  }
  const start = () => run(() => api<Contribution>(`campaigns/${campaign.public_id}/contributions/`, { body: { amount }, headers: { "Idempotency-Key": key.current } }));
  const act = (path: string, body?: unknown) => run(() => api<Contribution>(`contributions/${c!.public_id}/${path}/`, { method: "POST", body: body ?? {} }));

  return (
    <Card className="border-accent">
      <div className="flex items-start justify-between gap-2"><h2 className="text-lg font-bold">{t("title")}</h2><SimulationBadge label="Simulation — no real money" /></div>
      {campaign.status !== "active" ? <p className="mt-3 text-sm text-muted">{t("notActive")}</p>
        : !me ? <p className="mt-3 text-sm"><Link className="font-semibold text-primary underline" href="/login">{t("loginFirst")}</Link></p>
        : (
          <div className="mt-3">
            <ErrorAlert error={error} />
            {c && c.status === "pending" ? (
              <div>
                <Alert tone="warn" title={t("pendingTitle")}>{formatDzd(c.amount, locale)} · <strong>{c.simulation_notice}</strong></Alert>
                <div className="flex flex-wrap gap-2">
                  <Button disabled={busy} onClick={() => act("confirm", { outcome: "success" })}>{t("confirm")}</Button>
                  <Button variant="secondary" disabled={busy} onClick={() => act("confirm", { outcome: "failure" })}>{t("fail")}</Button>
                  <Button variant="ghost" disabled={busy} onClick={() => act("cancel")}>{t("cancel")}</Button>
                </div>
              </div>
            ) : c ? (
              <div>
                <Alert tone={c.status === "succeeded" ? "success" : "info"}>{t("done", { status: ts(c.status as "succeeded") })} · <strong>{c.simulation_notice}</strong></Alert>
                <Link className="font-semibold text-primary underline" href={`/contributions/${c.public_id}`}>{t("viewReceipt")}</Link>
                <div className="mt-3"><Button variant="secondary" onClick={() => setC(null)}>{t("start")}</Button></div>
              </div>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); void start(); }}>
                <TextInput label={t("amount")} hint={t("hint")} inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} required />
                <Button type="submit" disabled={busy} className="w-full">{t("start")}</Button>
              </form>
            )}
          </div>
        )}
    </Card>
  );
}
