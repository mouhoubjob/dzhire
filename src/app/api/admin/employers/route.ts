import { z } from "zod";
import { isAdminEmail } from "@/lib/admin";
import { json } from "@/lib/http";
import { getSupabaseAdmin, getSupabaseServer } from "@/lib/supabase/server";

export const runtime = "nodejs";

const Body = z.object({
  userId: z.string().uuid(),
  status: z.enum(["pending", "approved", "rejected"]),
});

/** Approves or rejects an employer. Only emails listed in ADMIN_EMAILS may call it. */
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
  const { error } = await admin
    .from("employers")
    .update({ status, reviewed_at: status === "pending" ? null : new Date().toISOString() })
    .eq("user_id", userId);
  if (error) return json({ error: "Update failed" }, 500);
  return json({ ok: true });
}
