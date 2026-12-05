/** Builds test fixtures (a real DOCX and a real text-based PDF of the sample CV) into a given folder. */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { jsPDF } from "jspdf";
import { cvToDocxBuffer } from "../src/lib/cv/docx";
import { sampleCV } from "../src/lib/cv/sample";
import { cvToText } from "../src/lib/cv/format";

async function main() {
  const out = process.argv[2];
  if (!out) throw new Error("usage: tsx scripts/make-fixtures.ts <outDir>");
  mkdirSync(out, { recursive: true });
  const cv = sampleCV();
  writeFileSync(join(out, "sample.docx"), await cvToDocxBuffer(cv));

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const lines = doc.splitTextToSize(cvToText(cv).replace(/[–—]/g, "-").replace(/•/g, "-"), 500) as string[];
  let y = 50;
  doc.setFontSize(10);
  for (const l of lines) {
    if (y > 800) { doc.addPage(); y = 50; }
    doc.text(l, 50, y);
    y += 14;
  }
  writeFileSync(join(out, "sample.pdf"), Buffer.from(doc.output("arraybuffer")));
  writeFileSync(join(out, "fake.pdf"), "this is not really a pdf");
  console.log("fixtures written to", out);
}
main().catch((e) => { console.error(e); process.exit(1); });
