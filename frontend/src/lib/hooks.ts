"use client";
import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { api, type Category } from "./api";

export function useCategories() {
  const [cats, setCats] = useState<Category[]>([]);
  useEffect(() => { api<Category[]>("categories/").then(setCats).catch(() => setCats([])); }, []);
  const locale = useLocale();
  const name = (slug: string) => {
    const c = cats.find((x) => x.slug === slug);
    if (!c) return slug;
    return locale === "ar" ? c.name_ar : locale === "fr" ? c.name_fr : c.name_en;
  };
  return { cats, name };
}

export function useRequireLogin(me: unknown, loading: boolean, push: (p: string) => void) {
  useEffect(() => { if (!loading && !me) push("/login"); }, [me, loading, push]);
}
