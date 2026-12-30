import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Briefcase,
  Building2,
  Check,
  Download,
  FileSearch,
  FileText,
  Globe2,
  Lock,
  PenLine,
  Rocket,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  Upload,
  Wand2,
  X,
} from "lucide-react";
import { HeroParticles } from "@/components/home/HeroParticles";
import { HeroVisual } from "@/components/home/HeroVisual";
import { Faq } from "@/components/home/Faq";
import { Counter, Reveal } from "@/components/ui/motion";
import { Tilt } from "@/components/ui/Tilt";
import { FAQS } from "@/lib/faqs";
import { SITE_TEXT, TEMPLATE_FILES, site } from "@/lib/site";
import { alternates, langFromParams, lp } from "@/i18n/config";
import type { Metadata } from "next";

const ICONS = {
  steps: [Upload, ScanSearch, Rocket],
  services: [FileSearch, PenLine, Wand2],
  reasons: [BarChart3, Sparkles, Globe2, Lock, FileText, ShieldCheck],
};
const SERVICE_HREFS = ["/ats-checker", "/cv-builder", "/cv-optimizer"];
const STAT_VALUES = [
  { to: 6, suffix: "" },
  { to: 25, suffix: "" },
  { to: 2, suffix: "" },
  { to: 100, suffix: "%" },
];

const C = {
  en: {
    eyebrow: "AI-powered career platform",
    h1a: "Your Next Job Starts With a ",
    h1b: "Better CV.",
    lead: "Build an ATS-friendly CV, introduce yourself in a 60-second video, and apply to jobs from verified companies.",
    analyze: "Analyze My CV",
    build: "Build My CV",
    badges: ["No sign-up required", "Word & PDF export", "English & French CVs"],
    glance: "DZHire at a glance",
    stats: ["ATS criteria scored", "job keywords extracted per posting", "export formats: Word & PDF", "free to get started"],
    jobsTitle: "Apply with more than a CV",
    seekers: {
      title: "You're looking for a job",
      points: ["Record a 60-second video from your phone", "Add your CV and apply in one click", "Only the company you choose sees them"],
      cta: "See the jobs",
    },
    companies: {
      title: "You're hiring",
      points: ["Post your job, in any wilaya", "Receive each application with a video and a CV", "Call the right candidates, skip the wasted interviews"],
      cta: "Register my company",
    },
    howEyebrow: "How it works",
    howTitle: "From CV to interview in three steps",
    steps: [
      { title: "Upload Your CV", text: "Drop in a PDF or Word file, paste your CV, or start from scratch in the DZHire CV Builder." },
      { title: "Analyze and Optimize", text: "Get your ATS score, see missing keywords for the job, and apply AI-powered improvements in minutes." },
      { title: "Apply With Confidence", text: "Export a clean, ATS-friendly CV in Word or PDF that is tailored to the role you want." },
    ],
    toolsEyebrow: "Career tools",
    toolsTitle: "Everything you need to land more interviews",
    toolsLead: "Three tools that work together, from the first draft to the final tailored application.",
    services: [
      { title: "ATS Resume Checker", text: "Score your CV out of 100 across six ATS criteria and get a prioritized list of fixes.", cta: "Check my score" },
      { title: "Professional CV Builder", text: "Write your CV with a live preview, reorder sections and download it as Word or PDF.", cta: "Build my CV" },
      { title: "AI CV Optimizer", text: "Paste a job description and get a tailored summary, keyword gaps and rewritten bullets.", cta: "Optimize my CV" },
    ],
    templateTitle: "Free ATS-friendly CV template",
    templateText: "An editable Microsoft Word (.docx) template with standard headings and guidance in every section. Anonymous and suitable for any profession.",
    templateCta: "Download Free ATS CV Template",
    templateOther: "French version (Modèle CV)",
    whyEyebrow: "Why DZHire?",
    whyTitle: "Built for how hiring really works",
    whyLead: "Most CVs are filtered by software before a recruiter reads them. DZHire shows you exactly what that software sees — and how to fix it.",
    reasons: [
      { title: "Six-point ATS analysis", text: "Contact details, structure, keywords, impact, formatting and language — scored transparently." },
      { title: "AI that stays honest", text: "Rewrites use only what is in your CV and mark missing numbers for you to fill in." },
      { title: "English and French", text: "Recognises French and English CV headings, verbs and keywords for the local market." },
      { title: "Private by design", text: "Your CV builder data stays in your browser. Files uploaded for analysis are not stored." },
      { title: "Real Word & PDF exports", text: "Genuine .docx and text-based PDFs that recruiters and ATS can read." },
      { title: "Free to start", text: "Check, build and export without a credit card or an account." },
    ],
    helpsEyebrow: "How DZHire helps",
    helpsTitle: "Turn an overlooked CV into a shortlisted one",
    beforeLabel: "Before DZHire",
    afterLabel: "With DZHire",
    before: [
      "Generic CV sent to every job",
      "Creative layout the ATS can't parse",
      "“Responsible for…” duties with no results",
      "Missing the keywords recruiters search for",
    ],
    after: [
      "CV tailored to each job description",
      "Clean single-column ATS-friendly format",
      "Action verbs with measurable achievements",
      "Keyword gaps found and closed",
    ],
    faqTitle: "Frequently asked questions",
    faqLead: "Everything you need to know about ATS, your CV score and how DZHire handles your data.",
    ctaTitle: "Ready to see what recruiters see?",
    ctaLead: "Get your free ATS score in under a minute, then fix what matters most.",
  },
  fr: {
    eyebrow: "Plateforme carrière propulsée par l'IA",
    h1a: "Votre prochain emploi commence par un ",
    h1b: "meilleur CV.",
    lead: "Créez un CV compatible ATS, présentez-vous en 60 secondes de vidéo et postulez aux offres d'entreprises vérifiées.",
    analyze: "Analyser mon CV",
    build: "Créer mon CV",
    badges: ["Sans inscription", "Export Word et PDF", "CV en français et en anglais"],
    glance: "DZHire en bref",
    stats: ["critères ATS évalués", "mots-clés extraits par offre d'emploi", "formats d'export : Word et PDF", "gratuit pour commencer"],
    jobsTitle: "Postulez avec plus qu'un CV",
    seekers: {
      title: "Vous cherchez un emploi",
      points: ["Enregistrez une vidéo de 60 secondes avec votre téléphone", "Ajoutez votre CV et postulez en un clic", "Seule l'entreprise que vous choisissez les voit"],
      cta: "Voir les offres",
    },
    companies: {
      title: "Vous recrutez",
      points: ["Publiez votre offre, dans toutes les wilayas", "Recevez chaque candidature avec une vidéo et un CV", "Appelez les bons candidats, sans entretiens inutiles"],
      cta: "Inscrire mon entreprise",
    },
    howEyebrow: "Comment ça marche",
    howTitle: "Du CV à l'entretien en trois étapes",
    steps: [
      { title: "Importez votre CV", text: "Déposez un fichier PDF ou Word, collez votre CV, ou partez de zéro dans le créateur de CV DZHire." },
      { title: "Analysez et optimisez", text: "Obtenez votre score ATS, repérez les mots-clés manquants pour le poste et appliquez les améliorations de l'IA en quelques minutes." },
      { title: "Postulez en confiance", text: "Exportez un CV clair et compatible ATS en Word ou en PDF, adapté au poste que vous visez." },
    ],
    toolsEyebrow: "Outils carrière",
    toolsTitle: "Tout ce qu'il faut pour décrocher plus d'entretiens",
    toolsLead: "Trois outils complémentaires, du premier jet à la candidature finale adaptée au poste.",
    services: [
      { title: "Vérificateur de CV ATS", text: "Obtenez une note sur 100 selon six critères ATS et une liste de corrections classées par priorité.", cta: "Voir mon score" },
      { title: "Créateur de CV professionnel", text: "Rédigez votre CV avec un aperçu en direct, réorganisez les rubriques et téléchargez-le en Word ou en PDF.", cta: "Créer mon CV" },
      { title: "Optimiseur de CV par IA", text: "Collez une offre d'emploi et obtenez un profil adapté, les mots-clés manquants et des réalisations reformulées.", cta: "Optimiser mon CV" },
    ],
    templateTitle: "Modèle de CV ATS gratuit",
    templateText: "Un modèle Microsoft Word (.docx) modifiable, avec des rubriques standard et des conseils dans chaque section. Anonyme et adapté à tous les métiers.",
    templateCta: "Télécharger le modèle de CV ATS gratuit",
    templateOther: "Version anglaise (English template)",
    whyEyebrow: "Pourquoi DZHire ?",
    whyTitle: "Pensé pour la réalité du recrutement",
    whyLead: "La plupart des CV sont filtrés par un logiciel avant d'être lus par un recruteur. DZHire vous montre exactement ce que ce logiciel voit — et comment l'améliorer.",
    reasons: [
      { title: "Analyse ATS en six points", text: "Coordonnées, structure, mots-clés, résultats, mise en forme et rédaction — notés en toute transparence." },
      { title: "Une IA honnête", text: "Les reformulations utilisent uniquement le contenu de votre CV et signalent les chiffres manquants à compléter." },
      { title: "Français et anglais", text: "Reconnaît les rubriques, verbes et mots-clés des CV en français et en anglais, adaptés au marché local." },
      { title: "Confidentialité intégrée", text: "Les données du créateur de CV restent dans votre navigateur. Les fichiers importés pour analyse ne sont pas conservés." },
      { title: "Vrais exports Word et PDF", text: "De vrais fichiers .docx et des PDF texte, lisibles par les recruteurs et les ATS." },
      { title: "Gratuit pour commencer", text: "Analysez, créez et exportez sans carte bancaire ni compte." },
    ],
    helpsEyebrow: "Ce que DZHire change",
    helpsTitle: "Transformez un CV ignoré en CV présélectionné",
    beforeLabel: "Avant DZHire",
    afterLabel: "Avec DZHire",
    before: [
      "Le même CV envoyé à toutes les offres",
      "Une mise en page créative que l'ATS ne sait pas lire",
      "Des missions « Responsable de… » sans résultats",
      "Les mots-clés recherchés par les recruteurs absents",
    ],
    after: [
      "Un CV adapté à chaque offre d'emploi",
      "Une mise en page simple, sur une colonne, compatible ATS",
      "Des verbes d'action et des résultats chiffrés",
      "Les mots-clés manquants repérés et ajoutés",
    ],
    faqTitle: "Questions fréquentes",
    faqLead: "Tout ce qu'il faut savoir sur les ATS, votre score de CV et la façon dont DZHire traite vos données.",
    ctaTitle: "Prêt à voir ce que voient les recruteurs ?",
    ctaLead: "Obtenez votre score ATS gratuit en moins d'une minute, puis corrigez l'essentiel.",
  },
};

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await langFromParams(params);
  return { title: { absolute: SITE_TEXT[lang].title }, alternates: alternates(lang, "/") };
}

export default async function HomePage({ params }: Props) {
  const lang = await langFromParams(params);
  const c = C[lang];
  const other = lang === "fr" ? "en" : "fr";
  const steps = c.steps.map((x, i) => ({ ...x, icon: ICONS.steps[i] }));
  const services = c.services.map((x, i) => ({ ...x, icon: ICONS.services[i], href: lp(lang, SERVICE_HREFS[i]) }));
  const reasons = c.reasons.map((x, i) => ({ ...x, icon: ICONS.reasons[i] }));
  const stats = STAT_VALUES.map((x, i) => ({ ...x, label: c.stats[i] }));
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS[lang].map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  const appJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: site.name,
    url: site.url,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description: SITE_TEXT[lang].description,
    inLanguage: lang,
  };

  return (
    <>
      {/* HERO */}
      <section className="relative isolate -mt-16 overflow-hidden pt-16">
        {/* Quiets the stars behind the text, so it stays easy to read. */}
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgb(4_19_15/0.72)_45%,transparent_75%)] lg:bg-[linear-gradient(to_right,rgb(4_19_15/0.78)_25%,transparent_56%)]" />
        <div className="container-page grid items-center gap-4 pb-12 pt-8 sm:gap-8 sm:pb-14 sm:pt-12 lg:grid-cols-[1fr_1.15fr] lg:gap-4 lg:pb-20 lg:pt-14">
          <div>
            <Reveal className="max-sm:hidden">
              <span className="eyebrow border-fresh/35 bg-fresh/10 text-[#dcebe2]">
                <Sparkles className="h-3.5 w-3.5" /> {c.eyebrow}
              </span>
            </Reveal>
            <Reveal delay={0.05}>
              <h1 className="text-[2.4rem] sm:mt-6 font-extrabold leading-[1.05] text-white sm:text-6xl lg:text-[3.6rem]">
                {c.h1a}<span className="text-fresh">{c.h1b}</span>
              </h1>
            </Reveal>
            <Reveal delay={0.12}>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#dcebe2]">
                {c.lead}
              </p>
            </Reveal>
            <Reveal delay={0.18}>
              <div className="mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row">
                <Link href={lp(lang, "/ats-checker")} className="btn h-13 bg-fresh px-7 text-base text-deep-900 hover:-translate-y-0.5 hover:bg-[#6cc79b]">
                  {c.analyze} <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href={lp(lang, "/cv-builder")} className="btn h-13 border border-white/25 bg-white/5 px-7 text-base text-white hover:border-fresh hover:bg-white/10">
                  <PenLine className="h-4 w-4" /> {c.build}
                </Link>
              </div>
            </Reveal>
            <Reveal delay={0.24}>
              <ul className="mt-8 hidden flex-wrap gap-x-6 gap-y-2 text-sm text-[#dcebe2]/85 sm:flex">
                {c.badges.map((t) => (
                  <li key={t} className="flex items-center gap-1.5">
                    <BadgeCheck className="h-4 w-4 text-fresh" /> {t}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
          <HeroParticles />
        </div>
      </section>

      {/* STATS */}
      <section aria-label={c.glance} className="border-y border-line bg-canvas/60">
        <div className="container-page grid grid-cols-2 gap-8 py-10 md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <div className="font-display text-3xl font-extrabold text-gold sm:text-4xl">
                <Counter to={s.to} suffix={s.suffix} />
              </div>
              <div className="mt-1 text-sm text-muted">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* JOBS: candidates and companies */}
      <section className="container-page pt-24" aria-labelledby="jobs">
        <Reveal>
          <h2 id="jobs" className="text-3xl font-extrabold sm:text-4xl">{c.jobsTitle}</h2>
        </Reveal>
        <div className="mt-10 grid gap-6 lg:grid-cols-[1.25fr_1fr]">
          <Reveal>
            <Tilt max={4}>
              <div className="flex h-full flex-col rounded-[1.75rem] bg-gradient-to-br from-forest to-deep p-8 text-white shadow-lift sm:p-10">
                <Briefcase className="h-8 w-8 text-fresh" aria-hidden />
                <h3 className="mt-5 text-2xl font-extrabold text-white sm:text-3xl">{c.seekers.title}</h3>
                <ul className="mt-6 mb-8 space-y-3 text-white/90">
                  {c.seekers.points.map((x) => (
                    <li key={x} className="flex gap-3">
                      <Check className="mt-1 h-4 w-4 shrink-0 text-fresh" strokeWidth={3} aria-hidden /> {x}
                    </li>
                  ))}
                </ul>
                <Link href={lp(lang, "/jobs")} className="btn mt-auto self-start bg-white px-6 text-forest hover:bg-fresh-50">
                  {c.seekers.cta} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </Tilt>
          </Reveal>
          <Reveal delay={0.1}>
            <Tilt max={4}>
              <div className="flex h-full flex-col rounded-[1.75rem] border border-line bg-white p-8 shadow-soft sm:p-10">
                <Building2 className="h-8 w-8 text-forest" aria-hidden />
                <h3 className="mt-5 text-2xl font-extrabold sm:text-3xl">{c.companies.title}</h3>
                <ul className="mt-6 mb-8 space-y-3 text-muted">
                  {c.companies.points.map((x) => (
                    <li key={x} className="flex gap-3">
                      <Check className="mt-1 h-4 w-4 shrink-0 text-forest" strokeWidth={3} aria-hidden /> {x}
                    </li>
                  ))}
                </ul>
                <Link href={lp(lang, "/employers")} className="btn-primary mt-auto self-start px-6">
                  {c.companies.cta} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </Tilt>
          </Reveal>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="container-page py-24" aria-labelledby="how">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">{c.howEyebrow}</span>
          <h2 id="how" className="mt-4 text-3xl font-extrabold sm:text-4xl">
            {c.howTitle}
          </h2>
        </Reveal>
        <div className="relative mt-14 grid gap-6 md:grid-cols-3">
          <div className="pointer-events-none absolute left-[16%] right-[16%] top-11 hidden h-px bg-gradient-to-r from-transparent via-fresh/60 to-transparent md:block" />
          {steps.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.1}>
              <div className="card group relative h-full p-7 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
                <div className="relative mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-forest to-deep text-white shadow-glow transition-transform duration-300 group-hover:scale-105">
                  <s.icon className="h-7 w-7" />
                  <span className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full border-2 border-white bg-fresh text-xs font-bold text-deep-900">
                    {i + 1}
                  </span>
                </div>
                <h3 className="mt-6 text-lg font-bold">{s.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{s.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* SERVICES */}
      <section className="border-y border-line bg-canvas/60 py-24" aria-labelledby="services">
        <div className="container-page">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="eyebrow">{c.toolsEyebrow}</span>
            <h2 id="services" className="mt-4 text-3xl font-extrabold sm:text-4xl">
              {c.toolsTitle}
            </h2>
            <p className="mt-4 text-muted">{c.toolsLead}</p>
          </Reveal>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {services.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.1}>
                <Tilt>
                <Link
                  href={s.href}
                  className="group relative flex h-full flex-col overflow-hidden rounded-[1.25rem] border border-line bg-white p-8 transition-all duration-300 hover:border-fresh/50 hover:shadow-lift"
                >
                  <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-fresh/0 blur-2xl transition-all duration-500 group-hover:bg-fresh/25" />
                  <span className="grid h-13 w-13 place-items-center rounded-xl bg-white text-forest shadow-soft ring-1 ring-line transition-colors duration-300 group-hover:bg-forest group-hover:text-white">
                    <s.icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-6 text-xl font-bold">{s.title}</h3>
                  <p className="mt-3 flex-1 leading-relaxed text-muted">{s.text}</p>
                  <span className="mt-7 inline-flex items-center gap-1.5 text-sm font-semibold text-forest">
                    {s.cta}
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </Link>
                </Tilt>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.1}>
            <div className="mt-10 flex flex-col items-center justify-between gap-5 rounded-2xl border border-fresh/30 bg-fresh-50 p-6 sm:flex-row sm:p-8">
              <div className="flex items-center gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-forest text-white">
                  <FileText className="h-6 w-6" />
                </span>
                <div>
                  <h3 className="text-lg font-bold">{c.templateTitle}</h3>
                  <p className="text-sm text-muted">{c.templateText}</p>
                  <a href={TEMPLATE_FILES[other]} download hrefLang={other} className="mt-1 inline-block text-sm font-semibold text-forest underline-offset-2 hover:underline">
                    {c.templateOther}
                  </a>
                </div>
              </div>
              <a href={TEMPLATE_FILES[lang]} download className="btn-primary shrink-0">
                <Download className="h-4 w-4" /> {c.templateCta}
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* WHY */}
      <section className="container-page py-24" aria-labelledby="why">
        <div className="grid items-center gap-16 pb-10 lg:grid-cols-2">
        <Reveal>
          <span className="eyebrow">{c.whyEyebrow}</span>
          <h2 id="why" className="mt-4 text-3xl font-extrabold sm:text-4xl">
            {c.whyTitle}
          </h2>
          <p className="mt-4 text-muted">
            {c.whyLead}
          </p>
        </Reveal>
        <HeroVisual />
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {reasons.map((r, i) => (
            <Reveal key={r.title} delay={(i % 3) * 0.08}>
              <div className="card group h-full p-6 transition-all duration-300 hover:-translate-y-1 hover:border-fresh/40 hover:shadow-lift">
                <r.icon className="h-6 w-6 text-forest transition-transform duration-300 group-hover:scale-110" />
                <h3 className="mt-4 font-bold">{r.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{r.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* HELPS */}
      <section className="border-y border-line bg-canvas/60 py-24" aria-labelledby="helps">
        <div className="container-page">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="eyebrow">{c.helpsEyebrow}</span>
            <h2 id="helps" className="mt-4 text-3xl font-extrabold sm:text-4xl">
              {c.helpsTitle}
            </h2>
          </Reveal>
          <div className="mx-auto mt-14 grid max-w-5xl gap-6 md:grid-cols-2">
            <Reveal>
              <div className="h-full rounded-[1.25rem] border border-line bg-canvas p-8">
                <div className="text-sm font-semibold tracking-wide text-grey uppercase">{c.beforeLabel}</div>
                <ul className="mt-6 space-y-4">
                  {c.before.map((b) => (
                    <li key={b} className="flex gap-3 text-muted">
                      <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#FBE9E7] text-[#B42318]">
                        <X className="h-3 w-3" />
                      </span>
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="relative h-full overflow-hidden rounded-[1.25rem] bg-gradient-to-br from-forest to-deep p-8 text-white shadow-lift">
                <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-fresh/25 blur-3xl" />
                <div className="relative text-sm font-semibold tracking-wide text-gold uppercase">{c.afterLabel}</div>
                <ul className="relative mt-6 space-y-4">
                  {c.after.map((a) => (
                    <li key={a} className="flex gap-3 text-white/90">
                      <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-fresh text-deep">
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </span>
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="container-page scroll-mt-24 py-24" aria-labelledby="faq-title">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr]">
          <Reveal>
            <span className="eyebrow">FAQ</span>
            <h2 id="faq-title" className="mt-4 text-3xl font-extrabold sm:text-4xl">
              {c.faqTitle}
            </h2>
            <p className="mt-4 text-muted">{c.faqLead}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <Faq />
          </Reveal>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="container-page">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-forest via-deep to-deep-900 px-6 py-16 text-center text-white shadow-lift sm:px-16 sm:py-20">
            <div className="bg-grid pointer-events-none absolute inset-0 opacity-40 invert" />
            <div className="pointer-events-none absolute -bottom-24 left-1/2 h-64 w-[600px] -translate-x-1/2 rounded-full bg-fresh/30 blur-3xl" />
            <h2 className="relative mx-auto max-w-2xl text-3xl font-extrabold text-white sm:text-5xl">
              {c.ctaTitle}
            </h2>
            <p className="relative mx-auto mt-5 max-w-xl text-lg text-white/75">
              {c.ctaLead}
            </p>
            <div className="relative mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href={lp(lang, "/ats-checker")} className="btn h-13 bg-white px-7 text-base text-forest hover:-translate-y-0.5 hover:bg-fresh-50">
                {c.analyze} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href={lp(lang, "/cv-builder")} className="btn h-13 border border-white/25 px-7 text-base text-white hover:bg-white/10">
                {c.build}
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appJsonLd) }} />
    </>
  );
}
