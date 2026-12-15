import { aiAnalyze, aiEnabled } from "@/lib/ai";
import { analyzeCv } from "@/lib/ats/engine";
import { json, rateLimit } from "@/lib/http";
import { msg, reqLang } from "@/lib/api-messages";
import { z } from "zod";

export const runtime = "nodejs";
export const maxDuration = 120;

const Body = z.object({
  cvText: z.string().min(1).max(60000),
  jobDescription: z.string().max(30000).optional().default(""),
  useAi: z.boolean().optional().default(true),
});

export async function POST(req: Request) {
  if (!rateLimit(req, "analyze", 15)) return json({ error: msg(req, "tooMany") }, 429);
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: msg(req, "noCv") }, 400);
  const { cvText, jobDescription, useAi } = parsed.data;

  if (cvText.trim().split(/\s+/).length < 30)
    return json({ error: msg(req, "cvShortPaste") }, 400);

  const lang = reqLang(req);
  const report = analyzeCv(cvText, jobDescription, lang);

  if (useAi && aiEnabled()) {
    try {
      const ai = await aiAnalyze(cvText, jobDescription, lang);
      if (ai) {
        report.ai = ai;
        report.engine = "rules+ai";
      }
    } catch (e) {
      console.error("AI analysis failed", e);
    }
  }
  return json(report);
}
