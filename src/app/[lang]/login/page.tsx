import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckCircle2 } from "lucide-react";
import { AuthForm } from "@/components/auth/AuthForm";
import { LogoMark } from "@/components/brand/Logo";
import { alternates, langFromParams } from "@/i18n/config";

const C = {
  en: {
    title: "Log in or Sign up",
    description: "Log in to DZHire to apply for jobs, follow your applications, post jobs and save your CVs.",
    h1: "Apply, hire and follow every application.",
    lead: "One free account for candidates and companies.",
    perks: ["Apply with your video and CV", "Follow the answer to each application", "Post jobs and receive applications", "Save your CVs and delete your account anytime"],
    guest: "No account? You can still see the jobs and use the CV tools as a guest. Guest CVs are saved only in your browser, and guest analyses aren't kept.",
    welcome: "Welcome to DZHire",
  },
  fr: {
    title: "Connexion ou inscription",
    description: "Connectez-vous à DZHire pour postuler, suivre vos candidatures, publier des offres et enregistrer vos CV.",
    h1: "Postulez, recrutez et suivez chaque candidature.",
    lead: "Un seul compte gratuit pour les candidats et les entreprises.",
    perks: [
      "Postulez avec votre vidéo et votre CV",
      "Suivez la réponse à chaque candidature",
      "Publiez des offres et recevez des candidatures",
      "Enregistrez vos CV et supprimez votre compte à tout moment",
    ],
    guest:
      "Pas de compte ? Vous pouvez voir les offres et utiliser les outils CV en mode invité. Les CV invités sont enregistrés uniquement dans votre navigateur, et les analyses invitées ne sont pas conservées.",
    welcome: "Bienvenue sur DZHire",
  },
  ar: {
    title: "تسجيل الدخول أو إنشاء حساب",
    description: "ادخل إلى DZHire لتقدّم طلباتك وتتابعها، وتنشر الوظائف، وتحفظ سيرك الذاتية.",
    h1: "قدّم طلباتك، أو وظّف، وتابع كل شيء في مكان واحد.",
    lead: "حساب مجاني واحد للمترشحين والشركات.",
    perks: ["قدّم طلبك بالفيديو والسيرة الذاتية", "تابع الرد على كل طلب", "انشر الوظائف واستقبل الطلبات", "احفظ سيرك الذاتية، واحذف حسابك متى شئت"],
    guest: "ليس لديك حساب؟ يمكنك تصفح الوظائف واستعمال أدوات السيرة الذاتية من دونه. تُحفظ سيرتك عندئذ في متصفحك فقط، ولا نحتفظ بنتائج التحليل.",
    welcome: "مرحبًا بك في DZHire",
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
