import type { Lang } from "@/i18n/config";

export type SectionKey =
  | "summary"
  | "experience"
  | "education"
  | "skills"
  | "certifications"
  | "languages"
  | "custom";

export interface PersonalInfo {
  fullName: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  website: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  start: string;
  end: string;
  current: boolean;
  bullets: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  school: string;
  location: string;
  start: string;
  end: string;
  details: string;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  year: string;
}

export interface LanguageItem {
  id: string;
  name: string;
  level: string;
}

export interface CustomItem {
  id: string;
  heading: string;
  subheading: string;
  body: string;
}

export interface Section {
  id: string;
  type: SectionKey;
  title: string;
  visible: boolean;
}

export interface CVData {
  version: 1;
  /** Language of the CV's own headings and labels. Missing on CVs saved before French support: treated as English. */
  lang?: Lang;
  personal: PersonalInfo;
  summary: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  /** Professional skills (soft / business skills) */
  skills: string[];
  /** Technical skills (tools, software, technical methods). Optional for CVs saved before it existed. */
  technicalSkills?: string[];
  certifications: CertificationItem[];
  languages: LanguageItem[];
  /** custom section id -> items */
  custom: Record<string, CustomItem[]>;
  sections: Section[];
  updatedAt: string;
}

export const SECTION_TITLES: Record<Lang, Record<SectionKey, string>> = {
  en: {
    summary: "Professional Summary",
    experience: "Work Experience",
    education: "Education",
    skills: "Skills",
    certifications: "Certifications",
    languages: "Languages",
    custom: "Additional Information",
  },
  fr: {
    summary: "Profil professionnel",
    experience: "Expérience professionnelle",
    education: "Formation",
    skills: "Compétences",
    certifications: "Certifications",
    languages: "Langues",
    custom: "Informations complémentaires",
  },
};

/** English titles (kept for existing imports). */
export const DEFAULT_TITLES = SECTION_TITLES.en;

/** Words printed inside the CV itself (exports and preview), in the CV's language. */
export const CV_LABELS = {
  en: {
    professionalSkills: "Professional Skills",
    technicalSkills: "Technical Skills",
    present: "Present",
    colon: ":",
    fullName: "FULL NAME",
    jobTitle: "Job Title",
    degree: "Degree",
    document: "Curriculum Vitae",
  },
  fr: {
    professionalSkills: "Compétences professionnelles",
    technicalSkills: "Compétences techniques",
    present: "Aujourd'hui",
    colon: " :",
    fullName: "NOM COMPLET",
    jobTitle: "Intitulé du poste",
    degree: "Diplôme",
    document: "Curriculum Vitae",
  },
} as const;

export const cvLabels = (cv: Pick<CVData, "lang">) => CV_LABELS[cv.lang === "fr" ? "fr" : "en"];

/** @deprecated use cvLabels(cv) */
export const SKILL_GROUP_TITLES = { professional: CV_LABELS.en.professionalSkills, technical: CV_LABELS.en.technicalSkills } as const;
