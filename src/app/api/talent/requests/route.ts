import { z } from "zod";
import { newRequestEmail, sendEmail } from "@/lib/email";
import { json, rateLimit } from "@/lib/http";
import { msg } from "@/lib/api-messages";
import { getSupabaseAdmin, getSupabaseServer } from "@/lib/supabase/server";

export const runtime = "nodejs";

const Body = z.object({
  candidateId: z.string().uuid(),
  message: z.string().trim().min(20).max(600),
});

/**
 * An approved employer sends a contact request, then the candidate gets an email.
 * The insert runs with the employer's own session, so Row Level Security still decides
 * whether it's allowed (approved employer, visible candidate, one request per pair).
 */
export async function POST(req: Request) {
  if (!rateLimit(req, "talent-request", 20, 60_000)) return json({ error: msg(req, "tooMany") }, 429);
  const sb = await getSupabaseServer();
  if (!sb) return json({ error: msg(req, "accountsOff") }, 503);
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) return json({ error: msg(req, "notSignedIn") }, 401);

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "Invalid request" }, 400);
  const { candidateId, message } = parsed.data;

  const { error } = await sb.from("contact_requests").insert({ employer_id: user.id, candidate_id: candidateId, message });
  if (error) {
    // 23505 = this employer already contacted this candidate: no second email.
    return json({ error: error.code === "23505" ? "duplicate" : "forbidden" }, error.code === "23505" ? 409 : 403);
  }

  // Email the candidate. Failure here never undoes the request: they'll still see it on the site.
  let emailed = false;
  const admin = getSupabaseAdmin();
  if (admin) {
    const [{ data: cand }, { data: emp }] = await Promise.all([
      admin.auth.admin.getUserById(candidateId),
      sb.from("employers").select("company_name,sector,wilaya").eq("user_id", user.id).single(),
    ]);
    const to = cand.user?.email;
    if (to && emp) {
      const origin = new URL(req.url).origin;
      const mail = newRequestEmail({
        company: emp.company_name as string,
        details: [emp.sector, emp.wilaya].filter(Boolean).join(" · "),
        message,
        url: `${origin}/fr/video-profile#requests`,
      });
      emailed = await sendEmail(to, mail.subject, mail.html, mail.text);
    }
  }
  return json({ ok: true, emailed });
}
