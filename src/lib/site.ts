/** Normalizes NEXT_PUBLIC_SITE_URL: trims spaces, adds https:// if missing, drops trailing slashes. */
function siteUrl(): string {
  const fallback = "https://dzhire.pro";
  // Also accepts a pasted "NEXT_PUBLIC_SITE_URL=https://..." line
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || "").trim().replace(/^[A-Z_]+=\s*/, "").replace(/\/+$/, "");
  if (!raw) return fallback;
  const withScheme = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const u = new URL(withScheme);
    // A real host has a dot (dzhire.pro) or is localhost — otherwise the value is a typo
    return u.hostname.includes(".") || u.hostname === "localhost" ? u.origin : fallback;
  } catch {
    return fallback;
  }
}

export const site = {
  name: "DZHire",
  url: siteUrl(),
  title: "DZHire — AI CV Builder, ATS Resume Checker & CV Optimizer",
  description:
    "Build an ATS-friendly CV, check your ATS resume score and tailor your CV to every job description with AI. Free ATS CV template included.",
  keywords: [
    "ATS resume checker",
    "ATS CV score",
    "CV builder",
    "resume builder",
    "CV optimizer",
    "ATS friendly CV template",
    "job description keyword match",
    "AI resume",
  ],
};

/** Site-wide SEO text per language. */
export const SITE_TEXT = {
  en: { title: site.title, description: site.description, keywords: site.keywords },
  fr: {
    title: "DZHire — Créateur de CV IA, vérificateur de CV ATS et optimiseur de CV",
    description:
      "Créez un CV compatible ATS, obtenez votre score ATS et adaptez votre CV à chaque offre d'emploi grâce à l'IA. Modèle de CV ATS gratuit inclus.",
    keywords: [
      "CV ATS",
      "vérificateur de CV ATS",
      "score ATS CV",
      "créer un CV",
      "modèle de CV ATS gratuit",
      "optimiser son CV",
      "CV compatible ATS",
      "CV Algérie",
    ],
  },
} as const;

export const NAV = {
  en: [
    { href: "/", label: "Home" },
    { href: "/jobs", label: "Jobs" },
    { href: "/ats-checker", label: "ATS Checker" },
    { href: "/cv-builder", label: "CV Builder" },
    { href: "/cv-optimizer", label: "CV Optimizer" },
    { href: "/video-profile", label: "Video CV" },
    { href: "/employers", label: "Employers" },
  ],
  fr: [
    { href: "/", label: "Accueil" },
    { href: "/jobs", label: "Emplois" },
    { href: "/ats-checker", label: "Vérificateur ATS" },
    { href: "/cv-builder", label: "Créateur de CV" },
    { href: "/cv-optimizer", label: "Optimiseur de CV" },
    { href: "/video-profile", label: "CV vidéo" },
    { href: "/employers", label: "Recruteurs" },
  ],
} as const;

/** @deprecated use NAV[lang] */
export const nav = NAV.en;

/** Free downloadable ATS CV templates (generated at build time by scripts/generate-template.ts). */
export const TEMPLATE_FILES = {
  en: "/templates/DZHire-ATS-CV-Template.docx",
  fr: "/templates/DZHire-Modele-CV-ATS.docx",
} as const;

export const TEMPLATE_PATH = TEMPLATE_FILES.en;
