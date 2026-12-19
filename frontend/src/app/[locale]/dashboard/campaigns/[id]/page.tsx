"use client";
import { use, useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { Alert, Badge, Button, Card, ErrorAlert, Skeleton, statusTone } from "@/components/ui";
import { CampaignForm } from "@/components/campaign/CampaignForm";
import { EvidencePanel } from "@/components/campaign/EvidencePanel";
import { PostUpdate } from "@/components/campaign/CampaignExtras";
import { api, type Campaign } from "@/lib/api";
import { useAuth } from "@/lib/useAuth";
import { useRequireLogin } from "@/lib/hooks";

export default function ManageCampaign({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const t = useTranslations("form");
  const ts = useTranslations("status");
  const tc = useTranslations("common");
  const router = useRouter();
  const { me, loading } = useAuth();
  useRequireLogin(me, loading, router.push);
  const [c, setC] = useState<Campaign | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [docVersion, setDocVersion] = useState(0);
  const load = useCallback(() => { api<Campaign>(`me/campaigns/${id}/`).then(setC).catch(setError); }, [id]);
  useEffect(() => { if (me) load(); }, [me, load]);
  async function action(name: "submit" | "launch" | "cancel") {
    if (name === "cancel" && !window.confirm(t("confirmCancel"))) return;
    setError(null);
    try { setC(await api<Campaign>(`me/campaigns/${id}/${name}/`, { method: "POST", body: {} })); setDocVersion((v) => v + 1); } catch (e) { setError(e); }
  }
  if (!c) return error ? <ErrorAlert error={error} /> : <Skeleton className="h-64 w-full" />;
  const editable = c.status === "draft" || c.status === "needs_changes";
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2"><h1 className="text-3xl font-extrabold">{c.title}</h1><Badge tone={statusTone(c.status)}>{ts(c.status as "draft")}</Badge></div>
      <ErrorAlert error={error} />
      {c.reviews && c.reviews.length > 0 && (
        <Card><h2 className="font-bold">{t("reviewHistory")}</h2><ul className="mt-2 space-y-2 text-sm">{c.reviews.map((r, i) => <li key={i}><Badge tone="info">{r.decision}</Badge> {r.notes}</li>)}</ul></Card>)}
      {["active", "approved"].includes(c.status) && <Link className="font-semibold text-primary underline" href={`/campaigns/${c.public_id}`}>{c.title}</Link>}
      {editable ? <Card><CampaignForm initial={c} submitLabel={tc("save")} onSaved={setC} /></Card> : <Alert tone="info">{t("locked")}</Alert>}
      {c.status === "active" && <PostUpdate campaignId={c.public_id} onPosted={() => undefined} />}
      <EvidencePanel key={docVersion} campaignId={c.public_id} editable={editable} />
      <div className="flex flex-wrap gap-2">
        {editable && <Button onClick={() => action("submit")}>{t("submit")}</Button>}
        {c.status === "approved" && <Button variant="accent" onClick={() => action("launch")}>{t("launch")}</Button>}
        {!["rejected", "cancelled", "completed", "suspended"].includes(c.status) && <Button variant="danger" onClick={() => action("cancel")}>{t("cancelCampaign")}</Button>}
      </div>
    </div>
  );
}
