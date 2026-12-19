import { useTranslations } from "next-intl";
import { Card } from "@/components/ui";

export default function Contact() {
  const t = useTranslations("contact");
  return (
    <div className="mx-auto max-w-2xl"><h1 className="text-3xl font-extrabold">{t("title")}</h1><p className="mt-2 text-muted">{t("body")}</p>
      <Card className="mt-4"><dl className="space-y-2" dir="ltr">
        <div><dt className="font-semibold">{t("email")}</dt><dd>[OFFICIAL_EMAIL]</dd></div>
        <div><dt className="font-semibold">{t("phone")}</dt><dd>[SUPPORT_PHONE]</dd></div>
        <div><dt className="font-semibold">{t("dpo")}</dt><dd>[DATA_PROTECTION_CONTACT]</dd></div></dl></Card></div>
  );
}
