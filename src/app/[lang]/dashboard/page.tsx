import type { Metadata } from "next";
import { langFromParams, lp } from "@/i18n/config";
import { redirect } from "next/navigation";
import { Dashboard, type AnalysisRow, type SavedCvRow } from "@/components/dashboard/Dashboard";
import { getSupabaseServer } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Dashboard · Tableau de bord",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function DashboardPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langFromParams(params);
  const sb = await getSupabaseServer();
  if (!sb) {
    return <Dashboard configured={false} user={null} cvs={[]} analyses={[]} />;
  }
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) redirect(`${lp(lang, "/login")}?next=${lp(lang, "/dashboard")}`);

  const [{ data: cvs }, { data: analyses }, { count: pendingRequests }] = await Promise.all([
    sb.from("saved_cvs").select("id,title,data,created_at,updated_at").order("updated_at", { ascending: false }).limit(50),
    sb.from("analyses").select("id,kind,title,score,match_score,report,optimized_cv,created_at").order("created_at", { ascending: false }).limit(100),
    // Video profiles: contact requests waiting for this user's answer (0 if talent.sql isn't installed).
    sb.from("contact_requests").select("id", { count: "exact", head: true }).eq("candidate_id", user.id).eq("status", "pending"),
  ]);

  return (
    <Dashboard
      configured
      user={{ email: user.email ?? "", name: (user.user_metadata?.full_name as string) || "" }}
      cvs={(cvs ?? []) as SavedCvRow[]}
      analyses={(analyses ?? []) as AnalysisRow[]}
      pendingRequests={pendingRequests ?? 0}
    />
  );
}
