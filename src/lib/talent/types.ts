/** Video profiles & employer access. Tables and policies: supabase/talent.sql */

export const VIDEO_BUCKET = "candidate-videos";
export const MAX_VIDEO_SECONDS = 60;
/** A few seconds of slack for uploaded files whose metadata rounds up. */
export const MAX_UPLOAD_SECONDS = 65;
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
export const VIDEO_TYPES = ["video/webm", "video/mp4", "video/quicktime"] as const;
/** Signed playback links expire quickly so a video URL can't be passed around. */
export const SIGNED_URL_SECONDS = 600;

export interface CandidateProfile {
  user_id: string;
  full_name: string;
  headline: string;
  wilaya: string | null;
  experience_years: number;
  skills: string[];
  languages: string[];
  about: string | null;
  video_path: string | null;
  video_seconds: number | null;
  /** PDF in the private CV bucket. */
  cv_path: string | null;
  /** Candidate agreed to show the CV before accepting a request. */
  cv_public: boolean;
  visible: boolean;
  created_at: string;
  updated_at: string;
}

export type EmployerStatus = "pending" | "approved" | "rejected";

export interface Employer {
  user_id: string;
  company_name: string;
  rc_number: string;
  sector: string | null;
  wilaya: string | null;
  phone: string | null;
  website: string | null;
  status: EmployerStatus;
  created_at: string;
  reviewed_at: string | null;
}

export type RequestStatus = "pending" | "accepted" | "declined";

export interface ContactRequest {
  id: string;
  employer_id: string;
  candidate_id: string;
  message: string;
  status: RequestStatus;
  created_at: string;
  answered_at: string | null;
}

/** Splits a comma-separated field into a clean, de-duplicated list. */
export function toList(v: string, max: number, maxLen = 40): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of v.split(/[,;\n]/)) {
    const s = raw.trim().slice(0, maxLen);
    if (s && !seen.has(s.toLowerCase())) {
      seen.add(s.toLowerCase());
      out.push(s);
    }
    if (out.length >= max) break;
  }
  return out;
}

/** Best supported recording format: MP4 on Safari/iOS, WebM elsewhere. */
export function pickRecorderMime(): string {
  if (typeof MediaRecorder === "undefined") return "";
  const options = ["video/mp4;codecs=avc1,mp4a", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"];
  return options.find((m) => MediaRecorder.isTypeSupported(m)) ?? "";
}

export const extForMime = (mime: string) => (mime.includes("mp4") ? "mp4" : mime.includes("quicktime") ? "mov" : "webm");
