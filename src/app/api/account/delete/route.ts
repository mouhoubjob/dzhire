import { msg } from "@/lib/api-messages";
import { json } from "@/lib/http";
import { getSupabaseAdmin, getSupabaseServer } from "@/lib/supabase/server";
import { CV_BUCKET } from "@/lib/talent/cv";
import { VIDEO_BUCKET } from "@/lib/talent/types";

export const runtime = "nodejs";

/** Permanently deletes the signed-in user's account and all their data (rows cascade on auth.users). */
export async function POST(req: Request) {
  const sb = await getSupabaseServer();
  if (!sb) return json({ error: msg(req, "accountsOff") }, 503);
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) return json({ error: msg(req, "notSignedIn") }, 401);

  const admin = getSupabaseAdmin();
  if (!admin) return json({ error: msg(req, "deleteOff") }, 503);

  // Video and CV files aren't linked to the account by a foreign key: remove them explicitly.
  for (const bucket of [VIDEO_BUCKET, CV_BUCKET]) {
    const { data: files } = await admin.storage.from(bucket).list(user.id, { limit: 100 });
    if (files?.length) await admin.storage.from(bucket).remove(files.map((f) => `${user.id}/${f.name}`));
  }

  await admin.from("analyses").delete().eq("user_id", user.id);
  await admin.from("saved_cvs").delete().eq("user_id", user.id);
  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) return json({ error: msg(req, "deleteFailed") }, 500);
  await sb.auth.signOut();
  return json({ ok: true });
}
