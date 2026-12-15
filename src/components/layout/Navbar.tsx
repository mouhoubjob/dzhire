"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Globe, Menu, Sparkles, X } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { NAV } from "@/lib/site";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { lp, splitPath, type Lang } from "@/i18n/config";
import { useT } from "@/i18n/LangProvider";

const T = {
  en: {
    dashboard: "Dashboard",
    login: "Login / Sign Up",
    optimize: "Optimize My CV",
    open: "Open menu",
    close: "Close menu",
    main: "Main",
    switchTo: "Version française",
  },
  fr: {
    dashboard: "Tableau de bord",
    login: "Connexion / Inscription",
    optimize: "Optimiser mon CV",
    open: "Ouvrir le menu",
    close: "Fermer le menu",
    main: "Principal",
    switchTo: "English version",
  },
};

/** Link to the same page in the other language. */
function LangSwitch({ lang, path, label, className = "" }: { lang: Lang; path: string; label: string; className?: string }) {
  const other: Lang = lang === "fr" ? "en" : "fr";
  return (
    <a
      href={lp(other, path)}
      hrefLang={other}
      lang={other}
      title={label}
      aria-label={label}
      className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold text-muted transition-colors hover:bg-fresh-50 hover:text-forest ${className}`}
    >
      <Globe className="h-4 w-4" aria-hidden />
      {other.toUpperCase()}
    </a>
  );
}

export function Navbar() {
  const pathname = usePathname() || "/";
  const t = useT(T);
  const { path } = splitPath(pathname);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    const sb = getSupabaseBrowser();
    if (!sb) return;
    sb.auth.getUser().then(({ data }) => setSignedIn(!!data.user));
    const { data } = sb.auth.onAuthStateChange((_e, session) => setSignedIn(!!session));
    return () => data.subscription.unsubscribe();
  }, []);
  const account = signedIn ? { href: t.href("/dashboard"), label: t.dashboard } : { href: t.href("/login"), label: t.login };

  const isActive = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
  const nav = NAV[t.lang];

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled ? "border-b border-line/80 bg-white/80 backdrop-blur-xl" : "border-b border-transparent bg-transparent"
      }`}
    >
      <nav className="container-page flex h-16 items-center justify-between gap-4" aria-label={t.main}>
        <Logo lang={t.lang} />

        <ul className="hidden items-center gap-1 lg:flex">
          {nav.map((item) => (
            <li key={item.href}>
              <Link
                href={t.href(item.href)}
                className={`relative rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                  isActive(item.href) ? "text-forest" : "text-muted hover:text-ink"
                }`}
              >
                {item.label}
                {isActive(item.href) && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-fresh"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-2 lg:flex">
          <LangSwitch lang={t.lang} path={path} label={t.switchTo} />
          <Link href={account.href} className="btn-ghost whitespace-nowrap">
            {account.label}
          </Link>
          <Link href={t.href("/cv-optimizer")} className="btn-primary whitespace-nowrap">
            <Sparkles className="h-4 w-4" aria-hidden />
            {t.optimize}
          </Link>
        </div>

        <div className="flex items-center gap-1 lg:hidden">
          <LangSwitch lang={t.lang} path={path} label={t.switchTo} />
          <button
            type="button"
            className="btn-ghost -mr-2 px-3"
            aria-label={open ? t.close : t.open}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="overflow-hidden border-t border-line bg-white lg:hidden"
          >
            <ul className="container-page flex flex-col gap-1 py-4">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={t.href(item.href)}
                    className={`flex min-h-11 items-center rounded-xl px-3 text-base font-medium ${
                      isActive(item.href) ? "bg-fresh-50 text-forest" : "text-ink hover:bg-canvas"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li className="mt-2 grid grid-cols-2 gap-2">
                <Link href={account.href} className="btn-secondary text-center">
                  {account.label}
                </Link>
                <Link href={t.href("/cv-optimizer")} className="btn-primary text-center">
                  {t.optimize}
                </Link>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
