"use client";

import type { CVData } from "@/lib/cv/types";
import { getSupabaseBrowser } from "@/lib/supabase/client";

const REMOTE_ID_KEY = "dzhire.cv.remoteId";

export async function currentUserId(): Promise<string | null> {
  const sb = getSupabaseBrowser();
  if (!sb) return null;
  const { data } = await sb.auth.getUser();
  return data.user?.id ?? null;
}

/** Saves the builder CV to the signed-in user's account. Returns "guest" when not signed in. */
export async function saveCvToAccount(cv: CVData): Promise<"saved" | "guest" | "error"> {
  const sb = getSupabaseBrowser();
  const uid = await currentUserId();
  if (!sb || !uid) return "guest";
  const title = cv.personal.fullName ? `${cv.personal.fullName} — ${cv.personal.title || "CV"}` : "My CV";
  const remoteId = localStorage.getItem(REMOTE_ID_KEY);
  if (remoteId) {
    const { data, error } = await sb.from("saved_cvs").update({ title, data: cv }).eq("id", remoteId).select("id");
    if (!error && data && data.length) return "saved";
  }
  const { data, error } = await sb.from("saved_cvs").insert({ user_id: uid, title, data: cv }).select("id").single();
  if (error || !data) return "error";
  localStorage.setItem(REMOTE_ID_KEY, data.id);
  return "saved";
}

export function setActiveRemoteCv(id: string | null) {
  if (id) localStorage.setItem(REMOTE_ID_KEY, id);
  else localStorage.removeItem(REMOTE_ID_KEY);
}

/** Stores an ATS analysis or optimization in the user's history when signed in. */
export async function saveAnalysis(input: {
  kind: "ats" | "optimize";
  title: string;
  score?: number | null;
  matchScore?: number | null;
  report: unknown;
  optimizedCv?: CVData | null;
}): Promise<boolean> {
  const sb = getSupabaseBrowser();
  const uid = await currentUserId();
  if (!sb || !uid) return false;
  const { error } = await sb.from("analyses").insert({
    user_id: uid,
    kind: input.kind,
    title: input.title.slice(0, 200),
    score: input.score ?? null,
    match_score: input.matchScore ?? null,
    report: input.report,
    optimized_cv: input.optimizedCv ?? null,
  });
  return !error;
}
