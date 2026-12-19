"use client";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { LinkButton, Card, CardSkeleton, Empty } from "@/components/ui";
import { CampaignCard } from "@/components/campaign/CampaignCard";
import { api, type Campaign, type Page } from "@/lib/api";
import { useCategories } from "@/lib/hooks";

export default function Home() {
  const t = useTranslations("home");
  const { name } = useCategories();
  const [items, setItems] = useState<Campaign[] | null>(null);
  useEffect(() => { api<Page<Campaign>>("campaigns/").then((p) => setItems(p.results.slice(0, 3))).catch(() => setItems([])); }, []);
  return (
    <>
      <section className="rounded-3xl bg-primary px-6 py-14 text-white md:px-12 md:py-20">
        <h1 className="max-w-3xl text-4xl font-extrabold leading-tight md:text-5xl">{t("title")}</h1>
        <p className="mt-4 max-w-2xl text-lg text-white/90">{t("lead")}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <LinkButton href="/campaigns" variant="accent">{t("ctaExplore")}</LinkButton>
          <LinkButton href="/dashboard/campaigns/new" variant="secondary">{t("ctaCreate")}</LinkButton>
        </div>
      </section>
      <section className="mt-8" aria-labelledby="sim"><Card className="border-accent bg-[#fbf0d9]"><h2 id="sim" className="font-bold">{t("simTitle")}</h2><p className="text-sm">{t("simBody")}</p><p className="mt-1 text-sm font-bold">Simulation — no real money</p></Card></section>
      <section className="mt-12" aria-labelledby="steps">
        <h2 id="steps" className="text-2xl font-bold">{t("steps")}</h2>
        <ol className="mt-4 grid gap-4 md:grid-cols-3">
          {(["s1", "s2", "s3"] as const).map((s) => <li key={s}><Card className="h-full"><h3 className="font-bold text-primary">{t(`${s}t`)}</h3><p className="mt-1 text-sm text-muted">{t(`${s}b`)}</p></Card></li>)}
        </ol>
      </section>
      <section className="mt-12" aria-labelledby="latest">
        <h2 id="latest" className="text-2xl font-bold">{t("latest")}</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {items === null ? [0, 1, 2].map((i) => <CardSkeleton key={i} />)
            : items.length === 0 ? <div className="md:col-span-3"><Empty title={t("none")}>{t("noneHint")}</Empty></div>
            : items.map((c) => <div key={c.public_id} className="relative"><CampaignCard c={c} categoryName={name(c.category)} /></div>)}
        </div>
      </section>
    </>
  );
}
