"use client";
import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Button, Card, ErrorAlert, Select, Field } from "@/components/ui";
import { api, type DocMeta } from "@/lib/api";

const types = ["identity", "medical", "cost_estimate", "enrolment", "situation", "business_plan", "organisation", "other"] as const;

export function EvidencePanel({ campaignId, editable, listPath }: { campaignId: string; editable: boolean; listPath?: string }) {
  const t = useTranslations("form");
  const td = useTranslations("doc");
  const path = listPath ?? `me/campaigns/${campaignId}/documents/`;
  const [docs, setDocs] = useState<DocMeta[] | null>(null);
  const [docType, setDocType] = useState<string>("identity");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<unknown>(null); const [busy, setBusy] = useState(false);
  const load = useCallback(() => { api<DocMeta[]>(path).then(setDocs).catch(setError); }, [path]);
  useEffect(() => { load(); }, [load]);
  async function upload(e: React.FormEvent) {
    e.preventDefault(); if (!file) return; setBusy(true); setError(null);
    const form = new FormData(); form.append("doc_type", docType); form.append("file", file);
    try { await api(path, { form }); setFile(null); (e.target as HTMLFormElement).reset(); load(); } catch (err) { setError(err); } finally { setBusy(false); }
  }
  return (
    <Card>
      <h2 className="text-lg font-bold">{t("evidence")}</h2>
      {editable && <p className="mt-1 text-sm text-muted">{t("evidenceWhy")}</p>}
      <ErrorAlert error={error} />
      {docs === null ? null : docs.length === 0 ? <p className="mt-3 text-sm text-muted">{t("noDocs")}</p> : (
        <ul className="mt-3 divide-y divide-line text-sm">{docs.map((d) => (
          <li key={d.public_id} className="flex items-center justify-between gap-2 py-2"><span>{td(d.doc_type as "other")} · {Math.ceil(d.size / 1024)} KB</span>
            <a className="font-semibold text-primary underline" href={`/api/v1/documents/${d.public_id}/download/`}>{t("download")}</a></li>))}</ul>)}
      {editable && (
        <form onSubmit={upload} className="mt-4">
          <Select label={t("docType")} value={docType} onChange={(e) => setDocType(e.target.value)}>{types.map((x) => <option key={x} value={x}>{td(x)}</option>)}</Select>
          <Field label={t("file")}>{(a) => <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="mt-1 block w-full text-sm" onChange={(e) => setFile(e.target.files?.[0] ?? null)} {...a} />}</Field>
          <Button type="submit" variant="secondary" disabled={busy || !file}>{t("upload")}</Button>
        </form>)}
    </Card>
  );
}
