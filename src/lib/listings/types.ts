import { DATE_LOCALE, type Lang } from "@/i18n/config";

/** Gulf jobs and scholarships added by the site owner. Tables and policies: supabase/gulf.sql */

export const COUNTRIES = ["ae", "qa", "sa"] as const;
export type Country = (typeof COUNTRIES)[number];

export const COUNTRY: Record<Country, { slug: string } & Record<Lang, { name: string; in: string }>> = {
  ae: { slug: "uae", en: { name: "United Arab Emirates", in: "in the UAE" }, fr: { name: "Émirats arabes unis", in: "aux Émirats arabes unis" }, ar: { name: "الإمارات", in: "في الإمارات" } },
  qa: { slug: "qatar", en: { name: "Qatar", in: "in Qatar" }, fr: { name: "Qatar", in: "au Qatar" }, ar: { name: "قطر", in: "في قطر" } },
  sa: { slug: "saudi-arabia", en: { name: "Saudi Arabia", in: "in Saudi Arabia" }, fr: { name: "Arabie saoudite", in: "en Arabie saoudite" }, ar: { name: "السعودية", in: "في السعودية" } },
};

export const LEVELS = ["bachelor", "master", "phd", "training"] as const;
export type Level = (typeof LEVELS)[number];
export const LEVEL_LABELS: Record<Lang, Record<Level, string>> = {
  en: { bachelor: "Bachelor", master: "Master", phd: "PhD", training: "Training / exchange" },
  fr: { bachelor: "Licence", master: "Master", phd: "Doctorat", training: "Formation / échange" },
  ar: { bachelor: "ليسانس", master: "ماستر", phd: "دكتوراه", training: "تدريب أو تبادل طلابي" },
};
export const FUNDING_LABELS: Record<Lang, Record<"full" | "partial", string>> = {
  en: { full: "Fully funded", partial: "Partly funded" },
  fr: { full: "Financement complet", partial: "Financement partiel" },
  ar: { full: "تمويل كامل", partial: "تمويل جزئي" },
};

export interface GulfJob {
  id: string;
  country: Country;
  title: string;
  company: string;
  city: string | null;
  salary: string | null;
  description: string;
  requirements: string;
  apply_url: string;
  deadline: string | null;
  from_abroad: boolean;
  checked_on: string;
  hidden: boolean;
  created_at: string;
}

export interface Scholarship {
  id: string;
  title: string;
  provider: string;
  country: string;
  /** Added when read: two-letter code for the flag, when the name is recognised. */
  flag?: string | null;
  /** Added when read: the country in each language of the site. */
  countryName?: Record<Lang, string>;
  levels: Level[];
  funding: "full" | "partial";
  covers: string | null;
  description: string;
  requirements: string;
  apply_url: string;
  deadline: string;
  checked_on: string;
  hidden: boolean;
  created_at: string;
}

/** Today in Algiers as YYYY-MM-DD, the same day the database policies use. */
export const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Algiers" }).format(new Date());

const DAY = 86_400_000;
/** Days from today until a YYYY-MM-DD date (0 = today, negative = past). */
export const daysLeft = (date: string) => Math.round((Date.parse(date) - Date.parse(today())) / DAY);

export const STALE_DAYS = 45;
/** Same rule as the public policies in gulf.sql. */
export const isOnline = (x: { hidden: boolean; deadline: string | null; checked_on: string }) =>
  !x.hidden && (x.deadline ? daysLeft(x.deadline) >= 0 : daysLeft(x.checked_on) >= -STALE_DAYS);

export const listingDate = (d: string, lang: Lang) =>
  new Date(`${d.slice(0, 10)}T12:00:00Z`).toLocaleDateString(DATE_LOCALE[lang], { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
};
