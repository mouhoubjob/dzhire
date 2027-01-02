import type { Metadata } from "next";
import { Briefcase } from "lucide-react";
import { JobBoard, type JobCard } from "@/components/jobs/JobBoard";
import { PageHero } from "@/components/ui/PageHero";
import { alternates, langFromParams, lp } from "@/i18n/config";
import { getSupabaseServer } from "@/lib/supabase/server";

type Props = { params: Promise<{ lang: string }> };

const META = {
  en: {
    title: "Jobs in Algeria — Apply With a Video and Your CV",
    description: "Jobs from companies verified by DZHire, in every wilaya. Apply with a 60-second video and your CV: only the company that posted the job sees them.",
  },
  fr: {
    title: "Offres d'emploi en Algérie — Postulez avec une vidéo et votre CV",
    description: "Offres d'entreprises vérifiées par DZHire, dans toutes les wilayas. Postulez avec une vidéo de 60 secondes et votre CV : seule l'entreprise qui recrute les voit.",
  },
  ar: {
    title: "وظائف الشركات المسجلة في DZHire",
    description: "وظائف من شركات تحقق منها DZHire في مختلف الولايات. قدّم طلبك بفيديو من 60 ثانية وسيرتك الذاتية، ولا تراهما إلا الشركة التي نشرت الوظيفة.",
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await langFromParams(params);
  return { ...META[lang], alternates: alternates(lang, "/jobs/companies"), openGraph: { ...META[lang], url: lp(lang, "/jobs/companies") } };
}

export const dynamic = "force-dynamic";

export default async function JobsPage({ params }: Props) {
  const lang = await langFromParams(params);
  const fr = lang === "fr";
  const sb = await getSupabaseServer();
  // The filters repeat the public policy: a signed-in company would otherwise also get its own closed jobs here.
  const { data } = sb
    ? await sb
        .from("jobs")
        .select("id,company_name,title,wilaya,contract,salary,created_at")
        .eq("status", "open")
        .eq("hidden", false)
        .order("created_at", { ascending: false })
        .limit(300)
    : { data: [] };

  return (
    <>
      <PageHero
        eyebrow={
          <>
            <Briefcase className="h-3.5 w-3.5" /> {lang === "ar" ? "وظائف الشركات المسجلة" : fr ? "Offres d'emploi" : "Jobs"}
          </>
        }
        title={
          lang === "ar" ? (<>قدّم طلبك <span className="text-gradient">بالفيديو</span></>) : fr ? (
            <>
              Postulez <span className="text-gradient">en vidéo.</span>
            </>
          ) : (
            <>
              Apply <span className="text-gradient">on video.</span>
            </>
          )
        }
        description={
          lang === "ar" ? "وظائف من شركات تحققنا منها. لا يصل الفيديو ولا سيرتك الذاتية إلا إلى الشركة التي تختارها." : fr
            ? "Des offres d'entreprises vérifiées. Votre vidéo et votre CV ne sont envoyés qu'à l'entreprise que vous choisissez."
            : "Jobs from verified companies. Your video and CV go only to the company you choose."
        }
      />
      <section className="container-page" aria-label={lang === "ar" ? "قائمة الوظائف" : fr ? "Liste des offres" : "Job list"}>
        <JobBoard jobs={(data ?? []) as JobCard[]} />
      </section>
    </>
  );
}
