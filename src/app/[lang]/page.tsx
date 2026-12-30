import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  Check,
  Download,
  FileSearch,
  FileText,
  Lock,
  MailCheck,
  MapPin,
  PenLine,
  PhoneCall,
  Send,
  ShieldCheck,
  Video,
  Wand2,
} from "lucide-react";
import { HeroParticles } from "@/components/home/HeroParticles";
import { HeroVisual } from "@/components/home/HeroVisual";
import { Faq } from "@/components/home/Faq";
import { JobLink } from "@/components/jobs/JobLink";
import { latestJobs } from "@/lib/jobs/latest";
import { Counter, Reveal } from "@/components/ui/motion";
import { Tilt } from "@/components/ui/Tilt";
import { FAQS } from "@/lib/faqs";
import { SITE_TEXT, SLOGAN, TEMPLATE_FILES, site } from "@/lib/site";
import { alternates, langFromParams, lp } from "@/i18n/config";
import type { Metadata } from "next";

const ICONS = {
  steps: [Video, Send, PhoneCall],
  services: [PenLine, FileSearch, Wand2],
  reasons: [ShieldCheck, Video, Lock, MapPin, MailCheck, BadgeCheck],
};
const SERVICE_HREFS = ["/cv-builder", "/ats-checker", "/cv-optimizer"];
const STAT_VALUES = [
  { to: 58, suffix: "" },
  { to: 60, suffix: "" },
  { to: 1, suffix: "" },
  { to: 100, suffix: "%" },
];

const C = {
  en: {
    eyebrow: "Jobs and recruitment in Algeria",
    lead: "Verified companies post their jobs. Candidates apply with a CV and a 60-second video.",
    seeJobs: "See the jobs",
    postJob: "Post a job",
    buildCv: "No CV yet? Build one for free",
    badges: ["Verified companies", "Free for candidates", "Private applications"],
    glance: "DZHire at a glance",
    stats: ["wilayas to post and apply in", "seconds of video to stand out", "company sees your application: the one you choose", "free for candidates"],
    latestTitle: "Latest jobs",
    latestAll: "All jobs",
    jobsTitle: "One platform to apply and to hire",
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
    howEyebrow: "How to apply",
    howTitle: "From profile to interview in three steps",
    steps: [
      { title: "Prepare your profile", text: "Record your 60-second video and add your CV: a PDF you already have, or one made here for free." },
      { title: "Apply for a job", text: "Choose a job by wilaya and contract, add a short message and send your application." },
      { title: "Get called back", text: "The company watches your video, reads your CV and contacts you. Follow every answer in your account." },
    ],
    whyEyebrow: "Why DZHire?",
    whyTitle: "More human and safer hiring",
    whyLead: "A CV alone doesn't show how someone speaks, presents themselves or connects with a customer. A short video does, before the first interview.",
    reasons: [
      { title: "Verified companies", text: "We check the commercial register (RC) or NIF of each company before it can post a job." },
      { title: "A video, not just a CV", text: "Show your energy and your languages, even without a degree or long experience." },
      { title: "Private applications", text: "Your video, CV and phone number go only to the company you apply to." },
      { title: "Everywhere in Algeria", text: "Search and post jobs by wilaya and by type of contract." },
      { title: "Clear answers", text: "Follow the status of each application, and get an email when a company accepts it." },
      { title: "Free for candidates", text: "Create your profile, build your CV and apply without paying anything." },
    ],
    toolsEyebrow: "Free CV tools",
    toolsTitle: "A better CV for a better application",
    toolsLead: "Many companies filter CVs with software before reading them. Check yours, improve it, then apply.",
    services: [
      { title: "Professional CV Builder", text: "Write your CV with a live preview, reorder sections and download it as Word or PDF.", cta: "Build my CV" },
      { title: "ATS Resume Checker", text: "Score your CV out of 100 across six ATS criteria and get a prioritized list of fixes.", cta: "Check my score" },
      { title: "AI CV Optimizer", text: "Paste a job description and get a tailored summary, keyword gaps and rewritten bullets.", cta: "Optimize my CV" },
    ],
    templateTitle: "Free ATS-friendly CV template",
    templateText: "An editable Microsoft Word (.docx) template with standard headings and guidance in every section. Anonymous and suitable for any profession.",
    templateCta: "Download Free ATS CV Template",
    templateOther: "French version (Modèle CV)",
    faqTitle: "Frequently asked questions",
    faqLead: "Applying, hiring, your CV and your privacy: the essentials.",
    ctaTitle: "Ready to apply or to hire?",
    ctaLead: "Candidates prepare their profile in a few minutes. Companies post their job as soon as they're verified.",
  },
  fr: {
    eyebrow: "Emploi et recrutement en Algérie",
    lead: "Les entreprises vérifiées publient leurs offres. Les candidats postulent avec un CV et une vidéo de 60 secondes.",
    seeJobs: "Voir les offres",
    postJob: "Publier une offre",
    buildCv: "Pas encore de CV ? Créez-le gratuitement",
    badges: ["Entreprises vérifiées", "Gratuit pour les candidats", "Candidatures privées"],
    glance: "DZHire en bref",
    stats: ["wilayas où publier et postuler", "secondes de vidéo pour convaincre", "entreprise voit votre candidature : celle que vous choisissez", "gratuit pour les candidats"],
    latestTitle: "Dernières offres",
    latestAll: "Toutes les offres",
    jobsTitle: "Une seule plateforme pour postuler et recruter",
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
    howEyebrow: "Comment postuler",
    howTitle: "Du profil à l'entretien en trois étapes",
    steps: [
      { title: "Préparez votre profil", text: "Enregistrez votre vidéo de 60 secondes et ajoutez votre CV : un PDF existant ou un CV créé ici gratuitement." },
      { title: "Postulez à une offre", text: "Choisissez une offre selon la wilaya et le contrat, ajoutez un court message et envoyez votre candidature." },
      { title: "Soyez rappelé", text: "L'entreprise regarde votre vidéo, lit votre CV et vous contacte. Suivez chaque réponse depuis votre compte." },
    ],
    whyEyebrow: "Pourquoi DZHire ?",
    whyTitle: "Un recrutement plus humain et plus sûr",
    whyLead: "Un CV seul ne montre pas comment une personne parle, se présente ou accueille un client. Une courte vidéo, si, avant même le premier entretien.",
    reasons: [
      { title: "Entreprises vérifiées", text: "Nous contrôlons le registre du commerce (RC) ou le NIF de chaque entreprise avant qu'elle publie une offre." },
      { title: "Une vidéo, pas seulement un CV", text: "Montrez votre énergie et vos langues, même sans diplôme ni longue expérience." },
      { title: "Candidatures privées", text: "Votre vidéo, votre CV et votre téléphone ne vont qu'à l'entreprise à laquelle vous postulez." },
      { title: "Partout en Algérie", text: "Cherchez et publiez des offres par wilaya et par type de contrat." },
      { title: "Des réponses claires", text: "Suivez l'état de chaque candidature et recevez un e-mail dès qu'une entreprise l'accepte." },
      { title: "Gratuit pour les candidats", text: "Créez votre profil et votre CV, puis postulez sans rien payer." },
    ],
    toolsEyebrow: "Outils CV gratuits",
    toolsTitle: "Un meilleur CV pour une meilleure candidature",
    toolsLead: "Beaucoup d'entreprises filtrent les CV avec un logiciel avant de les lire. Vérifiez le vôtre, améliorez-le, puis postulez.",
    services: [
      { title: "Créateur de CV professionnel", text: "Rédigez votre CV avec un aperçu en direct, réorganisez les rubriques et téléchargez-le en Word ou en PDF.", cta: "Créer mon CV" },
      { title: "Vérificateur de CV ATS", text: "Obtenez une note sur 100 selon six critères ATS et une liste de corrections classées par priorité.", cta: "Voir mon score" },
      { title: "Optimiseur de CV par IA", text: "Collez une offre d'emploi et obtenez un profil adapté, les mots-clés manquants et des réalisations reformulées.", cta: "Optimiser mon CV" },
    ],
    templateTitle: "Modèle de CV ATS gratuit",
    templateText: "Un modèle Microsoft Word (.docx) modifiable, avec des rubriques standard et des conseils dans chaque section. Anonyme et adapté à tous les métiers.",
    templateCta: "Télécharger le modèle de CV ATS gratuit",
    templateOther: "Version anglaise (English template)",
    faqTitle: "Questions fréquentes",
    faqLead: "Postuler, recruter, votre CV et vos données : l'essentiel.",
    ctaTitle: "Prêt à postuler ou à recruter ?",
    ctaLead: "Les candidats préparent leur profil en quelques minutes. Les entreprises publient leur offre dès qu'elles sont vérifiées.",
  },
};

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await langFromParams(params);
  return { title: { absolute: SITE_TEXT[lang].title }, alternates: alternates(lang, "/") };
}

/** The page is cached; new jobs appear on it within five minutes. */
export const revalidate = 300;

export default async function HomePage({ params }: Props) {
  const lang = await langFromParams(params);
  const latest = await latestJobs();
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
                <Briefcase className="h-3.5 w-3.5" /> {c.eyebrow}
              </span>
            </Reveal>
            <Reveal delay={0.05}>
              <h1 lang="en" className="text-[2.4rem] sm:mt-6 font-extrabold leading-[1.05] text-white sm:text-6xl lg:text-[3.6rem]">
                {SLOGAN.main} <span className="mt-3 block text-[1.7rem] font-medium leading-tight text-fresh sm:text-4xl">{SLOGAN.sub}</span>
              </h1>
            </Reveal>
            <Reveal delay={0.12}>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#dcebe2]">
                {c.lead}
              </p>
            </Reveal>
            <Reveal delay={0.18}>
              <div className="mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row">
                <Link href={lp(lang, "/jobs")} className="btn h-13 bg-fresh px-7 text-base text-deep-900 hover:-translate-y-0.5 hover:bg-[#6cc79b]">
                  {c.seeJobs} <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href={lp(lang, "/employers")} className="btn h-13 border border-white/25 bg-white/5 px-7 text-base text-white hover:border-fresh hover:bg-white/10">
                  <Building2 className="h-4 w-4" /> {c.postJob}
                </Link>
              </div>
              <Link href={lp(lang, "/cv-builder")} className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#dcebe2] underline-offset-4 hover:text-white hover:underline">
                <PenLine className="h-4 w-4 text-gold" /> {c.buildCv}
              </Link>
            </Reveal>
            <Reveal delay={0.24}>
              <ul className="mt-5 hidden flex-wrap gap-x-6 gap-y-2 text-sm text-[#dcebe2]/85 sm:flex">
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

      {/* LATEST JOBS: only when companies have open ones */}
      {latest.length > 0 && (
        <section className="container-page pt-20" aria-labelledby="latest">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 id="latest" className="text-3xl font-extrabold sm:text-4xl">{c.latestTitle}</h2>
            <Link href={lp(lang, "/jobs")} className="btn-secondary">
              {c.latestAll} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {latest.map((j) => (
              <JobLink key={j.id} job={j} lang={lang} />
            ))}
          </div>
        </section>
      )}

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

      {/* WHY */}
      <section className="container-page py-24" aria-labelledby="why">
        <Reveal className="max-w-2xl">
          <span className="eyebrow">{c.whyEyebrow}</span>
          <h2 id="why" className="mt-4 text-3xl font-extrabold sm:text-4xl">
            {c.whyTitle}
          </h2>
          <p className="mt-4 text-muted">
            {c.whyLead}
          </p>
        </Reveal>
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

      {/* SERVICES */}
      <section className="border-y border-line bg-canvas/60 py-24" aria-labelledby="services">
        <div className="container-page">
          <div className="grid items-center gap-16 pb-10 lg:grid-cols-2">
          <Reveal>
            <span className="eyebrow">{c.toolsEyebrow}</span>
            <h2 id="services" className="mt-4 text-3xl font-extrabold sm:text-4xl">
              {c.toolsTitle}
            </h2>
            <p className="mt-4 text-muted">{c.toolsLead}</p>
          </Reveal>
          <HeroVisual />
          </div>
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
              <Link href={lp(lang, "/jobs")} className="btn h-13 bg-white px-7 text-base text-forest hover:-translate-y-0.5 hover:bg-fresh-50">
                {c.seeJobs} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href={lp(lang, "/employers")} className="btn h-13 border border-white/25 px-7 text-base text-white hover:bg-white/10">
                {c.postJob}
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
