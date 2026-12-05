import { json } from "@/lib/http";
import { getSupabaseAdmin, getSupabaseServer } from "@/lib/supabase/server";

export const runtime = "nodejs";

/** Permanently deletes the signed-in user's account and all their data (rows cascade on auth.users). */
export async function POST() {
  const sb = await getSupabaseServer();
  if (!sb) return json({ error: "Accounts are not configured." }, 503);
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) return json({ error: "Not signed in." }, 401);

  const admin = getSupabaseAdmin();
  if (!admin) return json({ error: "Account deletion is not configured on the server (SUPABASE_SERVICE_ROLE_KEY)." }, 503);

  await admin.from("analyses").delete().eq("user_id", user.id);
  await admin.from("saved_cvs").delete().eq("user_id", user.id);
  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) return json({ error: "Could not delete the account. Please contact us." }, 500);
  await sb.auth.signOut();
  return json({ ok: true });
}
