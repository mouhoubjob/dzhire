import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { PageHero } from "@/components/ui/PageHero";
import { alternates, langFromParams, lp } from "@/i18n/config";
import { gulfJobs } from "@/lib/listings/read";
import { COUNTRIES, COUNTRY, type Country } from "@/lib/listings/types";
import { Flag } from "./Flag";
import { GulfBoard } from "./GulfBoard";

type Props = { params: Promise<{ lang: string }> };

export const countryMetadata = (k: Country) => async ({ params }: Props): Promise<Metadata> => {
  const lang = await langFromParams(params);
  const c = COUNTRY[k];
  const path = `/jobs/${c.slug}`;
  const title = lang === "fr" ? `Emplois ${c.fr.in} pour les Algériens` : `Jobs ${c.en.in} for Algerians`;
  const description =
    lang === "fr"
      ? `Offres d'emploi ${c.fr.in} : description, conditions, date limite et lien officiel pour postuler.`
      : `Job offers ${c.en.in}: description, requirements, deadline and official link to apply.`;
  return { title, description, alternates: alternates(lang, path), openGraph: { title, description, url: lp(lang, path) } };
};

export async function CountryPage({ country, params }: Props & { country: Country }) {
  const lang = await langFromParams(params);
  const fr = lang === "fr";
  const c = COUNTRY[country];
  const jobs = await gulfJobs(country);
  return (
    <>
      <PageHero
        eyebrow={<><Flag code={country} className="h-3.5" /> {c[lang].name}</>}
        title={<>{fr ? "Travailler" : "Work"} <span className="text-gradient">{c[lang].in}</span></>}
        description={fr ? "Lisez les conditions, préparez votre CV, puis postulez sur le site officiel." : "Read the requirements, get your CV ready, then apply on the official site."}
      >
        <nav className="mt-7 flex flex-wrap justify-center gap-2" aria-label={fr ? "Pays" : "Countries"}>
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
            <p className="text-muted">{fr ? "Aucune offre ouverte pour le moment. Préparez votre CV en attendant." : "No open jobs right now. Get your CV ready in the meantime."}</p>
            <Link href={lp(lang, "/cv-builder")} className="btn-primary mt-5">{fr ? "Créer mon CV" : "Build my CV"}</Link>
          </div>
        )}
        <Link href={lp(lang, "/jobs")} className="mt-8 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-forest">
          <ArrowLeft className="h-4 w-4" aria-hidden /> {fr ? "Tous les pays" : "All countries"}
        </Link>
      </section>
    </>
  );
}
