// Cookie/consent preferences. Nothing optional is enabled before an explicit choice.
// The choice is stored in a first-party cookie (necessary to remember the choice itself).
export type Consent = { functional: boolean; analytics: boolean };
export const CONSENT_VERSION = "2026-12-draft-1";
const NAME = "3awin_consent";

export function loadConsent(): Consent | null {
  if (typeof document === "undefined") return null;
  const raw = document.cookie.split("; ").find((c) => c.startsWith(NAME + "="))?.split("=")[1];
  if (!raw) return null;
  try {
    const v = JSON.parse(decodeURIComponent(raw)) as Consent & { v: string };
    return v.v === CONSENT_VERSION ? { functional: !!v.functional, analytics: !!v.analytics } : null;
  } catch { return null; }
}

export function saveConsent(c: Consent): void {
  const value = encodeURIComponent(JSON.stringify({ ...c, v: CONSENT_VERSION }));
  document.cookie = `${NAME}=${value}; Max-Age=${60 * 60 * 24 * 180}; Path=/; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
  window.dispatchEvent(new CustomEvent("3awin:consent", { detail: c }));
  // Best-effort server record (consent version, timestamp, purposes, choice). Failure never blocks the user.
  void fetch("/api/v1/privacy/cookie-consent/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...c, version: CONSENT_VERSION }) }).catch(() => undefined);
}
export const hasAnalyticsConsent = () => loadConsent()?.analytics === true;
