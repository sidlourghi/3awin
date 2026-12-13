import { useTranslations } from "next-intl";

export default function Home() {
  const t = useTranslations("site");

  return (
    <main className="flex flex-1 items-center justify-center p-8">
      <h1 className="text-2xl font-semibold">{t("title")}</h1>
    </main>
  );
}
