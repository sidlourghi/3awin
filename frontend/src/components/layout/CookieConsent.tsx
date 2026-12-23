"use client";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui";
import { loadConsent, saveConsent, type Consent } from "@/lib/consent";

export function CookieConsent() {
  const t = useTranslations("cookie");
  const [shown, setShown] = useState(false);
  const [custom, setCustom] = useState(false);
  const [prefs, setPrefs] = useState<Consent>({ functional: false, analytics: false });
  useEffect(() => {
    const open = () => { setPrefs(loadConsent() ?? { functional: false, analytics: false }); setCustom(true); setShown(true); };
    if (!loadConsent()) setShown(true);
    window.addEventListener("3awin:open-cookie-prefs", open);
    return () => window.removeEventListener("3awin:open-cookie-prefs", open);
  }, []);
  if (!shown) return null;
  const done = (c: Consent) => { saveConsent(c); setShown(false); setCustom(false); };
  return (
    <section role="dialog" aria-modal="false" aria-labelledby="ck-t" className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-2xl rounded-2xl border border-line bg-card p-5 shadow-xl">
      <h2 id="ck-t" className="font-bold">{t("title")}</h2>
      <p className="mt-1 text-sm text-muted">{t("body")} <Link className="text-primary underline" href="/legal/cookies">{t("learn")}</Link></p>
      {custom && (
        <fieldset className="mt-3 space-y-2 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" checked disabled className="h-5 w-5" />{t("necessary")}</label>
          <label className="flex items-center gap-2"><input type="checkbox" className="h-5 w-5" checked={prefs.functional} onChange={(e) => setPrefs({ ...prefs, functional: e.target.checked })} />{t("functional")}</label>
          <label className="flex items-center gap-2"><input type="checkbox" className="h-5 w-5" checked={prefs.analytics} onChange={(e) => setPrefs({ ...prefs, analytics: e.target.checked })} />{t("analytics")}</label>
        </fieldset>)}
      <div className="mt-4 flex flex-wrap gap-2">
        <Button onClick={() => done({ functional: true, analytics: true })}>{t("acceptAll")}</Button>
        <Button variant="secondary" onClick={() => done({ functional: false, analytics: false })}>{t("rejectAll")}</Button>
        {custom ? <Button variant="secondary" onClick={() => done(prefs)}>{t("savePrefs")}</Button> : <Button variant="secondary" onClick={() => setCustom(true)}>{t("customize")}</Button>}
      </div>
    </section>
  );
}
