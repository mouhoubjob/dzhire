// End-to-end API test against a running server: node scripts/test-api.mjs <fixturesDir> [baseUrl]
import { readFileSync } from "node:fs";
import { join } from "node:path";

const dir = process.argv[2];
const base = process.argv[3] || "http://localhost:3000";
const jd = `Marketing Analyst — Growth Team. We are looking for a Marketing Analyst to own marketing analytics across channels.
Responsibilities: build Power BI dashboards, write SQL queries, run A/B testing programs, customer segmentation, budget management
and stakeholder management. Requirements: 4+ years of marketing analytics experience, SQL, Python, Google Analytics 4, Tableau,
Salesforce, excellent communication in French and English.`;

async function parse(name, type) {
  const fd = new FormData();
  fd.append("file", new Blob([readFileSync(join(dir, name))], { type }), name);
  const r = await fetch(`${base}/api/parse`, { method: "POST", body: fd });
  const j = await r.json();
  console.log(`parse ${name}: HTTP ${r.status}, ${j.words ?? 0} words${j.error ? ` — ${j.error}` : ""}`);
  return j.text;
}

const pdfText = await parse("sample.pdf", "application/pdf");
const docxText = await parse("sample.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
await parse("fake.pdf", "application/pdf");
console.log("docx first lines:", JSON.stringify(docxText.split("\n").slice(0, 4)));

for (const [label, text] of [["pdf", pdfText], ["docx", docxText]]) {
  const r = await fetch(`${base}/api/analyze`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ cvText: text, jobDescription: jd }) });
  const j = await r.json();
  console.log(`analyze(${label}): HTTP ${r.status} score=${j.score} grade=${j.grade} match=${j.keywords?.matchRate}% engine=${j.engine}`);
  console.log("   ", j.categories?.map((c) => `${c.label}:${c.score}`).join(" | "));
}

const bad = await fetch(`${base}/api/analyze`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ cvText: "too short" }) });
console.log("analyze(short):", bad.status, (await bad.json()).error);

const o = await fetch(`${base}/api/optimize`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ cvText: docxText, jobDescription: jd }) });
const oj = await o.json();
console.log(`optimize: HTTP ${o.status} engine=${oj.engine} aiAvailable=${oj.aiAvailable} before=${oj.before?.score} missing=${oj.before?.keywords?.missing?.join(", ")}`);

const c = await fetch(`${base}/api/contact`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: "T", email: "bad" }) });
console.log("contact(invalid):", c.status, (await c.json()).error);
