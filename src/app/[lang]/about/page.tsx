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
      "DZHire helps Algerians find jobs in the UAE, Qatar and Saudi Arabia, scholarships, and get their CV ready for free.",
    eyebrow: "About DZHire",
    titleA: "From Algeria ",
    titleB: "to the world",
    description: "DZHire helps Algerians, at home and abroad, find a job in the Gulf or a scholarship, and prepare a strong application.",
    story: [
      "Too many qualified candidates are filtered out before a recruiter ever reads their CV — because of an unreadable layout, a missing section, or simply not using the words the job description asks for.",
      "DZHire was created to close that gap. We gather job ads from the UAE, Qatar and Saudi Arabia, and scholarships open to Algerians, with their requirements, their deadlines and the official link to apply. Free tools help you write your CV, check it and adapt it to each ad, while keeping every fact true.",
      "We are not an employer or a recruitment agency, and we never charge for a job, a contract or a visa. Companies can also register on DZHire and receive applications with a CV and a 60-second video.",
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
      "DZHire aide les Algériens à trouver un emploi aux Émirats, au Qatar ou en Arabie saoudite, une bourse d'études, et à préparer leur CV gratuitement.",
    eyebrow: "À propos de DZHire",
    titleA: "De l'Algérie ",
    titleB: "vers le monde",
    description: "DZHire aide les Algériens, au pays et à l'étranger, à trouver un emploi dans le Golfe ou une bourse et à préparer une bonne candidature.",
    story: [
      "Trop de candidats qualifiés sont écartés avant même qu'un recruteur lise leur CV — à cause d'une mise en page illisible, d'une rubrique manquante ou simplement parce qu'ils n'utilisent pas les mots demandés dans l'offre d'emploi.",
      "DZHire a été créé pour combler cet écart. Nous réunissons des offres d'emploi aux Émirats, au Qatar et en Arabie saoudite, et des bourses ouvertes aux Algériens, avec leurs conditions, leurs dates limites et le lien officiel pour postuler. Des outils gratuits vous aident à rédiger votre CV, à le vérifier et à l'adapter à chaque annonce, en gardant chaque information fidèle à votre parcours.",
      "Nous ne sommes ni un employeur ni une agence de recrutement, et nous ne faisons jamais payer un emploi, un contrat ou un visa. Les entreprises peuvent aussi s'inscrire sur DZHire et recevoir des candidatures avec un CV et une vidéo de 60 secondes.",
    ],
    values: [
      { title: "Clarté", text: "Nous vous montrons exactement comment votre CV est évalué, avec des critères transparents plutôt que des notes opaques." },
      { title: "Honnêteté", text: "Notre IA améliore la présentation de votre expérience réelle. Elle n'invente jamais de postes, de compétences ou de réalisations." },
      { title: "Accessibilité", text: "Les outils essentiels sont gratuits, fonctionnent sur tout téléphone et prennent en charge les CV en français et en anglais." },
      { title: "Qualité", text: "Des exports clairs et compatibles ATS, en vrais formats Word et PDF, que les recruteurs peuvent ouvrir partout." },
    ],
    cta: "Voir les offres",
  },
  ar: {
    metaTitle: "من نحن",
    metaDescription: "يساعد DZHire الجزائريين على إيجاد وظائف في الإمارات وقطر والسعودية ومنح دراسية، وعلى تجهيز سيرهم الذاتية مجانًا.",
    eyebrow: "عن DZHire",
    titleA: "من الجزائر ",
    titleB: "إلى العالم",
    description: "يساعد DZHire الجزائريين، داخل الوطن وخارجه، على إيجاد وظيفة في الخليج أو منحة دراسية، وعلى إعداد ملف ترشح قوي.",
    story: [
      "يُستبعد مترشحون أكفاء كثيرون قبل أن يقرأ أحد سيرتهم الذاتية، بسبب تنسيق يصعب على البرامج قراءته، أو قسم ناقص، أو لمجرد أنهم لم يستعملوا الكلمات الواردة في إعلان الوظيفة.",
      "أنشأنا DZHire لنسدّ هذه الفجوة. نجمع إعلانات التوظيف من الإمارات وقطر والسعودية، والمنح المفتوحة للجزائريين، ونعرض شروطها وآجالها ورابط التقديم الرسمي. ونوفر أدوات مجانية تساعدك على كتابة سيرتك وفحصها ومطابقتها مع كل إعلان، مع الحفاظ على صحة كل معلومة فيها.",
      "لسنا أصحاب عمل ولا وكالة توظيف، ولا نطلب أبدًا مالًا مقابل وظيفة أو عقد أو تأشيرة. ويمكن للشركات أيضًا أن تسجل في DZHire وتستقبل طلبات مرفقة بسيرة ذاتية وفيديو من 60 ثانية.",
    ],
    values: [
      { title: "الوضوح", text: "نبيّن لك كيف تُقيَّم سيرتك بالضبط، بمعايير معلنة لا بأرقام غامضة." },
      { title: "الأمانة", text: "يحسّن الذكاء الاصطناعي طريقة عرض خبرتك الحقيقية، ولا يختلق وظائف أو مهارات أو إنجازات." },
      { title: "سهولة الوصول", text: "الأدوات الأساسية مجانية، وتعمل على أي هاتف، وتدعم السير الذاتية بالإنجليزية والفرنسية." },
      { title: "الجودة", text: "ملفات Word وPDF نظيفة ومتوافقة مع أنظمة الفرز، يفتحها مسؤولو التوظيف بسهولة." },
    ],
    cta: "تصفح الوظائف",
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
