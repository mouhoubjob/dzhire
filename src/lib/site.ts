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
  title: "DZHire — Gulf Jobs and Scholarships for Algerians | Free CV Builder",
  description:
    "Jobs in the UAE, Qatar and Saudi Arabia, and scholarships open to Algerians, with requirements, deadlines and official links. Free CV builder and ATS checker.",
  keywords: [
    "Gulf jobs for Algerians",
    "jobs in UAE for Algerians",
    "jobs in Qatar for Algerians",
    "jobs in Saudi Arabia for Algerians",
    "scholarships for Algerian students",
    "CV for Gulf jobs",
    "CV builder",
    "ATS resume checker",
  ],
};

/** Brand slogan: the same English words on the English and French pages and on the share image; Arabic pages have their own. */
export const SLOGAN = { main: "Where Talent Meets Opportunity.", sub: "From Algeria to the Gulf and the world." } as const;
export const SLOGAN_AR = { main: "حيث تلتقي الكفاءة بالفرصة.", sub: "من الجزائر إلى الخليج والعالم." } as const;

/** Site-wide SEO text per language. */
export const SITE_TEXT = {
  en: { title: site.title, description: site.description, keywords: site.keywords },
  fr: {
    title: "DZHire — Emplois dans le Golfe et bourses pour les Algériens | CV gratuit",
    description:
      "Emplois aux Émirats, au Qatar et en Arabie saoudite, et bourses ouvertes aux Algériens : conditions, dates limites et liens officiels. Créateur de CV gratuit.",
    keywords: [
      "emploi Golfe Algériens",
      "emploi Dubaï",
      "emploi Qatar",
      "emploi Arabie saoudite",
      "bourses d'études Algériens",
      "CV en anglais",
      "créer un CV",
      "CV ATS",
    ],
  },
  ar: {
    title: "DZHire — وظائف الخليج والمنح الدراسية للجزائريين | سيرة ذاتية مجانية",
    description: "وظائف في الإمارات وقطر والسعودية، ومنح دراسية مفتوحة للجزائريين، مع الشروط وآخر الآجال والروابط الرسمية، وأداة مجانية لإنشاء السيرة الذاتية.",
    keywords: ["وظائف الخليج للجزائريين", "وظائف الإمارات", "وظائف قطر", "وظائف السعودية", "منح دراسية للجزائريين", "سيرة ذاتية بالإنجليزية", "إنشاء سيرة ذاتية"],
  },
} as const;

export const NAV = {
  en: [
    { href: "/", label: "Home" },
    { href: "/jobs", label: "Jobs" },
    { href: "/scholarships", label: "Scholarships" },
    { href: "/video-profile", label: "Video CV" },
    { href: "/cv-builder", label: "CV Maker" },
    { href: "/ats-checker", label: "ATS Score" },
    { href: "/cv-optimizer", label: "CV Optimizer" },
  ],
  fr: [
    { href: "/", label: "Accueil" },
    { href: "/jobs", label: "Emplois" },
    { href: "/scholarships", label: "Bourses" },
    { href: "/video-profile", label: "CV vidéo" },
    { href: "/cv-builder", label: "Créateur de CV" },
    { href: "/ats-checker", label: "Score ATS" },
    { href: "/cv-optimizer", label: "Optimiseur de CV" },
  ],
  ar: [
    { href: "/", label: "الرئيسية" },
    { href: "/jobs", label: "الوظائف" },
    { href: "/scholarships", label: "المنح الدراسية" },
    { href: "/video-profile", label: "السيرة بالفيديو" },
    { href: "/cv-builder", label: "إنشاء سيرة ذاتية" },
    { href: "/ats-checker", label: "تقييم السيرة الذاتية" },
    { href: "/cv-optimizer", label: "تحسين السيرة الذاتية" },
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
