import type { MetadataRoute } from "next";
const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: ["/", "/ar", "/fr", "/en"], disallow: ["/api/", "/*/dashboard", "/*/moderation", "/*/privacy-settings", "/*/contributions"] }, sitemap: `${base}/sitemap.xml` };
}
