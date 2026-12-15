import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  LevelFormat,
  Packer,
  Paragraph,
  TabStopType,
  TextRun,
} from "docx";
import type { CVData } from "./types";
import { cvLabels } from "./types";
import { contactLine, dateRange, eduMeta, expMeta, skillGroups } from "./format";

const BLACK = "000000";
const INK = "182A24";
const MUTED = "4A5A53";
const FONT = "Calibri";
// A4 text width: 11906 twips page − 2 × 1000 margins
const RIGHT_TAB = 9906;

function sectionHeading(text: string) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 260, after: 100 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: BLACK, space: 2 } },
    children: [new TextRun({ text: text.toUpperCase(), bold: true, size: 24, color: BLACK, font: FONT })],
  });
}

function labelled(label: string, text: string, colon = ":") {
  return new Paragraph({
    spacing: { after: 80, line: 276 },
    children: [
      new TextRun({ text: `${label}${colon} `, bold: true, size: 21, color: BLACK, font: FONT }),
      new TextRun({ text, size: 21, color: INK, font: FONT }),
    ],
  });
}

function titleWithDate(left: string, right: string) {
  return new Paragraph({
    spacing: { before: 120, after: 20 },
    tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB }],
    children: [
      new TextRun({ text: left, bold: true, size: 22, color: BLACK, font: FONT }),
      ...(right ? [new TextRun({ text: `\t${right}`, size: 20, color: MUTED, font: FONT })] : []),
    ],
  });
}

function meta(text: string) {
  return new Paragraph({
    spacing: { after: 60 },
    children: [new TextRun({ text, italics: true, size: 20, color: MUTED, font: FONT })],
  });
}

function body(text: string) {
  return new Paragraph({
    spacing: { after: 80, line: 276 },
    children: [new TextRun({ text, size: 21, color: INK, font: FONT })],
  });
}

function bullet(text: string) {
  return new Paragraph({
    numbering: { reference: "cv-bullets", level: 0 },
    spacing: { after: 40, line: 264 },
    children: [new TextRun({ text, size: 21, color: INK, font: FONT })],
  });
}

export function buildCvDocument(cv: CVData): Document {
  const children: Paragraph[] = [];
  const p = cv.personal;
  const L = cvLabels(cv);

  children.push(
    new Paragraph({
      heading: HeadingLevel.TITLE,
      alignment: AlignmentType.LEFT,
      spacing: { after: 40 },
      children: [new TextRun({ text: p.fullName || L.fullName, bold: true, size: 40, color: BLACK, font: FONT })],
    }),
  );
  if (p.title) {
    children.push(
      new Paragraph({
        spacing: { after: 60 },
        children: [new TextRun({ text: p.title, size: 24, color: BLACK, font: FONT })],
      }),
    );
  }
  const contact = contactLine(cv);
  if (contact) {
    children.push(
      new Paragraph({
        spacing: { after: 120 },
        children: [new TextRun({ text: contact, size: 19, color: MUTED, font: FONT })],
      }),
    );
  }

  for (const s of cv.sections) {
    if (!s.visible) continue;
    const block: Paragraph[] = [];
    switch (s.type) {
      case "summary":
        if (cv.summary.trim()) block.push(body(cv.summary.trim()));
        break;
      case "experience":
        for (const x of cv.experience) {
          block.push(titleWithDate(x.role || L.jobTitle, dateRange(x.start, x.end, x.current, cv)));
          const m = expMeta(x);
          if (m) block.push(meta(m));
          x.bullets.filter((b) => b.trim()).forEach((b) => block.push(bullet(b.trim())));
        }
        break;
      case "education":
        for (const x of cv.education) {
          block.push(titleWithDate(x.degree || L.degree, dateRange(x.start, x.end)));
          const m = eduMeta(x);
          if (m) block.push(meta(m));
          if (x.details.trim()) block.push(body(x.details.trim()));
        }
        break;
      case "skills":
        skillGroups(cv).forEach((g) => block.push(labelled(g.title, g.items.join("  •  "), cvLabels(cv).colon)));
        break;
      case "certifications":
        cv.certifications.forEach((c) =>
          block.push(bullet([c.name, c.issuer, c.year].filter(Boolean).join(" — "))),
        );
        break;
      case "languages":
        if (cv.languages.length)
          block.push(body(cv.languages.map((l) => [l.name, l.level].filter(Boolean).join(" — ")).join("   |   ")));
        break;
      case "custom":
        (cv.custom[s.id] || []).forEach((c) => {
          if (c.heading) block.push(titleWithDate(c.heading, ""));
          if (c.subheading) block.push(meta(c.subheading));
          if (c.body.trim()) block.push(body(c.body.trim()));
        });
        break;
    }
    if (block.length) {
      children.push(sectionHeading(s.title), ...block);
    }
  }

  return new Document({
    creator: "DZHire",
    title: `${p.fullName || "CV"} — ${L.document}`,
    description: cv.lang === "fr" ? "CV compatible ATS créé avec DZHire" : "ATS-friendly CV created with DZHire",
    ...(cv.lang === "fr" ? { language: "fr-FR" } : {}),
    styles: {
      default: { document: { run: { font: FONT, size: 21, color: INK } } },
    },
    numbering: {
      config: [
        {
          reference: "cv-bullets",
          levels: [
            {
              level: 0,
              format: LevelFormat.BULLET,
              text: "•",
              alignment: AlignmentType.LEFT,
              style: { paragraph: { indent: { left: 360, hanging: 240 } } },
            },
          ],
        },
      ],
    },
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 },
            margin: { top: 900, bottom: 900, left: 1000, right: 1000 },
          },
        },
        children,
      },
    ],
  });
}

export async function cvToDocxBlob(cv: CVData): Promise<Blob> {
  return Packer.toBlob(buildCvDocument(cv));
}

export async function cvToDocxBuffer(cv: CVData): Promise<Buffer> {
  return Packer.toBuffer(buildCvDocument(cv));
}
