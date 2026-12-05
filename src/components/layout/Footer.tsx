import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { TEMPLATE_PATH } from "@/lib/site";

const cols = [
  {
    title: "Tools",
    links: [
      { href: "/ats-checker", label: "ATS Resume Checker" },
      { href: "/cv-builder", label: "CV Builder" },
      { href: "/cv-optimizer", label: "AI CV Optimizer" },
      { href: TEMPLATE_PATH, label: "Free ATS CV Template", download: true },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About DZHire" },
      { href: "/#faq", label: "FAQ" },
      { href: "/contact", label: "Contact" },
      { href: "/dashboard", label: "Dashboard" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/privacy", label: "Privacy Policy" },
      { href: "/terms", label: "Terms of Use" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative mt-24 overflow-hidden bg-deep text-white/80">
      <div className="pointer-events-none absolute -top-40 right-0 h-80 w-80 rounded-full bg-fresh/20 blur-3xl" />
      <div className="container-page relative grid gap-12 py-16 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="max-w-sm">
          <Logo light />
          <p className="mt-4 text-sm leading-relaxed text-white/65">
            AI-powered career tools that help job seekers build stronger CVs and apply with confidence.
          </p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h2 className="font-display text-sm font-semibold tracking-wide text-white">{c.title}</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {c.links.map((l) => (
                <li key={l.href}>
                  {"download" in l ? (
                    <a href={l.href} download className="transition-colors hover:text-fresh">
                      {l.label}
                    </a>
                  ) : (
                    <Link href={l.href} className="transition-colors hover:text-fresh">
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
          <p>© {new Date().getFullYear()} DZHire. All rights reserved.</p>
          <p>Built for job seekers in Algeria and beyond.</p>
        </div>
      </div>
    </footer>
  );
}
