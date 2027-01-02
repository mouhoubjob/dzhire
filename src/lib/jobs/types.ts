import { DATE_LOCALE, type Lang } from "@/i18n/config";

/** Jobs & applications. Tables and policies: supabase/jobs.sql */

export const CONTRACTS = ["cdi", "cdd", "part_time", "internship", "freelance", "other"] as const;
export type Contract = (typeof CONTRACTS)[number];

export const CONTRACT_LABELS: Record<Lang, Record<Contract, string>> = {
  en: { cdi: "Permanent (CDI)", cdd: "Fixed term (CDD)", part_time: "Part time", internship: "Internship", freelance: "Freelance", other: "Other" },
  fr: { cdi: "CDI", cdd: "CDD", part_time: "Temps partiel", internship: "Stage", freelance: "Freelance / mission", other: "Autre" },
  ar: { cdi: "عقد دائم (CDI)", cdd: "عقد محدد المدة (CDD)", part_time: "دوام جزئي", internship: "تربص", freelance: "عمل حر", other: "نوع آخر" },
};

export interface Job {
  id: string;
  employer_id: string;
  company_name: string;
  title: string;
  wilaya: string;
  contract: Contract;
  salary: string | null;
  description: string;
  status: "open" | "closed";
  hidden: boolean;
  created_at: string;
  updated_at: string;
}

export type ApplicationStatus = "sent" | "accepted" | "declined";

export interface Application {
  id: string;
  job_id: string;
  employer_id: string;
  candidate_id: string;
  message: string | null;
  status: ApplicationStatus;
  created_at: string;
  answered_at: string | null;
}

export const isUuid = (v: string | null | undefined): v is string => !!v && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v);

/** Fixed time zone, so the server and the browser print the same day. */
export const jobDate = (d: string, lang: Lang) =>
  new Date(d).toLocaleDateString(DATE_LOCALE[lang], { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Algiers" });
