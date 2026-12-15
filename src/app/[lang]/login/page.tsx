import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckCircle2 } from "lucide-react";
import { AuthForm } from "@/components/auth/AuthForm";
import { LogoMark } from "@/components/brand/Logo";
import { alternates, langFromParams } from "@/i18n/config";

const C = {
  en: {
    title: "Log in or Sign up",
    description: "Log in to DZHire to save your CVs, ATS analyses and optimized CVs in your private dashboard.",
    h1: "Your career toolkit, saved in one place.",
    lead: "A free DZHire account keeps your work safe and private.",
    perks: ["Save and edit multiple CVs", "Keep a history of your ATS scores", "Re-download every optimized CV", "Delete your documents and account anytime"],
    guest: "No account? You can still use every tool as a guest. Guest CVs are saved only in your browser, and guest analyses aren't kept.",
    welcome: "Welcome to DZHire",
  },
  fr: {
    title: "Connexion ou inscription",
    description: "Connectez-vous à DZHire pour enregistrer vos CV, analyses ATS et CV optimisés dans votre tableau de bord privé.",
    h1: "Vos outils de carrière, réunis au même endroit.",
    lead: "Un compte DZHire gratuit garde votre travail en sécurité et privé.",
    perks: [
      "Enregistrez et modifiez plusieurs CV",
      "Gardez l'historique de vos scores ATS",
      "Retéléchargez chaque CV optimisé",
      "Supprimez vos documents et votre compte à tout moment",
    ],
    guest:
      "Pas de compte ? Vous pouvez utiliser tous les outils en mode invité. Les CV invités sont enregistrés uniquement dans votre navigateur, et les analyses invitées ne sont pas conservées.",
    welcome: "Bienvenue sur DZHire",
  },
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await langFromParams(params);
  return {
    title: C[lang].title,
    description: C[lang].description,
    alternates: alternates(lang, "/login"),
    robots: { index: false, follow: true },
  };
}

export default async function LoginPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ mode?: string }>;
}) {
  const lang = await langFromParams(params);
  const t = C[lang];
  const { mode } = await searchParams;
  return (
    <section className="container-page grid min-h-[calc(100dvh-4rem)] items-center gap-12 py-12 lg:grid-cols-2">
      <div className="hidden lg:block">
        <LogoMark size={52} />
        <h1 className="mt-6 text-4xl font-extrabold">{t.h1}</h1>
        <p className="mt-4 max-w-md text-lg text-muted">{t.lead}</p>
        <ul className="mt-8 space-y-3">
          {t.perks.map((p) => (
            <li key={p} className="flex items-center gap-3 text-ink">
              <CheckCircle2 className="h-5 w-5 text-fresh" /> {p}
            </li>
          ))}
        </ul>
        <p className="mt-8 max-w-md rounded-xl bg-fresh-50 p-4 text-sm text-muted">{t.guest}</p>
      </div>
      <div className="card mx-auto w-full max-w-md p-7 sm:p-9">
        <h1 className="mb-6 text-2xl font-extrabold lg:hidden">{t.welcome}</h1>
        <Suspense>
          <AuthForm initialMode={mode === "signup" ? "signup" : "signin"} />
        </Suspense>
      </div>
    </section>
  );
}
