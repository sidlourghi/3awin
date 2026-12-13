import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { DualProgress } from "@/components/campaign/DualProgress";

// Dev-only showcase for 07-roadmap.md Phase 0: check in ar/fr, light/dark (prefers-color-scheme).
export default function DevUiPage() {
  const t = useTranslations("devUi");

  return (
    <main className="bg-grid flex flex-1 flex-col gap-8 p-8">
      <h1 className="font-serif text-2xl">{t("heading")}</h1>

      <section className="flex flex-wrap items-center gap-4 rounded-lg bg-card p-4">
        <Button variant="primary">{t("button.primary")}</Button>
        <Button variant="secondary">{t("button.secondary")}</Button>
      </section>

      <section className="max-w-xs rounded-lg bg-card p-4">
        <Input label={t("input.label")} type="email" placeholder="name@example.com" />
      </section>

      <section className="rounded-lg bg-card p-4">
        <Badge label={t("badge.label")} tooltip={t("badge.tooltip")} tone="verified" />
      </section>

      <section className="max-w-md rounded-lg bg-card p-4">
        <DualProgress raisedDzd={744_000} spentVerifiedDzd={492_000} goalDzd={1_200_000} />
      </section>
    </main>
  );
}
