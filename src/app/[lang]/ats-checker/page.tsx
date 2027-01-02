import type { Metadata } from "next";
import { ScanSearch } from "lucide-react";
import { AtsChecker } from "@/components/tools/AtsChecker";
import { PageHero, SeoBlock } from "@/components/ui/PageHero";
import { alternates, langFromParams, lp } from "@/i18n/config";

type Props = { params: Promise<{ lang: string }> };

const META = {
  en: {
    title: "Free ATS CV Checker — Get Your ATS Resume Score",
    description:
      "Upload your CV (PDF or DOCX) and get a free ATS resume score out of 100, with a breakdown of structure, formatting, keywords, summary and experience plus clear recommendations.",
    og: "Free ATS CV Checker | DZHire",
  },
  fr: {
    title: "Vérificateur de CV ATS gratuit — Obtenez votre score ATS",
    description:
      "Importez votre CV (PDF ou DOCX) et obtenez gratuitement un score ATS sur 100, avec le détail de la structure, de la mise en forme, des mots-clés, du profil et de l'expérience, plus des recommandations claires.",
    og: "Vérificateur de CV ATS gratuit | DZHire",
  },
  ar: {
    title: "تقييم السيرة الذاتية مجانًا وفق معايير ATS",
    description: "ارفع سيرتك الذاتية بصيغة PDF أو DOCX، واحصل مجانًا على نتيجة من 100 مع تفاصيل الترتيب والتنسيق والكلمات المفتاحية والخبرة، وتوصيات واضحة.",
    og: "تقييم السيرة الذاتية مجانًا | DZHire",
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await langFromParams(params);
  const m = META[lang];
  return {
    title: m.title,
    description: m.description,
    alternates: alternates(lang, "/ats-checker"),
    openGraph: { url: lp(lang, "/ats-checker"), title: m.og },
  };
}

const C = {
  en: {
    eyebrow: "Free ATS Resume Checker",
    titleA: "How Strong Is ",
    titleB: "Your CV?",
    description: "Upload your resume and let DZHire AI analyze its structure, content, readability, and ATS compatibility.",
    section: "ATS checker",
    methodTitle: "How the DZHire ATS score is calculated",
    methodLead:
      "Your score comes from real checks on the text of your CV — never from random numbers. Each of six categories is scored from 0 to 100, then weighted into your total.",
    methodology: [
      { name: "Experience Quality", w: 25, d: "Number of achievement bullets, share with measurable results, share starting with action verbs, and dates for each role." },
      { name: "Skills and Keywords", w: 20, d: "A dedicated skills list, recognised industry skills and tools, and — when you add a job description — the share of its key terms found in your CV." },
      { name: "CV Structure", w: 20, d: "Standard section headings (Summary, Experience, Education, Skills) plus complete contact details: email, phone, LinkedIn and location." },
      { name: "Formatting", w: 15, d: "Length, clean machine-readable text, short paragraphs, readable sentences, no table-like columns and consistent dates." },
      { name: "Professional Summary", w: 10, d: "Presence, length (40–80 words is ideal), years of experience, a measurable achievement and a concise voice." },
      { name: "Content Quality", w: 10, d: "Avoids generic phrases and repeated verbs, keeps a professional tone and includes education and certifications." },
    ],
    methodNote:
      "The score is a DZHire compatibility assessment, not a guaranteed score from any specific ATS software. When AI is enabled, it adds written feedback and rewrite suggestions but does not change the calculated score.",
    seoTitle: "What is an ATS resume score?",
    seoText:
      "An ATS resume score estimates how easily applicant tracking software can read your CV and how well it presents the information recruiters look for. A high score means clear headings, complete contact details, quantified achievements and the right keywords for your target role.",
    tipsTitle: "How to improve your ATS score",
    tips: [
      "Use standard headings like “Work Experience”, “Education” and “Skills”.",
      "Start every bullet with an action verb and add a number that proves the result.",
      "Mirror the exact keywords from the job description where they are true for you.",
      "Avoid images, text boxes, tables and multi-column layouts.",
      "Export as a text-based PDF or Word document — not a scanned image.",
    ],
  },
  fr: {
    eyebrow: "Vérificateur de CV ATS gratuit",
    titleA: "Votre CV est-il ",
    titleB: "assez solide ?",
    description: "Importez votre CV et laissez l'IA de DZHire analyser sa structure, son contenu, sa lisibilité et sa compatibilité ATS.",
    section: "Vérificateur ATS",
    methodTitle: "Comment le score ATS de DZHire est calculé",
    methodLead:
      "Votre score provient de vérifications réelles du texte de votre CV — jamais de chiffres aléatoires. Chacune des six catégories est notée de 0 à 100, puis pondérée dans votre score total.",
    methodology: [
      { name: "Qualité de l'expérience", w: 25, d: "Nombre de réalisations, part de résultats chiffrés, part commençant par un verbe d'action, et dates pour chaque poste." },
      { name: "Compétences et mots-clés", w: 20, d: "Une liste de compétences dédiée, des compétences et outils reconnus du secteur et — si vous ajoutez une offre d'emploi — la part de ses mots-clés présents dans votre CV." },
      { name: "Structure du CV", w: 20, d: "Des rubriques standard (Profil, Expérience, Formation, Compétences) et des coordonnées complètes : e-mail, téléphone, LinkedIn et localisation." },
      { name: "Mise en forme", w: 15, d: "Longueur, texte propre et lisible par une machine, paragraphes courts, phrases lisibles, pas de colonnes de type tableau et des dates cohérentes." },
      { name: "Profil professionnel", w: 10, d: "Présence, longueur (40 à 80 mots idéalement), années d'expérience, une réalisation chiffrée et un style concis." },
      { name: "Qualité du contenu", w: 10, d: "Évite les formules génériques et les verbes répétés, garde un ton professionnel et inclut la formation et les certifications." },
    ],
    methodNote:
      "Ce score est une évaluation de compatibilité DZHire, et non le score garanti d'un logiciel ATS particulier. Lorsque l'IA est activée, elle ajoute des commentaires et des suggestions de reformulation, sans modifier le score calculé.",
    seoTitle: "Qu'est-ce qu'un score ATS de CV ?",
    seoText:
      "Un score ATS estime la facilité avec laquelle un logiciel de suivi des candidatures peut lire votre CV et la qualité de présentation des informations recherchées par les recruteurs. Un score élevé signifie des rubriques claires, des coordonnées complètes, des réalisations chiffrées et les bons mots-clés pour le poste visé.",
    tipsTitle: "Comment améliorer votre score ATS",
    tips: [
      "Utilisez des rubriques standard comme « Expérience professionnelle », « Formation » et « Compétences ».",
      "Commencez chaque réalisation par un verbe d'action et ajoutez un chiffre qui prouve le résultat.",
      "Reprenez les mots-clés exacts de l'offre d'emploi lorsqu'ils correspondent à votre parcours.",
      "Évitez les images, zones de texte, tableaux et mises en page sur plusieurs colonnes.",
      "Exportez en PDF texte ou en document Word — pas en image scannée.",
    ],
  },
  ar: {
    eyebrow: "تقييم مجاني للسيرة الذاتية",
    titleA: "ما مدى قوة ",
    titleB: "سيرتك الذاتية؟",
    description: "ارفع سيرتك الذاتية ليحلل DZHire ترتيبها ومحتواها وسهولة قراءتها وتوافقها مع أنظمة الفرز (ATS).",
    section: "أداة تقييم السيرة الذاتية",
    methodTitle: "كيف نحسب نتيجة سيرتك؟",
    methodLead: "تعتمد نتيجتك على فحوص حقيقية لنص سيرتك، لا على أرقام عشوائية. نقيّم كل محور من المحاور الستة من 0 إلى 100، ثم نحسب النتيجة النهائية حسب وزن كل محور.",
    methodology: [
      { name: "جودة عرض الخبرة", w: 25, d: "عدد الإنجازات، ونسبة ما يتضمن منها نتائج بالأرقام، ونسبة ما يبدأ بفعل قوي، وتواريخ كل وظيفة." },
      { name: "المهارات والكلمات المفتاحية", w: 20, d: "قائمة مستقلة للمهارات، ومهارات وأدوات معروفة في المجال، ونسبة كلمات الإعلان الموجودة في سيرتك إذا أضفت إعلان وظيفة." },
      { name: "ترتيب السيرة", w: 20, d: "عناوين أقسام معروفة (الملخص والخبرة والدراسة والمهارات) ومعلومات اتصال كاملة: البريد والهاتف وLinkedIn ومكان الإقامة." },
      { name: "التنسيق", w: 15, d: "طول السيرة، ونص نظيف تقرؤه البرامج، وفقرات قصيرة، وجمل واضحة، وتواريخ موحدة، من دون أعمدة تشبه الجداول." },
      { name: "الملخص المهني", w: 10, d: "وجود ملخص، وطوله (الأفضل بين 40 و80 كلمة)، وسنوات الخبرة، وإنجاز بالأرقام، وأسلوب موجز." },
      { name: "جودة المحتوى", w: 10, d: "خلوّه من العبارات العامة والأفعال المكررة، وأسلوبه المهني، وذكر الدراسة والشهادات المهنية." },
    ],
    methodNote: "هذه النتيجة تقييم من DZHire لتوافق سيرتك، وليست نتيجة مضمونة في برنامج فرز محدد. وعندما يكون الذكاء الاصطناعي مفعّلًا، يضيف ملاحظات واقتراحات للصياغة من دون أن يغيّر النتيجة المحسوبة.",
    seoTitle: "ما معنى تقييم ATS للسيرة الذاتية؟",
    seoText: "تستعمل شركات كثيرة أنظمة لفرز السير الذاتية تُعرف باسم ATS. ويقدّر هذا التقييم مدى سهولة قراءة هذه الأنظمة لسيرتك، ومدى وضوح المعلومات التي يبحث عنها مسؤولو التوظيف. وتدل النتيجة العالية على عناوين واضحة، ومعلومات اتصال كاملة، وإنجازات بالأرقام، وكلمات مفتاحية مناسبة للوظيفة.",
    tipsTitle: "كيف ترفع نتيجتك؟",
    tips: [
      "استعمل عناوين معروفة مثل «Work Experience» و«Education» و«Skills».",
      "ابدأ كل إنجاز بفعل قوي، وأضف رقمًا يثبت النتيجة.",
      "استعمل كلمات إعلان الوظيفة نفسها متى كانت تنطبق عليك.",
      "تجنّب الصور ومربعات النص والجداول والأعمدة المتعددة.",
      "احفظ سيرتك ملف PDF نصيًا أو ملف Word، لا صورة ممسوحة ضوئيًا.",
    ],
  },
};

export default async function AtsCheckerPage({ params }: Props) {
  const lang = await langFromParams(params);
  const c = C[lang];
  return (
    <>
      <PageHero
        eyebrow={
          <>
            <ScanSearch className="h-3.5 w-3.5" /> {c.eyebrow}
          </>
        }
        title={
          <>
            {c.titleA}
            <span className="text-gradient">{c.titleB}</span>
          </>
        }
        description={c.description}
      />

      <section className="container-page" aria-label={c.section}>
        <AtsChecker />
      </section>

      <section className="container-page mt-24" aria-labelledby="method">
        <div className="mx-auto max-w-5xl">
          <h2 id="method" className="text-2xl font-extrabold sm:text-3xl">
            {c.methodTitle}
          </h2>
          <p className="mt-3 max-w-3xl text-muted">{c.methodLead}</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {c.methodology.map((m) => (
              <div key={m.name} className="card p-5">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-bold">{m.name}</h3>
                  <span className="font-display text-lg font-extrabold text-forest">{m.w}%</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-muted">{m.d}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm text-muted">{c.methodNote}</p>
        </div>
      </section>

      <SeoBlock title={c.seoTitle}>
        <p>{c.seoText}</p>
        <h3>{c.tipsTitle}</h3>
        <ul>
          {c.tips.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </SeoBlock>
    </>
  );
}
