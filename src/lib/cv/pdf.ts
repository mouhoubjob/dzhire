import type { CVData } from "./types";
import { cvLabels } from "./types";
import { contactLine, dateRange, eduMeta, expMeta, skillGroups } from "./format";

/**
 * Builds a text-based (selectable, ATS-readable) A4 PDF with jsPDF.
 * Uses the built-in Helvetica font, so only characters outside Latin-1 are transliterated (French accents are kept).
 */
export async function cvToPdfBlob(cv: CVData): Promise<Blob> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 50;
  const CW = W - M * 2;
  let y = M;

  const BLACK: [number, number, number] = [0, 0, 0];
  const INK: [number, number, number] = [24, 42, 36];
  const MUTED: [number, number, number] = [74, 90, 83];

  /** Line height: chosen so that a CV takes the same room here as in the Word file. */
  const LINE = 1.225;

  const clean = (s: string) =>
    s
      .replace(/[–—]/g, "-")
      .replace(/[“”]/g, '"')
      .replace(/[‘’]/g, "'")
      .replace(/•/g, "-")
      .replace(/…/g, "...")
      .replace(/œ/g, "oe")
      .replace(/Œ/g, "OE")
      .replace(/€/g, "EUR")
      // The font has é, à, ç…: only characters outside it are reduced to a plain letter.
      .normalize("NFC")
      .replace(/[^\x00-\xFF]/g, (ch) => ch.normalize("NFKD").replace(/[^\x00-\xFF]/g, ""));

  const ensure = (h: number) => {
    if (y + h > H - M) {
      doc.addPage();
      y = M;
    }
  };

  const text = (
    s: string,
    opts: { size?: number; style?: "normal" | "bold" | "italic"; color?: [number, number, number]; indent?: number; gap?: number } = {},
  ) => {
    const size = opts.size ?? 10.5;
    doc.setFont("helvetica", opts.style ?? "normal");
    doc.setFontSize(size);
    doc.setTextColor(...(opts.color ?? INK));
    const indent = opts.indent ?? 0;
    const lines = doc.splitTextToSize(clean(s), CW - indent) as string[];
    const lh = size * LINE;
    for (const line of lines) {
      ensure(lh);
      doc.text(line, M + indent, y + size);
      y += lh;
    }
    y += opts.gap ?? 0;
  };

  const rowWithDate = (left: string, right: string) => {
    ensure(16);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(...BLACK);
    const rw = right ? doc.getTextWidth(clean(right)) + 12 : 0;
    const lines = doc.splitTextToSize(clean(left), CW - rw) as string[];
    doc.text(lines[0] ?? "", M, y + 11);
    if (right) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(...MUTED);
      doc.text(clean(right), W - M, y + 11, { align: "right" });
    }
    y += 15;
    if (lines.length > 1) text(lines.slice(1).join(" "), { size: 11, style: "bold" });
  };

  const heading = (s: string) => {
    ensure(34);
    y += 10;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11.5);
    doc.setTextColor(...BLACK);
    doc.text(clean(s.toUpperCase()), M, y + 11.5);
    y += 16;
    doc.setDrawColor(...BLACK);
    doc.setLineWidth(0.8);
    doc.line(M, y, W - M, y);
    y += 8;
  };

  const bullet = (s: string) => {
    const size = 10.5;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(size);
    doc.setTextColor(...INK);
    const lines = doc.splitTextToSize(clean(s), CW - 14) as string[];
    lines.forEach((line, i) => {
      ensure(size * LINE);
      if (i === 0) doc.text("-", M + 2, y + size);
      doc.text(line, M + 14, y + size);
      y += size * LINE;
    });
    y += 1.5;
  };

  const p = cv.personal;
  const L = cvLabels(cv);
  text(p.fullName || L.fullName, { size: 22, style: "bold", color: BLACK, gap: 2 });
  if (p.title) text(p.title, { size: 12.5, color: BLACK, gap: 2 });
  const contact = contactLine(cv);
  if (contact) text(contact, { size: 9.5, color: MUTED, gap: 4 });

  for (const s of cv.sections) {
    if (!s.visible) continue;
    switch (s.type) {
      case "summary":
        if (cv.summary.trim()) {
          heading(s.title);
          text(cv.summary.trim(), { gap: 2 });
        }
        break;
      case "experience":
        if (cv.experience.length) {
          heading(s.title);
          cv.experience.forEach((x) => {
            rowWithDate(x.role || L.jobTitle, dateRange(x.start, x.end, x.current, cv));
            const m = expMeta(x);
            if (m) text(m, { size: 10, style: "italic", color: MUTED, gap: 2 });
            x.bullets.filter((b) => b.trim()).forEach((b) => bullet(b.trim()));
            y += 4;
          });
        }
        break;
      case "education":
        if (cv.education.length) {
          heading(s.title);
          cv.education.forEach((x) => {
            rowWithDate(x.degree || L.degree, dateRange(x.start, x.end));
            const m = eduMeta(x);
            if (m) text(m, { size: 10, style: "italic", color: MUTED, gap: 1 });
            if (x.details.trim()) text(x.details.trim(), { gap: 2 });
            y += 3;
          });
        }
        break;
      case "skills":
        if (skillGroups(cv).length) {
          heading(s.title);
          skillGroups(cv).forEach((g) => {
            text(g.title, { size: 10.5, style: "bold" });
            text(g.items.join("  -  "), { gap: 3 });
          });
        }
        break;
      case "certifications":
        if (cv.certifications.length) {
          heading(s.title);
          cv.certifications.forEach((c) => bullet([c.name, c.issuer, c.year].filter(Boolean).join(" - ")));
        }
        break;
      case "languages":
        if (cv.languages.length) {
          heading(s.title);
          text(cv.languages.map((l) => [l.name, l.level].filter(Boolean).join(" - ")).join("   |   "));
        }
        break;
      case "custom": {
        const items = cv.custom[s.id] || [];
        if (items.length) {
          heading(s.title);
          items.forEach((c) => {
            if (c.heading) rowWithDate(c.heading, "");
            if (c.subheading) text(c.subheading, { size: 10, style: "italic", color: MUTED });
            if (c.body.trim()) text(c.body.trim(), { gap: 3 });
          });
        }
        break;
      }
    }
  }

  doc.setProperties({ title: `${p.fullName || "CV"} - ${L.document}`, creator: "DZHire" });
  return doc.output("blob");
}
