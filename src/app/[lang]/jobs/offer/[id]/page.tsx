import type { Metadata } from "next";
import { ArrowLeft, Banknote, Building2, MapPin } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Flag } from "@/components/listings/Flag";
import { ApplyOutside, TextBlock, WhoCanApply } from "@/components/listings/parts";
import { PrepareCv } from "@/components/listings/PrepareCv";
import { alternates, langFromParams, lp, pick } from "@/i18n/config";
import { gulfJob } from "@/lib/listings/read";
import { COUNTRY } from "@/lib/listings/types";

type Props = { params: Promise<{ lang: string; id: string }> };
const getJob = cache(gulfJob);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await langFromParams(params);
  const { id } = await params;
  const job = await getJob(id);
  if (!job) return { title: "404", robots: { index: false } };
  const title = `${job.title} — ${job.company}, ${COUNTRY[job.country][lang].name}`;
  const description = job.description.replace(/\s+/g, " ").slice(0, 155);
  const path = `/jobs/offer/${id}`;
  return { title, description, alternates: alternates(lang, path), openGraph: { title, description, url: lp(lang, path) } };
}

export const dynamic = "force-dynamic";

export default async function OfferPage({ params }: Props) {
  const lang = await langFromParams(params);
  const job = await getJob((await params).id);
  if (!job) notFound();
  const country = COUNTRY[job.country];
  return (
    <section className="container-page py-10 sm:py-14">
      <Link href={lp(lang, `/jobs/${country.slug}`)} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-forest">
        <ArrowLeft className="h-4 w-4" aria-hidden /> {pick(lang, "Jobs", "Emplois", "وظائف")} {country[lang].in}
      </Link>
      <div className="mt-3 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <article className="min-w-0 space-y-5">
          <header>
            <h1 className="flex items-start gap-3.5 text-3xl font-extrabold sm:text-4xl">
              <Flag code={job.country} className="mt-1.5 h-6 sm:h-7" /> <span className="min-w-0 break-words" dir="auto">{job.title}</span>
            </h1>
            <p className="mt-2 flex items-center gap-2 text-lg font-semibold text-forest"><Building2 className="h-5 w-5 shrink-0" aria-hidden /> {job.company}</p>
            <p className="mt-3 mb-4 flex flex-wrap gap-x-5 gap-y-1 text-muted">
              <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" aria-hidden /> <span>{job.city ? <><bdi>{job.city}</bdi>{pick(lang, ", ", ", ", "، ")}</> : null}{country[lang].name}</span></span>
              {job.salary && <span className="inline-flex items-center gap-1.5"><Banknote className="h-4 w-4" aria-hidden /> {job.salary}</span>}
            </p>
            <WhoCanApply job={job} lang={lang} />
          </header>
          <TextBlock title={pick(lang, "Job description", "Description du poste", "وصف الوظيفة")} text={job.description} />
          <TextBlock title={pick(lang, "Requirements", "Conditions", "الشروط")} text={job.requirements} list />
        </article>
        <aside className="lg:sticky lg:top-24">
          <ApplyOutside url={job.apply_url} deadline={job.deadline} checked={job.checked_on} lang={lang}>
            <PrepareCv job={`${job.title} — ${job.company}\n\n${job.description}\n\n${job.requirements}`} />
          </ApplyOutside>
        </aside>
      </div>
    </section>
  );
}
