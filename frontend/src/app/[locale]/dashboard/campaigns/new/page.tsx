"use client";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Card, Skeleton } from "@/components/ui";
import { CampaignForm } from "@/components/campaign/CampaignForm";
import { useAuth } from "@/lib/useAuth";
import { useRequireLogin } from "@/lib/hooks";

export default function NewCampaign() {
  const t = useTranslations("form");
  const router = useRouter();
  const { me, loading } = useAuth();
  useRequireLogin(me, loading, router.push);
  if (!me) return <Skeleton className="h-40 w-full" />;
  return (
    <div className="mx-auto max-w-2xl"><h1 className="mb-4 text-3xl font-extrabold">{t("newTitle")}</h1>
      <Card><CampaignForm submitLabel={t("createBtn")} onSaved={(c) => router.push(`/dashboard/campaigns/${c.public_id}`)} /></Card></div>
  );
}
