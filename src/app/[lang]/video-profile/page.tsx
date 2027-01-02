import type { Metadata } from "next";
import { Video } from "lucide-react";
import { VideoProfile } from "@/components/talent/VideoProfile";
import { PageHero, SeoBlock } from "@/components/ui/PageHero";
import { alternates, langFromParams, lp } from "@/i18n/config";

type Props = { params: Promise<{ lang: string }> };

const META = {
  en: {
    title: "Video CV — Introduce Yourself to Employers in 60 Seconds",
    description:
      "Record a free 60-second video introduction on DZHire and apply to jobs in Algeria with it. Only the companies you apply to can watch it.",
    og: "60-second video CV | DZHire",
  },
  fr: {
    title: "CV vidéo — Présentez-vous aux employeurs en 60 secondes",
    description:
      "Enregistrez gratuitement une présentation vidéo de 60 secondes sur DZHire et postulez aux offres d'emploi en Algérie. Seules les entreprises auxquelles vous postulez peuvent la regarder.",
    og: "CV vidéo de 60 secondes | DZHire",
  },
  ar: {
    title: "السيرة الذاتية بالفيديو: قدّم نفسك في 60 ثانية",
    description: "سجّل مجانًا تعريفًا بنفسك في 60 ثانية على DZHire، وقدّم به طلباتك للشركات المسجلة. لا تشاهده إلا الشركات التي تقدّم لها.",
    og: "سيرة ذاتية بالفيديو في 60 ثانية | DZHire",
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await langFromParams(params);
  const m = META[lang];
  return {
    title: m.title,
    description: m.description,
    alternates: alternates(lang, "/video-profile"),
    openGraph: { url: lp(lang, "/video-profile"), title: m.og },
  };
}

export default async function VideoProfilePage({ params }: Props) {
  const lang = await langFromParams(params);
  const fr = lang === "fr";
  return (
    <>
      <PageHero
        eyebrow={
          <>
            <Video className="h-3.5 w-3.5" /> {lang === "ar" ? "السيرة بالفيديو" : fr ? "CV vidéo" : "Video CV"}
          </>
        }
        title={
          lang === "ar" ? (<>عرّف بنفسك <span className="text-gradient">في 60 ثانية</span></>) : fr ? (
            <>
              Montrez qui vous êtes <span className="text-gradient">en 60 secondes.</span>
            </>
          ) : (
            <>
              Show who you are <span className="text-gradient">in 60 seconds.</span>
            </>
          )
        }
        description={
          lang === "ar" ? "لا تُظهر السيرة الذاتية حيويتك ولا طريقتك في التواصل، أما الفيديو القصير فيفعل. سجّله من هاتفك، ولن تشاهده إلا الشركات التي تقدّم لها طلبك." : fr
            ? "Un CV ne montre pas votre énergie ni votre façon de communiquer. Une courte vidéo, si. Enregistrez-la depuis votre téléphone : seules les entreprises auxquelles vous postulez peuvent la voir."
            : "A CV can't show your energy or how you communicate. A short video can. Record it from your phone — only the companies you apply to can watch it."
        }
      />
      <section className="container-page" aria-label={lang === "ar" ? "ملف الفيديو" : fr ? "Profil vidéo" : "Video profile"}>
        <VideoProfile />
      </section>

      {lang === "ar" ? (
        <SeoBlock title="لماذا يساعدك الفيديو على إيجاد عمل؟">
          <p>
            تعتمد مهن كثيرة، مثل البيع والاستقبال والمطاعم والحرف والسياقة ومراكز الاتصال، على حسن التقديم والتواصل واللغات. في 60 ثانية يتعرف
            صاحب العمل عليك، حتى لو لم تكن لديك شهادة أو خبرة طويلة.
          </p>
          <h3>خصوصيتك أولًا</h3>
          <ul>
            <li>يُحفظ الفيديو في مكان خاص، ولا يُنشر للعموم ولا يظهر في محركات البحث.</li>
            <li>لا تشاهده إلا الشركات التي تحقق منها DZHire، وفقط عندما تقدّم طلبك لإحدى وظائفها.</li>
            <li>تنطبق القاعدة نفسها على سيرتك الذاتية وبريدك ورقم هاتفك.</li>
            <li>يمكنك سحب طلبك أو حذف الفيديو في أي وقت.</li>
          </ul>
        </SeoBlock>
      ) : fr ? (
        <SeoBlock title="Pourquoi un CV vidéo aide à trouver un emploi en Algérie">
          <p>
            Beaucoup de métiers — vente, accueil, restauration, artisanat, conduite, centres d&apos;appels — se jouent sur la présentation, la
            communication et la langue. Une présentation de 60 secondes permet à l&apos;employeur de vous découvrir, même sans diplôme ni longue
            expérience.
          </p>
          <h3>Votre vie privée d&apos;abord</h3>
          <ul>
            <li>Votre vidéo est stockée de façon privée et n&apos;est jamais publique ni indexée par les moteurs de recherche.</li>
            <li>Seules les entreprises vérifiées par DZHire peuvent la regarder, et seulement si vous postulez à leur offre.</li>
            <li>Votre CV, votre e-mail et votre téléphone suivent la même règle.</li>
            <li>Vous pouvez retirer une candidature ou supprimer votre vidéo à tout moment.</li>
          </ul>
        </SeoBlock>
      ) : (
        <SeoBlock title="Why a video CV helps you get hired in Algeria">
          <p>
            Many jobs — sales, reception, restaurants, trades, driving, call centres — depend on how you present yourself, communicate and which
            languages you speak. A 60-second introduction lets employers discover you, even without a degree or long experience.
          </p>
          <h3>Your privacy first</h3>
          <ul>
            <li>Your video is stored privately. It is never public and never indexed by search engines.</li>
            <li>Only companies verified by DZHire can watch it, and only if you apply to their job.</li>
            <li>Your CV, email and phone follow the same rule.</li>
            <li>You can withdraw an application or delete your video at any time.</li>
          </ul>
        </SeoBlock>
      )}
    </>
  );
}
