import type { CVData, ExperienceItem, EducationItem } from "./types";
import { cvLabels } from "./types";

/** Skills split into "Professional Skills" and "Technical Skills" (empty groups are left out). */
export function skillGroups(cv: CVData): { title: string; items: string[] }[] {
  const L = cvLabels(cv);
  return [
    { title: L.professionalSkills, items: cv.skills.filter((s) => s.trim()) },
    { title: L.technicalSkills, items: (cv.technicalSkills ?? []).filter((s) => s.trim()) },
  ].filter((g) => g.items.length);
}

export function contactLine(cv: CVData): string {
  const p = cv.personal;
  return [p.email, p.phone, p.location, p.linkedin, p.website].filter((v) => v && v.trim()).join("  |  ");
}

export function dateRange(start: string, end: string, current = false, cv?: Pick<CVData, "lang">): string {
  const e = current ? cvLabels(cv ?? {}).present : end;
  if (start && e) return `${start} – ${e}`;
  return start || e || "";
}

export function expMeta(x: ExperienceItem): string {
  return [x.company, x.location].filter(Boolean).join(", ");
}

export function eduMeta(x: EducationItem): string {
  return [x.school, x.location].filter(Boolean).join(", ");
}

export function fileBaseName(cv: CVData): string {
  const raw = cv.personal.fullName.trim();
  const n = (/^(full name|nom complet)$/i.test(raw) ? "" : raw).replace(/[^\p{L}\p{N}]+/gu, "_").replace(/^_|_$/g, "");
  return n ? `${n}_CV` : "DZHire_CV";
}

/** Plain-text rendering of a CV — used to send builder content to the ATS checker. */
export function cvToText(cv: CVData): string {
  const out: string[] = [];
  out.push(cv.personal.fullName, cv.personal.title, contactLine(cv), "");
  for (const s of cv.sections) {
    if (!s.visible) continue;
    const body: string[] = [];
    switch (s.type) {
      case "summary":
        if (cv.summary.trim()) body.push(cv.summary);
        break;
      case "experience":
        for (const x of cv.experience) {
          body.push(`${x.role} — ${expMeta(x)}`, dateRange(x.start, x.end, x.current, cv));
          x.bullets.filter(Boolean).forEach((b) => body.push(`• ${b}`));
          body.push("");
        }
        break;
      case "education":
        for (const x of cv.education) {
          body.push(`${x.degree} — ${eduMeta(x)}`, dateRange(x.start, x.end));
          if (x.details) body.push(x.details);
          body.push("");
        }
        break;
      case "skills":
        skillGroups(cv).forEach((g) => body.push(`${g.title}${cvLabels(cv).colon} ${g.items.join(", ")}`));
        break;
      case "certifications":
        cv.certifications.forEach((c) => body.push([c.name, c.issuer, c.year].filter(Boolean).join(" — ")));
        break;
      case "languages":
        cv.languages.forEach((l) => body.push([l.name, l.level].filter(Boolean).join(" — ")));
        break;
      case "custom":
        (cv.custom[s.id] || []).forEach((c) => {
          body.push([c.heading, c.subheading].filter(Boolean).join(" — "));
          if (c.body) body.push(c.body);
        });
        break;
    }
    if (body.some((l) => l.trim())) {
      out.push(s.title.toUpperCase(), ...body, "");
    }
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
