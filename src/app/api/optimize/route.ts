import { aiEnabled, aiOptimize } from "@/lib/ai";
import { analyzeCv, keywordMatch } from "@/lib/ats/engine";
import { cvToText } from "@/lib/cv/format";
import { structuredToCv } from "@/lib/cv/fromStructured";
import { json, rateLimit } from "@/lib/http";
import { z } from "zod";

export const runtime = "nodejs";
export const maxDuration = 300;

const Body = z.object({
  cvText: z.string().min(1).max(60000),
  jobDescription: z.string().min(1).max(30000),
});

export async function POST(req: Request) {
  if (!rateLimit(req, "optimize", 8)) return json({ error: "Too many requests. Please wait a minute and try again." }, 429);
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "Add both your CV and the job description." }, 400);
  const { cvText, jobDescription } = parsed.data;

  if (cvText.trim().split(/\s+/).length < 30) return json({ error: "Your CV text is too short. Upload the full CV." }, 400);
  if (jobDescription.trim().split(/\s+/).length < 15)
    return json({ error: "The job description is too short. Paste the full posting, including requirements." }, 400);

  const before = analyzeCv(cvText, jobDescription);

  if (!aiEnabled()) {
    return json({ engine: "rules", aiAvailable: false, before, after: null, optimization: null });
  }

  try {
    const ai = await aiOptimize(cvText, jobDescription);
    if (!ai) {
      return json({ engine: "rules", aiAvailable: true, aiError: "The AI could not complete this optimization. Please try again.", before, after: null, optimization: null });
    }
    const originalCv = structuredToCv(ai.original);
    const optimizedCv = structuredToCv(ai.optimized);
    const optimizedText = cvToText(optimizedCv);
    const after = analyzeCv(optimizedText, jobDescription);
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
    return json({ engine: "rules", aiAvailable: true, aiError: "The AI service is busy right now. Your match report is below — please try the rewrite again in a minute.", before, after: null, optimization: null });
  }
}
