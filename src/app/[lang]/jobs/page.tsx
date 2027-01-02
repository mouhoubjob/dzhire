import type { Metadata } from "next";
import { ArrowRight, Briefcase, Building2 } from "lucide-react";
import Link from "next/link";
import { Flag } from "@/components/listings/Flag";
import { GulfJobCard } from "@/components/listings/GulfJobCard";
import { PageHero } from "@/components/ui/PageHero";
import { arCount, alternates, langFromParams, lp } from "@/i18n/config";
import { latestJobs } from "@/lib/jobs/latest";
import { gulfJobs } from "@/lib/listings/read";
import { COUNTRIES, COUNTRY } from "@/lib/listings/types";

type Props = { params: Promise<{ lang: string }> };

const C = {
  en: {
    title: "Jobs in the UAE, Qatar and Saudi Arabia for Algerians",
    description: "Job offers in the United Arab Emirates, Qatar and Saudi Arabia, with the description, the requirements and the official link to apply.",
    eyebrow: "Gulf jobs",
    h1a: "Your next job,",
    h1b: "in the Gulf.",
    lead: "Job ads in the UAE, Qatar and Saudi Arabia, with their requirements and the official link to apply.",
    count: (n: number) => (n ? `${n} open job${n === 1 ? "" : "s"}` : "New jobs coming soon"),
    all: "See all",
    empty: "No open jobs here right now. Get your CV ready in the meantime.",
    cv: "Build my CV",
    local: "Companies registered on DZHire are also hiring",
    localText: "Apply to them directly with your CV and your 60-second video.",
    localCta: "See their jobs",
  },
  fr: {
    title: "Emplois aux Émirats, au Qatar et en Arabie saoudite pour les Algériens",
    description: "Offres d'emploi aux Émirats arabes unis, au Qatar et en Arabie saoudite, avec la description, les conditions et le lien officiel pour postuler.",
    eyebrow: "Emplois dans le Golfe",
    h1a: "Votre prochain emploi,",
    h1b: "dans le Golfe.",
    lead: "Des offres aux Émirats, au Qatar et en Arabie saoudite, avec leurs conditions et le lien officiel pour postuler.",
    count: (n: number) => (n ? `${n} offre${n > 1 ? "s" : ""} ouverte${n > 1 ? "s" : ""}` : "Nouvelles offres bientôt"),
    all: "Tout voir",
    empty: "Aucune offre ouverte pour le moment. Préparez votre CV en attendant.",
    cv: "Créer mon CV",
    local: "Des entreprises inscrites sur DZHire recrutent aussi",
    localText: "Postulez directement avec votre CV et votre vidéo de 60 secondes.",
    localCta: "Voir leurs offres",
  },
  ar: {
    title: "وظائف في الإمارات وقطر والسعودية للجزائريين",
    description: "عروض عمل في الإمارات وقطر والسعودية، مع وصف الوظيفة وشروطها ورابط التقديم الرسمي.",
    eyebrow: "وظائف الخليج",
    h1a: "وظيفتك القادمة",
    h1b: "في الخليج",
    lead: "إعلانات توظيف في الإمارات وقطر والسعودية، مع شروطها ورابط التقديم الرسمي.",
    count: (n: number) => (n ? arCount(n, "وظيفة واحدة متاحة", "وظيفتان متاحتان", "وظائف متاحة", "وظيفة متاحة") : "وظائف جديدة قريبًا"),
    all: "عرض الكل",
    empty: "لا توجد وظائف متاحة هنا حاليًا. جهّز سيرتك الذاتية في انتظار الجديد.",
    cv: "أنشئ سيرتي الذاتية",
    local: "شركات مسجلة في DZHire توظف أيضًا",
    localText: "قدّم لها طلبك مباشرة بسيرتك الذاتية وفيديو من 60 ثانية.",
    localCta: "تصفح وظائفها",
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await langFromParams(params);
  const { title, description } = C[lang];
  return { title, description, alternates: alternates(lang, "/jobs"), openGraph: { title, description, url: lp(lang, "/jobs") } };
}

export const dynamic = "force-dynamic";

export default async function JobsPage({ params }: Props) {
  const lang = await langFromParams(params);
  const c = C[lang];
  const [jobs, local] = await Promise.all([gulfJobs(), latestJobs(1)]);
  const by = COUNTRIES.map((k) => ({ k, ...COUNTRY[k], jobs: jobs.filter((j) => j.country === k) }));

  return (
    <>
      <PageHero
        eyebrow={<><Briefcase className="h-3.5 w-3.5" /> {c.eyebrow}</>}
        title={<>{c.h1a} <span className="text-gradient">{c.h1b}</span></>}
        description={c.lead}
      />
      <nav className="container-page grid gap-4 sm:grid-cols-3" aria-label={c.eyebrow}>
        {by.map((x) => (
          <Link key={x.k} href={lp(lang, `/jobs/${x.slug}`)} className="card group flex items-center justify-between gap-3 p-5 transition hover:border-forest">
            <span>
              <span className="flex items-center gap-2 text-lg font-bold"><Flag code={x.k} className="h-6" /> {x[lang].name}</span>
              <span className="mt-1 block text-sm text-muted">{c.count(x.jobs.length)}</span>
            </span>
            <ArrowRight className="h-5 w-5 shrink-0 text-forest transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        ))}
      </nav>

      {by.map((x) => (
        <section key={x.k} className="container-page pt-14" aria-labelledby={x.slug}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id={x.slug} className="flex items-center gap-3 text-2xl font-extrabold sm:text-3xl"><Flag code={x.k} className="h-6" /> {x[lang].name}</h2>
            {x.jobs.length > 4 && (
              <Link href={lp(lang, `/jobs/${x.slug}`)} className="btn-secondary">{c.all} ({x.jobs.length}) <ArrowRight className="h-4 w-4" aria-hidden /></Link>
            )}
          </div>
          {x.jobs.length ? (
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {x.jobs.slice(0, 4).map((j) => <GulfJobCard key={j.id} job={j} lang={lang} />)}
            </div>
          ) : (
            <p className="mt-3 text-muted">
              {c.empty} <Link href={lp(lang, "/cv-builder")} className="font-semibold text-forest underline underline-offset-4">{c.cv}</Link>
            </p>
          )}
        </section>
      ))}

      {local.length > 0 && (
        <section className="container-page pt-16">
          <div className="card flex flex-wrap items-center justify-between gap-5 p-6 sm:p-8">
            <div className="flex min-w-0 flex-1 basis-72 gap-4">
              <Building2 className="h-7 w-7 shrink-0 text-forest" aria-hidden />
              <div>
                <h2 className="text-lg font-bold">{c.local}</h2>
                <p className="mt-1 text-sm text-muted">{c.localText}</p>
              </div>
            </div>
            <Link href={lp(lang, "/jobs/companies")} className="btn-primary">{c.localCta}</Link>
          </div>
        </section>
      )}
    </>
  );
}
