import { useTranslations } from "next-intl";
import { Card } from "@/components/ui";

export default function How() {
  const t = useTranslations("how");
  return (
    <div className="mx-auto max-w-3xl space-y-4"><h1 className="text-3xl font-extrabold">{t("title")}</h1>
      {(["verify", "sim", "donation"] as const).map((k) => <Card key={k}><h2 className="text-lg font-bold">{t(`${k}Title`)}</h2><p className="mt-1 text-muted">{t(`${k}Body`)}</p></Card>)}
      <p className="font-bold">Simulation — no real money</p></div>
  );
}
