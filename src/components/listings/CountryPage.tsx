import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { PageHero } from "@/components/ui/PageHero";
import { alternates, langFromParams, lp, pick } from "@/i18n/config";
import { gulfJobs } from "@/lib/listings/read";
import { COUNTRIES, COUNTRY, type Country } from "@/lib/listings/types";
import { Flag } from "./Flag";
import { GulfBoard } from "./GulfBoard";

type Props = { params: Promise<{ lang: string }> };

export const countryMetadata = (k: Country) => async ({ params }: Props): Promise<Metadata> => {
  const lang = await langFromParams(params);
  const c = COUNTRY[k];
  const path = `/jobs/${c.slug}`;
  const title = pick(lang, `Jobs ${c.en.in} for Algerians`, `Emplois ${c.fr.in} pour les Algériens`, `وظائف ${c.ar.in} للجزائريين`);
  const description =
    pick(
      lang,
      `Job offers ${c.en.in}: description, requirements, deadline and official link to apply.`,
      `Offres d'emploi ${c.fr.in} : description, conditions, date limite et lien officiel pour postuler.`,
      `عروض عمل ${c.ar.in}: وصف الوظيفة وشروطها وآخر أجل لها ورابط التقديم الرسمي.`,
    );
  return { title, description, alternates: alternates(lang, path), openGraph: { title, description, url: lp(lang, path) } };
};

export async function CountryPage({ country, params }: Props & { country: Country }) {
  const lang = await langFromParams(params);
  const c = COUNTRY[country];
  const jobs = await gulfJobs(country);
  return (
    <>
      <PageHero
        eyebrow={<><Flag code={country} className="h-3.5" /> {c[lang].name}</>}
        title={<>{pick(lang, "Work", "Travailler", "اعمل")} <span className="text-gradient">{c[lang].in}</span></>}
        description={pick(lang, "Read the requirements, get your CV ready, then apply on the official site.", "Lisez les conditions, préparez votre CV, puis postulez sur le site officiel.", "اقرأ الشروط، وجهّز سيرتك الذاتية، ثم قدّم طلبك في الموقع الرسمي.")}
      >
        <nav className="mt-7 flex flex-wrap justify-center gap-2" aria-label={pick(lang, "Countries", "Pays", "البلدان")}>
          {COUNTRIES.map((k) => (
            <Link key={k} href={lp(lang, `/jobs/${COUNTRY[k].slug}`)} aria-current={k === country ? "page" : undefined} className={k === country ? "btn bg-fresh text-deep-900" : "btn border border-white/25 bg-white/5 text-white hover:border-fresh"}>
              <Flag code={k} className="h-4" /> {COUNTRY[k][lang].name}
            </Link>
          ))}
        </nav>
      </PageHero>
      <section className="container-page">
        {jobs.length ? (
          <GulfBoard jobs={jobs} />
        ) : (
          <div className="card mx-auto max-w-xl p-8 text-center">
            <p className="text-muted">{pick(lang, "No open jobs right now. Get your CV ready in the meantime.", "Aucune offre ouverte pour le moment. Préparez votre CV en attendant.", "لا توجد وظائف متاحة حاليًا. جهّز سيرتك الذاتية في انتظار الجديد.")}</p>
            <Link href={lp(lang, "/cv-builder")} className="btn-primary mt-5">{pick(lang, "Build my CV", "Créer mon CV", "أنشئ سيرتي الذاتية")}</Link>
          </div>
        )}
        <Link href={lp(lang, "/jobs")} className="mt-8 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-forest">
          <ArrowLeft className="h-4 w-4" aria-hidden /> {pick(lang, "All countries", "Tous les pays", "كل البلدان")}
        </Link>
      </section>
    </>
  );
}
