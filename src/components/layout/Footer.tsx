import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { TEMPLATE_FILES } from "@/lib/site";
import { LANGS, LANG_NAMES, lp, type Lang } from "@/i18n/config";

type Col = { title: string; links: { href: string; label: string; download?: true; hrefLang?: Lang }[] };

const T: Record<Lang, { cols: Col[]; tagline: string; rights: string; built: string }> = {
  en: {
    cols: [
      {
        title: "Jobs and studies",
        links: [
          { href: "/jobs/uae", label: "Jobs in the UAE" },
          { href: "/jobs/qatar", label: "Jobs in Qatar" },
          { href: "/jobs/saudi-arabia", label: "Jobs in Saudi Arabia" },
          { href: "/scholarships", label: "Scholarships" },
          { href: "/video-profile", label: "Video CV" },
          { href: "/employers", label: "Hire with DZHire" },
        ],
      },
      {
        title: "CV tools",
        links: [
          { href: "/cv-builder", label: "CV Maker" },
          { href: "/ats-checker", label: "ATS Score" },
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
    tagline: "Gulf jobs and scholarships for Algerians, with official links and free CV tools.",
    rights: "All rights reserved.",
    built: "Built for Algerians, at home and abroad.",
  },
  fr: {
    cols: [
      {
        title: "Emploi et études",
        links: [
          { href: "/jobs/uae", label: "Emplois aux Émirats" },
          { href: "/jobs/qatar", label: "Emplois au Qatar" },
          { href: "/jobs/saudi-arabia", label: "Emplois en Arabie saoudite" },
          { href: "/scholarships", label: "Bourses d'études" },
          { href: "/video-profile", label: "CV vidéo" },
          { href: "/employers", label: "Recruter avec DZHire" },
        ],
      },
      {
        title: "Outils CV",
        links: [
          { href: "/cv-builder", label: "Créateur de CV" },
          { href: "/ats-checker", label: "Score ATS" },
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
    tagline: "Emplois dans le Golfe et bourses pour les Algériens, avec liens officiels et outils CV gratuits.",
    rights: "Tous droits réservés.",
    built: "Conçu pour les Algériens, au pays et à l'étranger.",
  },
  ar: {
    cols: [
      {
        title: "العمل والدراسة",
        links: [
          { href: "/jobs/uae", label: "وظائف الإمارات" },
          { href: "/jobs/qatar", label: "وظائف قطر" },
          { href: "/jobs/saudi-arabia", label: "وظائف السعودية" },
          { href: "/scholarships", label: "المنح الدراسية" },
          { href: "/video-profile", label: "السيرة بالفيديو" },
          { href: "/employers", label: "للشركات" },
        ],
      },
      {
        title: "أدوات السيرة الذاتية",
        links: [
          { href: "/cv-builder", label: "إنشاء سيرة ذاتية" },
          { href: "/ats-checker", label: "تقييم السيرة الذاتية" },
          { href: "/cv-optimizer", label: "تحسين السيرة الذاتية" },
          { href: TEMPLATE_FILES.en, label: "نموذج مجاني بالإنجليزية", download: true },
          { href: TEMPLATE_FILES.fr, label: "نموذج مجاني بالفرنسية", download: true },
        ],
      },
      {
        title: "DZHire",
        links: [
          { href: "/about", label: "من نحن" },
          { href: "/#faq", label: "أسئلة شائعة" },
          { href: "/contact", label: "اتصل بنا" },
          { href: "/dashboard", label: "حسابي" },
          { href: "/privacy", label: "سياسة الخصوصية" },
          { href: "/terms", label: "شروط الاستخدام" },
        ],
      },
    ],
    tagline: "وظائف في الخليج ومنح دراسية للجزائريين، مع الروابط الرسمية وأدوات مجانية للسيرة الذاتية.",
    rights: "جميع الحقوق محفوظة.",
    built: "صُمم للجزائريين، في الوطن وخارجه.",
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
          <p className="mt-3 flex gap-5 text-sm">
            {LANGS.map((l) => (
              <a key={l} href={lp(l, "/")} hrefLang={l} lang={l} translate="no" className={`inline-flex min-h-11 items-center ${lang === l ? "font-semibold text-fresh" : "hover:text-fresh"}`}>
                {LANG_NAMES[l]}
              </a>
            ))}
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
