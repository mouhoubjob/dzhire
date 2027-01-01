import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AdminEmployers, type AdminEmployerRow } from "@/components/talent/AdminEmployers";
import { AdminJobs, type AdminJobRow } from "@/components/jobs/AdminJobs";
import { langFromParams, lp } from "@/i18n/config";
import { isAdminEmail } from "@/lib/admin";
import { getSupabaseAdmin, getSupabaseServer } from "@/lib/supabase/server";
import type { Employer } from "@/lib/talent/types";

export const metadata: Metadata = { title: "Admin · Employers", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminEmployersPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langFromParams(params);
  const sb = await getSupabaseServer();
  const admin = getSupabaseAdmin();
  if (!sb || !admin) notFound();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) redirect(`${lp(lang, "/login")}?next=${lp(lang, "/admin/employers")}`);
  // Anyone else gets a plain 404, so the page doesn't reveal that it exists.
  if (!isAdminEmail(user.email)) notFound();

  const [{ data: employers }, { count: candidates }, { count: ready }, { data: jobs }] = await Promise.all([
    admin.from("employers").select("*").order("created_at", { ascending: false }).limit(300),
    admin.from("candidate_profiles").select("user_id", { count: "exact", head: true }),
    admin.from("candidate_profiles").select("user_id", { count: "exact", head: true }).not("video_path", "is", null).not("cv_path", "is", null),
    admin.from("jobs").select("id,title,company_name,wilaya,status,hidden,description,created_at").order("created_at", { ascending: false }).limit(300),
  ]);

  const rows: AdminEmployerRow[] = await Promise.all(
    ((employers ?? []) as Employer[]).map(async (e) => {
      const { data } = await admin.auth.admin.getUserById(e.user_id);
      return { ...e, email: data.user?.email ?? null };
    }),
  );

  return (
    <section className="container-page py-10 sm:py-14">
      <p className="text-sm font-semibold text-forest">Admin</p>
      <h1 className="mt-1 text-3xl font-extrabold">{lang === "fr" ? "Employeurs et offres" : "Employers and jobs"}</h1>
      <Link href={lp(lang, "/admin/listings")} className="btn-primary mt-5" lang="ar" dir="rtl">إضافة وظائف الخليج والمنح</Link>
      <AdminEmployers rows={rows} stats={{ candidates: candidates ?? 0, ready: ready ?? 0 }} />
      <AdminJobs rows={(jobs ?? []) as AdminJobRow[]} />
    </section>
  );
}
