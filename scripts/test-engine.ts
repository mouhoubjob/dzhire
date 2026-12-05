/** Smoke test for the ATS engine: run with `npx tsx scripts/test-engine.ts` */
import { analyzeCv } from "../src/lib/ats/engine";
import { cvToText } from "../src/lib/cv/format";
import { sampleCV } from "../src/lib/cv/sample";

const strong = cvToText(sampleCV());
const weak = `John Smith
Sales
Experience
Sales person at shop
I was responsible for sales and helped with customers. I am a hard worker and team player.
Education
School`;

const jd = `We are hiring a Marketing Analyst to join our growth team. You will own marketing analytics, build dashboards in Power BI,
write SQL queries, run A/B testing programs and present insights to stakeholders. Requirements: 4+ years in marketing analytics,
strong SQL and Python, experience with Google Analytics 4, customer segmentation, budget management and stakeholder management.
Experience with Tableau and Salesforce is a plus. Excellent communication in French and English.`;

for (const [name, cv, j] of [
  ["strong", strong, undefined],
  ["strong+jd", strong, jd],
  ["weak", weak, undefined],
] as const) {
  const r = analyzeCv(cv, j);
  console.log(`\n=== ${name}: ${r.score}/100 (${r.grade})`);
  r.categories.forEach((c) => console.log(`  ${c.label.padEnd(22)} ${String(c.score).padStart(3)}  w${c.weight}`));
  if (r.keywords) console.log("  matched:", r.keywords.matched.join(", "), "\n  missing:", r.keywords.missing.join(", "));
  console.log("  top recs:", r.recommendations.slice(0, 3).map((x) => x.title).join(" | "));
}
