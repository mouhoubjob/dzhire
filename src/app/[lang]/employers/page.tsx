import type { Metadata } from "next";
import { Building2, Megaphone, PlayCircle, ShieldCheck } from "lucide-react";
import { EmployerSignup } from "@/components/talent/EmployerSignup";
import { PageHero } from "@/components/ui/PageHero";
import { alternates, langFromParams, lp } from "@/i18n/config";

type Props = { params: Promise<{ lang: string }> };

const META = {
  en: {
    title: "For Employers — Meet Candidates Through 60-Second Videos",
    description:
      "Hire faster in Algeria: post a job and receive applications with a 60-second video and a CV. Verified companies only.",
    og: "Hire with video profiles | DZHire for employers",
  },
  fr: {
    title: "Recruteurs — Découvrez les candidats en vidéo de 60 secondes",
    description:
      "Recrutez plus vite en Algérie : publiez une offre et recevez des candidatures avec une vidéo de 60 secondes et un CV. Entreprises vérifiées uniquement.",
    og: "Recrutez avec les profils vidéo | DZHire recruteurs",
  },
  ar: {
    title: "للشركات: تعرّف على المترشحين في فيديو من 60 ثانية",
    description: "انشر وظيفتك في الجزائر واستقبل طلبات مرفقة بفيديو من 60 ثانية وسيرة ذاتية. الخدمة للشركات التي تحققنا منها فقط.",
    og: "وظّف عبر الفيديو | DZHire للشركات",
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
    { icon: ShieldCheck, title: "We verify it", text: "DZHire checks every company before it can post jobs — usually within 1–2 working days." },
    { icon: Megaphone, title: "Post your job", text: "Title, wilaya, contract and description: your job is online right away." },
    { icon: PlayCircle, title: "Receive applications", text: "Watch the video, open the CV and call the candidate. Only you see your applications." },
  ],
  fr: [
    { icon: Building2, title: "Inscrivez votre entreprise", text: "Indiquez le nom de l'entreprise et son numéro de registre du commerce (RC) ou NIF." },
    { icon: ShieldCheck, title: "Nous la vérifions", text: "DZHire vérifie chaque entreprise avant qu'elle publie des offres — en général sous 1 à 2 jours ouvrables." },
    { icon: Megaphone, title: "Publiez votre offre", text: "Intitulé, wilaya, contrat et description : votre offre est en ligne immédiatement." },
    { icon: PlayCircle, title: "Recevez les candidatures", text: "Regardez la vidéo, ouvrez le CV et appelez le candidat. Vous seul voyez vos candidatures." },
  ],
  ar: [
    { icon: Building2, title: "سجّل شركتك", text: "أضف اسم الشركة ورقم السجل التجاري (RC) أو NIF." },
    { icon: ShieldCheck, title: "نتحقق منها", text: "نتحقق من كل شركة قبل أن تنشر وظائفها، وذلك عادةً خلال يوم أو يومي عمل." },
    { icon: Megaphone, title: "انشر وظيفتك", text: "اكتب اسم الوظيفة والولاية ونوع العقد والوصف، فتظهر على الموقع فورًا." },
    { icon: PlayCircle, title: "استقبل الطلبات", text: "شاهد الفيديو، وافتح السيرة الذاتية، واتصل بالمترشح. لا يرى طلباتك أحد غيرك." },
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
            <Building2 className="h-3.5 w-3.5" /> {lang === "ar" ? "للشركات" : fr ? "Pour les recruteurs" : "For employers"}
          </>
        }
        title={
          lang === "ar" ? (<>تعرّف على المترشح <span className="text-gradient">قبل المقابلة</span></>) : fr ? (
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
          lang === "ar" ? "في 60 ثانية ترى كيف يقدّم المترشح نفسه وكيف يتواصل وما اللغات التي يتكلمها. مقابلات أقل بلا فائدة، وتوظيف أسرع." : fr
            ? "En 60 secondes, jugez la présentation, la communication et les langues d'un candidat. Moins d'entretiens inutiles, des recrutements plus rapides."
            : "In 60 seconds, see how a candidate presents, communicates and which languages they speak. Fewer wasted interviews, faster hiring."
        }
      />

      <section className="container-page" aria-label={lang === "ar" ? "كيف تعمل الخدمة" : fr ? "Comment ça marche" : "How it works"}>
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

      <section id="register" className="container-page mt-14 scroll-mt-24" aria-label={lang === "ar" ? "تسجيل الشركة" : fr ? "Inscription entreprise" : "Company registration"}>
        <EmployerSignup />
      </section>
    </>
  );
}
