import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/dashboard", "/fr/dashboard", "/auth/", "/reset-password", "/fr/reset-password", "/talent", "/fr/talent", "/employers/jobs", "/fr/employers/jobs", "/admin", "/fr/admin"] }],
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
