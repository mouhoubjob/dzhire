import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { EmployerJobs } from "@/components/jobs/EmployerJobs";
import { langFromParams, lp } from "@/i18n/config";
import type { Job } from "@/lib/jobs/types";
import { getSupabaseServer } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "My jobs · Mes offres", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function EmployerJobsPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langFromParams(params);
  const fr = lang === "fr";
  const sb = await getSupabaseServer();
  if (!sb) redirect(lp(lang, "/employers"));
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) redirect(`${lp(lang, "/login")}?next=${lp(lang, "/employers/jobs")}`);
  const { data: employer } = await sb.from("employers").select("company_name,status").eq("user_id", user.id).maybeSingle();
  // "from=jobs" lets the employers page explain why they landed there (e.g. a link opened while signed in as a candidate).
  if (employer?.status !== "approved") redirect(`${lp(lang, "/employers")}?from=jobs`);

  const [{ data: jobs }, { data: applications }] = await Promise.all([
    sb.from("jobs").select("*").eq("employer_id", user.id).order("created_at", { ascending: false }).limit(200),
    sb.from("applications").select("job_id,status").eq("employer_id", user.id),
  ]);
  const counts: Record<string, { total: number; fresh: number }> = {};
  for (const a of applications ?? []) {
    const c = (counts[a.job_id as string] ??= { total: 0, fresh: 0 });
    c.total++;
    if (a.status === "sent") c.fresh++;
  }

  return (
    <section className="container-page py-10 sm:py-14">
      <p className="text-sm font-semibold text-forest">{employer.company_name}</p>
      <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">{lang === "ar" ? "وظائفي" : fr ? "Mes offres d'emploi" : "My jobs"}</h1>
      <p className="mt-2 mb-8 max-w-2xl text-muted">
        {lang === "ar" ? "انشر وظيفة ليرسل إليك المهتمون الفيديو وسيرتهم الذاتية. لا يرى طلباتهم أحد غيرك." : fr
          ? "Publiez une offre : les candidats intéressés vous envoient leur vidéo et leur CV. Vous seul voyez leurs candidatures."
          : "Post a job: interested candidates send you their video and CV. Only you see their applications."}
      </p>
      <EmployerJobs employerId={user.id} jobs={(jobs ?? []) as Job[]} counts={counts} />
    </section>
  );
}
