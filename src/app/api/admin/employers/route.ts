import { z } from "zod";
import { isAdminEmail } from "@/lib/admin";
import { companyApprovedEmail, sendEmail } from "@/lib/email";
import { json } from "@/lib/http";
import { getSupabaseAdmin, getSupabaseServer } from "@/lib/supabase/server";

export const runtime = "nodejs";

const Body = z.object({
  userId: z.string().uuid(),
  status: z.enum(["pending", "approved", "rejected"]),
});

/**
 * Approves or rejects an employer. Only emails listed in ADMIN_EMAILS may call it.
 * When a company becomes approved, it gets an email inviting it to post its first job.
 */
export async function POST(req: Request) {
  const sb = await getSupabaseServer();
  const admin = getSupabaseAdmin();
  if (!sb || !admin) return json({ error: "Not configured" }, 503);
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user || !isAdminEmail(user.email)) return json({ error: "Forbidden" }, 403);

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "Invalid request" }, 400);

  const { userId, status } = parsed.data;
  const { data: before } = await admin.from("employers").select("status,company_name").eq("user_id", userId).maybeSingle();
  if (!before) return json({ error: "Not found" }, 404);
  const { error } = await admin
    .from("employers")
    .update({ status, reviewed_at: status === "pending" ? null : new Date().toISOString() })
    .eq("user_id", userId);
  if (error) return json({ error: "Update failed" }, 500);

  // Failure here never undoes the approval; `emailed` tells the admin page whether the company was told.
  let emailed: boolean | null = null;
  if (status === "approved" && before.status !== "approved") {
    const { data } = await admin.auth.admin.getUserById(userId);
    const mail = companyApprovedEmail({ company: before.company_name as string, url: `${new URL(req.url).origin}/fr/employers/jobs` });
    emailed = data.user?.email ? await sendEmail(data.user.email, mail.subject, mail.html, mail.text) : false;
  }
  return json({ ok: true, emailed });
}
