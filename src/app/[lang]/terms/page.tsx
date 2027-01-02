import type { Metadata } from "next";
import Link from "next/link";
import { alternates, langFromParams, OG_LOCALE, pick } from "@/i18n/config";

const META = {
  en: { title: "Terms and Conditions", description: "The terms that apply when you use DZHire's CV builder, ATS checker and CV optimizer." },
  fr: {
    title: "Conditions d'utilisation",
    description: "Les conditions applicables à l'utilisation du créateur de CV, du vérificateur ATS et de l'optimiseur de CV DZHire.",
  },
  ar: { title: "شروط الاستخدام", description: "الشروط المطبقة على استعمال موقع DZHire وأدوات السيرة الذاتية والإعلانات المنشورة فيه." },
};

const HEAD = {
  en: { legal: "Legal", updated: "Last updated: 1 January 2027" },
  fr: { legal: "Mentions légales", updated: "Dernière mise à jour : 1er janvier 2027" },
  ar: { legal: "معلومات قانونية", updated: "آخر تحديث: 1 جانفي 2027" },
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await langFromParams(params);
  const a = alternates(lang, "/terms");
  return { ...META[lang], alternates: a, openGraph: { ...META[lang], url: a.canonical, locale: OG_LOCALE[lang] } };
}

export default async function TermsPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langFromParams(params);
  return (
    <article className="container-page max-w-3xl py-14 sm:py-20" lang={lang}>
      <p className="text-sm font-semibold text-forest">{HEAD[lang].legal}</p>
      <h1 className="mt-2 text-4xl font-extrabold">{META[lang].title}</h1>
      <p className="mt-2 text-sm text-muted">{HEAD[lang].updated}</p>
      {pick(lang, <BodyEn />, <BodyFr />, <BodyAr />)}
    </article>
  );
}

function BodyEn() {
  return (
      <div className="mt-10 space-y-8 leading-relaxed text-muted [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-gold [&_li]:ms-5 [&_li]:list-disc [&_ul]:mt-3 [&_ul]:space-y-1.5">
        <section>
          <h2>1. The service</h2>
          <p>
            DZHire provides online tools to build CVs, assess their compatibility with applicant tracking systems (ATS) and tailor them to job
            descriptions. By using DZHire you agree to these terms.
          </p>
        </section>
        <section>
          <h2>2. Scores and AI suggestions</h2>
          <ul>
            <li>The ATS score is a DZHire compatibility assessment based on transparent criteria. It is not a score from any specific ATS software.</li>
            <li>The job match score estimates relevance to a posting. It does not predict or guarantee interviews or hiring decisions.</li>
            <li>
              AI suggestions may contain mistakes. You are responsible for reviewing your CV and making sure everything in it is accurate and true.
            </li>
          </ul>
        </section>
        <section>
          <h2>3. Your content</h2>
          <p>
            You keep all rights to your CV and the content you provide. You give DZHire permission to process it only to deliver the service to
            you. You must not upload content you have no right to use, or content that is unlawful.
          </p>
        </section>
        <section>
          <h2>4. Accounts</h2>
          <p>
            Keep your login details secure. You may delete your account at any time from the dashboard. We may suspend accounts used for abuse, such
            as automated scraping or attempts to disrupt the service.
          </p>
        </section>
        <section>
          <h2>5. Free use and limits</h2>
          <p>Core tools are free. To keep the service reliable for everyone, we apply fair-use limits, such as a number of analyses per minute.</p>
        </section>
        <section>
          <h2>6. Liability</h2>
          <p>
            DZHire is provided “as is”. To the extent permitted by law, we are not liable for indirect losses or for outcomes of job applications.
          </p>
        </section>
        <section>
          <h2>7. Job ads and scholarships</h2>
          <p>
            DZHire shares public ads from other organisations with a link to their official page. We are not the employer, the institution or a recruitment agency, and we never charge for a job, a contract or a visa. Ads can change or close: always check the official page before you apply.
          </p>
        </section>
        <section>
          <h2>8. Contact</h2>
          <p>
            Questions about these terms? Reach us through the{" "}
            <Link href="/contact" className="text-forest underline">
              contact page
            </Link>
            .
          </p>
        </section>
      </div>
  );
}

function BodyFr() {
  return (
      <div className="mt-10 space-y-8 leading-relaxed text-muted [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-gold [&_li]:ms-5 [&_li]:list-disc [&_ul]:mt-3 [&_ul]:space-y-1.5">
        <section>
          <h2>1. Le service</h2>
          <p>
            DZHire propose des outils en ligne pour créer des CV, évaluer leur compatibilité avec les logiciels de recrutement (ATS) et les adapter
            aux offres d&apos;emploi. En utilisant DZHire, vous acceptez les présentes conditions.
          </p>
        </section>
        <section>
          <h2>2. Scores et suggestions de l&apos;IA</h2>
          <ul>
            <li>
              Le score ATS est une évaluation de compatibilité DZHire fondée sur des critères transparents. Ce n&apos;est pas le score d&apos;un
              logiciel ATS particulier.
            </li>
            <li>
              Le score de correspondance estime la pertinence de votre CV pour une offre. Il ne prédit ni ne garantit un entretien ou une décision de
              recrutement.
            </li>
            <li>
              Les suggestions de l&apos;IA peuvent contenir des erreurs. Il vous appartient de relire votre CV et de vous assurer que tout ce
              qu&apos;il contient est exact et véridique.
            </li>
          </ul>
        </section>
        <section>
          <h2>3. Votre contenu</h2>
          <p>
            Vous conservez tous les droits sur votre CV et sur le contenu que vous fournissez. Vous autorisez DZHire à le traiter uniquement pour
            vous fournir le service. Vous ne devez pas importer de contenu que vous n&apos;avez pas le droit d&apos;utiliser, ni de contenu
            illicite.
          </p>
        </section>
        <section>
          <h2>4. Comptes</h2>
          <p>
            Gardez vos identifiants en sécurité. Vous pouvez supprimer votre compte à tout moment depuis le tableau de bord. Nous pouvons suspendre
            les comptes utilisés de manière abusive, par exemple pour l&apos;extraction automatisée de données ou des tentatives de perturbation du
            service.
          </p>
        </section>
        <section>
          <h2>5. Utilisation gratuite et limites</h2>
          <p>
            Les outils principaux sont gratuits. Pour garantir un service fiable pour tous, nous appliquons des limites d&apos;utilisation
            raisonnables, par exemple un nombre d&apos;analyses par minute.
          </p>
        </section>
        <section>
          <h2>6. Responsabilité</h2>
          <p>
            DZHire est fourni « en l&apos;état ». Dans les limites permises par la loi, nous ne sommes pas responsables des pertes indirectes ni de
            l&apos;issue des candidatures.
          </p>
        </section>
        <section>
          <h2>7. Offres d&apos;emploi et bourses</h2>
          <p>
            DZHire relaie des annonces publiques d&apos;autres organismes avec un lien vers leur page officielle. Nous ne sommes ni l&apos;employeur, ni l&apos;établissement, ni une agence de recrutement, et nous ne faisons jamais payer un emploi, un contrat ou un visa. Une annonce peut changer ou être clôturée : vérifiez toujours la page officielle avant de postuler.
          </p>
        </section>
        <section>
          <h2>8. Contact</h2>
          <p>
            Des questions sur ces conditions ? Écrivez-nous via la{" "}
            <Link href="/fr/contact" className="text-forest underline">
              page de contact
            </Link>
            .
          </p>
        </section>
      </div>
  );
}

function BodyAr() {
  return (
      <div className="mt-10 space-y-8 leading-relaxed text-muted [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-gold [&_li]:ms-5 [&_li]:list-disc [&_ul]:mt-3 [&_ul]:space-y-1.5">
        <section>
          <h2>1. الخدمة</h2>
          <p>يوفر DZHire أدوات على الإنترنت لإنشاء السير الذاتية، وتقييم توافقها مع أنظمة الفرز (ATS)، ومطابقتها مع إعلانات الوظائف. باستعمالك DZHire، فأنت توافق على هذه الشروط.</p>
        </section>

        <section>
          <h2>2. النتائج واقتراحات الذكاء الاصطناعي</h2>
          <ul>
            <li>نتيجة السيرة تقييم من DZHire يعتمد على معايير معلنة، وليست نتيجة صادرة عن برنامج فرز محدد.</li>
            <li>نسبة الملاءمة تقدير لمدى قرب سيرتك من الإعلان، ولا تضمن الحصول على مقابلة أو وظيفة.</li>
            <li>قد تتضمن اقتراحات الذكاء الاصطناعي أخطاء. أنت مسؤول عن مراجعة سيرتك والتأكد من صحة كل ما فيها.</li>
          </ul>
        </section>

        <section>
          <h2>3. المحتوى الذي تضيفه</h2>
          <p>تبقى كل حقوق سيرتك وما تضيفه من محتوى ملكًا لك. وتسمح لنا بمعالجته لتقديم الخدمة لك فقط. ولا يجوز لك رفع محتوى لا تملك حق استعماله أو محتوى مخالف للقانون.</p>
        </section>

        <section>
          <h2>4. الحسابات</h2>
          <p>حافظ على سرية معلومات الدخول إلى حسابك. يمكنك حذف حسابك في أي وقت من صفحة «حسابي». ويمكننا إيقاف الحسابات التي تسيء استعمال الخدمة، مثل جمع البيانات آليًا أو محاولة تعطيل الموقع.</p>
        </section>

        <section>
          <h2>5. المجانية وحدود الاستعمال</h2>
          <p>الأدوات الأساسية مجانية. ولكي تبقى الخدمة متاحة للجميع، نضع حدودًا معقولة للاستعمال، مثل عدد مرات التحليل في الدقيقة.</p>
        </section>

        <section>
          <h2>6. المسؤولية</h2>
          <p>نقدّم DZHire كما هو. وفي حدود ما يسمح به القانون، لا نتحمل المسؤولية عن الأضرار غير المباشرة ولا عن نتائج طلبات التوظيف.</p>
        </section>

        <section>
          <h2>7. إعلانات الوظائف والمنح</h2>
          <p>ينقل DZHire إعلانات منشورة للعموم تخص جهات أخرى، مع رابط صفحتها الرسمية. لسنا أصحاب العمل ولا المؤسسة المانحة ولا وكالة توظيف، ولا نطلب أبدًا مالًا مقابل وظيفة أو عقد أو تأشيرة. وقد يتغير الإعلان أو يُغلق، لذلك راجع الصفحة الرسمية دائمًا قبل التقديم.</p>
        </section>

        <section>
          <h2>8. الاتصال بنا</h2>
          <p>لديك سؤال عن هذه الشروط؟ راسلنا من <Link href="/ar/contact" className="text-forest underline">صفحة الاتصال</Link>.</p>
        </section>
      </div>
  );
}
