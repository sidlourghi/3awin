import type { Locale } from "@/i18n/routing";

// 09-content-i18n.md: Western digits everywhere, DZD via this helper.
// fr groups with a space ("1 200 000 DA"), ar/en with a comma ("1,200,000 دج"/"DA").
export function formatDzd(locale: Locale, amountDzd: number): string {
  const grouped =
    locale === "fr"
      ? new Intl.NumberFormat("fr-FR", { numberingSystem: "latn" }).format(amountDzd)
      : new Intl.NumberFormat("en-US").format(amountDzd);
  const unit = locale === "ar" ? "دج" : "DA";
  return `${grouped} ${unit}`;
}
