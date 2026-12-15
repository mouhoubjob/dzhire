"use client";

import { createContext, useContext } from "react";
import { DEFAULT_LANG, lp, type Lang } from "./config";

const Ctx = createContext<Lang>(DEFAULT_LANG);

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <Ctx.Provider value={lang}>{children}</Ctx.Provider>;
}

export function useLang(): Lang {
  return useContext(Ctx);
}

/** Returns the dictionary for the current language plus a localized-path helper. */
export function useT<T>(dict: { en: T; fr: T }): T & { lang: Lang; href: (path: string) => string } {
  const lang = useLang();
  return { ...dict[lang], lang, href: (path: string) => lp(lang, path) };
}
