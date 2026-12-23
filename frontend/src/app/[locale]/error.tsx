"use client";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const t = useTranslations("common");
  return <div role="alert" className="py-20 text-center"><h1 className="text-2xl font-bold">{t("error")}</h1><div className="mt-6"><Button onClick={reset}>{t("retry")}</Button></div></div>;
}
