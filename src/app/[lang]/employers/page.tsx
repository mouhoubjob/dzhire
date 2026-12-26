import type { Metadata } from "next";
import { Building2, Clock, PlayCircle, ShieldCheck } from "lucide-react";
import { EmployerSignup } from "@/components/talent/EmployerSignup";
import { PageHero } from "@/components/ui/PageHero";
import { alternates, langFromParams, lp } from "@/i18n/config";

type Props = { params: Promise<{ lang: string }> };

const META = {
  en: {
    title: "For Employers — Meet Candidates Through 60-Second Videos",
    description:
      "Hire faster in Algeria: watch 60-second video introductions from job seekers, filter by wilaya and experience, and contact the candidates you like. Verified companies only.",
    og: "Hire with video profiles | DZHire for employers",
  },
  fr: {
    title: "Recruteurs — Découvrez les candidats en vidéo de 60 secondes",
    description:
      "Recrutez plus vite en Algérie : regardez les présentations vidéo de 60 secondes des candidats, filtrez par wilaya et expérience, et contactez ceux qui vous intéressent. Entreprises vérifiées uniquement.",
    og: "Recrutez avec les profils vidéo | DZHire recruteurs",
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await langFromParams(params);
  const m = META[lang];
  return {
    title: m.title,
    description: m.description,
    alternates: alternates(lang, "/employers"),
    openGraph: { url: lp(lang, "/employers"), title: m.og },
  };
}

const STEPS = {
  en: [
    { icon: Building2, title: "Register your company", text: "Add your company name and commercial register (RC) or NIF number." },
    { icon: ShieldCheck, title: "We verify it", text: "DZHire checks every company before it can see candidates — usually within 1–2 working days." },
    { icon: PlayCircle, title: "Watch and shortlist", text: "Filter by job, wilaya and experience, watch 60-second videos and save the best profiles." },
    { icon: Clock, title: "Contact in one click", text: "Send a request. When the candidate accepts, you get their email and phone." },
  ],
  fr: [
    { icon: Building2, title: "Inscrivez votre entreprise", text: "Indiquez le nom de l'entreprise et son numéro de registre du commerce (RC) ou NIF." },
    { icon: ShieldCheck, title: "Nous la vérifions", text: "DZHire vérifie chaque entreprise avant qu'elle voie les candidats — en général sous 1 à 2 jours ouvrables." },
    { icon: PlayCircle, title: "Regardez et présélectionnez", text: "Filtrez par poste, wilaya et expérience, regardez les vidéos de 60 secondes et gardez les meilleurs profils." },
    { icon: Clock, title: "Contactez en un clic", text: "Envoyez une demande. Dès que le candidat accepte, vous recevez son e-mail et son téléphone." },
  ],
};

export default async function EmployersPage({ params }: Props) {
  const lang = await langFromParams(params);
  const fr = lang === "fr";
  return (
    <>
      <PageHero
        eyebrow={
          <>
            <Building2 className="h-3.5 w-3.5" /> {fr ? "Pour les recruteurs" : "For employers"}
          </>
        }
        title={
          fr ? (
            <>
              Voyez le candidat <span className="text-gradient">avant l&apos;entretien.</span>
            </>
          ) : (
            <>
              Meet the candidate <span className="text-gradient">before the interview.</span>
            </>
          )
        }
        description={
          fr
            ? "En 60 secondes, jugez la présentation, la communication et les langues d'un candidat. Moins d'entretiens inutiles, des recrutements plus rapides."
            : "In 60 seconds, see how a candidate presents, communicates and which languages they speak. Fewer wasted interviews, faster hiring."
        }
      />

      <section className="container-page" aria-label={fr ? "Comment ça marche" : "How it works"}>
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS[lang].map((s, i) => (
            <li key={s.title} className="card p-5">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-fresh-50 text-forest">
                <s.icon className="h-5 w-5" />
              </span>
              <p className="mt-3 text-xs font-bold text-grey">{String(i + 1).padStart(2, "0")}</p>
              <h2 className="font-bold text-ink">{s.title}</h2>
              <p className="mt-1 text-sm text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="register" className="container-page mt-14 scroll-mt-24" aria-label={fr ? "Inscription entreprise" : "Company registration"}>
        <EmployerSignup />
      </section>
    </>
  );
}
