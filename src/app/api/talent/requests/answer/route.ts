import { z } from "zod";
import { acceptedEmail, sendEmail } from "@/lib/email";
import { json, rateLimit } from "@/lib/http";
import { msg } from "@/lib/api-messages";
import { getSupabaseAdmin, getSupabaseServer } from "@/lib/supabase/server";

export const runtime = "nodejs";

const Body = z.object({
  id: z.string().uuid(),
  status: z.enum(["accepted", "declined"]),
});

/** The candidate answers a request. On the first acceptance, the employer gets an email. */
export async function POST(req: Request) {
  if (!rateLimit(req, "talent-answer", 30, 60_000)) return json({ error: msg(req, "tooMany") }, 429);
  const sb = await getSupabaseServer();
  if (!sb) return json({ error: msg(req, "accountsOff") }, 503);
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) return json({ error: msg(req, "notSignedIn") }, 401);

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "Invalid request" }, 400);
  const { id, status } = parsed.data;

  // RLS: a candidate can only read and answer requests addressed to them.
  const { data: before } = await sb.from("contact_requests").select("status,employer_id").eq("id", id).eq("candidate_id", user.id).maybeSingle();
  if (!before) return json({ error: "not found" }, 404);

  const { error } = await sb.from("contact_requests").update({ status }).eq("id", id);
  if (error) return json({ error: "update failed" }, 500);

  let emailed = false;
  if (status === "accepted" && before.status !== "accepted") {
    const admin = getSupabaseAdmin();
    if (admin) {
      const [{ data: emp }, { data: profile }] = await Promise.all([
        admin.auth.admin.getUserById(before.employer_id as string),
        sb.from("candidate_profiles").select("full_name,headline").eq("user_id", user.id).maybeSingle(),
      ]);
      const to = emp.user?.email;
      if (to) {
        const origin = new URL(req.url).origin;
        const mail = acceptedEmail({
          candidate: (profile?.full_name as string) || "Un candidat",
          headline: (profile?.headline as string) || "",
          url: `${origin}/fr/talent`,
        });
        emailed = await sendEmail(to, mail.subject, mail.html, mail.text);
      }
    }
  }
  return json({ ok: true, emailed });
}
