import type { MetadataRoute } from "next";
const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const pages = ["", "/campaigns", "/how-it-works", "/faq", "/contact", "/legal/privacy", "/legal/terms", "/legal/cookies", "/legal/refunds", "/legal/guidelines", "/legal/business", "/legal/verification", "/legal/copyright"];
export default function sitemap(): MetadataRoute.Sitemap {
  return ["ar", "fr", "en"].flatMap((l) => pages.map((p) => ({ url: `${base}/${l}${p}` })));
}
