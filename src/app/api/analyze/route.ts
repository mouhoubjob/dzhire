import { aiAnalyze, aiEnabled } from "@/lib/ai";
import { analyzeCv } from "@/lib/ats/engine";
import { json, rateLimit } from "@/lib/http";
import { z } from "zod";

export const runtime = "nodejs";
export const maxDuration = 120;

const Body = z.object({
  cvText: z.string().min(1).max(60000),
  jobDescription: z.string().max(30000).optional().default(""),
  useAi: z.boolean().optional().default(true),
});

export async function POST(req: Request) {
  if (!rateLimit(req, "analyze", 15)) return json({ error: "Too many requests. Please wait a minute." }, 429);
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "Paste or upload your CV first." }, 400);
  const { cvText, jobDescription, useAi } = parsed.data;

  if (cvText.trim().split(/\s+/).length < 30)
    return json({ error: "Your CV text is too short to analyze. Paste the full CV." }, 400);

  const report = analyzeCv(cvText, jobDescription);

  if (useAi && aiEnabled()) {
    try {
      const ai = await aiAnalyze(cvText, jobDescription);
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
