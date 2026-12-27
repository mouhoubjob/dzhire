import type { SupabaseClient } from "@supabase/supabase-js";
import { SIGNED_URL_SECONDS } from "./types";

/** Candidate CVs. Column, bucket and policies: supabase/cv.sql */
export const CV_BUCKET = "candidate-cvs";
export const MAX_CV_BYTES = 5 * 1024 * 1024;

/** Checks the file's own signature, not just its name. */
export async function isPdf(file: Blob): Promise<boolean> {
  return (await file.slice(0, 1024).text()).includes("%PDF-");
}

/**
 * Opens a private CV in a new tab through a short-lived link. Storage policies decide who may.
 * The tab is opened before the request, otherwise browsers block it as a pop-up.
 */
export async function openSignedCv(sb: SupabaseClient, path: string): Promise<boolean> {
  const tab = window.open("", "_blank");
  if (tab) tab.opener = null;
  const { data } = await sb.storage
    .from(CV_BUCKET)
    .createSignedUrl(path, SIGNED_URL_SECONDS)
    .catch(() => ({ data: null }));
  if (!data?.signedUrl) {
    tab?.close();
    return false;
  }
  if (tab) tab.location.href = data.signedUrl;
  else window.location.href = data.signedUrl;
  return true;
}
