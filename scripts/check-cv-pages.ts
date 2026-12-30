/**
 * Writes the model CVs as Word and PDF files and prints how full the PDF page is.
 * Run: npx tsx scripts/check-cv-pages.ts <folder>
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { cvToDocxBuffer } from "../src/lib/cv/docx";
import { cvToPdfBlob } from "../src/lib/cv/pdf";
import { sampleCV, templateCV } from "../src/lib/cv/sample";

async function main() {
  const dir = process.argv[2];
  if (!dir) throw new Error("Give the folder to write to");
  mkdirSync(dir, { recursive: true });
  for (const lang of ["fr", "en"] as const)
    for (const [name, cv] of [["template", templateCV(lang)], ["example", sampleCV(lang)]] as const) {
      const pdf = Buffer.from(await (await cvToPdfBlob(cv)).arrayBuffer());
      writeFileSync(join(dir, `${name}-${lang}.pdf`), pdf);
      writeFileSync(join(dir, `${name}-${lang}.docx`), await cvToDocxBuffer(cv));
      const pages = [...pdf.toString("latin1").matchAll(/stream\r?\n([\s\S]*?)endstream/g)]
        .map((s) => [...s[1].matchAll(/([\d.]+) Td/g)].map((m) => Number(m[1])))
        .filter((ys) => ys.length);
      const free = Math.round(((Math.min(...pages[0]) - 50) / 742) * 100);
      console.log(`${name}-${lang}.pdf: ${pages.length === 1 ? "one page" : `TOO LONG, ${pages.slice(1).flat().length} line(s) on the next page`}, ${free}% of the page free`);
    }
}
main();
