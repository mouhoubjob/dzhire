import type { CvLang as Lang } from "@/i18n/config";
import { sampleCV, templateCV } from "./sample";
import type { CVData } from "./types";
import { OLD_FR_TITLES, SECTION_TITLES } from "./types";

/*
 * A browser keeps the last CV opened in the builder. When that CV is one of our models, or still contains
 * pieces of one, those pieces must follow the current model and the page's language; whatever the person
 * typed must never change. So a CV is compared piece by piece: contact fields, title, summary, each job,
 * each study, and the lists.
 */

const LANGS = ["en", "fr"] as const;

/** Fingerprint of one piece of a CV, without its id. */
export function pieceHash(name: string, piece: unknown): string {
  const text = name + JSON.stringify(piece, (k, v) => (k === "id" ? undefined : v));
  let h = 0x811c9dc5;
  for (const c of text) h = Math.imul(h ^ c.codePointAt(0)!, 0x01000193) >>> 0;
  return h.toString(36);
}

/** The pieces of a CV, by name. Jobs and studies are taken one by one. */
export function pieces(cv: CVData): [string, unknown][] {
  return [
    ["title", cv.personal.title],
    ["summary", cv.summary],
    ...cv.experience.map((x): [string, unknown] => ["job", x]),
    ...cv.education.map((x): [string, unknown] => ["study", x]),
    ["skills", [cv.skills, cv.technicalSkills ?? []]],
    ["certs", cv.certifications],
    ["langs", cv.languages],
  ];
}

/**
 * Pieces of the models offered before 31 December 2026, still saved in some browsers. The first ones named
 * a made-up person, companies and a profession. When the models change, add the previous ones here.
 */
const OLD = new Set("10jm672 10my0f1 12m2apa 12m4m53 15fkn5v 15rb914 16d7vk9 1ccg5xs 1d53jyp 1dcxa8l 1hxcmva 1i8n4ia 1j0d4m3 1jodgd5 1l3qt06 1mu3wwq 1rs1n9t 1t4a7ya 1v46edp 36i9r3 3oykje aoiwg1 c2ezj4 ggbpfc hm0zkg j7in6g jjtwel oaz89n obkfxu peimse qy7nip rpc8f4 v1mzd8 y6jcob ztljoo".split(" "));

/** Contact details printed in the models, past and present. */
const PLACEHOLDERS = new Set([
  "FULL NAME", "NOM COMPLET", "FIRST NAME LAST NAME", "name@email.com", "nom@email.com", "+000 000 000 000",
  "City, Country", "Ville, Pays", "linkedin.com/in/yourname", "linkedin.com/in/votrenom",
]);

/** The made-up person of the first example. A real namesake, or someone who lives in Algiers, is not concerned. */
const FIRST_PERSON = { fullName: "Amina Benali", email: "amina.benali@email.com", phone: "+213 555 12 34 56", location: "Algiers, Algeria", linkedin: "linkedin.com/in/aminabenali" };

const current = {
  template: new Set(LANGS.flatMap((l) => pieces(templateCV(l)).map(([n, p]) => pieceHash(n, p)))),
  example: new Set(LANGS.flatMap((l) => pieces(sampleCV(l)).map(([n, p]) => pieceHash(n, p)))),
};

/** The model a piece comes from, or null when a person wrote it. Old models are replaced by the template. */
function origin(name: string, piece: unknown): "template" | "example" | null {
  const h = pieceHash(name, piece);
  return current.template.has(h) || OLD.has(h) ? "template" : current.example.has(h) ? "example" : null;
}

/** Job titles that stand for "to be completed" as long as nothing else in the CV was written by a person. */
const FILLER_TITLES = new Set(["Admin", "Intitulé du poste visé", "Nom du poste visé"]);

const isPlaceholder = (v: string) => PLACEHOLDERS.has(v.trim());

/** Has a person written the main text (summary, a job or a study)? */
const hasOwnText = (cv: CVData) => pieces(cv).some(([n, p]) => (n === "job" || n === "study" || (n === "summary" && cv.summary.trim() !== "")) && !origin(n, p));

/** Is there anything left from one of our models? */
const hasModelText = (cv: CVData) => pieces(cv).some(([n, p]) => origin(n, p));

/** Order of the sections in the first models: skills came before certifications. */
const OLD_ORDER = "summary,experience,education,skills,certifications,languages";

/**
 * Puts a CV in a language: what comes from a model is replaced by the current model in that language, standard
 * headings are translated, and what the person wrote stays as it is.
 */
export function putInLanguage(cv: CVData, lang: Lang): CVData {
  const m = { template: templateCV(lang), example: sampleCV(lang) };
  const swap = <T,>(name: string, piece: T, pick: (model: CVData) => T): T => {
    const o = origin(name, piece);
    return o ? pick(m[o]) : piece;
  };
  const list = <T extends { id: string }>(name: string, items: T[], pick: (model: CVData) => T[]): T[] =>
    items.flatMap((x, i) => {
      const o = origin(name, x);
      if (!o) return [x];
      const y = pick(m[o])[i];
      return y ? [{ ...y, id: x.id }] : []; // more model items than the current model has: drop the extra ones
    });
  const p = cv.personal;
  const blank = m.template.personal;
  const firstPerson = p.email.trim() === FIRST_PERSON.email || p.phone.trim() === FIRST_PERSON.phone || p.linkedin.trim() === FIRST_PERSON.linkedin;
  const field = (k: keyof typeof FIRST_PERSON) => (isPlaceholder(p[k]) || (firstPerson && p[k].trim() === FIRST_PERSON[k]) ? blank[k] : p[k]);
  const standard = (s: CVData["sections"][number]) =>
    s.type !== "custom" && [SECTION_TITLES.en[s.type], SECTION_TITLES.fr[s.type], OLD_FR_TITLES[s.type]].some((t) => t?.toLowerCase() === s.title.trim().toLowerCase());
  const [skills, technicalSkills] = swap("skills", [cv.skills, cv.technicalSkills ?? []], (x) => [x.skills, x.technicalSkills ?? []]);

  let sections = cv.sections.map((s) => (standard(s) ? { ...s, title: SECTION_TITLES[lang][s.type] } : s));
  if (hasModelText(cv) && sections.map((s) => s.type).join() === OLD_ORDER)
    sections = m.template.sections.map((s) => sections.find((x) => x.type === s.type) ?? s);

  return {
    ...cv,
    lang,
    personal: { ...p, fullName: field("fullName"), email: field("email"), phone: field("phone"), location: field("location"), linkedin: field("linkedin"), title: swap("title", p.title, (x) => x.personal.title) },
    summary: swap("summary", cv.summary, (x) => x.summary),
    experience: list("job", cv.experience, (x) => x.experience),
    education: list("study", cv.education, (x) => x.education),
    skills,
    technicalSkills,
    certifications: swap("certs", cv.certifications, (x) => x.certifications),
    languages: swap("langs", cv.languages, (x) => x.languages),
    sections,
  };
}

/** What the builder opens for the CV saved in this browser (or for none), on a page in `lang`. */
export function cvToOpen(saved: CVData | null, lang: Lang): CVData {
  if (!saved) return templateCV(lang);
  // Nothing but our own models: start again from the current one, complete.
  if (!hasOwnText(saved) && pieces(saved).filter(([n]) => n === "job" || n === "study").length > 0) {
    const full = pieces(saved).some(([n, p]) => origin(n, p) === "example") ? sampleCV(lang) : templateCV(lang);
    const kept = putInLanguage(saved, lang);
    if (FILLER_TITLES.has(saved.personal.title.trim()) && kept.personal.fullName === full.personal.fullName) kept.personal.title = full.personal.title;
    return {
      ...kept,
      experience: saved.experience.length ? full.experience : [],
      education: saved.education.length ? full.education : [],
    };
  }
  // The person's text decides the language; only leftovers of a model are refreshed.
  return hasModelText(saved) ? putInLanguage(saved, saved.lang === "fr" ? "fr" : "en") : saved;
}
