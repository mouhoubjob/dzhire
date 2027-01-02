export const LANGS = ["en", "fr", "ar"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "en";

export const isLang = (v: unknown): v is Lang => LANGS.some((l) => l === v);

/** Name of each language, written in that language (for the language switch). */
export const LANG_NAMES: Record<Lang, string> = { en: "English", fr: "Français", ar: "العربية" };
export const dirOf = (lang: Lang) => (lang === "ar" ? "rtl" : "ltr");

/** CVs are written in English or French. On the Arabic pages they start in English, the usual choice in the Gulf. */
export type CvLang = "en" | "fr";
export const cvLangOf = (lang: Lang | undefined): CvLang => (lang === "fr" ? "fr" : "en");

/**
 * Localized path. English keeps the original, unprefixed URLs (already indexed by Google);
 * French lives under /fr and Arabic under /ar. Accepts "/", "/x", "/x?y" and "/#anchor".
 */
export function lp(lang: Lang, path: string): string {
  if (lang === "en" || /^(https?:|mailto:)/.test(path) || path.startsWith("/templates/")) return path;
  if (path === "/" || path === "") return `/${lang}`;
  if (path.startsWith("/#") || path.startsWith("/?")) return `/${lang}${path.slice(1)}`;
  return `/${lang}${path}`;
}

/** Splits a browser pathname into its language and the language-free path. */
export function splitPath(pathname: string): { lang: Lang; path: string } {
  // English pages are served from the internal /en route (the middleware rewrites to it), so a server render can see "/en/...".
  const first = pathname.split("/")[1];
  if (isLang(first)) return { lang: first, path: pathname.slice(first.length + 1) || "/" };
  return { lang: "en", path: pathname || "/" };
}

export const OG_LOCALE: Record<Lang, string> = { en: "en_US", fr: "fr_FR", ar: "ar_DZ" };
/** Dates: Algerian month names and ordinary digits in Arabic. */
export const DATE_LOCALE: Record<Lang, string> = { en: "en-GB", fr: "fr-FR", ar: "ar-DZ-u-nu-latn" };

/** canonical + hreflang alternates for a language-free path like "/cv-builder". */
export function alternates(lang: Lang, path: string) {
  return {
    canonical: lp(lang, path),
    languages: { ...Object.fromEntries(LANGS.map((l) => [l, lp(l, path)])), "x-default": lp("en", path) },
  };
}

/** Picks the text for the current language. */
export const pick = <T,>(lang: Lang, en: T, fr: T, ar: T): T => (lang === "ar" ? ar : lang === "fr" ? fr : en);

/**
 * Arabic counting: "وظيفة واحدة", "وظيفتان", "3 وظائف", "11 وظيفة", "100 وظيفة".
 * `many` is the form after 11–99 (يومًا), `other` the one after 100 (يوم).
 */
export function arCount(n: number, one: string, two: string, few: string, many: string, other = many): string {
  const r = n % 100;
  if (n === 1) return one;
  if (n === 2) return two;
  return `${n} ${(r >= 3 && r <= 10) || n === 0 ? few : r >= 11 ? many : other}`;
}

export async function langFromParams(params: Promise<{ lang: string }>): Promise<Lang> {
  const { lang } = await params;
  return isLang(lang) ? lang : DEFAULT_LANG;
}
