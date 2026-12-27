import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { TalentBrowser, type TalentCandidate } from "@/components/talent/TalentBrowser";
import { langFromParams, lp } from "@/i18n/config";
import { getSupabaseServer } from "@/lib/supabase/server";
import type { RequestStatus } from "@/lib/talent/types";

export const metadata: Metadata = {
  title: "Candidates · Candidats",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function TalentPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langFromParams(params);
  const fr = lang === "fr";
  const sb = await getSupabaseServer();
  if (!sb) redirect(lp(lang, "/employers"));
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) redirect(`${lp(lang, "/login")}?next=${lp(lang, "/talent")}`);

  const { data: employer } = await sb.from("employers").select("company_name,status").eq("user_id", user.id).maybeSingle();
  // "from=talent" lets the employers page explain why they landed there (e.g. a link opened while signed in as a candidate).
  if (employer?.status !== "approved") redirect(`${lp(lang, "/employers")}?from=talent`);

  // Row Level Security returns only visible profiles with a video, and only to approved employers.
  const [{ data: candidates }, { data: shortlist }, { data: requests }] = await Promise.all([
    sb
      .from("candidate_profiles")
      .select("user_id,full_name,headline,wilaya,experience_years,skills,languages,about,video_path,video_seconds,cv_path,cv_public,updated_at")
      .eq("visible", true)
      .not("video_path", "is", null)
      .neq("user_id", user.id)
      .order("updated_at", { ascending: false })
      .limit(500),
    sb.from("shortlists").select("candidate_id").eq("employer_id", user.id),
    sb.from("contact_requests").select("candidate_id,status").eq("employer_id", user.id),
  ]);

  return (
    <section className="container-page py-10 sm:py-14">
      <p className="text-sm font-semibold text-forest">{employer.company_name}</p>
      <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">{fr ? "Candidats en vidéo" : "Video candidates"}</h1>
      <p className="mt-2 max-w-2xl text-muted">
        {fr
          ? "Regardez les présentations, présélectionnez les profils et envoyez une demande de contact. Les coordonnées s'affichent dès que le candidat accepte. Le CV est visible directement si le candidat l'a autorisé, sinon après son accord."
          : "Watch the introductions, shortlist profiles and send a contact request. Contact details appear as soon as the candidate accepts. The CV opens directly if the candidate allowed it, otherwise after they accept."}
      </p>
      <div className="mt-8">
        <TalentBrowser
          employerId={user.id}
          candidates={(candidates ?? []) as TalentCandidate[]}
          shortlist={(shortlist ?? []).map((s) => s.candidate_id as string)}
          requests={Object.fromEntries((requests ?? []).map((r) => [r.candidate_id as string, r.status as RequestStatus]))}
        />
      </div>
    </section>
  );
}
