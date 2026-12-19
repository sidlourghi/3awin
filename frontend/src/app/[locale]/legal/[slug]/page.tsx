import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import legal from "@/content/legal.json";
import { Alert } from "@/components/ui";
import { LinkButton } from "@/components/ui";

export const dynamicParams = false;

type Doc = { title: string; sections: { h: string; p: string }[] };
const docs = legal as unknown as Record<string, Record<string, Doc>>;

export function generateStaticParams() {
  return ["ar", "fr", "en"].flatMap((locale) => Object.keys(docs).map((slug) => ({ locale, slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  return { title: docs[slug]?.[locale]?.title ?? "Legal" };
}

export default async function LegalPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const doc = docs[slug]?.[locale];
  if (!doc) notFound();
  const t = await getTranslations({ locale, namespace: "legal" });
  const c = await getTranslations({ locale, namespace: "common" });
  return (
    <article className="mx-auto max-w-3xl">
      <Alert tone="warn" role="status">{c("draftLegal")}</Alert>
      <h1 className="text-3xl font-extrabold">{doc.title}</h1>
      <p className="mt-1 text-sm text-muted">{t("version")}</p>
      {doc.sections.map((s) => (
        <section key={s.h} className="mt-6"><h2 className="text-xl font-bold">{s.h}</h2><p className="mt-2 leading-relaxed">{s.p}</p></section>
      ))}
      <p className="mt-8 text-sm text-muted">{t("reviewNote")}</p>
      <div className="mt-4"><LinkButton variant="secondary" href="/privacy-settings">{(await getTranslations({ locale, namespace: "footer" }))("privacySettings")}</LinkButton></div>
    </article>
  );
}
