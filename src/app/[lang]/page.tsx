import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  CalendarClock,
  Check,
  Download,
  FileSearch,
  FileText,
  GraduationCap,
  Lock,
  MapPin,
  PenLine,
  Search,
  Send,
  ShieldCheck,
  Video,
  Wand2,
} from "lucide-react";
import { HeroParticles } from "@/components/home/HeroParticles";
import { HeroVisual } from "@/components/home/HeroVisual";
import { Faq } from "@/components/home/Faq";
import { Flag } from "@/components/listings/Flag";
import { GulfJobCard } from "@/components/listings/GulfJobCard";
import { ScholarshipCard } from "@/components/listings/ScholarshipBoard";
import { gulfJobs, scholarships } from "@/lib/listings/read";
import { COUNTRIES, COUNTRY } from "@/lib/listings/types";
import { Counter, Reveal } from "@/components/ui/motion";
import { Tilt } from "@/components/ui/Tilt";
import { FAQS } from "@/lib/faqs";
import { SITE_TEXT, SLOGAN, SLOGAN_AR, TEMPLATE_FILES, site } from "@/lib/site";
import { alternates, cvLangOf, langFromParams, lp } from "@/i18n/config";
import type { Metadata } from "next";

const ICONS = {
  steps: [Search, PenLine, Send],
  services: [PenLine, FileSearch, Wand2],
  reasons: [BadgeCheck, ShieldCheck, MapPin, CalendarClock, FileText, Lock],
};
const SERVICE_HREFS = ["/cv-builder", "/ats-checker", "/cv-optimizer"];
const STAT_VALUES = [
  { to: 3, suffix: "" },
  { to: 2, suffix: "" },
  { to: 60, suffix: "" },
  { to: 100, suffix: "%" },
  { to: 200, suffix: "" }, // written by the owner as a freelancer, before the site
];

const C = {
  en: {
    eyebrow: "For Algerians in the Gulf and beyond",
    lead: "Jobs in the UAE, Qatar and Saudi Arabia, scholarships, and free tools to get your CV ready.",
    seeJobs: "See the jobs",
    seeGrants: "See the scholarships",
    buildCv: "No CV yet? Build one for free",
    badges: ["Official links to apply", "Requirements explained", "Free for candidates"],
    glance: "DZHire at a glance",
    stats: ["Gulf countries: UAE, Qatar and Saudi Arabia", "CV languages: English and French", "seconds of video to introduce yourself", "free for candidates", "CVs prepared"],
    latestTitle: "Latest jobs in the Gulf",
    latestAll: "All jobs",
    grantsTitle: "Scholarships closing soon",
    grantsAll: "All scholarships",
    jobsTitle: "Work or study abroad",
    seekers: {
      title: "You want to work in the Gulf",
      points: ["Jobs sorted by country: UAE, Qatar, Saudi Arabia", "The description and requirements of each job", "The official link to apply, and no middleman"],
      cta: "See the jobs",
    },
    students: {
      title: "You want to study abroad",
      points: ["What each scholarship covers", "Who can apply, and for which level", "The deadline and the days left"],
      cta: "See the scholarships",
    },
    howEyebrow: "How it works",
    howTitle: "From the ad to your application in three steps",
    steps: [
      { title: "Choose a job or a scholarship", text: "Compare countries, requirements and deadlines, all in one place." },
      { title: "Get your CV ready", text: "Write it in English or French, check its score and adapt it to the ad." },
      { title: "Apply on the official site", text: "Our link takes you to the employer's or institution's own page." },
    ],
    whyEyebrow: "Why DZHire?",
    whyTitle: "A clear and safer way to go abroad",
    whyLead: "Ads are scattered across dozens of sites, and some are scams. We bring them together, explain them and show you where they come from.",
    reasons: [
      { title: "Checked sources", text: "Each ad shows its official link and the date we last checked it." },
      { title: "No fees for a job", text: "We never charge for a job, a contract or a visa. Be wary of anyone who does." },
      { title: "Three Gulf countries", text: "The UAE, Qatar and Saudi Arabia, each with its own page." },
      { title: "Up-to-date deadlines", text: "See the days left at a glance. Closed ads leave the site on their own." },
      { title: "A CV ready for the Gulf", text: "Free tools to write, check and adapt your CV in English or French." },
      { title: "Your details stay yours", text: "You apply directly on the official site: we don't pass your CV to anyone." },
    ],
    video: {
      title: "Introduce yourself in a 60-second video",
      text: "Some companies also hire directly on DZHire. Record your video from your phone, add your CV, and apply to them in one click.",
      cta: "Record my video",
      companies: "You're hiring? Post a job",
    },
    toolsEyebrow: "Free CV tools",
    toolsTitle: "A better CV for a better application",
    toolsLead: "Many companies filter CVs with software before reading them. Check yours, improve it, then apply.",
    services: [
      { title: "Professional CV Builder", text: "Write your CV with a live preview, reorder sections and download it as Word or PDF.", cta: "Build my CV" },
      { title: "ATS Resume Checker", text: "Score your CV out of 100 across six ATS criteria and get a prioritized list of fixes.", cta: "Check my score" },
      { title: "AI CV Optimizer", text: "Paste a job description and get a tailored summary, keyword gaps and rewritten bullets.", cta: "Optimize my CV" },
    ],
    templateTitle: "Free ATS-friendly CV template",
    templateText: "An editable Microsoft Word (.docx) template with standard headings and guidance in every section. Anonymous and suitable for any profession.",
    templateCta: "Download Free ATS CV Template",
    templateOther: "French version (Modèle CV)",
    flagsTitle: "Explore by destination",
    flags: { jobs: "Jobs", grants: "Scholarships", eu: "European Union", soon: "soon" },
    faqTitle: "Frequently asked questions",
    faqLead: "Jobs, scholarships, your CV and your privacy: the essentials.",
    ctaTitle: "Ready for your next step?",
    ctaLead: "Find the job or the scholarship that fits you, and get your CV ready today.",
  },
  fr: {
    eyebrow: "Pour les Algériens du Golfe et d'ailleurs",
    lead: "Des emplois aux Émirats, au Qatar et en Arabie saoudite, des bourses d'études et des outils gratuits pour préparer votre CV.",
    seeJobs: "Voir les offres",
    seeGrants: "Voir les bourses",
    buildCv: "Pas encore de CV ? Créez-le gratuitement",
    badges: ["Liens officiels pour postuler", "Conditions expliquées", "Gratuit pour les candidats"],
    glance: "DZHire en bref",
    stats: ["pays du Golfe : Émirats, Qatar et Arabie saoudite", "langues de CV : français et anglais", "secondes de vidéo pour vous présenter", "gratuit pour les candidats", "CV réalisés"],
    latestTitle: "Dernières offres dans le Golfe",
    latestAll: "Toutes les offres",
    grantsTitle: "Bourses bientôt clôturées",
    grantsAll: "Toutes les bourses",
    jobsTitle: "Travailler ou étudier à l'étranger",
    seekers: {
      title: "Vous voulez travailler dans le Golfe",
      points: ["Des offres par pays : Émirats, Qatar, Arabie saoudite", "La description et les conditions de chaque poste", "Le lien officiel pour postuler, sans intermédiaire"],
      cta: "Voir les offres",
    },
    students: {
      title: "Vous voulez étudier à l'étranger",
      points: ["Ce que chaque bourse prend en charge", "Qui peut postuler, et pour quel niveau", "La date limite et les jours restants"],
      cta: "Voir les bourses",
    },
    howEyebrow: "Comment ça marche",
    howTitle: "De l'annonce à la candidature en trois étapes",
    steps: [
      { title: "Choisissez une offre ou une bourse", text: "Comparez les pays, les conditions et les dates limites au même endroit." },
      { title: "Préparez votre CV", text: "Rédigez-le en français ou en anglais, vérifiez sa note et adaptez-le à l'annonce." },
      { title: "Postulez sur le site officiel", text: "Notre lien vous mène à la page de l'employeur ou de l'établissement." },
    ],
    whyEyebrow: "Pourquoi DZHire ?",
    whyTitle: "Partir à l'étranger, plus clairement et plus sûrement",
    whyLead: "Les annonces sont dispersées sur des dizaines de sites, et certaines sont des arnaques. Nous les réunissons, nous les expliquons et nous montrons d'où elles viennent.",
    reasons: [
      { title: "Sources vérifiées", text: "Chaque annonce affiche son lien officiel et la date de notre dernière vérification." },
      { title: "Aucun frais pour un emploi", text: "Nous ne faisons jamais payer un emploi, un contrat ou un visa. Méfiez-vous de ceux qui le font." },
      { title: "Trois pays du Golfe", text: "Les Émirats, le Qatar et l'Arabie saoudite, chacun avec sa page." },
      { title: "Dates limites à jour", text: "Les jours restants en un coup d'œil. Les annonces closes disparaissent d'elles-mêmes." },
      { title: "Un CV prêt pour le Golfe", text: "Des outils gratuits pour rédiger, vérifier et adapter votre CV en français ou en anglais." },
      { title: "Vos données restent à vous", text: "Vous postulez directement sur le site officiel : nous ne transmettons votre CV à personne." },
    ],
    video: {
      title: "Présentez-vous dans une vidéo de 60 secondes",
      text: "Certaines entreprises recrutent aussi directement sur DZHire. Enregistrez votre vidéo avec votre téléphone, ajoutez votre CV et postulez en un clic.",
      cta: "Enregistrer ma vidéo",
      companies: "Vous recrutez ? Publiez une offre",
    },
    toolsEyebrow: "Outils CV gratuits",
    toolsTitle: "Un meilleur CV pour une meilleure candidature",
    toolsLead: "Beaucoup d'entreprises filtrent les CV avec un logiciel avant de les lire. Vérifiez le vôtre, améliorez-le, puis postulez.",
    services: [
      { title: "Créateur de CV professionnel", text: "Rédigez votre CV avec un aperçu en direct, réorganisez les rubriques et téléchargez-le en Word ou en PDF.", cta: "Créer mon CV" },
      { title: "Vérificateur de CV ATS", text: "Obtenez une note sur 100 selon six critères ATS et une liste de corrections classées par priorité.", cta: "Voir mon score" },
      { title: "Optimiseur de CV par IA", text: "Collez une offre d'emploi et obtenez un profil adapté, les mots-clés manquants et des réalisations reformulées.", cta: "Optimiser mon CV" },
    ],
    templateTitle: "Modèle de CV ATS gratuit",
    templateText: "Un modèle Microsoft Word (.docx) modifiable, avec des rubriques standard et des conseils dans chaque section. Anonyme et adapté à tous les métiers.",
    templateCta: "Télécharger le modèle de CV ATS gratuit",
    templateOther: "Version anglaise (English template)",
    flagsTitle: "Explorez par destination",
    flags: { jobs: "Emplois", grants: "Bourses", eu: "Union européenne", soon: "bientôt" },
    faqTitle: "Questions fréquentes",
    faqLead: "Emplois, bourses, votre CV et vos données : l'essentiel.",
    ctaTitle: "Prêt pour la prochaine étape ?",
    ctaLead: "Trouvez l'offre ou la bourse qui vous correspond et préparez votre CV dès aujourd'hui.",
  },
  ar: {
    eyebrow: "للجزائريين في الخليج وفي كل مكان",
    lead: "وظائف في الإمارات وقطر والسعودية، ومنح دراسية، وأدوات مجانية لتجهيز سيرتك الذاتية.",
    seeJobs: "تصفح الوظائف",
    seeGrants: "تصفح المنح الدراسية",
    buildCv: "ليست لديك سيرة ذاتية؟ أنشئها مجانًا",
    badges: ["روابط التقديم الرسمية", "شروط واضحة", "مجاني للمترشحين"],
    glance: "DZHire في أرقام",
    stats: ["دول خليجية: الإمارات وقطر والسعودية", "لغات السيرة الذاتية: الإنجليزية والفرنسية", "ثانية لتقدّم نفسك بالفيديو", "مجاني للمترشحين", "سيرة ذاتية تم إعدادها"],
    latestTitle: "أحدث الوظائف في الخليج",
    latestAll: "كل الوظائف",
    grantsTitle: "منح يقترب موعد إغلاقها",
    grantsAll: "كل المنح",
    jobsTitle: "اعمل أو ادرس في الخارج",
    seekers: {
      title: "تريد العمل في الخليج",
      points: ["وظائف مرتبة حسب البلد: الإمارات وقطر والسعودية", "وصف كل وظيفة وشروطها", "رابط التقديم الرسمي، من دون وسيط"],
      cta: "تصفح الوظائف",
    },
    students: {
      title: "تريد الدراسة في الخارج",
      points: ["ما الذي تغطيه كل منحة", "من يحق له التقديم، ولأي مستوى دراسي", "آخر أجل للتقديم والأيام المتبقية"],
      cta: "تصفح المنح",
    },
    howEyebrow: "كيف يعمل الموقع",
    howTitle: "من الإعلان إلى إرسال طلبك في ثلاث خطوات",
    steps: [
      { title: "اختر وظيفة أو منحة", text: "قارن بين البلدان والشروط والآجال في مكان واحد." },
      { title: "جهّز سيرتك الذاتية", text: "اكتبها بالإنجليزية أو الفرنسية، واعرف تقييمها، ثم طابقها مع الإعلان." },
      { title: "قدّم في الموقع الرسمي", text: "ينقلك الرابط مباشرة إلى صفحة الشركة أو المؤسسة." },
    ],
    whyEyebrow: "لماذا DZHire؟",
    whyTitle: "طريق أوضح وأكثر أمانًا إلى الخارج",
    whyLead: "الإعلانات موزعة على عشرات المواقع، وبعضها احتيالي. نجمعها لك ونشرحها، ونبيّن لك مصدر كل إعلان.",
    reasons: [
      { title: "مصادر متحقق منها", text: "تجد في كل إعلان رابطه الرسمي وتاريخ آخر مرة تحققنا منه." },
      { title: "لا رسوم مقابل الوظيفة", text: "لا نطلب أبدًا مالًا مقابل وظيفة أو عقد أو تأشيرة. واحذر ممن يطلب ذلك." },
      { title: "ثلاث دول خليجية", text: "الإمارات وقطر والسعودية، ولكل بلد صفحته الخاصة." },
      { title: "آجال محدّثة", text: "ترى الأيام المتبقية من أول نظرة، وتختفي الإعلانات المنتهية تلقائيًا." },
      { title: "سيرة ذاتية جاهزة للخليج", text: "أدوات مجانية لكتابة سيرتك وفحصها ومطابقتها مع الإعلان، بالإنجليزية أو الفرنسية." },
      { title: "بياناتك تبقى لك", text: "تقدّم طلبك مباشرة في الموقع الرسمي، ولا نرسل سيرتك إلى أي جهة." },
    ],
    video: {
      title: "قدّم نفسك في فيديو من 60 ثانية",
      text: "بعض الشركات توظف أيضًا مباشرة عبر DZHire. سجّل الفيديو من هاتفك، وأضف سيرتك الذاتية، ثم قدّم طلبك بنقرة واحدة.",
      cta: "سجّل الفيديو",
      companies: "تبحث عن موظفين؟ انشر وظيفة",
    },
    toolsEyebrow: "أدوات مجانية للسيرة الذاتية",
    toolsTitle: "سيرة ذاتية أقوى لفرصة أفضل",
    toolsLead: "تستعمل شركات كثيرة برامج تفرز السير الذاتية قبل أن يقرأها أحد. افحص سيرتك وحسّنها، ثم قدّم طلبك.",
    services: [
      { title: "إنشاء سيرة ذاتية احترافية", text: "اكتب سيرتك وشاهدها تتشكل أمامك، ورتّب أقسامها كما تريد، ثم حمّلها بصيغة Word أو PDF.", cta: "أنشئ سيرتي" },
      { title: "تقييم السيرة الذاتية", text: "احصل على نتيجة من 100 وفق ستة معايير تراعيها أنظمة الفرز (ATS)، مع قائمة تصحيحات مرتبة حسب الأهمية.", cta: "اعرف نتيجتي" },
      { title: "تحسين السيرة بالذكاء الاصطناعي", text: "الصق إعلان الوظيفة لتحصل على ملخص مناسب لها، والكلمات الناقصة في سيرتك، وصياغة أقوى لإنجازاتك.", cta: "حسّن سيرتي" },
    ],
    templateTitle: "نموذج سيرة ذاتية مجاني",
    templateText: "ملف Word قابل للتعديل، متوافق مع أنظمة الفرز (ATS)، بأقسام معروفة وإرشادات في كل قسم. يناسب كل المهن.",
    templateCta: "حمّل النموذج بالإنجليزية",
    templateOther: "النموذج بالفرنسية",
    flagsTitle: "اختر وجهتك",
    flags: { jobs: "وظائف", grants: "منح", eu: "الاتحاد الأوروبي", soon: "قريبًا" },
    faqTitle: "أسئلة شائعة",
    faqLead: "أهم ما تحتاج إلى معرفته عن الوظائف والمنح وسيرتك الذاتية وخصوصيتك.",
    ctaTitle: "مستعد لخطوتك التالية؟",
    ctaLead: "ابحث عن الوظيفة أو المنحة التي تناسبك، وجهّز سيرتك الذاتية اليوم.",
  },
};

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await langFromParams(params);
  return { title: { absolute: SITE_TEXT[lang].title }, alternates: alternates(lang, "/") };
}

/** The page is cached; new jobs appear on it within five minutes. */
export const revalidate = 300;

export default async function HomePage({ params }: Props) {
  const lang = await langFromParams(params);
  const [latest, grants] = await Promise.all([gulfJobs(undefined, 4), scholarships(2)]);
  const c = C[lang];
  const file = cvLangOf(lang);
  const other = file === "fr" ? "en" : "fr";
  const slogan = lang === "ar" ? SLOGAN_AR : SLOGAN;
  const steps = c.steps.map((x, i) => ({ ...x, icon: ICONS.steps[i] }));
  const services = c.services.map((x, i) => ({ ...x, icon: ICONS.services[i], href: lp(lang, SERVICE_HREFS[i]) }));
  const destinations = [
    ...COUNTRIES.map((k) => ({ code: k as string, name: COUNTRY[k][lang].name, jobs: `/jobs/${COUNTRY[k].slug}` as string | null })),
    { code: "eu", name: c.flags.eu, jobs: null },
  ];
  const reasons = c.reasons.map((x, i) => ({ ...x, icon: ICONS.reasons[i] }));
  const stats = STAT_VALUES.map((x, i) => ({ ...x, label: c.stats[i] }));
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS[lang].map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  const appJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: site.name,
    url: site.url,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description: SITE_TEXT[lang].description,
    inLanguage: lang,
  };

  return (
    <>
      {/* HERO */}
      <section className="relative isolate -mt-16 overflow-hidden pt-16">
        {/* Quiets the stars behind the text, so it stays easy to read. */}
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgb(4_19_15/0.72)_45%,transparent_75%)] lg:bg-[linear-gradient(to_right,rgb(4_19_15/0.78)_25%,transparent_56%)] lg:rtl:bg-[linear-gradient(to_left,rgb(4_19_15/0.78)_25%,transparent_56%)]" />
        <div className="container-page grid items-center gap-4 pb-12 pt-8 sm:gap-8 sm:pb-14 sm:pt-12 lg:grid-cols-[1fr_1.15fr] lg:gap-4 lg:pb-20 lg:pt-14">
          <div>
            <Reveal className="max-sm:hidden">
              <span className="eyebrow border-fresh/35 bg-fresh/10 text-[#dcebe2]">
                <Briefcase className="h-3.5 w-3.5" /> {c.eyebrow}
              </span>
            </Reveal>
            <Reveal delay={0.05}>
              <h1 lang={lang === "ar" ? "ar" : "en"} className="text-[2.4rem] sm:mt-6 font-extrabold leading-[1.05] text-white sm:text-6xl lg:text-[3.6rem]">
                {slogan.main} <span className="mt-3 block text-[1.7rem] font-medium leading-tight text-fresh sm:text-4xl">{slogan.sub}</span>
              </h1>
            </Reveal>
            <Reveal delay={0.12}>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#dcebe2]">
                {c.lead}
              </p>
            </Reveal>
            <Reveal delay={0.18}>
              <div className="mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row">
                <Link href={lp(lang, "/jobs")} className="btn h-13 bg-fresh px-7 text-base text-deep-900 hover:-translate-y-0.5 hover:bg-[#6cc79b]">
                  {c.seeJobs} <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href={lp(lang, "/scholarships")} className="btn h-13 border border-white/25 bg-white/5 px-7 text-base text-white hover:border-fresh hover:bg-white/10">
                  <GraduationCap className="h-4 w-4" /> {c.seeGrants}
                </Link>
              </div>
              <Link href={lp(lang, "/cv-builder")} className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#dcebe2] underline-offset-4 hover:text-white hover:underline">
                <PenLine className="h-4 w-4 text-gold" /> {c.buildCv}
              </Link>
            </Reveal>
            <Reveal delay={0.24}>
              <ul className="mt-5 hidden flex-wrap gap-x-6 gap-y-2 text-sm text-[#dcebe2]/85 sm:flex">
                {c.badges.map((t) => (
                  <li key={t} className="flex items-center gap-1.5">
                    <BadgeCheck className="h-4 w-4 text-fresh" /> {t}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
          <HeroParticles />
        </div>
      </section>

      {/* STATS */}
      <section aria-label={c.glance} className="border-y border-line bg-canvas/60">
        <div className="container-page grid grid-cols-2 gap-8 py-10 md:grid-cols-5 md:gap-6">
          {stats.map((s) => (
            <div key={s.label} className="text-center last:col-span-2 md:last:col-span-1">
              <div className="font-display text-3xl font-extrabold text-gold sm:text-4xl">
                <Counter to={s.to} suffix={s.suffix} />
              </div>
              <div className="mt-1 text-sm text-muted">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* LATEST JOBS: only when there are open ones */}
      {latest.length > 0 && (
        <section className="container-page pt-20" aria-labelledby="latest">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 id="latest" className="text-3xl font-extrabold sm:text-4xl">{c.latestTitle}</h2>
            <Link href={lp(lang, "/jobs")} className="btn-secondary">
              {c.latestAll} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {latest.map((j) => (
              <GulfJobCard key={j.id} job={j} lang={lang} />
            ))}
          </div>
        </section>
      )}

      {/* SCHOLARSHIPS: the closest deadlines */}
      {grants.length > 0 && (
        <section className="container-page pt-20" aria-labelledby="grants">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 id="grants" className="text-3xl font-extrabold sm:text-4xl">{c.grantsTitle}</h2>
            <Link href={lp(lang, "/scholarships")} className="btn-secondary">
              {c.grantsAll} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {grants.map((x) => (
              <ScholarshipCard key={x.id} item={x} lang={lang} />
            ))}
          </div>
        </section>
      )}

      {/* WORK OR STUDY */}
      <section className="container-page pt-24" aria-labelledby="jobs">
        <Reveal>
          <h2 id="jobs" className="text-3xl font-extrabold sm:text-4xl">{c.jobsTitle}</h2>
        </Reveal>
        <div className="mt-10 grid gap-6 lg:grid-cols-[1.25fr_1fr]">
          <Reveal>
            <Tilt max={4}>
              <div className="flex h-full flex-col rounded-[1.75rem] bg-gradient-to-br from-forest to-deep p-8 text-white shadow-lift sm:p-10">
                <Briefcase className="h-8 w-8 text-fresh" aria-hidden />
                <h3 className="mt-5 text-2xl font-extrabold text-white sm:text-3xl">{c.seekers.title}</h3>
                <ul className="mt-6 mb-8 space-y-3 text-white/90">
                  {c.seekers.points.map((x) => (
                    <li key={x} className="flex gap-3">
                      <Check className="mt-1 h-4 w-4 shrink-0 text-fresh" strokeWidth={3} aria-hidden /> {x}
                    </li>
                  ))}
                </ul>
                <Link href={lp(lang, "/jobs")} className="btn mt-auto self-start bg-white px-6 text-forest hover:bg-fresh-50">
                  {c.seekers.cta} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </Tilt>
          </Reveal>
          <Reveal delay={0.1}>
            <Tilt max={4}>
              <div className="flex h-full flex-col rounded-[1.75rem] border border-line bg-white p-8 shadow-soft sm:p-10">
                <GraduationCap className="h-8 w-8 text-forest" aria-hidden />
                <h3 className="mt-5 text-2xl font-extrabold sm:text-3xl">{c.students.title}</h3>
                <ul className="mt-6 mb-8 space-y-3 text-muted">
                  {c.students.points.map((x) => (
                    <li key={x} className="flex gap-3">
                      <Check className="mt-1 h-4 w-4 shrink-0 text-forest" strokeWidth={3} aria-hidden /> {x}
                    </li>
                  ))}
                </ul>
                <Link href={lp(lang, "/scholarships")} className="btn-primary mt-auto self-start px-6">
                  {c.students.cta} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </Tilt>
          </Reveal>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="container-page py-24" aria-labelledby="how">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">{c.howEyebrow}</span>
          <h2 id="how" className="mt-4 text-3xl font-extrabold sm:text-4xl">
            {c.howTitle}
          </h2>
        </Reveal>
        <div className="relative mt-14 grid gap-6 md:grid-cols-3">
          <div className="pointer-events-none absolute left-[16%] right-[16%] top-11 hidden h-px bg-gradient-to-r from-transparent via-fresh/60 to-transparent md:block" />
          {steps.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.1}>
              <div className="card group relative h-full p-7 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
                <div className="relative mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-forest to-deep text-white shadow-glow transition-transform duration-300 group-hover:scale-105">
                  <s.icon className="h-7 w-7" />
                  <span className="absolute -end-2 -top-2 grid h-6 w-6 place-items-center rounded-full border-2 border-white bg-fresh text-xs font-bold text-deep-900">
                    {i + 1}
                  </span>
                </div>
                <h3 className="mt-6 text-lg font-bold">{s.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{s.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* VIDEO */}
      <section className="container-page" aria-labelledby="video">
        <Reveal>
          <div className="flex flex-col gap-6 rounded-[1.75rem] border border-white/15 bg-white/5 p-7 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex max-w-2xl gap-5">
              <Video className="mt-1 h-8 w-8 shrink-0 text-gold" aria-hidden />
              <div>
                <h2 id="video" className="text-2xl font-extrabold">{c.video.title}</h2>
                <p className="mt-2 leading-relaxed text-muted">{c.video.text}</p>
              </div>
            </div>
            <div className="flex shrink-0 flex-col items-start gap-1 lg:items-center">
              <Link href={lp(lang, "/video-profile")} className="btn bg-fresh px-6 text-deep-900 hover:bg-[#6cc79b]">{c.video.cta}</Link>
              <Link href={lp(lang, "/employers")} className="inline-flex min-h-11 items-center text-sm font-semibold text-forest underline-offset-4 hover:underline">{c.video.companies}</Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* WHY */}
      <section className="container-page py-24" aria-labelledby="why">
        <Reveal className="max-w-2xl">
          <span className="eyebrow">{c.whyEyebrow}</span>
          <h2 id="why" className="mt-4 text-3xl font-extrabold sm:text-4xl">
            {c.whyTitle}
          </h2>
          <p className="mt-4 text-muted">
            {c.whyLead}
          </p>
        </Reveal>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {reasons.map((r, i) => (
            <Reveal key={r.title} delay={(i % 3) * 0.08}>
              <div className="card group h-full p-6 transition-all duration-300 hover:-translate-y-1 hover:border-fresh/40 hover:shadow-lift">
                <r.icon className="h-6 w-6 text-forest transition-transform duration-300 group-hover:scale-110" />
                <h3 className="mt-4 font-bold">{r.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{r.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* SERVICES */}
      <section className="border-y border-line bg-canvas/60 py-24" aria-labelledby="services">
        <div className="container-page">
          <div className="grid items-center gap-16 pb-10 lg:grid-cols-2">
          <Reveal>
            <span className="eyebrow">{c.toolsEyebrow}</span>
            <h2 id="services" className="mt-4 text-3xl font-extrabold sm:text-4xl">
              {c.toolsTitle}
            </h2>
            <p className="mt-4 text-muted">{c.toolsLead}</p>
          </Reveal>
          <HeroVisual />
          </div>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {services.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.1}>
                <Tilt>
                <Link
                  href={s.href}
                  className="group relative flex h-full flex-col overflow-hidden rounded-[1.25rem] border border-line bg-white p-8 transition-all duration-300 hover:border-fresh/50 hover:shadow-lift"
                >
                  <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-fresh/0 blur-2xl transition-all duration-500 group-hover:bg-fresh/25" />
                  <span className="grid h-13 w-13 place-items-center rounded-xl bg-white text-forest shadow-soft ring-1 ring-line transition-colors duration-300 group-hover:bg-forest group-hover:text-white">
                    <s.icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-6 text-xl font-bold">{s.title}</h3>
                  <p className="mt-3 flex-1 leading-relaxed text-muted">{s.text}</p>
                  <span className="mt-7 inline-flex items-center gap-1.5 text-sm font-semibold text-forest">
                    {s.cta}
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </Link>
                </Tilt>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.1}>
            <div className="mt-10 flex flex-col items-center justify-between gap-5 rounded-2xl border border-fresh/30 bg-fresh-50 p-6 sm:flex-row sm:p-8">
              <div className="flex items-center gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-forest text-white">
                  <FileText className="h-6 w-6" />
                </span>
                <div>
                  <h3 className="text-lg font-bold">{c.templateTitle}</h3>
                  <p className="text-sm text-muted">{c.templateText}</p>
                  <a href={TEMPLATE_FILES[other]} download hrefLang={other} className="mt-1 inline-block text-sm font-semibold text-forest underline-offset-2 hover:underline">
                    {c.templateOther}
                  </a>
                </div>
              </div>
              <a href={TEMPLATE_FILES[file]} download className="btn-primary shrink-0">
                <Download className="h-4 w-4" /> {c.templateCta}
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="container-page scroll-mt-24 py-24" aria-labelledby="faq-title">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr]">
          <Reveal>
            <span className="eyebrow">{lang === "ar" ? "لديك سؤال؟" : "FAQ"}</span>
            <h2 id="faq-title" className="mt-4 text-3xl font-extrabold sm:text-4xl">
              {c.faqTitle}
            </h2>
            <p className="mt-4 text-muted">{c.faqLead}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <Faq />
          </Reveal>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="container-page">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-forest via-deep to-deep-900 px-6 py-16 text-center text-white shadow-lift sm:px-16 sm:py-20">
            <div className="bg-grid pointer-events-none absolute inset-0 opacity-40 invert" />
            <div className="pointer-events-none absolute -bottom-24 left-1/2 h-64 w-[600px] -translate-x-1/2 rounded-full bg-fresh/30 blur-3xl" />
            <h2 className="relative mx-auto max-w-2xl text-3xl font-extrabold text-white sm:text-5xl">
              {c.ctaTitle}
            </h2>
            <p className="relative mx-auto mt-5 max-w-xl text-lg text-white/75">
              {c.ctaLead}
            </p>
            <div className="relative mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href={lp(lang, "/jobs")} className="btn h-13 bg-white px-7 text-base text-forest hover:-translate-y-0.5 hover:bg-fresh-50">
                {c.seeJobs} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href={lp(lang, "/scholarships")} className="btn h-13 border border-white/25 px-7 text-base text-white hover:bg-white/10">
                {c.seeGrants}
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* DESTINATIONS */}
      <section className="container-page pt-20" aria-labelledby="destinations">
        <h2 id="destinations" className="text-center text-2xl font-extrabold sm:text-3xl">{c.flagsTitle}</h2>
        <ul className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {destinations.map((d) => (
            <li key={d.code}>
              <div className="flex h-full flex-col items-center rounded-2xl border border-white/15 bg-white/5 px-2 pt-6 pb-3 text-center">
                <Flag code={d.code} className="h-12 sm:h-14" />
                <h3 className="mt-3 mb-auto text-base font-bold">{d.name}</h3>
                <p className="mt-1 flex flex-col items-center justify-center text-sm sm:flex-row">
                  {d.jobs ? (
                    <Link href={lp(lang, d.jobs)} aria-label={`${c.flags.jobs}: ${d.name}`} className="inline-flex min-h-11 items-center px-2 font-semibold text-forest underline-offset-4 hover:underline">{c.flags.jobs}</Link>
                  ) : (
                    <span className="inline-flex min-h-11 items-center px-2 text-muted">{c.flags.jobs} ({c.flags.soon})</span>
                  )}
                  <span aria-hidden className="hidden text-muted sm:inline">/</span>
                  <Link href={lp(lang, `/scholarships?country=${d.code}`)} aria-label={`${c.flags.grants}: ${d.name}`} className="inline-flex min-h-11 items-center px-2 font-semibold text-forest underline-offset-4 hover:underline">{c.flags.grants}</Link>
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appJsonLd) }} />
    </>
  );
}
