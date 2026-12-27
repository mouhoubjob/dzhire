import { z } from "zod";
import { newApplicationEmail, sendEmail } from "@/lib/email";
import { json, rateLimit } from "@/lib/http";
import { msg } from "@/lib/api-messages";
import { getSupabaseAdmin, getSupabaseServer } from "@/lib/supabase/server";

export const runtime = "nodejs";

const Body = z.object({ jobId: z.string().uuid(), message: z.string().trim().max(600).default("") });

/**
 * A candidate applies to a job, then the company gets an email.
 * The insert runs with the candidate's own session, so Row Level Security still decides
 * whether it's allowed (open job, video and CV present, one application per job).
 */
export async function POST(req: Request) {
  if (!rateLimit(req, "job-apply", 20, 60_000)) return json({ error: msg(req, "tooMany") }, 429);
  const sb = await getSupabaseServer();
  if (!sb) return json({ error: msg(req, "accountsOff") }, 503);
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) return json({ error: msg(req, "notSignedIn") }, 401);

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "Invalid request" }, 400);
  const { jobId, message } = parsed.data;

  const { error } = await sb.from("applications").insert({ job_id: jobId, candidate_id: user.id, message: message || null });
  if (error) {
    // 23505 = already applied to this job: no second email.
    return json({ error: error.code === "23505" ? "duplicate" : "forbidden" }, error.code === "23505" ? 409 : 403);
  }

  // Email the company. Failure here never undoes the application: it's still listed on the site.
  let emailed = false;
  const admin = getSupabaseAdmin();
  if (admin) {
    const [{ data: job }, { data: profile }] = await Promise.all([
      sb.from("jobs").select("title,employer_id").eq("id", jobId).maybeSingle(),
      sb.from("candidate_profiles").select("full_name,headline").eq("user_id", user.id).maybeSingle(),
    ]);
    if (job && profile) {
      const { data: emp } = await admin.auth.admin.getUserById(job.employer_id as string);
      if (emp.user?.email) {
        const mail = newApplicationEmail({
          candidate: profile.full_name as string,
          headline: profile.headline as string,
          job: job.title as string,
          message,
          url: `${new URL(req.url).origin}/fr/employers/jobs/${jobId}`,
        });
        emailed = await sendEmail(emp.user.email, mail.subject, mail.html, mail.text);
      }
    }
  }
  return json({ ok: true, emailed });
}
