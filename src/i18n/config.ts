export const LANGS = ["en", "fr"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "en";

export const isLang = (v: unknown): v is Lang => v === "en" || v === "fr";

/**
 * Localized path. English keeps the original, unprefixed URLs (already indexed by Google);
 * French lives under /fr. Accepts "/", "/x", "/x?y" and "/#anchor".
 */
export function lp(lang: Lang, path: string): string {
  if (lang === "en" || /^(https?:|mailto:)/.test(path) || path.startsWith("/templates/")) return path;
  if (path === "/" || path === "") return "/fr";
  if (path.startsWith("/#") || path.startsWith("/?")) return "/fr" + path.slice(1);
  return "/fr" + path;
}

/** Splits a browser pathname into its language and the language-free path. */
export function splitPath(pathname: string): { lang: Lang; path: string } {
  if (pathname === "/fr" || pathname.startsWith("/fr/")) return { lang: "fr", path: pathname.slice(3) || "/" };
  // English pages are served from the internal /en route (the middleware rewrites to it), so a server render can see "/en/...".
  if (pathname === "/en" || pathname.startsWith("/en/")) return { lang: "en", path: pathname.slice(3) || "/" };
  return { lang: "en", path: pathname || "/" };
}

export const OG_LOCALE: Record<Lang, string> = { en: "en_US", fr: "fr_FR" };

/** canonical + hreflang alternates for a language-free path like "/cv-builder". */
export function alternates(lang: Lang, path: string) {
  return {
    canonical: lp(lang, path),
    languages: { en: lp("en", path), fr: lp("fr", path), "x-default": lp("en", path) },
  };
}

/** Picks the text for the current language from a { en, fr } pair. */
export function pick<T>(lang: Lang, v: { en: T; fr: T }): T {
  return v[lang];
}

export async function langFromParams(params: Promise<{ lang: string }>): Promise<Lang> {
  const { lang } = await params;
  return isLang(lang) ? lang : DEFAULT_LANG;
}
