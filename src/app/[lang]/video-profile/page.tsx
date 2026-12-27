import type { Metadata } from "next";
import { Video } from "lucide-react";
import { VideoProfile } from "@/components/talent/VideoProfile";
import { PageHero, SeoBlock } from "@/components/ui/PageHero";
import { alternates, langFromParams, lp } from "@/i18n/config";

type Props = { params: Promise<{ lang: string }> };

const META = {
  en: {
    title: "Video CV — Introduce Yourself to Employers in 60 Seconds",
    description:
      "Record a free 60-second video introduction on DZHire and let verified Algerian employers discover you. Your video stays private until you choose to show it.",
    og: "60-second video CV | DZHire",
  },
  fr: {
    title: "CV vidéo — Présentez-vous aux employeurs en 60 secondes",
    description:
      "Enregistrez gratuitement une présentation vidéo de 60 secondes sur DZHire et laissez les employeurs algériens vérifiés vous découvrir. Votre vidéo reste privée tant que vous ne la rendez pas visible.",
    og: "CV vidéo de 60 secondes | DZHire",
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await langFromParams(params);
  const m = META[lang];
  return {
    title: m.title,
    description: m.description,
    alternates: alternates(lang, "/video-profile"),
    openGraph: { url: lp(lang, "/video-profile"), title: m.og },
  };
}

export default async function VideoProfilePage({ params }: Props) {
  const lang = await langFromParams(params);
  const fr = lang === "fr";
  return (
    <>
      <PageHero
        eyebrow={
          <>
            <Video className="h-3.5 w-3.5" /> {fr ? "CV vidéo" : "Video CV"}
          </>
        }
        title={
          fr ? (
            <>
              Montrez qui vous êtes <span className="text-gradient">en 60 secondes.</span>
            </>
          ) : (
            <>
              Show who you are <span className="text-gradient">in 60 seconds.</span>
            </>
          )
        }
        description={
          fr
            ? "Un CV ne montre pas votre énergie ni votre façon de communiquer. Une courte vidéo, si. Enregistrez-la depuis votre téléphone : seuls les employeurs vérifiés peuvent la voir."
            : "A CV can't show your energy or how you communicate. A short video can. Record it from your phone — only verified employers can watch it."
        }
      />
      <section className="container-page" aria-label={fr ? "Profil vidéo" : "Video profile"}>
        <VideoProfile />
      </section>

      {fr ? (
        <SeoBlock title="Pourquoi un CV vidéo aide à trouver un emploi en Algérie">
          <p>
            Beaucoup de métiers — vente, accueil, restauration, artisanat, conduite, centres d&apos;appels — se jouent sur la présentation, la
            communication et la langue. Une présentation de 60 secondes permet à l&apos;employeur de vous découvrir, même sans diplôme ni longue
            expérience.
          </p>
          <h3>Votre vie privée d&apos;abord</h3>
          <ul>
            <li>Votre vidéo est stockée de façon privée et n&apos;est jamais publique ni indexée par les moteurs de recherche.</li>
            <li>Seules les entreprises vérifiées par DZHire peuvent la regarder, et seulement si vous activez la visibilité.</li>
            <li>Votre e-mail et votre téléphone ne sont partagés qu&apos;avec les employeurs dont vous acceptez la demande.</li>
            <li>Votre CV, si vous en ajoutez un, suit la même règle, sauf si vous autorisez les employeurs vérifiés à le voir directement.</li>
            <li>Vous pouvez masquer ou supprimer votre vidéo à tout moment.</li>
          </ul>
        </SeoBlock>
      ) : (
        <SeoBlock title="Why a video CV helps you get hired in Algeria">
          <p>
            Many jobs — sales, reception, restaurants, trades, driving, call centres — depend on how you present yourself, communicate and which
            languages you speak. A 60-second introduction lets employers discover you, even without a degree or long experience.
          </p>
          <h3>Your privacy first</h3>
          <ul>
            <li>Your video is stored privately. It is never public and never indexed by search engines.</li>
            <li>Only companies verified by DZHire can watch it, and only while you keep your profile visible.</li>
            <li>Your email and phone are shared only with employers whose request you accept.</li>
            <li>Your CV, if you add one, follows the same rule, unless you allow verified employers to see it directly.</li>
            <li>You can hide or delete your video at any time.</li>
          </ul>
        </SeoBlock>
      )}
    </>
  );
}
