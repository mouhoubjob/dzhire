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

export const DEFAULT_TITLES: Record<SectionKey, string> = {
  summary: "Professional Summary",
  experience: "Work Experience",
  education: "Education",
  skills: "Skills",
  certifications: "Certifications",
  languages: "Languages",
  custom: "Additional Information",
};

export const SKILL_GROUP_TITLES = { professional: "Professional Skills", technical: "Technical Skills" } as const;
