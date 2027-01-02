import type { MetadataRoute } from "next";
import { LANGS, lp } from "@/i18n/config";
import { site } from "@/lib/site";

const PRIVATE = ["/dashboard", "/reset-password", "/talent", "/employers/jobs", "/admin"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/auth/", ...LANGS.flatMap((l) => PRIVATE.map((p) => lp(l, p)))] }],
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
