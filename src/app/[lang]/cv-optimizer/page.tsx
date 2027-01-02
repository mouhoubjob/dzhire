import type { Metadata } from "next";
import { Wand2 } from "lucide-react";
import { CvOptimizer } from "@/components/tools/CvOptimizer";
import { PageHero, SeoBlock } from "@/components/ui/PageHero";
import { alternates, langFromParams, lp } from "@/i18n/config";

type Props = { params: Promise<{ lang: string }> };

const META = {
  en: {
    title: "AI CV Optimizer — Match Your CV to Any Job Description",
    description:
      "Upload your CV, paste a job description and let DZHire AI tailor your resume: job match score, missing keywords, a rewritten summary and stronger bullet points. Download as Word or PDF.",
    og: "AI CV Optimizer | DZHire",
  },
  fr: {
    title: "Optimiseur de CV par IA — Adaptez votre CV à chaque offre d'emploi",
    description:
      "Importez votre CV, collez une offre d'emploi et laissez l'IA de DZHire adapter votre candidature : score de correspondance, mots-clés manquants, profil reformulé et réalisations renforcées. Téléchargement en Word ou PDF.",
    og: "Optimiseur de CV par IA | DZHire",
  },
  ar: {
    title: "تحسين السيرة الذاتية بالذكاء الاصطناعي حسب الوظيفة",
    description: "ارفع سيرتك الذاتية والصق إعلان الوظيفة، لتعرف مدى ملاءمتك لها والكلمات الناقصة، وتحصل على ملخص وإنجازات بصياغة أقوى، ثم حمّلها بصيغة Word أو PDF.",
    og: "تحسين السيرة الذاتية بالذكاء الاصطناعي | DZHire",
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await langFromParams(params);
  const m = META[lang];
  return {
    title: m.title,
    description: m.description,
    alternates: alternates(lang, "/cv-optimizer"),
    openGraph: { url: lp(lang, "/cv-optimizer"), title: m.og },
  };
}

export default async function CvOptimizerPage({ params }: Props) {
  const lang = await langFromParams(params);
  const fr = lang === "fr";
  return (
    <>
      <PageHero
        eyebrow={
          <>
            <Wand2 className="h-3.5 w-3.5" /> {lang === "ar" ? "تحسين السيرة بالذكاء الاصطناعي" : fr ? "Optimiseur de CV par IA" : "AI CV Optimizer"}
          </>
        }
        title={
          lang === "ar" ? (<>طابق سيرتك الذاتية <span className="text-gradient">مع كل وظيفة</span></>) : fr ? (
            <>
              Adaptez votre CV <span className="text-gradient">au poste visé.</span>
            </>
          ) : (
            <>
              Make Your CV <span className="text-gradient">Match the Job.</span>
            </>
          )
        }
        description={
          lang === "ar" ? "ارفع سيرتك والصق إعلان الوظيفة، ليطابقها الذكاء الاصطناعي مع الوظيفة التي تريدها." : fr
            ? "Importez votre CV, collez l'offre d'emploi et laissez l'IA de DZHire adapter votre CV au poste."
            : "Upload your CV, paste the job description, and let DZHire AI tailor your resume to the position."
        }
      />
      <section className="container-page" aria-label={lang === "ar" ? "أداة تحسين السيرة الذاتية" : fr ? "Optimiseur de CV" : "CV optimizer"}>
        <CvOptimizer />
      </section>

      {lang === "ar" ? (
        <SeoBlock title="كيف نقارن سيرتك بإعلان الوظيفة؟">
          <p>
            يقارن مسؤولو التوظيف وأنظمة الفرز سيرتك بإعلان الوظيفة. يستخرج DZHire أهم المهارات والأدوات والمؤهلات من الإعلان، ويتحقق مما هو موجود منها
            في سيرتك، ثم يبيّن لك ما ينقصها أو لا يظهر فيها بوضوح.
          </p>
          <h3>ما الذي يغيّره الذكاء الاصطناعي؟</h3>
          <ul>
            <li>يكتب ملخصًا مهنيًا موجهًا إلى الوظيفة المطلوبة.</li>
            <li>يعيد صياغة إنجازاتك بأفعال قوية وبكلمات الإعلان، متى كانت تصف عملك بصدق.</li>
            <li>يقدّم مهاراتك وإنجازاتك الأنسب للوظيفة.</li>
            <li>يسلّمك سيرة واضحة ومتوافقة مع أنظمة الفرز، تحمّلها بصيغة Word أو PDF أو تواصل تعديلها هنا.</li>
          </ul>
          <h3>وما الذي لا يفعله أبدًا؟</h3>
          <p>
            لا يختلق DZHire شركات أو وظائف أو تواريخ أو شهادات أو إنجازات أو مهارات. وإذا طلب الإعلان شيئًا لا يظهر في سيرتك، نبيّنه لك لتقرر بنفسك، ولا
            نضيفه من دون علمك.
          </p>
        </SeoBlock>
      ) : fr ? (
        <SeoBlock title="Comment fonctionne la correspondance entre CV et offre d'emploi">
          <p>
            Les recruteurs et les logiciels ATS comparent votre CV à l&apos;offre d&apos;emploi. DZHire extrait les compétences, outils et
            qualifications les plus importants de l&apos;offre, vérifie lesquels figurent déjà dans votre CV et met en évidence ce qui manque ou est
            sous-représenté.
          </p>
          <h3>Ce que l&apos;optimiseur par IA modifie</h3>
          <ul>
            <li>Un profil professionnel orienté vers le poste visé.</li>
            <li>
              Des réalisations reformulées avec des verbes d&apos;action forts et le vocabulaire de l&apos;offre — lorsqu&apos;il décrit fidèlement
              votre travail.
            </li>
            <li>Vos compétences et réalisations les plus pertinentes placées en premier.</li>
            <li>Une structure claire et compatible ATS, à télécharger en Word ou PDF, ou à continuer de modifier en ligne.</li>
          </ul>
          <h3>Ce qu&apos;il ne fait jamais</h3>
          <p>
            DZHire n&apos;invente jamais d&apos;employeurs, d&apos;intitulés de poste, de dates, de diplômes, de certifications, de réalisations ou de
            compétences. Si l&apos;offre demande quelque chose que votre CV ne montre pas, c&apos;est signalé comme compétence manquante pour que vous
            décidiez quoi faire — sans l&apos;ajouter en silence.
          </p>
        </SeoBlock>
      ) : (
        <SeoBlock title="How job description CV matching works">
          <p>
            Recruiters and applicant tracking systems compare your CV with the job posting. DZHire extracts the most important skills, tools and
            qualifications from the job description, checks which ones your CV already shows, and highlights what is missing or underrepresented.
          </p>
          <h3>What the AI optimizer changes</h3>
          <ul>
            <li>A professional summary aimed at the specific role.</li>
            <li>Experience bullets rewritten with strong action verbs and the job&apos;s own terminology — when it truthfully describes your work.</li>
            <li>Your most relevant skills and achievements moved to the top.</li>
            <li>A clean, ATS-friendly structure you can download as Word or PDF, or keep editing online.</li>
          </ul>
          <h3>What it never does</h3>
          <p>
            DZHire never invents employers, job titles, dates, degrees, certifications, achievements or skills. If the job asks for something your CV
            doesn&apos;t show, it is flagged as a missing skill so you can decide what to do — not silently added.
          </p>
        </SeoBlock>
      )}
    </>
  );
}
