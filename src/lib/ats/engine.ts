import { ACTION_VERBS, KNOWN_PHRASES, SECTION_RULES, STOPWORDS, WEAK_PHRASES, type SectionRule } from "./lexicon";
import type { AtsReport, CategoryResult, Finding, KeywordReport, Recommendation, Status } from "./types";

/* ------------------------------------------------------------------ */
/* Text helpers                                                        */
/* ------------------------------------------------------------------ */

const norm = (s: string) => s.toLowerCase().normalize("NFKC").replace(/[’']/g, "'").replace(/\s+/g, " ");
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
const status = (score: number): Status => (score >= 75 ? "good" : score >= 50 ? "fair" : "poor");
const wordsOf = (s: string) => s.split(/\s+/).filter(Boolean);

function stem(w: string) {
  if (w.length > 4 && w.endsWith("ies")) return w.slice(0, -3) + "y";
  if (w.length > 4 && /(ches|shes|xes|ses)$/.test(w)) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) return w.slice(0, -1);
  return w;
}

function tokenize(s: string): string[] {
  return norm(s)
    .split(/[^\p{L}\p{N}+#./-]+/u)
    .map((t) => t.replace(/^[./-]+|[./-]+$/g, ""))
    .filter((t) => t.length > 1 && !STOPWORDS.has(t) && !/^\d+$/.test(t));
}

export function containsTerm(haystack: string, term: string): boolean {
  const t = norm(term);
  const variants = new Set([t, stem(t), t.endsWith("y") ? t.slice(0, -1) + "ies" : t + "s"]);
  for (const v of variants) {
    const re = new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRe(v)}($|[^\\p{L}\\p{N}])`, "u");
    if (re.test(haystack)) return true;
  }
  return false;
}

/* ------------------------------------------------------------------ */
/* Keyword extraction & job matching                                   */
/* ------------------------------------------------------------------ */

export function extractKeywords(jd: string, max = 25): string[] {
  const text = norm(jd);
  const scores = new Map<string, number>();
  const bump = (k: string, n: number) => scores.set(k, (scores.get(k) || 0) + n);

  for (const p of KNOWN_PHRASES) if (containsTerm(text, p)) bump(p, 6 + (text.split(p).length - 1));

  const rawWords = text.split(/[^\p{L}\p{N}+#.]+/u).filter(Boolean);
  for (let i = 0; i < rawWords.length - 1; i++) {
    const a = rawWords[i], b = rawWords[i + 1];
    if (STOPWORDS.has(a) || STOPWORDS.has(b) || a.length < 3 || b.length < 3) continue;
    const bg = `${a} ${b}`;
    const c = text.split(bg).length - 1;
    if (c >= 2) bump(bg, 3 + c);
  }

  const counts = new Map<string, { n: number; surface: string }>();
  tokenize(jd).forEach((t) => {
    const k = stem(t);
    const cur = counts.get(k);
    counts.set(k, { n: (cur?.n || 0) + 1, surface: cur?.surface ?? t });
  });
  for (const [, { n, surface }] of counts) {
    if (surface.length < 3 || STOPWORDS.has(stem(surface))) continue;
    const technical = /[+#.]|\d/.test(surface) || surface.length >= 8;
    if (n < 2 && !technical) continue;
    bump(surface, n * 1.5 + (technical ? 1.5 : 0));
  }

  const ranked = [...scores.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => k);
  const picked: string[] = [];
  for (const k of ranked) {
    if (picked.length >= max) break;
    if (!k.includes(" ") && picked.some((p) => p.includes(" ") && p.split(" ").includes(k))) continue;
    if (picked.some((p) => stem(p) === stem(k))) continue;
    picked.push(k);
  }
  return picked;
}

export function keywordMatch(cv: string, jd: string): KeywordReport {
  const keys = extractKeywords(jd);
  const hay = norm(cv);
  const matched: string[] = [];
  const missing: string[] = [];
  keys.forEach((k) => (containsTerm(hay, k) ? matched : missing).push(k));
  return { matched, missing, matchRate: keys.length ? Math.round((matched.length / keys.length) * 100) : 0 };
}

/* ------------------------------------------------------------------ */
/* Section segmentation                                                */
/* ------------------------------------------------------------------ */

type SecKey = SectionRule["key"];

function headingKey(line: string): SecKey | null {
  const l = line.trim();
  if (!l || l.length > 48 || wordsOf(l).length > 5) return null;
  for (const r of SECTION_RULES) {
    const re = new RegExp(r.patterns.source, "i");
    if (re.test(l)) return r.key;
  }
  return null;
}

export function segment(text: string): { header: string; sections: Partial<Record<SecKey, string>> } {
  const lines = text.split(/\r?\n/);
  const sections: Partial<Record<SecKey, string>> = {};
  const header: string[] = [];
  let current: SecKey | null = null;
  for (const line of lines) {
    const k = headingKey(line);
    if (k) {
      current = k;
      sections[k] = sections[k] ?? "";
      continue;
    }
    if (current) sections[current] += line + "\n";
    else header.push(line);
  }
  return { header: header.join("\n"), sections };
}

function bulletLines(text: string): string[] {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const marker = /^([•\-–*▪◦●■►]|\d+[.)])\s+/;
  const bullets = lines.filter((l) => marker.test(l)).map((l) => l.replace(marker, ""));
  if (bullets.length >= 3) return bullets;
  // PDF extraction often drops bullet glyphs: fall back to sentence-like lines
  return lines.filter((l) => wordsOf(l).length >= 6 && wordsOf(l).length <= 45 && !/^\S+@\S+$/.test(l));
}

const firstWord = (s: string) => norm(s).split(/[\s,:;]/)[0]?.replace(/[^\p{L}]/gu, "") ?? "";
const isQuantified = (s: string) => /(\d+\s?[%+]?|\$|€|£|\bDZD\b|\bDA\b|million|milliard|\bk\b)/i.test(s);

/* ------------------------------------------------------------------ */
/* Scoring                                                             */
/* ------------------------------------------------------------------ */

/**
 * DZHire ATS compatibility assessment.
 * Six weighted categories, each scored 0–100 from deterministic checks on the CV text.
 * Weights: Experience 25 · Skills & Keywords 20 · Structure 20 · Formatting 15 · Summary 10 · Content 10.
 */
export const WEIGHTS = { experience: 25, keywords: 20, structure: 20, formatting: 15, summary: 10, content: 10 } as const;

export function analyzeCv(cvText: string, jobDescription?: string): AtsReport {
  const text = cvText.replace(/ /g, " ").replace(/\r/g, "").trim();
  const lower = norm(text);
  const words = wordsOf(text).length;
  const hasJD = !!jobDescription && wordsOf(jobDescription).length >= 15;
  const { header, sections } = segment(text);
  const recs: Recommendation[] = [];
  const cats: CategoryResult[] = [];

  /* ---------- CV Structure: sections + contact details ---------- */
  const email = /[\w.+-]+@[\w-]+\.[\w.-]+/.test(text);
  const phone = /(\+?\d[\d\s().-]{7,}\d)/.test(text);
  const linkedin = /linkedin\.com\/(in|pub)\//i.test(text);
  const location =
    /\b(algiers|alger|oran|constantine|annaba|blida|s[ée]tif|tlemcen|b[ée]ja[ïi]a|batna|tizi[- ]ouzou|algeria|alg[ée]rie|tunisia|tunisie|morocco|maroc|france|paris|london|dubai|canada|montreal|montr[ée]al|qatar|doha|riyadh)\b/i.test(text) ||
    /\b[A-Z][a-zé]+,\s*[A-Z][a-zé]+\b/.test(header);
  const found = SECTION_RULES.filter((r) => sections[r.key] !== undefined);
  const missingReq = SECTION_RULES.filter((r) => r.required && sections[r.key] === undefined);
  const reqTotal = SECTION_RULES.filter((r) => r.required).length;
  const contactPts = (email ? 12 : 0) + (phone ? 10 : 0) + (linkedin ? 4 : 0) + (location ? 4 : 0); // /30
  const sectionPts = ((reqTotal - missingReq.length) / reqTotal) * 60; // /60
  const optionalPts = Math.min(found.filter((r) => !r.required).length, 2) * 5; // /10
  const structure: Finding[] = [
    { ok: email, text: email ? "Email address is easy to find" : "No email address detected" },
    { ok: phone, text: phone ? "Phone number included" : "No phone number detected" },
    { ok: linkedin, text: linkedin ? "LinkedIn profile included" : "No LinkedIn profile URL" },
    { ok: location, text: location ? "Location included" : "City and country not detected" },
    ...found.map((r) => ({ ok: true, text: `Clear “${r.label}” section` })),
    ...missingReq.map((r) => ({ ok: false, text: `No clearly labelled “${r.label}” section` })),
  ];
  cats.push(mk("structure", "CV Structure", contactPts + sectionPts + optionalPts, WEIGHTS.structure, structure));
  if (!email || !phone)
    recs.push({ priority: "high", title: "Complete your contact details", detail: "Put your email and phone number as plain text at the top of the CV — not inside a header, image or text box, which many ATS skip." });
  if (missingReq.length)
    recs.push({
      priority: "high",
      title: `Add standard section headings: ${missingReq.map((r) => r.label).join(", ")}`,
      detail: "ATS map your CV using conventional headings. Put each heading on its own line, e.g. “Work Experience”, “Education”, “Skills”.",
    });
  if (!linkedin)
    recs.push({ priority: "low", title: "Add your LinkedIn URL", detail: "Use the short form linkedin.com/in/yourname next to your email and phone." });

  /* ---------- Professional Summary ---------- */
  const summary = (sections.summary ?? "").trim();
  const sw = wordsOf(summary).length;
  const sumFind: Finding[] = [];
  let sumScore = 0;
  if (!summary) {
    sumFind.push({ ok: false, text: "No professional summary found" });
    recs.push({ priority: "high", title: "Add a professional summary", detail: "Open with 3–4 lines: your target title, years of experience, 2–3 core skills from the job ad and one measurable achievement." });
  } else {
    sumScore += 35;
    const goodLen = sw >= 30 && sw <= 110;
    sumScore += goodLen ? 25 : sw >= 15 ? 12 : 0;
    sumFind.push({ ok: goodLen, text: goodLen ? `Good summary length (${sw} words)` : sw < 30 ? `Summary is short (${sw} words) — aim for 40–80` : `Summary is long (${sw} words) — keep it under 100` });
    const years = /\b\d+\+?\s*(years?|ans|yrs)\b/i.test(summary);
    sumScore += years ? 15 : 0;
    sumFind.push({ ok: years, text: years ? "States years of experience" : "Mention your years of experience" });
    const metric = isQuantified(summary);
    sumScore += metric ? 15 : 0;
    sumFind.push({ ok: metric, text: metric ? "Includes a measurable achievement" : "Add one measurable achievement" });
    const fp = (norm(summary).match(/\b(i|my|me|je|mon|ma|mes)\b/g) || []).length;
    sumScore += fp <= 1 ? 10 : 0;
    sumFind.push({ ok: fp <= 1, text: fp <= 1 ? "Concise, third-person-free voice" : "Remove first-person pronouns (I, my)" });
    if (!goodLen || !metric)
      recs.push({ priority: "medium", title: "Strengthen your summary", detail: "Target 40–80 words, name your target role, years of experience, top skills and one result with a number." });
  }
  cats.push(mk("summary", "Professional Summary", sumScore, WEIGHTS.summary, sumFind));

  /* ---------- Experience Quality ---------- */
  const expText = sections.experience ?? (sections.summary !== undefined ? "" : text);
  const bullets = bulletLines(expText || text);
  const quantified = bullets.filter(isQuantified);
  const actioned = bullets.filter((b) => ACTION_VERBS.has(firstWord(b)));
  const qRate = bullets.length ? quantified.length / bullets.length : 0;
  const aRate = bullets.length ? actioned.length / bullets.length : 0;
  const roleDates = (expText.match(/\b(19|20)\d{2}\b/g) || []).length + (/(present|current|aujourd'hui|actuel)/i.test(expText) ? 1 : 0);
  let expScore = 0;
  if (!sections.experience && bullets.length < 3) {
    expScore = 15;
  } else {
    expScore = Math.min(bullets.length, 8) * 3.75 + qRate * 30 + aRate * 25 + (roleDates >= 2 ? 15 : roleDates === 1 ? 7 : 0);
  }
  cats.push(
    mk("experience", "Experience Quality", expScore, WEIGHTS.experience, [
      { ok: bullets.length >= 6, text: `${bullets.length} achievement bullet${bullets.length === 1 ? "" : "s"} detected` },
      { ok: qRate >= 0.4, text: `${quantified.length} of ${bullets.length} bullets show measurable results` },
      { ok: aRate >= 0.5, text: `${actioned.length} of ${bullets.length} bullets start with a strong action verb` },
      { ok: roleDates >= 2, text: roleDates >= 2 ? "Roles include dates" : "Add start and end dates to every role" },
    ]),
  );
  if (qRate < 0.4)
    recs.push({ priority: "high", title: "Quantify your achievements", detail: "Add numbers to at least half of your bullets: % growth, revenue, money or time saved, team size, clients served, projects delivered." });
  if (aRate < 0.5)
    recs.push({ priority: "medium", title: "Start bullets with action verbs", detail: "Replace “Responsible for…” with verbs like Led, Built, Increased, Reduced, Launched, Negotiated or Optimized." });
  if (bullets.length < 6)
    recs.push({ priority: "medium", title: "Describe more achievements", detail: "List 3–5 achievement bullets for each recent role, focused on results rather than duties." });

  /* ---------- Skills & Keywords ---------- */
  let keywords: KeywordReport | null = null;
  const skillsText = sections.skills ?? "";
  const skillItems = skillsText.split(/[,•|\n;·]/).map((s) => s.trim()).filter((s) => s && s.length < 45);
  const known = KNOWN_PHRASES.filter((p) => containsTerm(lower, p));
  const kwFind: Finding[] = [
    { ok: skillItems.length >= 6, text: skillItems.length ? `${skillItems.length} skills listed in a dedicated section` : "No dedicated skills list detected" },
    { ok: known.length >= 5, text: `${known.length} recognised industry skills and tools` },
  ];
  let kwScore: number;
  if (hasJD) {
    keywords = keywordMatch(text, jobDescription!);
    kwScore = keywords.matchRate * 0.75 + Math.min(skillItems.length, 10) * 1.5 + Math.min(known.length, 10);
    kwFind.unshift({ ok: keywords.matchRate >= 60, text: `${keywords.matched.length} of ${keywords.matched.length + keywords.missing.length} job keywords found in your CV` });
    if (keywords.missing.length)
      recs.push({
        priority: keywords.matchRate < 50 ? "high" : "medium",
        title: "Close the keyword gap with the job description",
        detail: `Add these terms where they truthfully describe your experience: ${keywords.missing.slice(0, 8).join(", ")}.`,
      });
  } else {
    kwScore = Math.min(skillItems.length, 12) * 4.5 + Math.min(known.length, 10) * 4.6;
    kwFind.push({ ok: false, text: "Add a job description to measure keyword match" });
  }
  if (skillItems.length < 6)
    recs.push({ priority: "medium", title: "Build out your Skills section", detail: "List 8–15 hard skills, tools and methods that appear in the jobs you target, separated by commas." });
  cats.push(mk("keywords", "Skills and Keywords", kwScore, WEIGHTS.keywords, kwFind));

  /* ---------- Formatting & readability / ATS compatibility ---------- */
  const fmtFind: Finding[] = [];
  let fmt = 100;
  if (words < 250) { fmt -= 30; fmtFind.push({ ok: false, text: `Very short CV (${words} words)` }); }
  else if (words > 1100) { fmt -= 20; fmtFind.push({ ok: false, text: `Long CV (${words} words) — aim for 1–2 pages` }); }
  else fmtFind.push({ ok: true, text: `Good length (${words} words)` });
  const oddChars = (text.match(/[★☆✓✔✗✘♦❖➢➤◆□▶→⇒]/g) || []).length;
  if (oddChars > 3) { fmt -= 15; fmtFind.push({ ok: false, text: "Decorative symbols that older ATS may misread" }); }
  else fmtFind.push({ ok: true, text: "Text is clean and machine-readable" });
  const longLines = text.split("\n").filter((l) => wordsOf(l).length > 55).length;
  if (longLines > 1) { fmt -= 15; fmtFind.push({ ok: false, text: "Dense paragraphs — use short bullet points" }); }
  else fmtFind.push({ ok: true, text: "Easy-to-scan paragraphs and bullets" });
  const sentences = text.split(/[.!?]\s|\n/).map((s) => wordsOf(s).length).filter((n) => n > 3);
  const avgSentence = sentences.length ? sentences.reduce((a, b) => a + b, 0) / sentences.length : 0;
  if (avgSentence > 28) { fmt -= 10; fmtFind.push({ ok: false, text: `Long sentences (avg ${Math.round(avgSentence)} words)` }); }
  else fmtFind.push({ ok: true, text: "Readable sentence length" });
  const tableish = text.split("\n").filter((l) => (l.match(/\s{4,}|\t/g) || []).length >= 3).length;
  if (tableish > 3) { fmt -= 15; fmtFind.push({ ok: false, text: "Possible tables or columns — ATS may scramble them" }); }
  const dateFormats = new Set((text.match(/\b(\d{1,2}\/\d{4}|\d{4}-\d{2}|[A-Za-zéû]{3,9}\.?\s\d{4}|\b\d{4}\b)/g) || []).map((d) => (/^\d{4}$/.test(d) ? "y" : /\//.test(d) ? "m/y" : /-/.test(d) ? "y-m" : "mon y")));
  if (dateFormats.size > 2) { fmt -= 10; fmtFind.push({ ok: false, text: "Inconsistent date formats" }); }
  cats.push(mk("formatting", "Formatting", fmt, WEIGHTS.formatting, fmtFind));
  if (longLines > 1 || tableish > 3)
    recs.push({ priority: "medium", title: "Simplify the layout", detail: "Use a single column, avoid tables and text boxes, and split long paragraphs into 1–2 line bullets." });
  if (words < 250)
    recs.push({ priority: "medium", title: "Add more substance", detail: `Your CV has ${words} words — most strong CVs have 300–700. Add measurable achievements for each role and a complete skills section.` });

  /* ---------- Content Quality ---------- */
  const weak = WEAK_PHRASES.filter((p) => lower.includes(p));
  const fpAll = (lower.match(/\b(i|my|me|je|mon|ma|mes)\b/g) || []).length;
  const capsLines = text.split("\n").filter((l) => l.length > 40 && l === l.toUpperCase() && /[A-Z]/.test(l)).length;
  const verbCounts = new Map<string, number>();
  bullets.forEach((b) => {
    const v = firstWord(b);
    if (v) verbCounts.set(v, (verbCounts.get(v) || 0) + 1);
  });
  const repeated = [...verbCounts.entries()].filter(([, c]) => c >= 3).map(([v]) => v);
  const hasEdu = sections.education !== undefined;
  const hasCert = sections.certifications !== undefined;
  let content = 100 - weak.length * 12 - (fpAll > 4 ? 15 : 0) - capsLines * 5 - repeated.length * 8 - (hasEdu ? 0 : 10);
  content += hasCert ? 5 : 0;
  const contentFind: Finding[] = [
    ...(weak.length ? weak.slice(0, 4).map((w) => ({ ok: false, text: `Generic phrase: “${w}”` })) : [{ ok: true, text: "No weak or overused phrases" }]),
    { ok: fpAll <= 4, text: fpAll <= 4 ? "Professional, concise tone" : "Too many first-person pronouns" },
    ...(repeated.length ? [{ ok: false, text: `Repeated verbs: ${repeated.slice(0, 3).join(", ")}` }] : [{ ok: true, text: "Varied action verbs" }]),
    { ok: hasEdu, text: hasEdu ? "Education details included" : "Education details missing" },
    { ok: hasCert, text: hasCert ? "Certifications add credibility" : "Consider adding relevant certifications" },
  ];
  cats.push(mk("content", "Content Quality", content, WEIGHTS.content, contentFind));
  if (weak.length)
    recs.push({ priority: "low", title: "Replace generic phrases", detail: `Swap “${weak.slice(0, 3).join("”, “")}” for concrete actions and results.` });
  if (repeated.length)
    recs.push({ priority: "low", title: "Vary your action verbs", detail: `You start several bullets with “${repeated[0]}”. Alternate with verbs such as Delivered, Streamlined, Coordinated or Improved.` });

  /* ---------- Totals ---------- */
  const total = clamp(cats.reduce((s, c) => s + (c.score * c.weight) / 100, 0));
  const grade = total >= 85 ? "Excellent" : total >= 70 ? "Good" : total >= 55 ? "Fair" : "Needs work";
  const order = { high: 0, medium: 1, low: 2 } as const;
  recs.sort((a, b) => order[a.priority] - order[b.priority]);

  const orderCats: CategoryResult["key"][] = ["content", "structure", "formatting", "keywords", "summary", "experience"];
  cats.sort((a, b) => orderCats.indexOf(a.key) - orderCats.indexOf(b.key));

  const strengths = cats.flatMap((c) => c.findings.filter((f) => f.ok).map((f) => f.text));
  const improvements = cats
    .slice()
    .sort((a, b) => a.score - b.score)
    .flatMap((c) => c.findings.filter((f) => !f.ok).map((f) => f.text));

  return {
    score: total,
    grade,
    categories: cats,
    strengths: strengths.slice(0, 8),
    improvements: improvements.slice(0, 8),
    keywords,
    stats: {
      words,
      bullets: bullets.length,
      quantifiedBullets: quantified.length,
      actionVerbBullets: actioned.length,
      sectionsFound: found.map((r) => r.label),
      sectionsMissing: missingReq.map((r) => r.label),
    },
    recommendations: dedupe(recs),
    engine: "rules",
  };
}

function mk(key: CategoryResult["key"], label: string, score: number, weight: number, findings: Finding[]): CategoryResult {
  const s = clamp(score);
  return { key, label, score: s, weight, status: status(s), findings };
}

function dedupe(r: Recommendation[]) {
  const seen = new Set<string>();
  return r.filter((x) => (seen.has(x.title) ? false : (seen.add(x.title), true)));
}
