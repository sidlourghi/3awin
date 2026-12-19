"use client";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Button, ErrorAlert, Select, TextArea, TextInput, Alert } from "@/components/ui";
import { api, type Campaign } from "@/lib/api";
import { useCategories } from "@/lib/hooks";
import { wilayas } from "@/config/wilayas";

type Props = { initial?: Campaign; onSaved: (c: Campaign) => void; submitLabel: string };

export function CampaignForm({ initial, onSaved, submitLabel }: Props) {
  const t = useTranslations("form");
  const locale = useLocale();
  const { cats, name } = useCategories();
  const [f, setF] = useState({
    title: initial?.title ?? "", summary: initial?.summary ?? "", description: initial?.description ?? "",
    category: initial?.category ?? "healthcare", wilaya_code: String(initial?.wilaya_code ?? 16),
    goal_amount: String(initial?.goal_amount ?? ""), no_equity_acknowledged: initial?.no_equity_acknowledged ?? false,
  });
  const [error, setError] = useState<unknown>(null); const [busy, setBusy] = useState(false); const [saved, setSaved] = useState(false);
  const needsNoEquity = cats.find((c) => c.slug === f.category)?.requires_no_equity_notice;
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(null); setSaved(false);
    const body = { ...f, wilaya_code: Number(f.wilaya_code), goal_amount: Number(f.goal_amount) };
    try {
      const c = initial ? await api<Campaign>(`me/campaigns/${initial.public_id}/`, { method: "PATCH", body }) : await api<Campaign>("me/campaigns/", { body });
      setSaved(true); onSaved(c);
    } catch (err) { setError(err); } finally { setBusy(false); }
  }
  return (
    <form onSubmit={submit}>
      <ErrorAlert error={error} />
      {saved && <Alert tone="success">{t("saved")}</Alert>}
      <TextInput label={t("title")} value={f.title} maxLength={160} onChange={(e) => setF({ ...f, title: e.target.value })} required />
      <TextInput label={t("summary")} value={f.summary} maxLength={300} onChange={(e) => setF({ ...f, summary: e.target.value })} required />
      <TextArea label={t("description")} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} required />
      <div className="grid gap-x-4 md:grid-cols-3">
        <Select label={t("category")} value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{cats.map((c) => <option key={c.slug} value={c.slug}>{name(c.slug)}</option>)}</Select>
        <Select label={t("wilaya")} value={f.wilaya_code} onChange={(e) => setF({ ...f, wilaya_code: e.target.value })}>{wilayas.map((w) => <option key={w.code} value={w.code}>{w.code} · {locale === "ar" ? w.name_ar : w.name_fr}</option>)}</Select>
        <TextInput label={t("goal")} type="number" min={1000} max={100000000} value={f.goal_amount} onChange={(e) => setF({ ...f, goal_amount: e.target.value })} required />
      </div>
      {needsNoEquity && <label className="mb-4 flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1 h-5 w-5" checked={f.no_equity_acknowledged} onChange={(e) => setF({ ...f, no_equity_acknowledged: e.target.checked })} /><span>{t("noEquity")}</span></label>}
      <Button type="submit" disabled={busy}>{submitLabel}</Button>
    </form>
  );
}
