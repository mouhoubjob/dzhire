import type { CvLang as Lang } from "@/i18n/config";
import type { CVData, Section } from "./types";
import { SECTION_TITLES } from "./types";

/** Shape returned by the AI optimizer for a CV (mirrors StructuredCv in lib/ai.ts). */
export interface StructuredCvLike {
  personal: CVData["personal"];
  summary: string;
  experience: { role: string; company: string; location: string; start: string; end: string; current: boolean; bullets: string[] }[];
  education: { degree: string; school: string; location: string; start: string; end: string; details: string }[];
  skills: string[];
  technicalSkills?: string[];
  certifications: { name: string; issuer: string; year: string }[];
  languages: { name: string; level: string }[];
  otherSections: { title: string; items: { heading: string; subheading: string; body: string }[] }[];
}

let n = 0;
const id = (p: string) => `${p}-${Date.now().toString(36)}-${(n++).toString(36)}`;

export function structuredToCv(s: StructuredCvLike, lang: Lang = "en"): CVData {
  const sections: Section[] = [];
  const add = (type: Exclude<Section["type"], "custom">, present: boolean) => {
    if (present) sections.push({ id: type, type, title: SECTION_TITLES[lang][type], visible: true });
  };
  add("summary", !!s.summary.trim());
  add("experience", s.experience.length > 0);
  add("education", s.education.length > 0);
  add("certifications", s.certifications.length > 0);
  add("skills", s.skills.length > 0 || (s.technicalSkills?.length ?? 0) > 0);
  add("languages", s.languages.length > 0);

  const custom: CVData["custom"] = {};
  for (const o of s.otherSections) {
    if (!o.items.length) continue;
    const sid = id("custom");
    sections.push({ id: sid, type: "custom", title: o.title || "Additional Information", visible: true });
    custom[sid] = o.items.map((it) => ({ id: id("c"), ...it }));
  }

  return {
    version: 1,
    lang,
    personal: s.personal,
    summary: s.summary,
    experience: s.experience.map((x) => ({ id: id("exp"), ...x, end: x.current ? "" : x.end })),
    education: s.education.map((x) => ({ id: id("edu"), ...x })),
    skills: s.skills,
    technicalSkills: s.technicalSkills ?? [],
    certifications: s.certifications.map((x) => ({ id: id("cert"), ...x })),
    languages: s.languages.map((x) => ({ id: id("lang"), ...x })),
    custom,
    sections,
    updatedAt: new Date().toISOString(),
  };
}
