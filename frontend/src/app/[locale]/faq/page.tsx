import { useTranslations } from "next-intl";
import { Card } from "@/components/ui";

export default function Faq() {
  const t = useTranslations("faq");
  return (
    <div className="mx-auto max-w-3xl space-y-3"><h1 className="text-3xl font-extrabold">{t("title")}</h1>
      {(["1", "2", "3"] as const).map((n) => <Card key={n}><h2 className="font-bold">{t(`q${n}`)}</h2><p className="mt-1 text-muted">{t(`a${n}`)}</p></Card>)}</div>
  );
}
