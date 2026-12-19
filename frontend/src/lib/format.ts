const localeTag: Record<string, string> = { ar: "ar-DZ", fr: "fr-DZ", en: "en-GB" };
/** Display only: amounts arrive from the server as decimal strings; no arithmetic is done in the browser. */
export function formatDzd(amount: string | number, locale: string): string {
  const n = Number(amount);
  return new Intl.NumberFormat(localeTag[locale] ?? "en-GB", { maximumFractionDigits: 2 }).format(n) + " DZD";
}
export function formatDate(iso: string, locale: string): string {
  return new Intl.DateTimeFormat(localeTag[locale] ?? "en-GB", { dateStyle: "medium" }).format(new Date(iso));
}
/** Visual progress only (clamped); the authoritative totals are the server's numbers. */
export function progressPct(raised?: string, goal?: number): number {
  if (!goal) return 0;
  return Math.max(0, Math.min(100, Math.round((Number(raised ?? 0) / goal) * 100)));
}
