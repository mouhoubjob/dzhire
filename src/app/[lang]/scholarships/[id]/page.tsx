import type { Metadata } from "next";
import { ArrowLeft, Building2, FileText, GraduationCap, MapPin, WalletCards } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Flag } from "@/components/listings/Flag";
import { ApplyOutside, TextBlock } from "@/components/listings/parts";
import { alternates, langFromParams, lp, pick } from "@/i18n/config";
import { scholarship } from "@/lib/listings/read";
import { FUNDING_LABELS, LEVEL_LABELS } from "@/lib/listings/types";

type Props = { params: Promise<{ lang: string; id: string }> };
const getItem = cache(scholarship);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await langFromParams(params);
  const { id } = await params;
  const s = await getItem(id);
  if (!s) return { title: "404", robots: { index: false } };
  const title = `${s.title} — ${s.countryName?.[lang] ?? s.country}`;
  const description = s.description.replace(/\s+/g, " ").slice(0, 155);
  const path = `/scholarships/${id}`;
  return { title, description, alternates: alternates(lang, path), openGraph: { title, description, url: lp(lang, path) } };
}

export const dynamic = "force-dynamic";

export default async function ScholarshipPage({ params }: Props) {
  const lang = await langFromParams(params);
  const s = await getItem((await params).id);
  if (!s) notFound();
  return (
    <section className="container-page py-10 sm:py-14">
      <Link href={lp(lang, "/scholarships")} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-forest">
        <ArrowLeft className="h-4 w-4" aria-hidden /> {pick(lang, "All scholarships", "Toutes les bourses", "كل المنح")}
      </Link>
      <div className="mt-3 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <article className="min-w-0 space-y-5">
          <header>
            <h1 className="flex items-start gap-3.5 text-3xl font-extrabold sm:text-4xl">
              <Flag code={s.flag} className="mt-1.5 h-6 sm:h-7" /> <span className="min-w-0 break-words" dir="auto">{s.title}</span>
            </h1>
            <p className="mt-2 flex items-center gap-2 text-lg font-semibold text-forest"><Building2 className="h-5 w-5 shrink-0" aria-hidden /> {s.provider}</p>
            <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-muted">
              <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" aria-hidden /> {s.countryName?.[lang] ?? s.country}</span>
              <span className="inline-flex items-center gap-1.5"><GraduationCap className="h-4 w-4" aria-hidden /> {s.levels.map((l) => LEVEL_LABELS[lang][l]).join(lang === "ar" ? "، " : ", ")}</span>
              <span className="inline-flex items-center gap-1.5"><WalletCards className="h-4 w-4" aria-hidden /> {FUNDING_LABELS[lang][s.funding]}</span>
            </p>
          </header>
          {s.covers && <TextBlock title={pick(lang, "What it covers", "Ce que la bourse prend en charge", "ما الذي تغطيه المنحة")} text={s.covers} />}
          <TextBlock title={pick(lang, "Description", "Description", "عن المنحة")} text={s.description} />
          <TextBlock title={pick(lang, "Requirements", "Conditions", "الشروط")} text={s.requirements} list />
        </article>
        <aside className="lg:sticky lg:top-24">
          <ApplyOutside url={s.apply_url} deadline={s.deadline} checked={s.checked_on} lang={lang}>
            <Link href={lp(lang, "/cv-builder")} className="btn-secondary mt-4 w-full">
              <FileText className="h-4 w-4" aria-hidden /> {pick(lang, "Prepare my CV", "Préparer mon CV", "جهّز سيرتي الذاتية")}
            </Link>
          </ApplyOutside>
        </aside>
      </div>
    </section>
  );
}
