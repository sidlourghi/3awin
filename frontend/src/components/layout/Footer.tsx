import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export function Footer() {
  const t = useTranslations("footer");
  const legal = ["privacy", "terms", "cookies", "refunds", "guidelines", "business"] as const;
  return (
    <footer className="mt-16 border-t border-line bg-card">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3">
        <div><p className="text-lg font-extrabold text-primary">3AWIN · عاون</p><p className="mt-2 text-sm text-muted">{t("tagline")}</p>
          <p className="mt-3 inline-block rounded-full border border-accent bg-[#fbf0d9] px-3 py-1 text-xs font-bold text-[#5c3f04]">{t("sim")}</p></div>
        <nav aria-label={t("legal")}><p className="font-semibold">{t("legal")}</p><ul className="mt-2 space-y-1 text-sm">
          {legal.map((s) => <li key={s}><Link className="text-primary underline-offset-2 hover:underline" href={`/legal/${s}`}>{t(`l_${s}`)}</Link></li>)}</ul></nav>
        <nav aria-label={t("help")}><p className="font-semibold">{t("help")}</p><ul className="mt-2 space-y-1 text-sm">
          <li><Link className="text-primary hover:underline" href="/how-it-works">{t("how")}</Link></li>
          <li><Link className="text-primary hover:underline" href="/faq">{t("faq")}</Link></li>
          <li><Link className="text-primary hover:underline" href="/contact">{t("contact")}</Link></li>
          <li><Link className="text-primary hover:underline" href="/privacy-settings">{t("privacySettings")}</Link></li></ul></nav>
      </div>
      <p className="border-t border-line px-4 py-4 text-center text-xs text-muted">{t("draftNotice")}</p>
    </footer>
  );
}
