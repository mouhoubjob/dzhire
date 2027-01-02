import "server-only";
import { createClient } from "@supabase/supabase-js";
import { isUuid } from "@/lib/jobs/types";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from "@/lib/supabase/config";
import { countryNames, flagCode } from "./flags";
import type { Country, GulfJob, Scholarship } from "./types";

/** Reads as a signed-out visitor: the database itself leaves out hidden and expired rows. */
const visitor = () =>
  isSupabaseConfigured()
    ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: { persistSession: false },
        global: { fetch: (url, init) => fetch(url, { ...init, signal: AbortSignal.timeout(8000) }) },
      })
    : null;

/** Empty when nothing is published or the tables don't exist yet. */
export async function gulfJobs(country?: Country, limit = 300): Promise<GulfJob[]> {
  const sb = visitor();
  if (!sb) return [];
  let q = sb.from("gulf_jobs").select("*").order("created_at", { ascending: false }).limit(limit);
  if (country) q = q.eq("country", country);
  return ((await q).data ?? []) as GulfJob[];
}

export async function scholarships(limit = 300): Promise<Scholarship[]> {
  const sb = visitor();
  if (!sb) return [];
  const { data } = await sb.from("scholarships").select("*").order("deadline").limit(limit);
  return ((data ?? []) as Scholarship[]).map(withFlag);
}

const withFlag = (s: Scholarship): Scholarship => ({ ...s, flag: flagCode(s.country), countryName: countryNames(s.country) });

async function one<T>(table: "gulf_jobs" | "scholarships", id: string): Promise<T | null> {
  const sb = visitor();
  if (!sb || !isUuid(id)) return null;
  return (await sb.from(table).select("*").eq("id", id).maybeSingle()).data as T | null;
}
export const gulfJob = (id: string) => one<GulfJob>("gulf_jobs", id);
export const scholarship = async (id: string) => {
  const s = await one<Scholarship>("scholarships", id);
  return s && withFlag(s);
};
