import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AdminListings } from "@/components/listings/AdminListings";
import { langFromParams, lp } from "@/i18n/config";
import { isAdminEmail } from "@/lib/admin";
import { flagCode } from "@/lib/listings/flags";
import type { GulfJob, Scholarship } from "@/lib/listings/types";
import { getSupabaseAdmin, getSupabaseServer } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Admin · Listings", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminListingsPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langFromParams(params);
  const sb = await getSupabaseServer();
  const admin = getSupabaseAdmin();
  if (!sb || !admin) notFound();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) redirect(`${lp(lang, "/login")}?next=${lp(lang, "/admin/listings")}`);
  // Anyone else gets a plain 404, so the page doesn't reveal that it exists.
  if (!isAdminEmail(user.email)) notFound();

  const [jobs, grants] = await Promise.all([
    admin.from("gulf_jobs").select("*").order("created_at", { ascending: false }).limit(500),
    admin.from("scholarships").select("*").order("created_at", { ascending: false }).limit(500),
  ]);
  return <AdminListings jobs={(jobs.data ?? []) as GulfJob[]} scholarships={((grants.data ?? []) as Scholarship[]).map((s) => ({ ...s, flag: flagCode(s.country) }))} ready={!jobs.error && !grants.error} />;
}
