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
  title: "DZHire — Jobs and Recruitment in Algeria | CV and Video Applications",
  description:
    "Find a job or hire in Algeria. Verified companies post their jobs, candidates apply with a CV and a 60-second video. Free CV builder and ATS checker included.",
  keywords: [
    "jobs in Algeria",
    "recruitment Algeria",
    "job offers Algeria",
    "video CV",
    "apply for a job online",
    "post a job Algeria",
    "CV builder",
    "ATS resume checker",
  ],
};

/** Brand slogan: the same English words in every language. */
export const SLOGAN = { main: "Where Talent Meets Opportunity.", sub: "Hire on video." } as const;

/** Site-wide SEO text per language. */
export const SITE_TEXT = {
  en: { title: site.title, description: site.description, keywords: site.keywords },
  fr: {
    title: "DZHire — Emploi et recrutement en Algérie | CV et candidature vidéo",
    description:
      "Trouvez un emploi ou recrutez en Algérie. Les entreprises vérifiées publient leurs offres, les candidats postulent avec un CV et une vidéo de 60 secondes. Créateur de CV gratuit inclus.",
    keywords: [
      "emploi Algérie",
      "offres d'emploi Algérie",
      "recrutement Algérie",
      "CV vidéo",
      "postuler en ligne",
      "publier une offre d'emploi",
      "créer un CV",
      "CV ATS",
    ],
  },
} as const;

export const NAV = {
  en: [
    { href: "/", label: "Home" },
    { href: "/jobs", label: "Jobs" },
    { href: "/employers", label: "Employers" },
    { href: "/video-profile", label: "Video CV" },
    { href: "/cv-builder", label: "CV Builder" },
    { href: "/ats-checker", label: "ATS Checker" },
    { href: "/cv-optimizer", label: "CV Optimizer" },
  ],
  fr: [
    { href: "/", label: "Accueil" },
    { href: "/jobs", label: "Emplois" },
    { href: "/employers", label: "Recruteurs" },
    { href: "/video-profile", label: "CV vidéo" },
    { href: "/cv-builder", label: "Créateur de CV" },
    { href: "/ats-checker", label: "Vérificateur ATS" },
    { href: "/cv-optimizer", label: "Optimiseur de CV" },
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
