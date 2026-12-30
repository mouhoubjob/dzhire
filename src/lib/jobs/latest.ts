import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { JobCard } from "@/components/jobs/JobBoard";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * Newest open jobs, read as a signed-out visitor (no cookies), so the home page can stay cached.
 * Returns an empty list when there are none or the database can't be reached: the section is then left out.
 */
export async function latestJobs(limit = 4): Promise<JobCard[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const { data } = await createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false } })
      .from("jobs")
      .select("id,company_name,title,wilaya,contract,salary,created_at")
      .eq("status", "open")
      .eq("hidden", false)
      .order("created_at", { ascending: false })
      .limit(limit)
      .abortSignal(AbortSignal.timeout(5000));
    return (data ?? []) as JobCard[];
  } catch {
    return [];
  }
}
