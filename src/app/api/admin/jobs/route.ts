import { z } from "zod";
import { isAdminEmail } from "@/lib/admin";
import { json } from "@/lib/http";
import { getSupabaseAdmin, getSupabaseServer } from "@/lib/supabase/server";

export const runtime = "nodejs";

const Body = z.object({ id: z.string().uuid(), hidden: z.boolean() });

/** Hides or shows a job. Only emails listed in ADMIN_EMAILS may call it. */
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
  const { error } = await admin.from("jobs").update({ hidden: parsed.data.hidden }).eq("id", parsed.data.id);
  return error ? json({ error: "Update failed" }, 500) : json({ ok: true });
}
