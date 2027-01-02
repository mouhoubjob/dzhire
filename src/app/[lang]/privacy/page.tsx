import type { Metadata } from "next";
import Link from "next/link";
import { alternates, langFromParams, OG_LOCALE, pick } from "@/i18n/config";

const META = {
  en: { title: "Privacy Policy", description: "How DZHire processes, stores and protects your CV and personal data." },
  fr: {
    title: "Politique de confidentialité",
    description: "Comment DZHire traite, conserve et protège votre CV et vos données personnelles.",
  },
  ar: { title: "سياسة الخصوصية", description: "كيف يعالج DZHire سيرتك الذاتية وبياناتك الشخصية، وكيف يحفظها ويحميها." },
};

const HEAD = {
  en: { legal: "Legal", updated: "Last updated: 27 December 2026" },
  fr: { legal: "Mentions légales", updated: "Dernière mise à jour : 27 décembre 2026" },
  ar: { legal: "معلومات قانونية", updated: "آخر تحديث: 27 ديسمبر 2026" },
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await langFromParams(params);
  const a = alternates(lang, "/privacy");
  return { ...META[lang], alternates: a, openGraph: { ...META[lang], url: a.canonical, locale: OG_LOCALE[lang] } };
}

export default async function PrivacyPage({ params }: { params: Promise<{ lang: string }> }) {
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
      <div className="mt-10 space-y-8 leading-relaxed text-muted [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-gold [&_li]:ms-5 [&_li]:list-disc [&_strong]:text-ink [&_ul]:mt-3 [&_ul]:space-y-1.5">
        <section>
          <p>
            Your CV contains sensitive personal information. This policy explains what DZHire collects, how it is processed and the choices you
            have. In short: <strong>we never sell your data, we never use your CV to train AI models, and CV files uploaded for analysis are not stored. A video profile, and the CV you may attach to it, are kept privately and only shown to the companies whose jobs you apply to.</strong>
          </p>
        </section>

        <section>
          <h2>1. Using DZHire as a guest</h2>
          <ul>
            <li>
              <strong>CV Builder:</strong> your CV is saved only in your own browser&apos;s local storage. It is not sent to our servers unless you
              export it, run a check, or save it to an account.
            </li>
            <li>
              <strong>ATS Checker and CV Optimizer:</strong> uploaded files (PDF, DOCX, TXT, max 5 MB) are processed in memory on our server to
              extract text. The file itself is discarded immediately after processing and never written to storage.
            </li>
            <li>Guest analyses are not kept after you leave the page.</li>
          </ul>
        </section>

        <section>
          <h2>2. If you create an account</h2>
          <ul>
            <li>We store your email address, name and an encrypted password through our authentication provider (Supabase).</li>
            <li>We store the CVs you choose to save and the results of your analyses and optimizations, so you can view them in your dashboard.</li>
            <li>Your data is protected by row-level security: only you can read, change or delete it.</li>
            <li>
              You can delete any saved item, or your entire account and all associated data, at any time from your{" "}
              <Link href="/dashboard" className="text-forest underline">
                dashboard
              </Link>
              .
            </li>
          </ul>
        </section>

        <section>
          <h2>3. Video profiles, jobs and employers</h2>
          <ul>
            <li>
              If you create a <strong>video profile</strong>, we store your 60-second video, your profile details and, if you add them, your PDF CV and
              phone number. The video is kept in private storage: it is never public, never indexed by search engines and never used to train AI models.
            </li>
            <li>
              Your profile, video, CV, email and phone are never public and cannot be browsed by companies. When you <strong>apply to a job</strong>,
              they are shared with the company that posted it, and with no other company. DZHire verifies companies before they can post jobs.
            </li>
            <li>
              The company sees the current version of your profile, through links that expire after a few minutes. If you withdraw your application,
              it loses this access on DZHire, but it may already have noted your details or downloaded your CV.
            </li>
            <li>You can withdraw an application, delete your video or CV, or delete your account (which deletes all of them) at any time.</li>
            <li>
              If you register as an <strong>employer</strong>, we store your company details (name, RC or NIF number, sector, wilaya, phone,
              website) to verify it, and the jobs you post. The company name and the jobs are public; the other details are not. Employers agree to use candidate data only for recruiting.
            </li>
          </ul>
        </section>

        <section>
          <h2>4. AI processing</h2>
          <p>
            When AI features are enabled, the text of your CV and any job description you provide are sent to our AI provider (Anthropic) solely to
            generate your results. Under the provider&apos;s commercial terms, API inputs are not used to train their models. We do not use your
            CVs to train any AI models.
          </p>
        </section>

        <section>
          <h2>5. Service providers</h2>
          <ul>
            <li>Hosting: Vercel (application hosting and server functions).</li>
            <li>Database and authentication: Supabase (PostgreSQL).</li>
            <li>AI: Anthropic (Claude API), only when AI features are used.</li>
            <li>
              Visitor statistics: Vercel Web Analytics. It counts page views, referring sites, country, browser and device type in aggregate. It
              uses no cookies, does not track you across other sites, and does not record the contents of your CV.
            </li>
          </ul>
        </section>

        <section>
          <h2>6. Security</h2>
          <ul>
            <li>All traffic is encrypted with HTTPS.</li>
            <li>Uploads are validated by file type and size and processed server-side; secret keys are never exposed to the browser.</li>
            <li>API endpoints are rate-limited to prevent abuse.</li>
          </ul>
        </section>

        <section>
          <h2>7. Cookies</h2>
          <p>
            We use only essential cookies to keep you logged in. Our visitor statistics (Vercel Web Analytics) are cookieless. If we ever add
            analytics that use cookies, we will update this policy and ask for consent where required.
          </p>
        </section>

        <section>
          <h2>8. Your rights</h2>
          <p>
            You can access, correct, export or delete your data. Most actions are available directly in your dashboard; for anything else, use our{" "}
            <Link href="/contact" className="text-forest underline">
              contact form
            </Link>
            .
          </p>
        </section>

        <section>
          <h2>9. Changes</h2>
          <p>We may update this policy. Material changes will be announced on this page with a new “last updated” date.</p>
        </section>
      </div>
  );
}

function BodyFr() {
  return (
      <div className="mt-10 space-y-8 leading-relaxed text-muted [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-gold [&_li]:ms-5 [&_li]:list-disc [&_strong]:text-ink [&_ul]:mt-3 [&_ul]:space-y-1.5">
        <section>
          <p>
            Votre CV contient des informations personnelles sensibles. Cette politique explique ce que DZHire collecte, comment ces données sont
            traitées et les choix dont vous disposez. En bref :{" "}
            <strong>
              nous ne vendons jamais vos données, nous n&apos;utilisons jamais votre CV pour entraîner des modèles d&apos;IA, et les CV
              importés pour analyse ne sont pas conservés. Un profil vidéo, et le CV que vous pouvez y joindre, sont stockés de façon privée et ne
              sont montrés qu&apos;aux entreprises auxquelles vous postulez.
            </strong>
          </p>
        </section>

        <section>
          <h2>1. Utiliser DZHire en mode invité</h2>
          <ul>
            <li>
              <strong>Créateur de CV :</strong> votre CV est enregistré uniquement dans le stockage local de votre navigateur. Il n&apos;est pas
              envoyé à nos serveurs, sauf si vous l&apos;exportez, lancez une vérification ou l&apos;enregistrez dans un compte.
            </li>
            <li>
              <strong>Vérificateur ATS et optimiseur de CV :</strong> les fichiers importés (PDF, DOCX, TXT, 5 Mo max) sont traités en mémoire sur
              notre serveur pour en extraire le texte. Le fichier lui-même est supprimé immédiatement après le traitement et n&apos;est jamais
              enregistré.
            </li>
            <li>Les analyses réalisées en mode invité ne sont pas conservées après votre départ de la page.</li>
          </ul>
        </section>

        <section>
          <h2>2. Si vous créez un compte</h2>
          <ul>
            <li>Nous enregistrons votre adresse e-mail, votre nom et un mot de passe chiffré via notre fournisseur d&apos;authentification (Supabase).</li>
            <li>
              Nous enregistrons les CV que vous choisissez de sauvegarder ainsi que les résultats de vos analyses et optimisations, afin que vous
              puissiez les consulter dans votre tableau de bord.
            </li>
            <li>Vos données sont protégées par une sécurité au niveau des lignes : vous seul pouvez les lire, les modifier ou les supprimer.</li>
            <li>
              Vous pouvez supprimer à tout moment chaque élément enregistré, ou votre compte entier et toutes les données associées, depuis votre{" "}
              <Link href="/fr/dashboard" className="text-forest underline">
                tableau de bord
              </Link>
              .
            </li>
          </ul>
        </section>

        <section>
          <h2>3. Profils vidéo, offres et employeurs</h2>
          <ul>
            <li>
              Si vous créez un <strong>profil vidéo</strong>, nous conservons votre vidéo de 60 secondes, les informations de votre profil et, si
              vous les ajoutez, votre CV en PDF et votre numéro de téléphone. La vidéo est stockée de façon privée : elle n&apos;est jamais publique, jamais indexée
              par les moteurs de recherche et jamais utilisée pour entraîner des modèles d&apos;IA.
            </li>
            <li>
              Votre profil, votre vidéo, votre CV, votre e-mail et votre téléphone ne sont jamais publics et les entreprises ne peuvent pas les
              parcourir. Lorsque vous <strong>postulez à une offre</strong>, ils sont partagés avec l&apos;entreprise qui l&apos;a publiée, et avec aucune
              autre. DZHire vérifie les entreprises avant qu&apos;elles puissent publier des offres.
            </li>
            <li>
              L&apos;entreprise voit la version actuelle de votre profil, via des liens qui expirent au bout de quelques minutes. Si vous retirez votre
              candidature, elle perd cet accès sur DZHire, mais elle peut déjà avoir noté vos coordonnées ou téléchargé votre CV.
            </li>
            <li>
              Vous pouvez à tout moment retirer une candidature, supprimer votre vidéo ou votre CV, ou supprimer votre compte (ce qui supprime le
              tout).
            </li>
            <li>
              Si vous vous inscrivez comme <strong>employeur</strong>, nous conservons les informations de votre entreprise (nom, numéro RC ou NIF,
              secteur, wilaya, téléphone, site web) pour la vérifier, ainsi que les offres que vous publiez. Le nom de l&apos;entreprise et les offres sont publics ; les autres informations ne le sont pas. Les employeurs
              s&apos;engagent à n&apos;utiliser les données des candidats que pour le recrutement.
            </li>
          </ul>
        </section>

        <section>
          <h2>4. Traitement par l&apos;IA</h2>
          <p>
            Lorsque les fonctions d&apos;IA sont activées, le texte de votre CV et l&apos;offre d&apos;emploi que vous fournissez sont envoyés à
            notre fournisseur d&apos;IA (Anthropic), uniquement pour générer vos résultats. Selon les conditions commerciales du fournisseur, les
            données envoyées via son API ne servent pas à entraîner ses modèles. Nous n&apos;utilisons pas vos CV pour entraîner un quelconque
            modèle d&apos;IA.
          </p>
        </section>

        <section>
          <h2>5. Prestataires</h2>
          <ul>
            <li>Hébergement : Vercel (hébergement de l&apos;application et fonctions serveur).</li>
            <li>Base de données et authentification : Supabase (PostgreSQL).</li>
            <li>IA : Anthropic (API Claude), uniquement lorsque les fonctions d&apos;IA sont utilisées.</li>
            <li>
              Statistiques de visite : Vercel Web Analytics. Cet outil compte de façon agrégée les pages vues, les sites référents, le pays, le
              navigateur et le type d&apos;appareil. Il n&apos;utilise aucun cookie, ne vous suit pas sur d&apos;autres sites et n&apos;enregistre
              pas le contenu de votre CV.
            </li>
          </ul>
        </section>

        <section>
          <h2>6. Sécurité</h2>
          <ul>
            <li>Toutes les communications sont chiffrées en HTTPS.</li>
            <li>
              Les fichiers importés sont contrôlés (type et taille) et traités côté serveur ; les clés secrètes ne sont jamais exposées au
              navigateur.
            </li>
            <li>Le nombre de requêtes vers nos API est limité afin d&apos;éviter les abus.</li>
          </ul>
        </section>

        <section>
          <h2>7. Cookies</h2>
          <p>
            Nous utilisons uniquement des cookies essentiels pour maintenir votre connexion. Nos statistiques de visite (Vercel Web Analytics)
            n&apos;utilisent aucun cookie. Si nous ajoutons un jour des outils de mesure utilisant des cookies, nous mettrons cette politique à
            jour et demanderons votre consentement lorsque la loi l&apos;exige.
          </p>
        </section>

        <section>
          <h2>8. Vos droits</h2>
          <p>
            Vous pouvez accéder à vos données, les corriger, les exporter ou les supprimer. La plupart de ces actions sont disponibles directement
            dans votre tableau de bord ; pour toute autre demande, utilisez notre{" "}
            <Link href="/fr/contact" className="text-forest underline">
              formulaire de contact
            </Link>
            .
          </p>
        </section>

        <section>
          <h2>9. Modifications</h2>
          <p>
            Nous pouvons mettre à jour cette politique. Toute modification importante sera indiquée sur cette page avec une nouvelle date de mise à
            jour.
          </p>
        </section>
      </div>
  );
}

function BodyAr() {
  return (
      <div className="mt-10 space-y-8 leading-relaxed text-muted [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-gold [&_li]:ms-5 [&_li]:list-disc [&_strong]:text-ink [&_ul]:mt-3 [&_ul]:space-y-1.5">
        <section>
          <p>تحتوي سيرتك الذاتية على معلومات شخصية حساسة. تشرح هذه السياسة ما يجمعه DZHire من بيانات، وكيف يعالجها، وما الخيارات المتاحة لك. باختصار: <strong>لا نبيع بياناتك أبدًا، ولا نستعمل سيرتك لتدريب الذكاء الاصطناعي، ولا نحتفظ بالملفات التي ترفعها للتحليل. أما الفيديو والسيرة الذاتية اللذان تضيفهما إلى ملفك، فنحفظهما في مكان خاص ولا تراهما إلا الشركات التي تقدّم لوظائفها.</strong></p>
        </section>

        <section>
          <h2>1. استعمال DZHire من دون حساب</h2>
          <ul>
            <li><strong>إنشاء السيرة الذاتية:</strong> تُحفظ سيرتك في متصفحك فقط، ولا تصل إلى خوادمنا إلا إذا حمّلتها أو قيّمتها أو حفظتها في حساب.</li>
            <li><strong>تقييم السيرة وتحسينها:</strong> نعالج الملفات التي ترفعها (PDF وDOCX وTXT، حتى 5 ميغابايت) في ذاكرة الخادم لاستخراج نصها، ثم نتخلص من الملف فورًا من دون حفظه.</li>
            <li>لا نحتفظ بنتائج التحليل بعد مغادرتك الصفحة.</li>
          </ul>
        </section>

        <section>
          <h2>2. إذا أنشأت حسابًا</h2>
          <ul>
            <li>نحفظ بريدك الإلكتروني واسمك وكلمة مرور مشفرة لدى مزوّد خدمة الحسابات (Supabase).</li>
            <li>نحفظ السير التي تختار حفظها ونتائج التقييم والتحسين، لتجدها في حسابك.</li>
            <li>بياناتك محمية بقواعد وصول صارمة: أنت وحدك من يستطيع قراءتها أو تعديلها أو حذفها.</li>
            <li>يمكنك حذف أي عنصر محفوظ، أو حذف حسابك وكل بياناته، في أي وقت من صفحة <Link href="/ar/dashboard" className="text-forest underline">حسابي</Link>.</li>
          </ul>
        </section>

        <section>
          <h2>3. الفيديو والوظائف والشركات</h2>
          <ul>
            <li>إذا أنشأت <strong>ملفًا بالفيديو</strong>، فإننا نحفظ الفيديو ومعلومات ملفك، وكذلك سيرتك الذاتية ورقم هاتفك إذا أضفتهما. يبقى الفيديو في مكان خاص، ولا يُنشر للعموم ولا يظهر في محركات البحث ولا يُستعمل لتدريب الذكاء الاصطناعي.</li>
            <li>لا يُنشر ملفك ولا الفيديو ولا سيرتك ولا بريدك ولا هاتفك للعموم، ولا تستطيع الشركات تصفحها. وعندما <strong>تقدّم لوظيفة</strong> لشركة مسجلة في DZHire، تصل هذه المعلومات إلى الشركة التي نشرتها وحدها. ونتحقق من الشركات قبل أن تنشر وظائفها.</li>
            <li>ترى الشركة النسخة الحالية من ملفك عبر روابط تنتهي صلاحيتها بعد دقائق. وإذا سحبت طلبك، فلن تتمكن من رؤيته على DZHire، لكنها قد تكون سجّلت معلوماتك أو حمّلت سيرتك قبل ذلك.</li>
            <li>يمكنك في أي وقت سحب طلبك، أو حذف الفيديو أو السيرة الذاتية، أو حذف حسابك، وهو ما يحذفها كلها.</li>
            <li>إذا سجّلت <strong>شركة</strong>، فإننا نحفظ معلوماتها (الاسم ورقم RC أو NIF ومجال النشاط والولاية والهاتف والموقع) للتحقق منها، والوظائف التي تنشرها. يظهر اسم الشركة ووظائفها للعموم، ولا تظهر المعلومات الأخرى. وتلتزم الشركات باستعمال بيانات المترشحين لغرض التوظيف فقط.</li>
          </ul>
        </section>

        <section>
          <h2>4. المعالجة بالذكاء الاصطناعي</h2>
          <p>عندما تكون ميزات الذكاء الاصطناعي مفعّلة، نرسل نص سيرتك وإعلان الوظيفة الذي أضفته إلى مزوّد الخدمة (Anthropic) لإعداد نتائجك فقط. ووفق شروطه التجارية، لا تُستعمل هذه البيانات لتدريب نماذجه. ونحن أيضًا لا نستعمل سيرتك لتدريب أي نموذج.</p>
        </section>

        <section>
          <h2>5. مزوّدو الخدمات</h2>
          <ul>
            <li>الاستضافة: Vercel (استضافة الموقع وتشغيله).</li>
            <li>قاعدة البيانات والحسابات: Supabase ‏(PostgreSQL).</li>
            <li>الذكاء الاصطناعي: Anthropic ‏(Claude API)، عند استعمال ميزاته فقط.</li>
            <li>إحصاءات الزيارات: Vercel Web Analytics. تحسب بشكل إجمالي عدد الصفحات المشاهدة، والمواقع التي جاء منها الزوار، والبلد، ونوع المتصفح والجهاز. ولا تستعمل ملفات تعريف الارتباط، ولا تتتبعك في مواقع أخرى، ولا تسجل محتوى سيرتك.</li>
          </ul>
        </section>

        <section>
          <h2>6. الأمان</h2>
          <ul>
            <li>كل الاتصالات مشفرة ببروتوكول HTTPS.</li>
            <li>نتحقق من نوع الملفات وحجمها ونعالجها على الخادم، ولا تظهر المفاتيح السرية في المتصفح أبدًا.</li>
            <li>نحدد عدد الطلبات المسموح بها لمنع إساءة الاستعمال.</li>
          </ul>
        </section>

        <section>
          <h2>7. ملفات تعريف الارتباط</h2>
          <p>نستعمل فقط الملفات الضرورية لإبقائك داخل حسابك. ولا تعتمد إحصاءات الزيارات عليها. وإذا أضفنا يومًا إحصاءات تستعملها، فسنحدّث هذه السياسة ونطلب موافقتك متى كان ذلك لازمًا.</p>
        </section>

        <section>
          <h2>8. حقوقك</h2>
          <p>يمكنك الاطلاع على بياناتك وتصحيحها وتحميلها وحذفها. معظم هذه الإجراءات متاح مباشرة في حسابك، ولأي طلب آخر استعمل <Link href="/ar/contact" className="text-forest underline">استمارة الاتصال</Link>.</p>
        </section>

        <section>
          <h2>9. تحديث السياسة</h2>
          <p>قد نحدّث هذه السياسة. وسنعلن عن كل تغيير مهم في هذه الصفحة مع تاريخ التحديث الجديد.</p>
        </section>
      </div>
  );
}
