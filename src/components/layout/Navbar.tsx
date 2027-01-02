"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Briefcase, Globe, Menu, X } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { NAV } from "@/lib/site";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { LANGS, LANG_NAMES, arCount, lp, splitPath, type Lang } from "@/i18n/config";
import { useT } from "@/i18n/LangProvider";

const T = {
  en: {
    dashboard: "Dashboard",
    login: "Login / Sign Up",
    cta: "See the jobs",
    open: "Open menu",
    close: "Close menu",
    main: "Main",
    switchTo: "Language",
    pending: (n: number) => `${n} new application${n === 1 ? "" : "s"}`,
  },
  fr: {
    dashboard: "Tableau de bord",
    login: "Connexion / Inscription",
    cta: "Voir les offres",
    open: "Ouvrir le menu",
    close: "Fermer le menu",
    main: "Principal",
    switchTo: "Langue",
    pending: (n: number) => `${n} nouvelle${n > 1 ? "s" : ""} candidature${n > 1 ? "s" : ""}`,
  },
  ar: {
    dashboard: "حسابي",
    login: "الدخول / التسجيل",
    cta: "تصفح الوظائف",
    open: "فتح القائمة",
    close: "إغلاق القائمة",
    main: "القائمة الرئيسية",
    switchTo: "اختيار اللغة",
    pending: (n: number) => arCount(n, "طلب جديد واحد", "طلبان جديدان", "طلبات جديدة", "طلبًا جديدًا", "طلب جديد"),
  },
};

const DARK_LINK = "text-white/80! hover:bg-white/10! hover:text-white!";

/** Red badge with the number of applications waiting for the company's answer. */
function PendingDot({ n, label }: { n: number; label: string }) {
  return (
    <span className="absolute -top-1 -end-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#F04438] px-1 text-[11px] font-bold text-white" title={label}>
      {n > 9 ? "9+" : n}
      <span className="sr-only">{label}</span>
    </span>
  );
}

const SHORT: Record<Lang, string> = { en: "EN", fr: "FR", ar: "عربي" };

/** Links to the same page in the other languages. */
function LangSwitch({ lang, path, label, className = "" }: { lang: Lang; path: string; label: string; className?: string }) {
  return (
    <div role="group" aria-label={label} className="flex items-center">
      <Globe className={`h-4 w-4 ${className ? "text-white/70" : "text-muted"}`} aria-hidden />
      {LANGS.filter((l) => l !== lang).map((l) => (
        <a
          key={l}
          href={lp(l, path)}
          hrefLang={l}
          lang={l}
          translate="no"
          aria-label={LANG_NAMES[l]}
          title={LANG_NAMES[l]}
          className={`inline-flex min-h-11 items-center rounded-lg px-2 text-sm font-semibold text-muted transition-colors hover:bg-fresh-50 hover:text-forest ${className}`}
        >
          {SHORT[l]}
        </a>
      ))}
    </div>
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
  const [pending, setPending] = useState(0);
  useEffect(() => {
    const sb = getSupabaseBrowser();
    if (!sb) return;
    // Applications waiting for the signed-in company's answer (a red dot on the account link).
    const countPending = async (uid: string | undefined) => {
      if (!uid) return setPending(0);
      const { count } = await sb.from("applications").select("id", { count: "exact", head: true }).eq("employer_id", uid).eq("status", "sent");
      setPending(count ?? 0);
    };
    sb.auth.getUser().then(({ data }) => {
      setSignedIn(!!data.user);
      countPending(data.user?.id);
    });
    const { data } = sb.auth.onAuthStateChange((_e, session) => {
      setSignedIn(!!session);
      if (!session) setPending(0);
    });
    return () => data.subscription.unsubscribe();
  }, [pathname]);
  const account = signedIn ? { href: t.href("/dashboard"), label: t.dashboard } : { href: t.href("/login"), label: t.login };

  // Every page is dark; the bar only turns white while the phone menu is open.
  const onDark = !open;

  const isActive = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
  const nav = NAV[t.lang];

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        onDark && scrolled ? "border-b border-white/10 bg-[#04130f]/85 backdrop-blur-xl" : open ? "border-b border-line/80 bg-white" : "border-b border-transparent bg-transparent"
      }`}
    >
      <nav className="container-page flex h-16 items-center justify-between gap-4" aria-label={t.main}>
        <Logo lang={t.lang} light={onDark} />

        <ul className="hidden items-center xl:flex 2xl:gap-1">
          {nav.map((item) => (
            <li key={item.href}>
              <Link
                href={t.href(item.href)}
                className={`relative rounded-lg px-2.5 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                  onDark
                    ? isActive(item.href) ? "text-white" : "text-white/75 hover:text-white"
                    : isActive(item.href) ? "text-forest" : "text-muted hover:text-ink"
                }`}
              >
                {item.label}
                {isActive(item.href) && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-x-2.5 -bottom-px h-0.5 rounded-full bg-fresh"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-2 xl:flex">
          <LangSwitch lang={t.lang} path={path} label={t.switchTo} className={onDark ? DARK_LINK : ""} />
          <Link href={account.href} className={`btn-ghost relative whitespace-nowrap ${onDark ? DARK_LINK : ""}`}>
            {account.label}
            {pending > 0 && <PendingDot n={pending} label={t.pending(pending)} />}
          </Link>
          {/* The jobs are already in the menu: the extra button only shows when there's room for it. */}
          <span className="hidden 2xl:block">
            <Link href={t.href("/jobs")} className="btn-primary whitespace-nowrap">
              <Briefcase className="h-4 w-4" aria-hidden />
              {t.cta}
            </Link>
          </span>
        </div>

        <div className="flex items-center gap-1 xl:hidden">
          <LangSwitch lang={t.lang} path={path} label={t.switchTo} className={onDark ? DARK_LINK : ""} />
          <button
            type="button"
            className={`btn-ghost -me-2 px-3 ${onDark ? DARK_LINK : ""}`}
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
            className="overflow-hidden border-t border-line bg-white xl:hidden"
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
                <Link href={account.href} className="btn-secondary relative text-center">
                  {account.label}
                  {pending > 0 && <PendingDot n={pending} label={t.pending(pending)} />}
                </Link>
                <Link href={t.href("/jobs")} className="btn-primary text-center">
                  {t.cta}
                </Link>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
