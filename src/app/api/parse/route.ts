import { json, rateLimit } from "@/lib/http";

export const runtime = "nodejs";
const MAX_BYTES = 5 * 1024 * 1024;

export async function POST(req: Request) {
  if (!rateLimit(req, "parse", 30)) return json({ error: "Too many requests. Please wait a minute." }, 429);

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return json({ error: "Upload a file using the form." }, 400);
  }
  const file = form.get("file");
  if (!(file instanceof File)) return json({ error: "No file received." }, 400);
  if (file.size > MAX_BYTES) return json({ error: "File is larger than 5 MB." }, 413);

  const name = file.name.toLowerCase();
  const buf = new Uint8Array(await file.arrayBuffer());

  // Verify the file signature, not just the extension
  const isPdf = buf[0] === 0x25 && buf[1] === 0x50 && buf[2] === 0x44 && buf[3] === 0x46; // %PDF
  const isZip = buf[0] === 0x50 && buf[1] === 0x4b && buf[2] === 0x03 && buf[3] === 0x04; // PK.. (docx)
  if (name.endsWith(".pdf") && !isPdf) return json({ error: "This file isn't a valid PDF. Please re-export your CV as PDF." }, 415);
  if (name.endsWith(".docx") && !isZip) return json({ error: "This file isn't a valid Word (.docx) document." }, 415);
  if (name.endsWith(".txt") && buf.subarray(0, 4096).includes(0)) return json({ error: "This text file contains binary data." }, 415);

  try {
    let text = "";
    if (name.endsWith(".pdf")) {
      const { extractText, getDocumentProxy } = await import("unpdf");
      const pdf = await getDocumentProxy(buf);
      const res = await extractText(pdf, { mergePages: true });
      text = Array.isArray(res.text) ? res.text.join("\n") : res.text;
    } else if (name.endsWith(".docx")) {
      const mammoth = await import("mammoth");
      const res = await mammoth.extractRawText({ buffer: Buffer.from(buf) });
      text = res.value;
    } else if (name.endsWith(".txt") || file.type.startsWith("text/")) {
      text = new TextDecoder().decode(buf);
    } else {
      return json({ error: "Unsupported file type. Upload a PDF, DOCX or TXT file." }, 415);
    }

    text = text.replace(/\r/g, "").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
    if (text.split(/\s+/).length < 30) {
      return json(
        {
          error:
            "We could read very little text from this file. If it is a scanned image or a design-heavy PDF, ATS systems will struggle too — export it as a text-based PDF or DOCX.",
          text,
        },
        422,
      );
    }
    return json({ text, words: text.split(/\s+/).length });
  } catch (e) {
    console.error("parse failed", e);
    return json({ error: "We couldn't read this file. Try saving it again as PDF or DOCX." }, 422);
  }
}
