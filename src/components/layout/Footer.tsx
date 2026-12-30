import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { TEMPLATE_FILES } from "@/lib/site";
import { lp, type Lang } from "@/i18n/config";

type Col = { title: string; links: { href: string; label: string; download?: true; hrefLang?: Lang }[] };

const T: Record<Lang, { cols: Col[]; tagline: string; rights: string; built: string }> = {
  en: {
    cols: [
      {
        title: "Jobs",
        links: [
          { href: "/jobs", label: "Job offers" },
          { href: "/video-profile", label: "Apply on video" },
          { href: "/employers", label: "Hire with DZHire" },
        ],
      },
      {
        title: "CV tools",
        links: [
          { href: "/cv-builder", label: "CV Builder" },
          { href: "/ats-checker", label: "ATS Resume Checker" },
          { href: "/cv-optimizer", label: "AI CV Optimizer" },
          { href: TEMPLATE_FILES.en, label: "Free ATS CV Template", download: true },
          { href: TEMPLATE_FILES.fr, label: "French CV Template (Modèle CV)", download: true },
        ],
      },
      {
        title: "DZHire",
        links: [
          { href: "/about", label: "About DZHire" },
          { href: "/#faq", label: "FAQ" },
          { href: "/contact", label: "Contact" },
          { href: "/dashboard", label: "Dashboard" },
          { href: "/privacy", label: "Privacy Policy" },
          { href: "/terms", label: "Terms of Use" },
        ],
      },
    ],
    tagline: "Jobs and recruitment in Algeria: verified companies, applications with a CV and a 60-second video.",
    rights: "All rights reserved.",
    built: "Built for candidates and companies in Algeria.",
  },
  fr: {
    cols: [
      {
        title: "Emploi",
        links: [
          { href: "/jobs", label: "Offres d'emploi" },
          { href: "/video-profile", label: "Postuler en vidéo" },
          { href: "/employers", label: "Recruter avec DZHire" },
        ],
      },
      {
        title: "Outils CV",
        links: [
          { href: "/cv-builder", label: "Créateur de CV" },
          { href: "/ats-checker", label: "Vérificateur de CV ATS" },
          { href: "/cv-optimizer", label: "Optimiseur de CV par IA" },
          { href: TEMPLATE_FILES.fr, label: "Modèle de CV ATS gratuit", download: true },
          { href: TEMPLATE_FILES.en, label: "Modèle de CV en anglais", download: true },
        ],
      },
      {
        title: "DZHire",
        links: [
          { href: "/about", label: "À propos de DZHire" },
          { href: "/#faq", label: "FAQ" },
          { href: "/contact", label: "Contact" },
          { href: "/dashboard", label: "Tableau de bord" },
          { href: "/privacy", label: "Politique de confidentialité" },
          { href: "/terms", label: "Conditions d'utilisation" },
        ],
      },
    ],
    tagline: "Emploi et recrutement en Algérie : des entreprises vérifiées, des candidatures avec CV et vidéo de 60 secondes.",
    rights: "Tous droits réservés.",
    built: "Conçu pour les candidats et les entreprises en Algérie.",
  },
};

export function Footer({ lang }: { lang: Lang }) {
  const t = T[lang];
  return (
    <footer className="relative mt-24 overflow-hidden bg-deep text-white/80">
      <div className="pointer-events-none absolute -top-40 right-0 h-80 w-80 rounded-full bg-fresh/20 blur-3xl" />
      <div className="container-page relative grid gap-12 py-16 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="max-w-sm">
          <Logo light lang={lang} />
          <p className="mt-4 text-sm leading-relaxed text-white/65">{t.tagline}</p>
          <p className="mt-5 flex gap-3 text-sm">
            <a href="/" hrefLang="en" lang="en" className={lang === "en" ? "font-semibold text-fresh" : "hover:text-fresh"}>
              English
            </a>
            <span className="text-white/30">|</span>
            <a href="/fr" hrefLang="fr" lang="fr" className={lang === "fr" ? "font-semibold text-fresh" : "hover:text-fresh"}>
              Français
            </a>
          </p>
        </div>
        {t.cols.map((c) => (
          <div key={c.title}>
            <h2 className="font-display text-sm font-semibold tracking-wide text-white">{c.title}</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {c.links.map((l) => (
                <li key={l.href}>
                  {l.download ? (
                    <a href={l.href} download className="transition-colors hover:text-fresh">
                      {l.label}
                    </a>
                  ) : (
                    <Link href={lp(lang, l.href)} className="transition-colors hover:text-fresh">
                      {l.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-6 text-xs text-white/50 sm:flex-row">
          <p>
            © {new Date().getFullYear()} DZHire. {t.rights}
          </p>
          <p>{t.built}</p>
        </div>
      </div>
    </footer>
  );
}
