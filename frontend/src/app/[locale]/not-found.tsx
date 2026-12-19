import { useTranslations } from "next-intl";
import { LinkButton } from "@/components/ui";

export default function NotFound() {
  const t = useTranslations("notfound");
  return <div className="py-20 text-center"><h1 className="text-3xl font-extrabold">{t("title")}</h1><div className="mt-6"><LinkButton href="/">3AWIN</LinkButton></div></div>;
}
