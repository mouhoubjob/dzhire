import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { LANGS, lp } from "@/i18n/config";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages: [string, number, MetadataRoute.Sitemap[number]["changeFrequency"]][] = [
    ["/", 1, "weekly"],
    ["/ats-checker", 0.9, "monthly"],
    ["/cv-builder", 0.9, "monthly"],
    ["/cv-optimizer", 0.9, "monthly"],
    ["/jobs", 0.9, "daily"],
    ["/jobs/uae", 0.9, "daily"],
    ["/jobs/qatar", 0.9, "daily"],
    ["/jobs/saudi-arabia", 0.9, "daily"],
    ["/scholarships", 0.9, "daily"],
    ["/jobs/companies", 0.6, "daily"],
    ["/video-profile", 0.8, "monthly"],
    ["/employers", 0.8, "monthly"],
    ["/about", 0.5, "yearly"],
    ["/contact", 0.4, "yearly"],
    ["/privacy", 0.3, "yearly"],
    ["/terms", 0.3, "yearly"],
  ];
  const abs = (lang: (typeof LANGS)[number], path: string) => {
    const p = lp(lang, path);
    return `${site.url}${p === "/" ? "" : p}`;
  };
  // One entry per language, each listing every translation (hreflang) so Google pairs the EN and FR pages.
  return pages.flatMap(([path, priority, changeFrequency]) =>
    LANGS.map((lang) => ({
      url: abs(lang, path),
      lastModified: now,
      changeFrequency,
      priority,
      alternates: { languages: { ...Object.fromEntries(LANGS.map((l) => [l, abs(l, path)])), "x-default": abs("en", path) } },
    })),
  );
}
