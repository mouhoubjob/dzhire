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

export const nav = [
  { href: "/", label: "Home" },
  { href: "/ats-checker", label: "ATS Checker" },
  { href: "/cv-builder", label: "CV Builder" },
  { href: "/cv-optimizer", label: "CV Optimizer" },
  { href: "/about", label: "About" },
];

export const TEMPLATE_PATH = "/templates/DZHire-ATS-CV-Template.docx";
