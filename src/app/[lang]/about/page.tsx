import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, HeartHandshake, ShieldCheck, Sparkles } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/motion";
import { alternates, langFromParams, lp } from "@/i18n/config";

type Props = { params: Promise<{ lang: string }> };

const ICONS = [Compass, ShieldCheck, HeartHandshake, Sparkles];

const C = {
  en: {
    metaTitle: "About DZHire",
    metaDescription:
      "DZHire is a recruitment platform in Algeria: verified companies post jobs, and candidates apply with a CV and a 60-second video.",
    eyebrow: "About DZHire",
    titleA: "Helping job seekers get ",
    titleB: "seen",
    description: "DZHire is a recruitment platform in Algeria that connects verified companies with candidates who apply with a CV and a short video.",
    story: [
      "Too many qualified candidates are filtered out before a recruiter ever reads their CV — because of an unreadable layout, a missing section, or simply not using the words the job description asks for.",
      "DZHire was created to close that gap. Companies post their jobs and receive each application with a 60-second video and a CV. Candidates also get free tools to write their CV, check it and adapt it to each job, while keeping every fact true.",
      "We built DZHire for Algeria: jobs by wilaya, companies checked before they post, and applications that only the chosen company can see.",
    ],
    values: [
      { title: "Clarity", text: "We show you exactly how your CV is evaluated, with transparent criteria instead of black-box numbers." },
      { title: "Honesty", text: "Our AI improves how you present real experience. It never invents jobs, skills or achievements." },
      { title: "Accessibility", text: "Core tools are free, work on any phone and support both English and French CVs." },
      { title: "Quality", text: "Clean, ATS-friendly exports in real Word and PDF formats that recruiters can open anywhere." },
    ],
    cta: "See the jobs",
  },
  fr: {
    metaTitle: "À propos de DZHire",
    metaDescription:
      "DZHire est une plateforme de recrutement en Algérie : les entreprises vérifiées publient leurs offres et les candidats postulent avec un CV et une vidéo de 60 secondes.",
    eyebrow: "À propos de DZHire",
    titleA: "Aider les candidats à se faire ",
    titleB: "remarquer",
    description: "DZHire est une plateforme de recrutement en Algérie qui relie les entreprises vérifiées aux candidats, avec un CV et une courte vidéo.",
    story: [
      "Trop de candidats qualifiés sont écartés avant même qu'un recruteur lise leur CV — à cause d'une mise en page illisible, d'une rubrique manquante ou simplement parce qu'ils n'utilisent pas les mots demandés dans l'offre d'emploi.",
      "DZHire a été créé pour combler cet écart. Les entreprises publient leurs offres et reçoivent chaque candidature avec une vidéo de 60 secondes et un CV. Les candidats disposent aussi d'outils gratuits pour rédiger leur CV, le vérifier et l'adapter à chaque offre, en gardant chaque information fidèle à leur parcours.",
      "Nous avons conçu DZHire pour l'Algérie : des offres par wilaya, des entreprises vérifiées avant de publier et des candidatures que seule l'entreprise choisie peut voir.",
    ],
    values: [
      { title: "Clarté", text: "Nous vous montrons exactement comment votre CV est évalué, avec des critères transparents plutôt que des notes opaques." },
      { title: "Honnêteté", text: "Notre IA améliore la présentation de votre expérience réelle. Elle n'invente jamais de postes, de compétences ou de réalisations." },
      { title: "Accessibilité", text: "Les outils essentiels sont gratuits, fonctionnent sur tout téléphone et prennent en charge les CV en français et en anglais." },
      { title: "Qualité", text: "Des exports clairs et compatibles ATS, en vrais formats Word et PDF, que les recruteurs peuvent ouvrir partout." },
    ],
    cta: "Voir les offres",
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await langFromParams(params);
  return { title: C[lang].metaTitle, description: C[lang].metaDescription, alternates: alternates(lang, "/about") };
}

export default async function AboutPage({ params }: Props) {
  const lang = await langFromParams(params);
  const c = C[lang];
  return (
    <>
      <PageHero
        eyebrow={c.eyebrow}
        title={
          <>
            {c.titleA}
            <span className="text-gradient">{c.titleB}</span>
          </>
        }
        description={c.description}
      />
      <section className="container-page max-w-4xl">
        <Reveal>
          <div className="card space-y-5 p-7 text-[17px] leading-relaxed text-muted sm:p-10">
            {c.story.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </Reveal>
        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {c.values.map((v, i) => {
            const Icon = ICONS[i];
            return (
              <Reveal key={v.title} delay={i * 0.06}>
                <div className="card h-full p-6">
                  <Icon className="h-6 w-6 text-forest" />
                  <h2 className="mt-4 text-lg font-bold">{v.title}</h2>
                  <p className="mt-2 text-muted">{v.text}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
        <div className="mt-12 text-center">
          <Link href={lp(lang, "/jobs")} className="btn-primary h-12 px-7">
            {c.cta} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
