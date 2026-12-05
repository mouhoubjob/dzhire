import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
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
import { HeroVisual } from "@/components/home/HeroVisual";
import { Faq } from "@/components/home/Faq";
import { Counter, Reveal } from "@/components/ui/motion";
import { FAQS } from "@/lib/faqs";
import { TEMPLATE_PATH, site } from "@/lib/site";

const steps = [
  { icon: Upload, title: "Upload Your CV", text: "Drop in a PDF or Word file, paste your CV, or start from scratch in the DZHire CV Builder." },
  { icon: ScanSearch, title: "Analyze and Optimize", text: "Get your ATS score, see missing keywords for the job, and apply AI-powered improvements in minutes." },
  { icon: Rocket, title: "Apply With Confidence", text: "Export a clean, ATS-friendly CV in Word or PDF that is tailored to the role you want." },
];

const services = [
  {
    icon: FileSearch,
    title: "ATS Resume Checker",
    text: "Score your CV out of 100 across six ATS criteria and get a prioritized list of fixes.",
    href: "/ats-checker",
    cta: "Check my score",
  },
  {
    icon: PenLine,
    title: "Professional CV Builder",
    text: "Write your CV with a live preview, reorder sections and download it as Word or PDF.",
    href: "/cv-builder",
    cta: "Build my CV",
  },
  {
    icon: Wand2,
    title: "AI CV Optimizer",
    text: "Paste a job description and get a tailored summary, keyword gaps and rewritten bullets.",
    href: "/cv-optimizer",
    cta: "Optimize my CV",
  },
];

const reasons = [
  { icon: BarChart3, title: "Six-point ATS analysis", text: "Contact details, structure, keywords, impact, formatting and language — scored transparently." },
  { icon: Sparkles, title: "AI that stays honest", text: "Rewrites use only what is in your CV and mark missing numbers for you to fill in." },
  { icon: Globe2, title: "English and French", text: "Recognises French and English CV headings, verbs and keywords for the local market." },
  { icon: Lock, title: "Private by design", text: "Your CV builder data stays in your browser. Uploaded files are not stored." },
  { icon: FileText, title: "Real Word & PDF exports", text: "Genuine .docx and text-based PDFs that recruiters and ATS can read." },
  { icon: ShieldCheck, title: "Free to start", text: "Check, build and export without a credit card or an account." },
];

const stats = [
  { to: 6, suffix: "", label: "ATS criteria scored" },
  { to: 25, suffix: "", label: "job keywords extracted per posting" },
  { to: 2, suffix: "", label: "export formats: Word & PDF" },
  { to: 100, suffix: "%", label: "free to get started" },
];

const before = [
  "Generic CV sent to every job",
  "Creative layout the ATS can't parse",
  "“Responsible for…” duties with no results",
  "Missing the keywords recruiters search for",
];
const after = [
  "CV tailored to each job description",
  "Clean single-column ATS-friendly format",
  "Action verbs with measurable achievements",
  "Keyword gaps found and closed",
];

export default function HomePage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  const appJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: site.name,
    url: site.url,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description: site.description,
  };

  return (
    <>
      {/* HERO */}
      <section className="relative -mt-16 overflow-hidden pt-16">
        <div className="bg-grid pointer-events-none absolute inset-0 -z-10" />
        <div className="pointer-events-none absolute -top-32 left-1/2 -z-10 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-gradient-to-b from-fresh/25 to-transparent blur-3xl" />
        <div className="container-page grid items-center gap-16 pb-28 pt-14 lg:grid-cols-[1.05fr_1fr] lg:pt-24">
          <div>
            <Reveal>
              <span className="eyebrow">
                <Sparkles className="h-3.5 w-3.5" /> AI-powered career platform
              </span>
            </Reveal>
            <Reveal delay={0.05}>
              <h1 className="mt-6 text-[2.6rem] font-extrabold leading-[1.05] sm:text-6xl lg:text-[4.1rem]">
                Your Next Job Starts With a <span className="text-gradient">Better CV.</span>
              </h1>
            </Reveal>
            <Reveal delay={0.12}>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
                Build an ATS-friendly resume, analyze your CV score, and tailor your application to every job opportunity with AI.
              </p>
            </Reveal>
            <Reveal delay={0.18}>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link href="/ats-checker" className="btn-primary h-13 px-7 text-base">
                  Analyze My CV <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/cv-builder" className="btn-secondary h-13 px-7 text-base">
                  <PenLine className="h-4 w-4" /> Build My CV
                </Link>
              </div>
            </Reveal>
            <Reveal delay={0.24}>
              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
                {["No sign-up required", "Word & PDF export", "English & French CVs"].map((t) => (
                  <li key={t} className="flex items-center gap-1.5">
                    <BadgeCheck className="h-4 w-4 text-fresh" /> {t}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
          <HeroVisual />
        </div>
      </section>

      {/* STATS */}
      <section aria-label="DZHire at a glance" className="border-y border-line bg-white">
        <div className="container-page grid grid-cols-2 gap-8 py-10 md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <div className="font-display text-3xl font-extrabold text-forest sm:text-4xl">
                <Counter to={s.to} suffix={s.suffix} />
              </div>
              <div className="mt-1 text-sm text-muted">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="container-page py-24" aria-labelledby="how">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">How it works</span>
          <h2 id="how" className="mt-4 text-3xl font-extrabold sm:text-4xl">
            From CV to interview in three steps
          </h2>
        </Reveal>
        <div className="relative mt-14 grid gap-6 md:grid-cols-3">
          <div className="pointer-events-none absolute left-[16%] right-[16%] top-11 hidden h-px bg-gradient-to-r from-transparent via-fresh/60 to-transparent md:block" />
          {steps.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.1}>
              <div className="card group relative h-full p-7 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
                <div className="relative mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-forest to-deep text-white shadow-glow transition-transform duration-300 group-hover:scale-105">
                  <s.icon className="h-7 w-7" />
                  <span className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full border-2 border-white bg-fresh text-xs font-bold text-white">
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
      <section className="bg-white py-24" aria-labelledby="services">
        <div className="container-page">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="eyebrow">Career tools</span>
            <h2 id="services" className="mt-4 text-3xl font-extrabold sm:text-4xl">
              Everything you need to land more interviews
            </h2>
            <p className="mt-4 text-muted">Three tools that work together, from the first draft to the final tailored application.</p>
          </Reveal>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {services.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.1}>
                <Link
                  href={s.href}
                  className="group relative flex h-full flex-col overflow-hidden rounded-[1.25rem] border border-line bg-canvas p-8 transition-all duration-300 hover:-translate-y-1.5 hover:border-fresh/50 hover:bg-white hover:shadow-lift"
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
                  <h3 className="text-lg font-bold">Free ATS-friendly CV template</h3>
                  <p className="text-sm text-muted">An editable Microsoft Word (.docx) template with standard headings and guidance in every section.</p>
                </div>
              </div>
              <a href={TEMPLATE_PATH} download className="btn-primary shrink-0">
                <Download className="h-4 w-4" /> Download Free ATS CV Template
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* WHY */}
      <section className="container-page py-24" aria-labelledby="why">
        <Reveal className="max-w-2xl">
          <span className="eyebrow">Why DZHire?</span>
          <h2 id="why" className="mt-4 text-3xl font-extrabold sm:text-4xl">
            Built for how hiring really works
          </h2>
          <p className="mt-4 text-muted">
            Most CVs are filtered by software before a recruiter reads them. DZHire shows you exactly what that software sees — and how to fix it.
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

      {/* HELPS */}
      <section className="bg-white py-24" aria-labelledby="helps">
        <div className="container-page">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="eyebrow">How DZHire helps</span>
            <h2 id="helps" className="mt-4 text-3xl font-extrabold sm:text-4xl">
              Turn an overlooked CV into a shortlisted one
            </h2>
          </Reveal>
          <div className="mx-auto mt-14 grid max-w-5xl gap-6 md:grid-cols-2">
            <Reveal>
              <div className="h-full rounded-[1.25rem] border border-line bg-canvas p-8">
                <div className="text-sm font-semibold tracking-wide text-grey uppercase">Before DZHire</div>
                <ul className="mt-6 space-y-4">
                  {before.map((b) => (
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
                <div className="relative text-sm font-semibold tracking-wide text-fresh uppercase">With DZHire</div>
                <ul className="relative mt-6 space-y-4">
                  {after.map((a) => (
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
              Frequently asked questions
            </h2>
            <p className="mt-4 text-muted">Everything you need to know about ATS, your CV score and how DZHire handles your data.</p>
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
              Ready to see what recruiters see?
            </h2>
            <p className="relative mx-auto mt-5 max-w-xl text-lg text-white/75">
              Get your free ATS score in under a minute, then fix what matters most.
            </p>
            <div className="relative mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/ats-checker" className="btn h-13 bg-white px-7 text-base text-forest hover:-translate-y-0.5 hover:bg-fresh-50">
                Analyze My CV <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/cv-builder" className="btn h-13 border border-white/25 px-7 text-base text-white hover:bg-white/10">
                Build My CV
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
