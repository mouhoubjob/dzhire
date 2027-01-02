import type { Metadata } from "next";
import { Download, PenLine } from "lucide-react";
import { CvBuilder } from "@/components/builder/CvBuilder";
import { PageHero, SeoBlock } from "@/components/ui/PageHero";
import { TEMPLATE_FILES } from "@/lib/site";
import { cvLangOf, alternates, langFromParams, lp } from "@/i18n/config";

type Props = { params: Promise<{ lang: string }> };

const META = {
  en: {
    title: "Free CV Builder Online — ATS-Friendly CV in Word & PDF",
    description:
      "Create an ATS-friendly CV online with a live preview. Add, edit and reorder sections, then download your CV as Word (.docx) or PDF. Free ATS CV template included.",
    og: "DZHire CV Builder — ATS-friendly CV in Word & PDF",
  },
  fr: {
    title: "Créer un CV en ligne gratuitement — CV compatible ATS en Word et PDF",
    description:
      "Créez un CV compatible ATS en ligne avec un aperçu en direct. Ajoutez, modifiez et réorganisez les rubriques, puis téléchargez votre CV en Word (.docx) ou en PDF. Modèle de CV ATS gratuit inclus.",
    og: "Créateur de CV DZHire — CV compatible ATS en Word et PDF",
  },
  ar: {
    title: "إنشاء سيرة ذاتية مجانًا بصيغة Word وPDF",
    description: "أنشئ سيرة ذاتية متوافقة مع أنظمة الفرز (ATS) بالإنجليزية أو الفرنسية، مع معاينة مباشرة، ثم حمّلها بصيغة Word أو PDF. نموذج مجاني متاح للتحميل.",
    og: "إنشاء سيرة ذاتية مجانًا | DZHire",
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await langFromParams(params);
  const m = META[lang];
  return {
    title: m.title,
    description: m.description,
    alternates: alternates(lang, "/cv-builder"),
    openGraph: { url: lp(lang, "/cv-builder"), title: m.og },
  };
}

export default async function CvBuilderPage({ params }: Props) {
  const lang = await langFromParams(params);
  const fr = lang === "fr";
  return (
    <>
      <PageHero
        eyebrow={
          <>
            <PenLine className="h-3.5 w-3.5" /> {lang === "ar" ? "إنشاء سيرة ذاتية" : fr ? "Créateur de CV" : "CV Builder"}
          </>
        }
        title={
          lang === "ar" ? (<>أنشئ <span className="text-gradient">سيرة ذاتية احترافية</span> في دقائق</>) : fr ? (
            <>
              Créez un <span className="text-gradient">CV compatible ATS</span> en quelques minutes
            </>
          ) : (
            <>
              Build an <span className="text-gradient whitespace-nowrap">ATS&#8209;friendly</span> <span className="text-gradient">CV</span> in minutes
            </>
          )
        }
        description={
          lang === "ar" ? "اكتب سيرتك بالإنجليزية أو الفرنسية وشاهدها تتشكل أمامك، ورتّب أقسامها بنقرة واحدة، ثم حمّلها ملف Word أو PDF حقيقيًا." : fr
            ? "Rédigez votre CV avec un aperçu en direct, réorganisez les rubriques en un clic et téléchargez-le en vrai fichier Word ou PDF."
            : "Write your CV with a live preview, reorder sections in one click and download it as a real Word or PDF file."
        }
      >
        <div className="mt-7 flex flex-col items-center gap-2">
          <a href={TEMPLATE_FILES[cvLangOf(lang)]} download className="btn-secondary">
            <Download className="h-4 w-4" /> {lang === "ar" ? "حمّل النموذج المجاني بالإنجليزية (Word)" : fr ? "Télécharger le modèle de CV ATS gratuit (.docx)" : "Download Free ATS CV Template (.docx)"}
          </a>
          <a
            href={TEMPLATE_FILES[fr ? "en" : "fr"]}
            download
            hrefLang={fr ? "en" : "fr"}
            className="text-sm font-semibold text-forest underline-offset-2 hover:underline"
          >
            {lang === "ar" ? "النموذج بالفرنسية" : fr ? "Version anglaise du modèle" : "French version of the template (Modèle CV)"}
          </a>
        </div>
      </PageHero>

      <section className="container-page" aria-label={lang === "ar" ? "محرر السيرة الذاتية" : fr ? "Éditeur de CV" : "CV editor"}>
        <CvBuilder />
      </section>

      {lang === "ar" ? (
        <SeoBlock title="كيف تكتب سيرة ذاتية تقرؤها أنظمة الفرز؟">
          <p>
            تقرأ أنظمة الفرز (ATS) سيرتك من الأعلى إلى الأسفل، وتوزع معلوماتها على خانات مثل الخبرة والدراسة والمهارات. تنتج أداة DZHire سيرة بعمود
            واحد وعناوين معروفة، فيسهل على البرامج ومسؤولي التوظيف قراءتها.
          </p>
          <h3>ما الذي يجعل السيرة سهلة القراءة؟</h3>
          <ul>
            <li>عناوين معروفة مثل Profile وWork Experience وEducation وSkills.</li>
            <li>خلوّها من مربعات النص والصور والأيقونات والجداول التي تربك البرامج.</li>
            <li>تواريخ مكتوبة بصيغة واحدة، مثل «Mar 2021 – Present».</li>
            <li>كلمات إعلان الوظيفة، مستعملة بشكل طبيعي في الملخص والمهارات والإنجازات.</li>
            <li>إنجازات تبدأ بفعل قوي وتتضمن نتيجة بالأرقام.</li>
          </ul>
          <h3>Word أم PDF؟</h3>
          <p>
            يحتوي الملفان على نص حقيقي يمكن تحديده ونسخه. اختر <strong>Word</strong> عندما تطلب منك الشركة ملفًا قابلًا للتعديل، واختر{" "}
            <strong>PDF</strong> عندما تريد أن يظهر التنسيق نفسه على كل الأجهزة.
          </p>
        </SeoBlock>
      ) : fr ? (
        <SeoBlock title="Comment rédiger un CV compatible ATS">
          <p>
            Les logiciels de suivi des candidatures (ATS) lisent votre CV de haut en bas et le répartissent dans des champs comme l&apos;expérience,
            la formation et les compétences. Le créateur de CV DZHire produit une mise en page claire, sur une seule colonne, avec des rubriques
            standard, pour que les logiciels comme les recruteurs le lisent facilement.
          </p>
          <h3>Qu&apos;est-ce qui rend un CV compatible ATS ?</h3>
          <ul>
            <li>Des rubriques standard comme Profil, Expérience professionnelle, Éducation et Compétences.</li>
            <li>Pas de zones de texte, d&apos;images, d&apos;icônes ni de tableaux sur plusieurs colonnes qui perturbent la lecture.</li>
            <li>Des dates dans un format cohérent, par exemple « Mars 2021 – Aujourd&apos;hui ».</li>
            <li>Les mots-clés de l&apos;offre d&apos;emploi, utilisés naturellement dans votre profil, vos compétences et vos réalisations.</li>
            <li>Des réalisations qui commencent par un verbe d&apos;action et incluent un résultat mesurable.</li>
          </ul>
          <h3>Word ou PDF ?</h3>
          <p>
            Les deux exports contiennent du vrai texte sélectionnable. Choisissez <strong>Word (.docx)</strong> lorsqu&apos;un recruteur ou un site
            d&apos;emploi demande un fichier modifiable, et le <strong>PDF</strong> lorsque vous voulez une mise en page identique partout.
          </p>
        </SeoBlock>
      ) : (
        <SeoBlock title="How to write an ATS-friendly CV">
          <p>
            Applicant Tracking Systems read your CV from top to bottom and map it into fields like experience, education and skills. The DZHire CV
            Builder produces a clean, single-column layout with standard section headings so that both software and recruiters can read it easily.
          </p>
          <h3>What makes a CV ATS-friendly?</h3>
          <ul>
            <li>Standard headings such as Professional Summary, Work Experience, Education and Skills.</li>
            <li>No text boxes, images, icons or multi-column tables that break parsing.</li>
            <li>Dates in a consistent format, for example “Mar 2021 – Present”.</li>
            <li>Keywords from the job description, used naturally in your summary, skills and achievements.</li>
            <li>Achievements that start with an action verb and include a measurable result.</li>
          </ul>
          <h3>Word or PDF?</h3>
          <p>
            Both exports contain real, selectable text. Use <strong>Word (.docx)</strong> when a recruiter or job portal asks for an editable file,
            and <strong>PDF</strong> when you want the layout to look identical everywhere.
          </p>
        </SeoBlock>
      )}
    </>
  );
}
