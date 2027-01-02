import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Applicants, type Applicant } from "@/components/jobs/Applicants";
import { arCount, langFromParams, lp } from "@/i18n/config";
import { isUuid } from "@/lib/jobs/types";
import { getSupabaseServer } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Applications · Candidatures", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function ApplicantsPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const lang = await langFromParams(params);
  const { id } = await params;
  const fr = lang === "fr";
  const sb = await getSupabaseServer();
  if (!sb || !isUuid(id)) notFound();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) redirect(`${lp(lang, "/login")}?next=${lp(lang, `/employers/jobs/${id}`)}`);

  const { data: job } = await sb.from("jobs").select("id,title,company_name").eq("id", id).eq("employer_id", user.id).maybeSingle();
  // Not this account's job (e.g. an email link opened while signed in as someone else): their own list, or an explanation.
  if (!job) redirect(lp(lang, "/employers/jobs"));

  const [{ data: applications }, { data: contacts }] = await Promise.all([
    sb.from("applications").select("id,candidate_id,message,status,created_at").eq("job_id", id).order("created_at", { ascending: false }).limit(300),
    sb.rpc("get_job_contacts", { job: id }),
  ]);
  const ids = (applications ?? []).map((a) => a.candidate_id as string);
  const { data: profiles } = ids.length
    ? await sb.from("candidate_profiles").select("user_id,full_name,headline,wilaya,experience_years,skills,languages,about,video_path,cv_path").in("user_id", ids)
    : { data: [] };

  const profileOf = new Map((profiles ?? []).map((p) => [p.user_id as string, p]));
  const contactOf = new Map(((contacts ?? []) as { candidate_id: string; email: string | null; phone: string | null }[]).map((c) => [c.candidate_id, c]));
  const rows = (applications ?? []).flatMap((a) => {
    const profile = profileOf.get(a.candidate_id as string);
    const contact = contactOf.get(a.candidate_id as string);
    return profile ? [{ ...a, profile, email: contact?.email ?? null, phone: contact?.phone ?? null } as Applicant] : [];
  });

  return (
    <section className="container-page py-10 sm:py-14">
      <Link href={lp(lang, "/employers/jobs")} className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest">
        <ArrowLeft className="h-4 w-4" /> {lang === "ar" ? "وظائفي" : fr ? "Mes offres" : "My jobs"}
      </Link>
      <h1 className="mt-3 text-3xl font-extrabold break-words sm:text-4xl">{job.title}</h1>
      <p className="mt-2 mb-8 text-muted">
        {lang === "ar" ? (rows.length ? arCount(rows.length, "طلب واحد", "طلبان", "طلبات", "طلبًا", "طلب") : "لا توجد طلبات") : fr ? `${rows.length} candidature${rows.length > 1 ? "s" : ""}` : `${rows.length} application${rows.length === 1 ? "" : "s"}`}
      </p>
      <Applicants rows={rows} />
    </section>
  );
}
