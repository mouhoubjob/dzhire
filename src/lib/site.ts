/** Normalizes NEXT_PUBLIC_SITE_URL: trims spaces, adds https:// if missing, drops trailing slashes. */
function siteUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || "").trim().replace(/\/+$/, "");
  if (!raw) return "https://dzhire.pro";
  const withScheme = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    return new URL(withScheme).origin;
  } catch {
    return "https://dzhire.pro";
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

export const nav = [
  { href: "/", label: "Home" },
  { href: "/ats-checker", label: "ATS Checker" },
  { href: "/cv-builder", label: "CV Builder" },
  { href: "/cv-optimizer", label: "CV Optimizer" },
  { href: "/about", label: "About" },
];

export const TEMPLATE_PATH = "/templates/DZHire-ATS-CV-Template.docx";
