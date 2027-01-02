/**
 * Generates the free downloadable ATS CV template as a real .docx file.
 * Runs automatically before `next build` (see package.json "build").
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { cvToDocxBuffer } from "../src/lib/cv/docx";
import { templateCV } from "../src/lib/cv/sample";
import { TEMPLATE_FILES } from "../src/lib/site";
import type { CvLang } from "../src/i18n/config";

async function main() {
  for (const lang of Object.keys(TEMPLATE_FILES) as CvLang[]) {
    const out = join(process.cwd(), "public", TEMPLATE_FILES[lang]);
    mkdirSync(dirname(out), { recursive: true });
    const buf = await cvToDocxBuffer(templateCV(lang));
    writeFileSync(out, buf);
    console.log(`ATS CV template (${lang}) written: ${out} (${buf.length} bytes)`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
