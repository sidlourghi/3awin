"use client";
import { useTranslations, useLocale } from "next-intl";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { locales } from "@/i18n/routing";
import { useAuth } from "@/lib/useAuth";
import { Button } from "@/components/ui";

const langNames: Record<string, string> = { ar: "العربية", fr: "Français", en: "English" };

export function Header() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const { me, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  useEffect(() => { if (me) api<{ unread: number }>("me/notifications/").then((r) => setUnread(r.unread)).catch(() => undefined); else setUnread(0); }, [me, pathname]);
  const links = [
    { href: "/campaigns", label: t("explore") },
    { href: "/how-it-works", label: t("how") },
    ...(me ? [{ href: "/dashboard", label: t("dashboard") }, { href: "/notifications", label: unread > 0 ? `${t("notifications")} (${unread})` : t("notifications") }] : []),
    ...(me && me.role !== "user" ? [{ href: "/moderation", label: t("moderation") }] : []),
  ];
  const linkCls = "rounded-lg px-3 py-2 text-sm font-semibold text-primary hover:bg-primary-soft";
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="text-xl font-extrabold tracking-tight text-primary" aria-label="3AWIN">3AWIN <span className="text-base font-bold">· عاون</span></Link>
        <nav aria-label={t("main")} className="hidden items-center gap-1 md:flex">
          {links.map((l) => <Link key={l.href} href={l.href} className={linkCls}>{l.label}</Link>)}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          <label className="sr-only" htmlFor="lang">{t("language")}</label>
          <select id="lang" value={locale} onChange={(e) => router.replace(pathname, { locale: e.target.value })} className="min-h-11 rounded-lg border border-[#8d9894] bg-card px-2 text-sm">
            {locales.map((l) => <option key={l} value={l}>{langNames[l]}</option>)}
          </select>
          {me ? <Button variant="secondary" onClick={async () => { await logout(); router.push("/"); }}>{t("logout")}</Button>
            : <><Link href="/login" className={linkCls}>{t("login")}</Link><Link href="/register" className="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-white">{t("register")}</Link></>}
        </div>
        <button className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-line md:hidden" aria-expanded={open} aria-controls="mobile-nav" aria-label={t("menu")} onClick={() => setOpen(!open)}>
          <span aria-hidden className="text-xl">{open ? "✕" : "☰"}</span>
        </button>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label={t("main")} className="border-t border-line bg-bg px-4 pb-4 md:hidden">
          <ul className="flex flex-col gap-1 pt-2">
            {links.map((l) => <li key={l.href}><Link href={l.href} className={`${linkCls} block`} onClick={() => setOpen(false)}>{l.label}</Link></li>)}
            {me ? <li><button className={`${linkCls} w-full text-start`} onClick={async () => { await logout(); setOpen(false); router.push("/"); }}>{t("logout")}</button></li>
              : <><li><Link href="/login" className={`${linkCls} block`} onClick={() => setOpen(false)}>{t("login")}</Link></li><li><Link href="/register" className={`${linkCls} block`} onClick={() => setOpen(false)}>{t("register")}</Link></li></>}
            <li className="pt-2"><label className="sr-only" htmlFor="lang-m">{t("language")}</label>
              <select id="lang-m" value={locale} onChange={(e) => router.replace(pathname, { locale: e.target.value })} className="min-h-11 w-full rounded-lg border border-[#8d9894] bg-card px-2 text-sm">
                {locales.map((l) => <option key={l} value={l}>{langNames[l]}</option>)}
              </select></li>
          </ul>
        </nav>
      )}
    </header>
  );
}
