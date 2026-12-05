/**
 * Generates the free downloadable ATS CV template as a real .docx file.
 * Runs automatically before `next build` (see package.json "build").
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { cvToDocxBuffer } from "../src/lib/cv/docx";
import { templateCV } from "../src/lib/cv/sample";

async function main() {
  const out = join(process.cwd(), "public", "templates", "DZHire-ATS-CV-Template.docx");
  mkdirSync(dirname(out), { recursive: true });
  const buf = await cvToDocxBuffer(templateCV());
  writeFileSync(out, buf);
  console.log(`ATS CV template written: ${out} (${buf.length} bytes)`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
