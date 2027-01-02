import type { CvLang as Lang } from "@/i18n/config";

const FR = /\b(le|la|les|des|du|de|et|en|pour|avec|dans|une|un|sur|au|aux|par|est|sont|expérience|formation|compétences|langues|gestion|clients?|équipe|projets?)\b/g;
const EN = /\b(the|and|of|to|in|for|with|on|at|by|is|are|experience|education|skills|languages|management|customers?|team|projects?)\b/g;

/** Rough language of a CV text: French when French function words clearly dominate. */
export function detectCvLang(text: string): Lang {
  const t = text.toLowerCase();
  const fr = (t.match(FR) || []).length;
  const en = (t.match(EN) || []).length;
  return fr > en * 1.2 ? "fr" : "en";
}
