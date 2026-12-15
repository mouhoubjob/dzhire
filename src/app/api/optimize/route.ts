import { aiEnabled, aiOptimize } from "@/lib/ai";
import { analyzeCv, keywordMatch } from "@/lib/ats/engine";
import { cvToText } from "@/lib/cv/format";
import { structuredToCv } from "@/lib/cv/fromStructured";
import { detectCvLang } from "@/lib/cv/detect";
import { json, rateLimit } from "@/lib/http";
import { msg, reqLang } from "@/lib/api-messages";
import { z } from "zod";

export const runtime = "nodejs";
export const maxDuration = 300;

const Body = z.object({
  cvText: z.string().min(1).max(60000),
  jobDescription: z.string().min(1).max(30000),
});

export async function POST(req: Request) {
  if (!rateLimit(req, "optimize", 8)) return json({ error: msg(req, "tooManyRetry") }, 429);
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: msg(req, "needBoth") }, 400);
  const { cvText, jobDescription } = parsed.data;

  if (cvText.trim().split(/\s+/).length < 30) return json({ error: msg(req, "cvShortUpload") }, 400);
  if (jobDescription.trim().split(/\s+/).length < 15)
    return json({ error: msg(req, "jdShort") }, 400);

  const lang = reqLang(req);
  const before = analyzeCv(cvText, jobDescription, lang);

  if (!aiEnabled()) {
    return json({ engine: "rules", aiAvailable: false, before, after: null, optimization: null });
  }

  try {
    const ai = await aiOptimize(cvText, jobDescription, lang);
    if (!ai) {
      return json({ engine: "rules", aiAvailable: true, aiError: msg(req, "aiFailed"), before, after: null, optimization: null });
    }
    const cvLang = detectCvLang(cvText);
    const originalCv = structuredToCv(ai.original, cvLang);
    const optimizedCv = structuredToCv(ai.optimized, cvLang);
    const optimizedText = cvToText(optimizedCv);
    const after = analyzeCv(optimizedText, jobDescription, lang);
    const keywordsAfter = keywordMatch(optimizedText, jobDescription);

    return json({
      engine: "rules+ai",
      aiAvailable: true,
      before,
      after,
      keywordsAfter,
      originalCv,
      optimizedCv,
      optimization: {
        targetRole: ai.targetRole,
        requiredQualifications: ai.requiredQualifications,
        relevantSkills: ai.relevantSkills,
        missingSkills: ai.missingSkills,
        experienceAlignment: ai.experienceAlignment,
        changes: ai.changes,
        addedKeywords: ai.addedKeywords,
        recommendations: ai.recommendations,
      },
    });
  } catch (e) {
    console.error("AI optimization failed", e);
    return json({ engine: "rules", aiAvailable: true, aiError: msg(req, "aiBusy"), before, after: null, optimization: null });
  }
}
