"use client";
import { useCallback, useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Button, CardSkeleton, Empty, ErrorAlert, Select, TextInput } from "@/components/ui";
import { CampaignCard } from "@/components/campaign/CampaignCard";
import { api, type Campaign, type Page } from "@/lib/api";
import { useCategories } from "@/lib/hooks";
import { wilayas } from "@/config/wilayas";

export default function Explore() {
  const t = useTranslations("explore");
  const locale = useLocale();
  const { cats, name } = useCategories();
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [wilaya, setWilaya] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Page<Campaign> | null>(null);
  const [error, setError] = useState<unknown>(null);

  const load = useCallback(async (p: number, f = { q, category, wilaya }) => {
    setData(null); setError(null);
    const params = new URLSearchParams({ page: String(p) });
    if (f.q) params.set("q", f.q);
    if (f.category) params.set("category", f.category);
    if (f.wilaya) params.set("wilaya", f.wilaya);
    try { setData(await api<Page<Campaign>>(`campaigns/?${params}`)); } catch (e) { setError(e); }
  }, [q, category, wilaya]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { void load(1); }, []);

  const pages = data ? Math.max(1, Math.ceil(data.count / 12)) : 1;
  return (
    <>
      <h1 className="text-3xl font-extrabold">{t("title")}</h1>
      <form role="search" className="mt-6 grid gap-x-4 md:grid-cols-4" onSubmit={(e) => { e.preventDefault(); setPage(1); void load(1); }}>
        <TextInput label={t("search")} value={q} onChange={(e) => setQ(e.target.value)} maxLength={100} />
        <Select label={t("category")} value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">{t("all")}</option>{cats.map((c) => <option key={c.slug} value={c.slug}>{name(c.slug)}</option>)}</Select>
        <Select label={t("wilaya")} value={wilaya} onChange={(e) => setWilaya(e.target.value)}>
          <option value="">{t("all")}</option>{wilayas.map((w) => <option key={w.code} value={w.code}>{w.code} · {locale === "ar" ? w.name_ar : w.name_fr}</option>)}</Select>
        <div className="flex items-end pb-4"><Button type="submit" className="w-full">{t("apply")}</Button></div>
      </form>
      <ErrorAlert error={error} />
      <p className="mb-3 text-sm text-muted" aria-live="polite">{data ? t("results", { count: data.count }) : ""}</p>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {data === null && !error ? [0, 1, 2].map((i) => <CardSkeleton key={i} />)
          : data?.results.map((c) => <div key={c.public_id} className="relative"><CampaignCard c={c} categoryName={name(c.category)} /></div>)}
      </div>
      {data && data.count === 0 && <Empty title={t("empty")} />}
      {data && pages > 1 && (
        <nav className="mt-6 flex items-center justify-center gap-3" aria-label="Pagination">
          <Button variant="secondary" disabled={page <= 1} onClick={() => { setPage(page - 1); void load(page - 1); }}>{t("prev")}</Button>
          <span className="text-sm">{page} / {pages}</span>
          <Button variant="secondary" disabled={page >= pages} onClick={() => { setPage(page + 1); void load(page + 1); }}>{t("next")}</Button>
        </nav>
      )}
    </>
  );
}
