import { z } from "zod";
import { applicationAcceptedEmail, sendEmail } from "@/lib/email";
import { json, rateLimit } from "@/lib/http";
import { msg } from "@/lib/api-messages";
import { getSupabaseAdmin, getSupabaseServer } from "@/lib/supabase/server";

export const runtime = "nodejs";

const Body = z.object({ id: z.string().uuid(), status: z.enum(["accepted", "declined"]) });

/** The company answers an application. When it becomes accepted, the candidate gets an email. */
export async function POST(req: Request) {
  if (!rateLimit(req, "job-answer", 60, 60_000)) return json({ error: msg(req, "tooMany") }, 429);
  const sb = await getSupabaseServer();
  if (!sb) return json({ error: msg(req, "accountsOff") }, 503);
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) return json({ error: msg(req, "notSignedIn") }, 401);

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "Invalid request" }, 400);
  const { id, status } = parsed.data;

  // Only the company that posted the job can answer (also enforced by Row Level Security).
  const { data: before } = await sb.from("applications").select("status,candidate_id,job_id").eq("id", id).eq("employer_id", user.id).maybeSingle();
  if (!before) return json({ error: "not found" }, 404);
  const { data: updated, error } = await sb.from("applications").update({ status }).eq("id", id).select("id");
  if (error || !updated?.length) return json({ error: "update failed" }, 500);

  let emailed = false;
  const admin = getSupabaseAdmin();
  if (status === "accepted" && before.status !== "accepted" && admin) {
    const [{ data: cand }, { data: job }] = await Promise.all([
      admin.auth.admin.getUserById(before.candidate_id as string),
      sb.from("jobs").select("title,company_name").eq("id", before.job_id).maybeSingle(),
    ]);
    if (cand.user?.email && job) {
      const mail = applicationAcceptedEmail({
        company: job.company_name as string,
        job: job.title as string,
        url: `${new URL(req.url).origin}/fr/video-profile#applications`,
      });
      emailed = await sendEmail(cand.user.email, mail.subject, mail.html, mail.text);
    }
  }
  return json({ ok: true, emailed });
}
